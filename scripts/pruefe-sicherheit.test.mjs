import test from "node:test"; import assert from "node:assert/strict";
import { pruefeSql, pruefeGeheimnisse } from "./pruefe-sicherheit.mjs";
test("unsicheres SQL wird gemeldet", () => {
  for (const s of ["grant insert on public.facts to anon;", "GRANT SELECT ON facts TO anon;", "alter table x disable row level security;", 'create policy a on x for all using (true);', "create policy a on facts for select to anon using (true);", "update storage.buckets set public = true where id='x';"])
    assert.ok(pruefeSql(s).length, s);
});
test("übliches sicheres SQL geht durch", () => {
  for (const s of ["grant select on public.page_photos to anon;", "grant select on facts to authenticated;", "revoke all on facts from anon;", "create policy a on x for select to authenticated using (true);", "-- grant all on x to anon;"])
    assert.deepEqual(pruefeSql(s), [], s);
});
test("Secret-Key wird erkannt", () => assert.equal(pruefeGeheimnisse("k='sb_secret_" + "a".repeat(30) + "'").length, 1));
