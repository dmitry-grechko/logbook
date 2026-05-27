import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/marketing/ThemeToggle";
import "@/styles/legal.css";

type LegalDocumentProps = {
  eyebrow: string;
  title: string;
  lede: string;
  meta: string;
  callout: ReactNode;
  toc: { id: string; label: string }[];
  children: ReactNode;
};

function BackIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 8H3M7 4 3 8l4 4" />
    </svg>
  );
}

function BrandIcon() {
  return (
    <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12 L9 9 L11 2 L13 3 L12 9 L18 12 L17 14 L11 12 L10 17 L12 18 L11 19 L7 17 L8 13 L3 14 Z" />
    </svg>
  );
}

export function LegalDocument({ eyebrow, title, lede, meta, callout, toc, children }: LegalDocumentProps) {
  return (
    <div className="legal">
      <header className="legal__nav">
        <Link href="/" className="legal__brand">
          <BrandIcon />
          <span>Logbook</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <ThemeToggle className="legal__theme" dotClassName="swatch-dot" />
          <Link href="/" className="legal__back">
            <BackIcon />
            Back to home
          </Link>
        </div>
      </header>

      <div className="legal__hd">
        <div className="legal__eyebrow">{eyebrow}</div>
        <h1 className="legal__title">{title}</h1>
        <p className="legal__lede">{lede}</p>
        <div className="legal__meta">{meta}</div>
      </div>

      <div className="legal__callout">{callout}</div>

      <nav className="legal__toc" aria-label="Sections">
        <div className="legal__toc-h">Sections</div>
        <ol>
          {toc.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.label}</a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="legal__body">{children}</div>

      <footer className="legal__footer">
        <div>© 2026 Logbook · made for travelers</div>
        <div className="legal__footer-links">
          <Link href="/">Home</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <a href="mailto:hi@logbook.example">Contact</a>
        </div>
      </footer>
    </div>
  );
}
