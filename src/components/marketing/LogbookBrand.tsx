import Link from "next/link";

export function LogbookBrand({ className = "lp__brand", href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={className}>
      <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M2 12 L9 9 L11 2 L13 3 L12 9 L18 12 L17 14 L11 12 L10 17 L12 18 L11 19 L7 17 L8 13 L3 14 Z" />
      </svg>
      <span>Logbook</span>
    </Link>
  );
}
