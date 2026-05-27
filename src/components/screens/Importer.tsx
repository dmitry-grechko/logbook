"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { useLogbookData } from "@/hooks/useLogbookData";
import { api } from "@/lib/api/client";
import { isDemoModeClient } from "@/lib/demo/config";
import { fmtDate } from "@/lib/format";
import type { PendingImport } from "@/lib/types";

export function Importer() {
  const { theme } = useApp();
  const { airports, airlines, pendingImports, refetch } = useLogbookData();
  const [connected, setConnected] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [queue, setQueue] = useState<PendingImport[]>(pendingImports);
  const [accepted, setAccepted] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [activeIdx] = useState(0);
  const searchParams = useSearchParams();
  const router = useRouter();
  const handledCallback = useRef(false);

  const startScan = useCallback(() => {
    setConnected(true);
    setScanning(true);
    void api.triggerGmailScan().finally(() => refetch());
    const start = Date.now();
    const dur = 2200;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / dur);
      setScanProgress(p);
      if (p < 1) requestAnimationFrame(tick);
      else setScanning(false);
    };
    requestAnimationFrame(tick);
  }, [refetch]);

  useEffect(() => {
    if (handledCallback.current) return;
    const gmail = searchParams.get("gmail");
    if (!gmail) return;
    handledCallback.current = true;
    router.replace("/import");
    if (gmail === "connected") startScan();
  }, [router, searchParams, startScan]);

  const connect = () => {
    if (!isDemoModeClient()) {
      window.location.href = "/api/integrations/gmail/connect";
      return;
    }
    startScan();
  };

  const pending = queue.filter((q) => q.detected);
  const reviewIdx = Math.min(activeIdx, pending.length - 1);
  const cur = pending[reviewIdx];

  const accept = () => {
    /* v8 ignore start */
    if (!cur) return;
    /* v8 ignore stop */
    void api.acceptImport(cur.id).finally(() => refetch());
    setAccepted((a) => [...a, cur.id]);
    setQueue((q) => q.filter((x) => x.id !== cur.id));
  };

  const reject = () => {
    /* v8 ignore start */
    if (!cur) return;
    /* v8 ignore stop */
    void api.rejectImport(cur.id).finally(() => refetch());
    setRejected((r) => [...r, cur.id]);
    setQueue((q) => q.filter((x) => x.id !== cur.id));
  };

  return (
    <div className="screen importer">
      <header className="screen__hd">
        <div>
          <div className="eyebrow">Import</div>
          <h1 className="display">Add flights from Gmail</h1>
          <div className="subtle">
            We scan your inbox for itineraries. Nothing is added without your approval.
          </div>
        </div>
      </header>

      {!connected && (
        <div className="connect-card">
          <div className="connect-card__icon">
            <svg viewBox="0 0 48 36" width="48" height="36">
              <rect x="1" y="1" width="46" height="34" rx="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M2 3 L24 22 L46 3" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </div>
          <div className="connect-card__body">
            <h3>Connect Gmail</h3>
            <p className="subtle">
              Read-only access to messages matching airline confirmation patterns. You can disconnect
              anytime.
            </p>
            <ul className="bullet-list">
              <li>Detects airline itineraries automatically</li>
              <li>You approve every detected flight before it&apos;s saved</li>
              <li>Past 2 years scanned · future arrivals streamed</li>
            </ul>
            <button className="btn btn--primary" onClick={connect}>
              Connect Gmail
            </button>
          </div>
        </div>
      )}

      {connected && scanning && (
        <div className="scan">
          <div className="scan__lbl">Scanning your inbox…</div>
          <div className="scan__bar">
            <div style={{ width: `${scanProgress * 100}%`, background: theme.accent }} />
          </div>
          <div className="subtle">
            Looking through ~3,400 messages · checked {Math.round(scanProgress * 3400)}
          </div>
        </div>
      )}

      {connected && !scanning && (
        <div className="review">
          <div className="review__hd">
            <div>
              <h3>{pending.length} flights need review</h3>
              <div className="subtle">
                {accepted.length} added · {rejected.length} dismissed
              </div>
            </div>
            <button
              className="btn btn--secondary"
              onClick={() => {
                const all = pending.map((p) => p.id);
                void api.acceptAllImports().finally(() => refetch());
                setAccepted((a) => [...a, ...all]);
                setQueue((q) => q.filter((x) => !all.includes(x.id)));
              }}
            >
              Approve all
            </button>
          </div>

          {cur ? (
            <div className="review__card">
              <div className="review__email">
                <div className="email-hd">
                  <div className="email-from">
                    <i className="dot" style={{ background: theme.accent }} />
                    <span>{cur.from}</span>
                  </div>
                  <span className="confidence">{Math.round(cur.confidence * 100)}% match</span>
                </div>
                <div className="email-subj">{cur.subject}</div>
                <div className="email-snippet subtle">
                  Dear traveler, this is your booking confirmation. Your flight {cur.detected!.flight}{" "}
                  from {airports[cur.detected!.from].city} ({cur.detected!.from}) to{" "}
                  {airports[cur.detected!.to].city} ({cur.detected!.to}) is scheduled for{" "}
                  {fmtDate(cur.detected!.date)}. Please arrive at least 2 hours before departure…
                </div>
              </div>

              <div className="review__detected">
                <div className="eyebrow">Detected flight</div>
                <div className="detected-route">
                  <div className="detected-side">
                    <div className="detected-code">{cur.detected!.from}</div>
                    <div className="subtle">{airports[cur.detected!.from].city}</div>
                  </div>
                  <div className="detected-arrow">
                    <svg viewBox="0 0 80 12" width="100%" height="12">
                      <path
                        d="M0 6 L70 6 M64 1 L72 6 L64 11"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>
                  <div className="detected-side">
                    <div className="detected-code">{cur.detected!.to}</div>
                    <div className="subtle">{airports[cur.detected!.to].city}</div>
                  </div>
                </div>
                <div className="detected-meta">
                  <span>{fmtDate(cur.detected!.date)}</span>
                  <span>·</span>
                  <span>{airlines[cur.detected!.airline]?.name || cur.detected!.airline}</span>
                  <span>·</span>
                  <span>{cur.detected!.flight}</span>
                </div>
                <div className="review__actions">
                  <button className="btn btn--ghost" onClick={reject}>
                    Not a flight
                  </button>
                  <button className="btn btn--primary" onClick={accept}>
                    Add to my log
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="review__empty">
              <div className="review__empty-icon">✓</div>
              <h3>Queue cleared</h3>
              <p className="subtle">{accepted.length} flights added to your log.</p>
            </div>
          )}

          <div className="review__rest">
            <div className="eyebrow">Coming up next</div>
            <ul className="upcoming">
              {pending.slice(1, 4).map((p) => (
                <li key={p.id}>
                  <span className="upcoming__route">
                    {p.detected!.from} → {p.detected!.to}
                  </span>
                  <span className="subtle">{fmtDate(p.detected!.date, { short: true })}</span>
                  <span className="subtle">{airlines[p.detected!.airline]?.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
