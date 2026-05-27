import Link from "next/link";
import { LandingFeatureMap } from "@/components/marketing/LandingFeatureMap";
import { LandingHeroGlobe } from "@/components/marketing/LandingHeroGlobe";
import { LogbookBrand } from "@/components/marketing/LogbookBrand";
import { ThemeToggle } from "@/components/marketing/ThemeToggle";

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function LandingPage() {
  return (
    <div className="lp">
      <header className="lp__nav">
        <LogbookBrand />
        <nav className="lp__nav-right">
          <ThemeToggle />
          <Link className="lp__cta" href="/login">
            Sign in
          </Link>
        </nav>
      </header>

      <section className="hero">
        <div>
          <div className="hero__eyebrow">A traveler&apos;s logbook · free forever</div>
          <h1 className="hero__h">
            Every flight, <em>quietly</em> logged.
          </h1>
          <p className="hero__sub">
            Connect your Gmail once. Logbook detects every airline confirmation, asks you to approve it, then turns your travel into a globe, a timeline, and a yearly wrap.
          </p>
          <p className="hero__note">Free to use. No ads. Just a side project for fellow travelers.</p>
          <div className="hero__ctas">
            <Link className="btn-lg btn-lg--primary" href="/login">
              Start your logbook
              <ArrowIcon />
            </Link>
            <Link className="btn-lg btn-lg--ghost" href="/overview">
              See a demo
            </Link>
          </div>
          <div className="hero__meta">
            <div className="hero__meta-item">Gmail · read-only</div>
            <div className="hero__meta-item">2 years scanned</div>
            <div className="hero__meta-item">You approve everything</div>
          </div>
        </div>
        <LandingHeroGlobe />
      </section>

      <section className="stats">
        <div className="stat-cell">
          <div className="stat-cell__num">247k</div>
          <div className="stat-cell__lbl">Miles tracked daily</div>
        </div>
        <div className="stat-cell">
          <div className="stat-cell__num">98%</div>
          <div className="stat-cell__lbl">Itineraries detected</div>
        </div>
        <div className="stat-cell">
          <div className="stat-cell__num">0</div>
          <div className="stat-cell__lbl">Flights typed by hand</div>
        </div>
        <div className="stat-cell">
          <div className="stat-cell__num">~6s</div>
          <div className="stat-cell__lbl">First scan complete</div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="section__hd">
          <div>
            <div className="section__eyebrow">How it works</div>
            <h2 className="section__h">Three steps. Then it runs by itself.</h2>
          </div>
          <p className="section__lede">
            No CSV uploads, no scribbled boarding passes, no typing flight numbers at midnight. You connect once, approve what we find, and from then on your logbook updates whenever a new confirmation lands in your inbox.
          </p>
        </div>

        <div className="steps">
          <div className="step">
            <div className="step__num">01</div>
            <div className="step__art">
              <svg viewBox="0 0 80 80" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <rect x="6" y="18" width="68" height="48" rx="2" />
                <path d="M6 22 L40 50 L74 22" />
                <circle cx="60" cy="60" r="10" fill="currentColor" fillOpacity="0.12" />
                <path d="M55 60 L59 64 L65 56" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="step__h">Connect Gmail.</h3>
            <p className="step__p">Read-only access. We look only for messages that match airline confirmation patterns — nothing else is opened or stored.</p>
          </div>

          <div className="step">
            <div className="step__num">02</div>
            <div className="step__art">
              <svg viewBox="0 0 80 80" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <rect x="8" y="14" width="64" height="22" rx="2" />
                <rect x="8" y="44" width="64" height="22" rx="2" fill="currentColor" fillOpacity="0.08" />
                <path d="M16 25 L32 25 M16 55 L32 55" strokeWidth="1.4" />
                <path d="M44 22 L52 22 L52 30 L44 30 Z" strokeWidth="1" />
                <path d="M44 52 L52 52 L52 60 L44 60 Z" strokeWidth="1" fill="currentColor" fillOpacity="0.18" />
                <path d="M60 22 L66 22 M60 26 L66 26 M60 52 L66 52 M60 56 L66 56" strokeWidth="1" />
              </svg>
            </div>
            <h3 className="step__h">Approve each flight.</h3>
            <p className="step__p">A clean review queue shows the email and the flight we parsed side by side. Tap to add, tap to dismiss. Nothing enters your log without your nod.</p>
          </div>

          <div className="step">
            <div className="step__num">03</div>
            <div className="step__art">
              <svg viewBox="0 0 80 80" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <circle cx="40" cy="40" r="28" />
                <ellipse cx="40" cy="40" rx="28" ry="9" strokeOpacity="0.4" />
                <ellipse cx="40" cy="40" rx="11" ry="28" strokeOpacity="0.4" />
                <path d="M16 32 Q40 8 64 32" strokeWidth="1.6" />
                <circle cx="16" cy="32" r="2" fill="currentColor" />
                <circle cx="64" cy="32" r="2" fill="currentColor" />
              </svg>
            </div>
            <h3 className="step__h">Watch it bloom.</h3>
            <p className="step__p">Arcs draw across the globe. Months fill in. A year&apos;s worth of travel reveals itself, without you having entered a single airport code.</p>
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="section__hd">
          <div>
            <div className="section__eyebrow">What you get</div>
            <h2 className="section__h">Built for looking back, not data entry.</h2>
          </div>
          <p className="section__lede">
            Three lenses on the same set of flights. Switch between them whenever you want to see your year a little differently.
          </p>
        </div>

        <div className="features">
          <article className="feature">
            <div className="feature__num">01 · Map</div>
            <h3 className="feature__h">See every arc on a globe.</h3>
            <p className="feature__p">Spin an orthographic globe or switch to a flat world map. Every flight draws a great-circle arc between its airports.</p>
            <div className="feature__art">
              <LandingFeatureMap />
            </div>
          </article>

          <article className="feature">
            <div className="feature__num">02 · Timeline</div>
            <h3 className="feature__h">Read your year flight-by-flight.</h3>
            <p className="feature__p">Every flight, grouped by month, newest first. Tap any one to jump to it on the map.</p>
            <div className="feature__art">
              <div className="mini-timeline">
                <div className="mini-flight">
                  <div className="mini-flight__codes">
                    SFO<span className="arrow">→</span>NRT
                  </div>
                  <div className="mini-flight__date">Mar 4</div>
                  <div className="mini-flight__num">5,135 mi</div>
                </div>
                <div className="mini-flight">
                  <div className="mini-flight__codes">
                    NRT<span className="arrow">→</span>ICN
                  </div>
                  <div className="mini-flight__date">Mar 9</div>
                  <div className="mini-flight__num">730 mi</div>
                </div>
                <div className="mini-flight">
                  <div className="mini-flight__codes">
                    SIN<span className="arrow">→</span>SFO
                  </div>
                  <div className="mini-flight__date">Mar 21</div>
                  <div className="mini-flight__num">8,446 mi</div>
                </div>
              </div>
            </div>
          </article>

          <article className="feature">
            <div className="feature__num">03 · Year in review</div>
            <h3 className="feature__h">Numbers worth screenshotting.</h3>
            <p className="feature__p">Big-type recap of every year — miles, hours, top airline, longest flight, countries.</p>
            <div className="feature__art">
              <div className="mini-wrap">
                <div className="mini-wrap__giant">82,341</div>
                <div className="mini-wrap__lbl">Miles flown in 2024</div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="final-cta">
        <div className="final-cta__eye">Ready when you are</div>
        <h2 className="final-cta__h">Start your logbook.</h2>
        <p className="final-cta__sub">Free to use. No credit card. No ads. Just travelers.</p>
        <Link className="btn-lg btn-lg--primary" href="/login">
          Create your account
          <ArrowIcon />
        </Link>
      </section>

      <footer className="footer">
        <div>© 2026 Logbook · made for travelers</div>
        <div className="footer__links">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <a href="mailto:hi@logbook.example">Contact</a>
        </div>
      </footer>
    </div>
  );
}
