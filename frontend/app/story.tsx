"use client";
import { useState, Fragment } from "react";
import Link from "next/link";
import {
  BookOpen,
  Files,
  Sparkle,
  ShieldCheck,
  ChartLine,
  Search,
  SquareCheck,
  Pause,
  Play,
} from "lucide-react";

const spots = [
  ["Cash balance", "$82,420", "ledger", 12, 58],
  ["Net inflows", "$34,950", "budgets", 33, 41],
  ["Open reviews", "6", "approvals", 70, 66],
  ["Evidence", "5 sources", "search", 76, 47],
] as const;
const features = [
  ["Verified financial ledger", "ledger"],
  ["Intelligent document retrieval", "search"],
  ["Evidence-backed AI answers", "assistant"],
  ["Auditable approvals", "approvals"],
  ["Secure access controls", "users"],
];
function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className="word">{word}</span>
    </Fragment>
  ));
}

export function Story() {
  const [opened, set] = useState<number | null>(null);
  return (
    <>
      <section id="scene2" className="beat">
        <div className="vision surface">
          <small>Our vision</small>
          <h2>
            <Words text="From Data Chaos to" />
            <br />
            <Words text="Evidence-Backed," />
            <br />
            <Words text="Actionable Insights" />
          </h2>
          <p>Financial intelligence built for confident decisions.</p>
        </div>
      </section>
      <section id="scene3" className="beat">
        <div className="account surface">
          <small>Synthetic demo</small>
          <p>
            <Words text="Our financial intelligence connects complex records with supporting evidence — so you can make informed decisions, not just read reports." />
          </p>
        </div>
        {spots.map(([name, value, path, left, top], i) => (
          <div
            key={name}
            className="spot surface"
            style={{ left: left + "%", top: top + "%" }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                set(null);
                e.currentTarget.querySelector("button")?.focus();
              }
            }}
          >
            <button
              aria-expanded={opened === i}
              aria-controls={"value" + i}
              onClick={() => set(opened === i ? null : i)}
            >
              <b aria-hidden>{opened === i ? "−" : "+"}</b>
              {name}
            </button>
            <div id={"value" + i} className="value">
              <Link href={"/dashboard/" + path}>{value} ↗</Link>
            </div>
          </div>
        ))}
      </section>
      <section id="scene4" className="beat">
        <div className="cred surface">
          <small>Financial intelligence</small>
          <p>Evidence-backed clarity for every financial decision.</p>
        </div>
        <article className="glass surface">
          <div>Cash available</div>
          <span className="mono">Demo · 12 months</span>
          <div className="number" aria-label="Sample cash available $82,420">
            <span aria-hidden>$82,420</span>
          </div>
          <svg
            viewBox="0 0 220 70"
            aria-label="Illustrative cash trend over 12 months"
            role="img"
          >
            <polyline
              pathLength="1"
              points="0,60 30,55 60,57 90,44 120,46 150,30 180,24 214,10"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
            />
          </svg>
          <span className="mono">Q1 · Q2 · Q3 · Q4</span>
        </article>
        <div className="features surface">
          {features.map(([name, path], i) => (
            <Link key={path} href={"/dashboard/" + path}>
              0{i + 1}　{name} →
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

const products = [
  [
    BookOpen,
    "Financial Core",
    "Transactions, ledger and reporting",
    "+28.6%",
    "Transaction volume",
    "+17.9%",
    "Operating revenue",
    "transactions",
  ],
  [
    Files,
    "Knowledge Engine",
    "Documents, policies and insights",
    "12,840",
    "Indexed documents",
    "+46.3%",
    "Search usage growth",
    "documents",
  ],
  [
    Sparkle,
    "AI Intelligence",
    "Evidence-backed answers and analysis",
    "96.7%",
    "Answer accuracy",
    "+62.1%",
    "AI usage growth",
    "assistant",
  ],
] as const;
const statements = [
  [
    [
      Files,
      "Turn fragmented financial records into clear, actionable insights.",
    ],
    [
      BookOpen,
      "Verify every financial calculation against the authoritative ledger.",
    ],
    [Search, "Find relevant evidence across authorized financial documents."],
    [
      ChartLine,
      "Understand cash flow and budget variances with greater clarity.",
    ],
  ],
  [
    [
      Sparkle,
      "Ask financial questions and receive answers backed by source citations.",
    ],
    [
      ChartLine,
      "Reduce manual reporting work with automated financial analysis.",
    ],
    [
      ShieldCheck,
      "Keep sensitive financial information protected by role-based access.",
    ],
    [
      SquareCheck,
      "Maintain accountability through human approvals and auditable records.",
    ],
  ],
] as const;
function Growth({ i }: { i: number }) {
  const points =
    i === 0
      ? "12,108 65,89 118,93 171,65 224,54 277,30"
      : "12,110 65,91 118,75 171,48 224,43 277,25";
  return (
    <svg
      viewBox="0 0 290 145"
      role="img"
      aria-label="Illustrative growth trend"
    >
      <path
        d="M0 30H290 M0 65H290 M0 100H290 M0 130H290"
        stroke="var(--edge)"
      />
      {i === 1 ? (
        [45, 56, 70, 83, 98, 120].map((h, j) => (
          <rect
            key={h}
            x={15 + j * 46}
            y={130 - h}
            width="27"
            height={h}
            rx="5"
            fill="currentColor"
            style={{ transitionDelay: j * 80 + "ms" }}
          />
        ))
      ) : (
        <>
          <polygon
            points={"12,130 " + points + " 277,130"}
            fill="currentColor"
            opacity=".12"
          />
          <polyline
            pathLength="1"
            points={points}
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}

export function Solutions() {
  const [paused, pause] = useState(false);
  return (
    <section id="scene5">
      <small>Our solutions · Demo</small>
      <h2>Your System Growth at a Glance</h2>
      <p>
        Explore illustrative financial performance, knowledge usage and AI
        effectiveness.
      </p>
      <div className="growths">
        {products.map(([Icon, title, desc, a, label, b, other, path], i) => (
          <article
            className="growth panel"
            key={title}
            style={{ transitionDelay: i * 150 + "ms,0ms" }}
          >
            <div className="row">
              <Icon />
              <div>
                <h3>
                  <Link href={"/dashboard/" + path}>{title} ↗</Link>
                </h3>
                <p>{desc}</p>
              </div>
            </div>
            <div className="metrics">
              {[
                [a, label],
                [b, other],
              ].map(([value, name]) => (
                <div key={name}>
                  <strong data-value={value}>{value}</strong>
                  <p>{name}</p>
                </div>
              ))}
            </div>
            <div className="plot">
              <span>↑ {b}</span>
              <Growth i={i} />
              <div className="months">
                {["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
            <p className="mono">Illustrative demo data</p>
          </article>
        ))}
      </div>
      <div className="stats">
        {[
          ["15", "Interfaces"],
          ["4", "User roles"],
          ["60", "Evaluation cases"],
          ["3", "Core engines"],
        ].map(([value, name]) => (
          <div key={name}>
            <strong data-value={value}>{value}</strong>
            <div className="mono">{name}</div>
          </div>
        ))}
      </div>
      <p>Illustrative prototype metrics only. No live banking connection.</p>
      <div className={"ticker " + (paused ? "paused" : "")}>
        <button
          aria-label={paused ? "Play statements" : "Pause statements"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        {statements.map((row, i) => (
          <div key={i} className="track">
            {[0, 1].map((copy) => (
              <div aria-hidden={copy === 1} key={copy}>
                {row.map(([Icon, text]) => (
                  <span key={text}>
                    <Icon />
                    {text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <Link className="primary" href="/login">
        Sign in to demo ↗
      </Link>
    </section>
  );
}
