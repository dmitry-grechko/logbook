import type { Metadata } from "next";
import { LegalDocument } from "@/components/marketing/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy — Logbook",
  description: "How Logbook handles your inbox and your flight data. Short version: read-only, you own it, you can delete it.",
};

const TOC = [
  { id: "data", label: "What we collect" },
  { id: "gmail", label: "How Gmail access works" },
  { id: "use", label: "How we use it" },
  { id: "share", label: "Who we share it with" },
  { id: "retain", label: "Retention & deletion" },
  { id: "rights", label: "Your rights" },
  { id: "security", label: "Security" },
  { id: "kids", label: "Age limits" },
  { id: "changes", label: "Changes to this policy" },
  { id: "contact", label: "Contact" },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      eyebrow="Privacy policy"
      title="What we see, what we don't."
      lede="Logbook is a side project, not an advertising company. Your inbox isn't a product to us. This page explains, in plain language, exactly what Logbook reads, stores, and never touches."
      meta="Last updated · May 27, 2026 · Plain-English summary first, the legal version below."
      callout={
        <>
          <strong>The short version.</strong> We connect to your Gmail with read-only access, scan messages that look like airline confirmations, and save only the flight details we extract — never the raw email body. You approve every flight before it lands in your log. We don&apos;t sell anything, run ads, or share your data with anyone. You can delete everything in one click.
        </>
      }
      toc={TOC}
    >
      <section className="legal__section" id="data">
        <h2>1. What we collect</h2>
        <p>To make Logbook work, we collect three small categories of data:</p>
        <h3>Account info</h3>
        <ul>
          <li>Your email address and name (from sign-up or OAuth).</li>
          <li>Your settings — theme, default map view, units, density.</li>
          <li>A salted, hashed password if you didn&apos;t sign in with Google or Apple.</li>
        </ul>
        <h3>Flight data, extracted from your inbox</h3>
        <ul>
          <li>Date, departure airport, arrival airport, airline, flight number, and cabin class.</li>
          <li>The Gmail message ID the flight came from (so we don&apos;t ingest the same itinerary twice).</li>
        </ul>
        <h3>Operational metadata</h3>
        <ul>
          <li>Anonymous usage telemetry — page views, error reports, scan job timings. Used to keep the app healthy.</li>
          <li>Standard request logs — IP address, user-agent, timestamp. Rotated out within 14 days.</li>
        </ul>
      </section>

      <section className="legal__section" id="gmail">
        <h2>2. How Gmail access works</h2>
        <p>
          When you connect Gmail, Logbook requests the <code>gmail.readonly</code> OAuth scope. That permission lets us read messages — and only read them. We physically cannot send, modify, or delete anything in your inbox.
        </p>
        <h3>What we scan</h3>
        <p>
          We only fetch messages matching airline-confirmation patterns — typical sender domains (e.g. <em>confirmation@united.com</em>, <em>noreply@cathaypacific.com</em>) and subject keywords (<em>itinerary</em>, <em>e-ticket</em>, <em>booking confirmation</em>). Everything outside that filter is never opened.
        </p>
        <h3>What we store</h3>
        <p>For each matched message we extract a small JSON blob — the parsed flight — and discard the raw message body once parsing is complete. We keep the Gmail message ID as a duplicate-detection key. We do not store subject lines, attachments, sender bodies, or anything else from your inbox.</p>
        <h3>How parsing happens</h3>
        <p>We try carrier-specific templates first (just regex on text we control). If those don&apos;t match, we send the cleaned email body to an LLM (currently a small Anthropic model) with a strict JSON output schema. The LLM call is one-shot, not used for training, and the email body is not retained after the response returns.</p>
        <div className="legal__callout">
          <strong>Disconnecting.</strong> Hitting <em>Disconnect</em> in Settings revokes Logbook&apos;s OAuth grant immediately and deletes your stored tokens. Already-imported flights stay in your log unless you delete them.
        </div>
      </section>

      <section className="legal__section" id="use">
        <h2>3. How we use it</h2>
        <ul>
          <li>To show you a map, timeline, and yearly recap of your flights.</li>
          <li>To detect new itineraries when they arrive so you have something to approve.</li>
          <li>To keep the app running — debug errors, monitor scan performance, prevent abuse.</li>
          <li>To respond when you write to us asking for help.</li>
        </ul>
        <p>We do <strong>not</strong> use your data to:</p>
        <ul>
          <li>Show you ads (we don&apos;t run any).</li>
          <li>Train AI models. Email contents sent to an LLM for parsing are processed under a zero-retention agreement and not used for training.</li>
          <li>Sell, rent, or share with third parties for marketing.</li>
          <li>Build a behavioral profile or score you in any way.</li>
        </ul>
      </section>

      <section className="legal__section" id="share">
        <h2>4. Who we share it with</h2>
        <p>Almost nobody. We rely on a small handful of operational vendors who only see what&apos;s necessary to keep Logbook running:</p>
        <dl className="legal__definitions">
          <dt>Hosting</dt>
          <dd>Our application server &amp; database run on a major cloud provider. They see encrypted data at rest.</dd>
          <dt>Email auth</dt>
          <dd>Google handles the Gmail OAuth flow. Apple handles Sign in with Apple. We never see your Google/Apple password.</dd>
          <dt>LLM parsing</dt>
          <dd>Anthropic processes individual email bodies for itinerary extraction under a zero-retention agreement.</dd>
          <dt>Error tracking</dt>
          <dd>An error-reporting service receives stack traces, scrubbed of personal data.</dd>
        </dl>
        <p>We will only ever disclose data outside this list if we are legally compelled to do so. If that happens and we are allowed to tell you, we will.</p>
      </section>

      <section className="legal__section" id="retain">
        <h2>5. Retention &amp; deletion</h2>
        <p>We keep flight data and your account for as long as your account exists. If you delete an individual flight, it&apos;s gone immediately. If you delete your account, all flight data, settings, tokens, and account records are removed within 30 days from backups too.</p>
        <p>Request logs roll off after 14 days. Anonymous usage telemetry is aggregated and retained for up to 13 months.</p>
      </section>

      <section className="legal__section" id="rights">
        <h2>6. Your rights</h2>
        <p>You always have the right to:</p>
        <ul>
          <li><strong>Access</strong> the data we hold — export everything as CSV from Settings.</li>
          <li><strong>Correct</strong> any wrong flight, directly in the app.</li>
          <li><strong>Delete</strong> any flight, your Gmail connection, or your entire account at any time.</li>
          <li><strong>Object</strong> or restrict processing — email us and we&apos;ll work it out.</li>
          <li><strong>Portability</strong> — your CSV export is human and machine readable.</li>
        </ul>
        <p>If you are in the EU/UK you also have the right to lodge a complaint with your local data protection authority. If you are in California, you have the rights granted by the CCPA — email us with &quot;California request&quot; and we&apos;ll respond within 45 days.</p>
      </section>

      <section className="legal__section" id="security">
        <h2>7. Security</h2>
        <ul>
          <li>All traffic uses TLS 1.2 or higher.</li>
          <li>OAuth tokens are encrypted at rest using authenticated encryption (libsodium / KMS-managed keys).</li>
          <li>Passwords are hashed with argon2id; the raw password is never written to disk.</li>
          <li>Database backups are encrypted and access-restricted.</li>
          <li>
            This is a side project — please report security issues to <a href="mailto:security@logbook.example">security@logbook.example</a> and we will respond promptly.
          </li>
        </ul>
      </section>

      <section className="legal__section" id="kids">
        <h2>8. Age limits</h2>
        <p>Logbook is intended for adults. We don&apos;t knowingly collect data from anyone under 16. If you believe a child has signed up, write to us and we&apos;ll delete the account.</p>
      </section>

      <section className="legal__section" id="changes">
        <h2>9. Changes to this policy</h2>
        <p>If we change anything material, we&apos;ll email you and bump the &quot;last updated&quot; date at the top. Cosmetic edits (typos, layout) we just push.</p>
      </section>

      <section className="legal__section" id="contact">
        <h2>10. Contact</h2>
        <p>
          Questions, requests, or complaints — write to <a href="mailto:hi@logbook.example">hi@logbook.example</a>. A real person reads it.
        </p>
      </section>
    </LegalDocument>
  );
}
