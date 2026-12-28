import Link from "next/link";
import { Trend } from "./charts";
import { BookOpen, Files, Sparkle } from "lucide-react";
const products = [
  {
    icon: BookOpen,
    title: "Financial Core",
    description: "Transactions, ledger and reporting",
    amount: "+28.6%",
    label: "Transaction volume",
    path: "transactions",
  },
  {
    icon: Files,
    title: "Knowledge Engine",
    description: "Documents, policies and insights",
    amount: "12,840",
    label: "Indexed documents",
    path: "documents",
  },
  {
    icon: Sparkle,
    title: "AI Intelligence",
    description: "Evidence-backed answers and analysis",
    amount: "96.7%",
    label: "Answer accuracy",
    path: "assistant",
  },
];
export default function Story() {
  return (
    <>
      <section className="story" id="scene2">
        <small>Our vision</small>
        <h2>From Data Chaos to Evidence-Backed, Actionable Insights</h2>
        <p>Financial intelligence built for confident decisions.</p>
        <Link href="#scene3" className="primary">
          Explore the technology ↓
        </Link>
      </section>
      <section className="story" id="scene3">
        <small>Intelligence · Synthetic demo</small>
        <h2>Financial clarity, built into every decision.</h2>
        <p>
          Our financial intelligence connects complex records with supporting
          evidence so you can make informed decisions.
        </p>
        <div className="grid">
          {[
            "Cash balance · $82,420",
            "Net inflows · $34,950",
            "Open reviews · 6",
            "Evidence · 5 sources",
          ].map((x, i) => (
            <Link
              className="panel"
              key={x}
              href={
                "/dashboard/" + ["ledger", "budgets", "approvals", "search"][i]
              }
            >
              + {x}
            </Link>
          ))}
        </div>
      </section>
      <section className="story" id="scene4">
        <small>Financial intelligence · Demo</small>
        <h2>Evidence-backed clarity for every financial decision.</h2>
        <div className="grid">
          <article className="panel">
            <p>Cash available</p>
            <div className="metric">$82,420</div>
            <Trend />
          </article>
          <div style={{ display: "grid", gap: 8 }}>
            {[
              "Verified financial ledger",
              "Intelligent document retrieval",
              "Evidence-backed AI answers",
              "Auditable approvals",
              "Secure access controls",
            ].map((x, i) => (
              <Link
                className="panel"
                key={x}
                href={
                  "/dashboard/" +
                  ["ledger", "search", "assistant", "approvals", "users"][i]
                }
              >
                0{i + 1}　{x} →
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="story" id="scene5">
        <small>Our solutions · Demo</small>
        <h2>Your System Growth at a Glance</h2>
        <div className="grid three">
          {products.map(
            ({ icon: Icon, title, description, amount, label, path }, i) => (
              <article className="panel" key={title}>
                <h2 style={{ fontSize: "1.35rem" }}>
                  <Icon />
                  <Link href={"/dashboard/" + path}>{title} ↗</Link>
                </h2>
                <p>{description}</p>
                <br />
                <div className="metric">{amount}</div>
                <p>{label}</p>
                <Trend bars={i === 1} />
              </article>
            ),
          )}
        </div>
        <p>Illustrative prototype metrics only. No live banking connection.</p>
        <Link className="primary" href="/login">
          Sign in to demo ↗
        </Link>
      </section>
    </>
  );
}
