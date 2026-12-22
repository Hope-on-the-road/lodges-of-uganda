#!/usr/bin/env node
/**
 * Sicherheitsprüfung vor dem Deployment (Standard siehe CLAUDE.md).
 * Ohne Abhängigkeiten. Bricht mit Exit-Code 1 ab.
 *
 *   node scripts/pruefe-sicherheit.mjs              prüfen
 *   node scripts/pruefe-sicherheit.mjs --bestand    Bestand neu festschreiben
 *
 * Der Bestand (sicherheit-bestand.json) enthält Prüfsummen der SQL-Dateien, die
 * vor Einführung des Standards entstanden sind. Neue oder geänderte SQL-Dateien
 * werden immer geprüft. --bestand nur mit Begründung im Commit.
 */
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const AUSLASSEN = new Set(["node_modules", ".git", ".next", "dist", "build", ".netlify", ".vercel"]);

// Tabellen, die ohne Anmeldung gelesen bzw. beschrieben werden dürfen.
const ANON_ERLAUBT = /\b(photo_votes|safari_duel_votes|stories|entities|lodges|tour_operators|media_items|page_photos|impact_offers|hopeads_ads|journey_events|journey_edges|project_content_registry|express_spendenboxen|video_archive|vob_items|vob_persons)\b/i;

export function pruefeSql(sql) {
  const ohneKommentare = sql.replace(/--.*$/gm, " ").replace(/\/\*[\s\S]*?\*\//g, " ");
  const funde = [];
  for (const roh of ohneKommentare.split(";")) {
    const a = roh.replace(/\s+/g, " ").trim();
    if (!a) continue;
    if (/\bdisable row level security\b/i.test(a)) funde.push(["RLS abgeschaltet", a]);
    if (/^grant\b.*\bto\b.*\b(anon|public)\b/i.test(a) && !(ANON_ERLAUBT.test(a) && /^grant (select|insert)\b/i.test(a)))
      funde.push(["Recht ohne Anmeldung vergeben", a]);
    if (/^(create|alter) policy\b/i.test(a) && /\bto\b[^()]*\b(anon|public)\b/i.test(a) && !(ANON_ERLAUBT.test(a) && /\bfor (select|insert)\b/i.test(a)))
      funde.push(["Zugriffsregel ohne Anmeldung", a]);
    if (/^create policy\b/i.test(a) && !/\bto\b/i.test(a.split(/\busing\b|\bwith check\b/i)[0]) && /(using|with check) \(\s*true\s*\)/i.test(a))
      funde.push(["Zugriffsregel für alle (ohne TO, mit true)", a]);
    if (/storage\.buckets/i.test(a) && /\btrue\b/i.test(a) && /\b(insert|update)\b/i.test(a))
      funde.push(["öffentlicher Speicher-Ordner", a]);
  }
  return funde.map(([grund, a]) => `${grund}: ${a.slice(0, 120)}`);
}

export function pruefeGeheimnisse(text) {
  const funde = [];
  if (/sb_secret_[A-Za-z0-9_-]{20,}/.test(text)) funde.push("Supabase-Secret-Key");
  if (/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{40}/.test(text)) funde.push("privater Schlüssel");
  if (/\b(sk-ant-[A-Za-z0-9_-]{30,}|sk-proj-[A-Za-z0-9_-]{30,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})\b/.test(text)) funde.push("API-Schlüssel");
  for (const [, nutzlast] of text.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{20,}/g)) {
    try {
      const t = JSON.parse(Buffer.from(nutzlast, "base64url"));
      // Echte Supabase-Schlüssel tragen die Projektkennung; Testattrappen nicht.
      if (t.role === "service_role" && /^[a-z]{20}$/.test(t.ref ?? "")) funde.push("Service-Role-Token");
    } catch { /* kein JWT */ }
  }
  return funde;
}

function dateien(wurzel) {
  try {
    return execSync("git ls-files -z --cached --others --exclude-standard", { cwd: wurzel, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1e8 })
      .toString().split("\0").filter(Boolean);
  } catch {
    const alle = [];
    const lauf = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => {
      if (AUSLASSEN.has(e.name) || e.name.startsWith(".env")) return;
      const p = join(d, e.name);
      if (e.isDirectory()) lauf(p); else alle.push(relative(wurzel, p).split(sep).join("/"));
    });
    lauf(wurzel);
    return alle;
  }
}

function main() {
  const wurzel = join(fileURLToPath(import.meta.url), "..", "..");
  const bestandPfad = join(wurzel, "scripts", "sicherheit-bestand.json");
  const bestand = existsSync(bestandPfad) ? JSON.parse(readFileSync(bestandPfad, "utf8")) : {};
  const neu = process.argv.includes("--bestand");
  const summe = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
  const naechster = {};
  const funde = [];

  for (const f of dateien(wurzel)) {
    const p = join(wurzel, f);
    if (!existsSync(p) || !statSync(p).isFile() || statSync(p).size > 2e6) continue;
    const text = readFileSync(p, "utf8");
    for (const g of pruefeGeheimnisse(text)) funde.push(`${f}: ${g}`);
    if (f.endsWith(".sql")) {
      naechster[f] = summe(text);
      if (!neu && bestand[f] !== naechster[f]) for (const s of pruefeSql(text)) funde.push(`${f}: ${s}`);
    }
    // Jede Netlify-Funktion braucht eine Anmeldeprüfung.
    if (/^netlify\/(edge-)?functions\/[^/]+\.(m?js|ts)$/.test(f) && !/\.test\./.test(f)
        && !/nurIntern|angemeldet|Authorization'\)|get\(['"]authorization['"]\)|headers\.authorization|briefingZugang|zugang/i.test(text))
      funde.push(`${f}: Serverfunktion ohne Anmeldeprüfung`);
  }

  if (neu) {
    writeFileSync(bestandPfad, JSON.stringify(naechster, null, 1) + "\n");
    console.log(`Bestand festgeschrieben: ${Object.keys(naechster).length} SQL-Dateien`);
  }
  if (funde.length) {
    console.error("Sicherheitsprüfung fehlgeschlagen:\n  " + funde.join("\n  "));
    process.exit(1);
  }
  console.log("Sicherheitsprüfung: in Ordnung");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
