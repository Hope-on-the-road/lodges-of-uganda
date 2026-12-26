import type { Metadata } from "next";
import { SITE_URL, EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Lodges of Uganda.",
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
  robots: { index: false },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-[family-name:var(--font-heading)] font-bold text-forest text-3xl mb-8">Privacy Policy</h1>

      <div className="space-y-6 text-olive-dark/80 text-sm leading-relaxed">
        <section>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-forest text-xl mb-3">Overview</h2>
          <p>
            This website does not collect personal data through forms or user accounts. We do not use advertising cookies. We only measure visits with Google Analytics if you consent.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-forest text-xl mb-3">Google Analytics</h2>
          <p className="mb-3">
            {"This website uses Google Analytics 4, a service of Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland, to measure visits. Google Analytics is only loaded after you click “Allow” in the banner. Without your consent, and after “Decline”, no data is sent to Google Analytics."}
          </p>
          <p className="mb-3">
            {"The data processed includes pages viewed, time of visit, referring page, device and browser details and an approximate location. The cookies _ga and _ga_* are set (stored for up to 2 years). Event data is deleted in Google Analytics after 14 months at the latest. Data may be transferred to the USA (EU-US Data Privacy Framework or Standard Contractual Clauses)."}
          </p>
          <p className="mb-3">
            {"The legal basis is your consent (Art. 6(1)(a) GDPR, § 25(1) TDDDG). You can withdraw it at any time for the future via “Cookie settings” at the bottom of each page. Your choice is stored in your browser (local storage) for 12 months."}
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-forest text-xl mb-3">Hosting</h2>
          <p>
            This website is hosted by a third-party provider. The hosting provider may collect technical data such as IP addresses, browser type, and access times in server log files. This data is used for technical operation and security purposes only.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-forest text-xl mb-3">External Links</h2>
          <p>
            This website contains links to external websites, including lodge websites and WhatsApp. When you click these links, you leave our website and are subject to the privacy policies of the respective external services.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-forest text-xl mb-3">Google Fonts</h2>
          <p>
            This website uses Google Fonts, which are loaded from Google servers. This may result in your IP address being transmitted to Google. For more information, see Google&apos;s privacy policy.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-forest text-xl mb-3">Contact</h2>
          <p>
            If you have questions about this privacy policy, please contact us at {EMAIL}.
          </p>
        </section>
      </div>
    </div>
  );
}
