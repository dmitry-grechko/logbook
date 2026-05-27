import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/marketing/LegalDocument";

export const metadata: Metadata = {
  title: "Terms — Logbook",
  description: "The terms for using Logbook. Short and human: free, as-is, be kind.",
};

const TOC = [
  { id: "agree", label: "Who's agreeing to what" },
  { id: "account", label: "Your account" },
  { id: "use", label: "Acceptable use" },
  { id: "data", label: "Your data, our service" },
  { id: "third", label: "Third-party services" },
  { id: "ip", label: "Intellectual property" },
  { id: "price", label: "Price, beta, and changes" },
  { id: "warranty", label: "No warranty" },
  { id: "liability", label: "Limitation of liability" },
  { id: "term", label: "Termination" },
  { id: "law", label: "Governing law" },
  { id: "contact", label: "Contact" },
];

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrow="Terms of use"
      title="A short, friendly contract."
      lede="Logbook is a free side project made for travelers. These terms set out what you can expect from us, and the small set of rules we ask you to follow in return."
      meta="Last updated · May 27, 2026 · Effective on first use of the service."
      callout={
        <>
          <strong>The short version.</strong> Logbook is free. It&apos;s provided as-is, by hobbyists, on a best-effort basis. Don&apos;t break it, don&apos;t break the law with it, don&apos;t use it to harass anyone. Your data is yours; you can leave any time. If something goes wrong, the most we can give back is what you paid — which is nothing.
        </>
      }
      toc={TOC}
    >
      <section className="legal__section" id="agree">
        <h2>1. Who&apos;s agreeing to what</h2>
        <p>These terms are a contract between you (the person using Logbook) and the people behind it. By creating an account or using the service, you accept these terms. If you&apos;re using Logbook on behalf of someone else, you confirm you have the authority to bind them to these terms too.</p>
        <p>If you don&apos;t agree with anything here, please don&apos;t use Logbook — that&apos;s totally fine. Close the tab and have a good flight.</p>
      </section>

      <section className="legal__section" id="account">
        <h2>2. Your account</h2>
        <ul>
          <li>You must be at least 16 years old to use Logbook.</li>
          <li>Use a real email address. Keep your password (or your Google/Apple sign-in) secure.</li>
          <li>You&apos;re responsible for activity on your account. Tell us if you suspect unauthorized access.</li>
          <li>One account per person. Don&apos;t share accounts or set up duplicates to get around limits.</li>
        </ul>
      </section>

      <section className="legal__section" id="use">
        <h2>3. Acceptable use</h2>
        <p>We trust you to use Logbook like a reasonable adult. Specifically, please do not:</p>
        <ul>
          <li>Try to break the service — no exploits, scraping, denial-of-service, or probing for vulnerabilities (responsible disclosure is welcome, see Privacy §7).</li>
          <li>Use Logbook to process anyone else&apos;s inbox or flight data without their explicit consent.</li>
          <li>Reverse engineer, decompile, or attempt to extract source code, except where the law expressly allows it.</li>
          <li>Resell, sublicense, or build a competing service on top of Logbook&apos;s API or scraped output.</li>
          <li>Use Logbook to break the law, violate someone&apos;s privacy, or harass anyone.</li>
        </ul>
        <p>If we discover you&apos;re doing any of the above, we may suspend or close your account. For serious cases we may also have to involve the authorities.</p>
      </section>

      <section className="legal__section" id="data">
        <h2>4. Your data, our service</h2>
        <p>
          Your flights, your settings, your account — yours. We don&apos;t claim ownership of any of it. The way we handle it is described in detail in our{" "}
          <Link href="/privacy">Privacy Policy</Link>, which is part of these terms by reference.
        </p>
        <p>You can export your data as CSV at any time and delete your account at any time. When you delete, we delete (see Privacy §5).</p>
      </section>

      <section className="legal__section" id="third">
        <h2>5. Third-party services</h2>
        <p>
          Logbook connects to Google (Gmail), Apple (Sign in with Apple), and a few operational vendors. When you use those integrations, you&apos;re also subject to <em>their</em> terms and privacy policies — we don&apos;t control them. If a third-party service changes or breaks, parts of Logbook may stop working until we adapt. We&apos;ll do our best, but we can&apos;t guarantee uptime that depends on someone else.
        </p>
      </section>

      <section className="legal__section" id="ip">
        <h2>6. Intellectual property</h2>
        <p>The Logbook name, logo, source code, design, and documentation belong to us. We grant you a personal, non-exclusive, non-transferable, revocable license to use Logbook for its intended purpose. That license ends if you stop using Logbook or if we close your account.</p>
        <p>If you send us feedback or feature suggestions, we may use them freely. We won&apos;t owe you compensation, but we also won&apos;t claim you wrote them — and we appreciate every note.</p>
      </section>

      <section className="legal__section" id="price">
        <h2>7. Price, beta, and changes</h2>
        <p>Logbook is free for personal use. We have no plans to charge for the core features described on the home page. If we ever add an optional paid tier (e.g. team accounts, advanced exports), the things that are free today will stay free.</p>
        <p>The service is in active development. Features may change, move, or disappear. We may also have to take Logbook offline for maintenance occasionally. We&apos;ll try to give notice for big changes, but we can&apos;t always.</p>
      </section>

      <section className="legal__section" id="warranty">
        <h2>8. No warranty</h2>
        <p>
          Logbook is provided &quot;as is&quot; and &quot;as available&quot;, without warranties of any kind, express or implied — including merchantability, fitness for a particular purpose, accuracy, and non-infringement. We don&apos;t promise the service will be uninterrupted, error-free, or that the flights we detect will be perfectly accurate. It&apos;s a helper, not a system of record. Don&apos;t rely on Logbook for anything where accuracy matters legally or financially — use the airline&apos;s official records for that.
        </p>
      </section>

      <section className="legal__section" id="liability">
        <h2>9. Limitation of liability</h2>
        <p>To the maximum extent permitted by law, we will not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits, revenues, data, or goodwill, arising out of your use of Logbook. Our total aggregate liability for any claim arising out of these terms or the service is capped at one hundred US dollars (USD 100), or the amount you paid us in the 12 months before the claim — whichever is greater (so, $100, since the service is free).</p>
        <p>Some jurisdictions don&apos;t allow these limitations; if you&apos;re in one of them, the limits apply to the extent the law permits.</p>
      </section>

      <section className="legal__section" id="term">
        <h2>10. Termination</h2>
        <p>You can stop using Logbook and delete your account at any time, for any reason, no notice needed. We can also suspend or terminate your account if you break these terms, if we&apos;re required to by law, or if we decide to shut the service down. If we shut Logbook down entirely, we&apos;ll give you reasonable notice and let you export your data first.</p>
      </section>

      <section className="legal__section" id="law">
        <h2>11. Governing law</h2>
        <p>These terms are governed by the laws of the jurisdiction where Logbook&apos;s operators are based, without regard to conflict-of-laws rules. Disputes that can&apos;t be resolved by chatting it out will go to the courts of that jurisdiction. If any part of these terms is held unenforceable, the rest still applies.</p>
      </section>

      <section className="legal__section" id="contact">
        <h2>12. Contact</h2>
        <p>
          Reach us at <a href="mailto:hi@logbook.example">hi@logbook.example</a>. Be polite and we will be too.
        </p>
      </section>
    </LegalDocument>
  );
}
