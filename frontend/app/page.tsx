import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { Brand, Theme, LandingHeader } from "./ui";
import { Story, Solutions } from "./story";
import Journey from "./journey";
export default function Home() {
  return (
    <Journey>
      <LandingHeader>
        <Brand />
        <nav>
          {["Solutions", "Our tech", "Intelligence", "Analytics"].map(
            (name, i) => (
              <a key={name} href={"#scene" + [5, 2, 3, 4][i]}>
                {name}
              </a>
            ),
          )}
        </nav>
        <div className="row">
          <Theme />
          <Link className="primary" href="/dashboard">
            Open Dashboard <ArrowUpRight />
          </Link>
        </div>
      </LandingHeader>
      <section id="story">
        <div className="stage">
          <div id="scene1" className="hero">
            <div className="scene">
              <div className="camera" aria-hidden="true" />
              <b className="coin">$</b>
              <b className="coin right">AI</b>
              <div className="proof">
                <small>Demo intelligence</small>
                <pre>
                  {"LEDGER  /  RAG\nSOURCE  /  SYNTHETIC\nMODE    /  READ ONLY"}
                </pre>
              </div>
            </div>
            <div className="headline">
              <small>Financial intelligence</small>
              <h1>See Beyond the Numbers</h1>
            </div>
            <div className="caption">
              Financial clarity.
              <br />
              Powered by evidence,
              <br />
              data and intelligent analysis.
            </div>
            <a className="hint" href="#scene2">
              <ArrowDown /> Scroll to explore
            </a>
          </div>
          <Story />
          <div className="meter" aria-hidden="true">
            <i />
          </div>
        </div>
      </section>
      <aside>
        {["Hero", "Vision", "Intelligence", "Analytics", "Solutions"].map(
          (x, i) => (
            <a
              key={x}
              aria-label={String(i + 1) + " " + x}
              href={"#scene" + (i + 1)}
            >
              {i + 1}
            </a>
          ),
        )}
      </aside>
      <Solutions />
      <footer>
        FinSight AI · Development preview <Link href="/login">Sign in ↗</Link>
      </footer>
    </Journey>
  );
}
