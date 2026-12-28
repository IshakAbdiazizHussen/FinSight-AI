"use client";
import { useState, useEffect, useRef } from "react";
import { Send, Sparkle } from "lucide-react";
import Link from "next/link";
import { Panel } from "./widgets";
import { Mix, Trend } from "../charts";
const prompts = [
  "What is our cash balance?",
  "How much budget remains?",
  "What needs approval?",
  "Show revenue and expenses",
  "Draw an expense pie chart",
  "Graph cash flow",
];
function answer(question: string) {
  if (/budget|variance/i.test(question))
    return {
      text: "$6,000 remains from a $40,000 budget. Operations has $2,500 left, supplies $550 and technology $2,950.",
      source: "Budget monitoring",
      path: "budgets",
    };
  if (/approv|review/i.test(question))
    return {
      text: "JE-003 is waiting for an invoice for $450 in office supplies. DOC-012 also awaits review.",
      source: "Approval queue",
      path: "approvals",
    };
  if (/revenue|income/i.test(question))
    return {
      text: "November revenue reached $110,000 against $75,000 in expenses. Figures are in thousands of USD.",
      visual: <Trend report />,
      source: "Revenue & expense trend",
      path: "reports",
    };
  if (/expense|pie|mix/i.test(question))
    return {
      text: "Operations accounts for the largest share of spending.",
      visual: <Mix />,
      source: "Expense breakdown",
      path: "reports",
    };
  if (/cash|balance|inflow/i.test(question))
    return {
      text: "Operating cash is $82,420. The sample period recorded net inflows of $34,950.",
      visual: <Trend />,
      source: "Operating cash ledger",
      path: "ledger",
    };
  return {
    text: "There is not enough evidence in this demo to answer that. Try a suggested question.",
  };
}
export default function Assistant() {
  const [query, set] = useState("");
  const [pending, wait] = useState("");
  const [history, save] = useState<string[]>([]);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(() => {
      save((old) => [...old, pending]);
      wait("");
    }, 1200);
    return () => clearTimeout(id);
  }, [pending]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history, pending]);
  function ask(q: string) {
    if (!pending && q.trim()) {
      wait(q.trim());
      set("");
    }
  }
  return (
    <div className="grid chat">
      <Panel title="FinSight conversation" icon={Sparkle}>
        <p>Demo · Simulated AI answers from synthetic data</p>
        <div className="log" aria-live="polite" ref={log}>
          {!history.length && !pending && (
            <p>Ask about cash flow, spending or reviews.</p>
          )}
          {history.map((q, i) => {
            const a = answer(q);
            return (
              <div key={i}>
                <b>{q}</b>
                <p>{a.text}</p>
                {a.path && (
                  <Link href={"/dashboard/" + a.path}>{a.source} ↗</Link>
                )}
              </div>
            );
          })}
          {pending && (
            <div>
              <b>{pending}</b>
              <p role="status">Thinking...</p>
            </div>
          )}
        </div>
        <div className="row prompts">
          {prompts.map((q) => (
            <button key={q} disabled={!!pending} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            ask(query);
          }}
        >
          <input
            maxLength={400}
            value={query}
            onChange={(e) => set(e.target.value)}
            aria-label="Question"
            placeholder="Ask FinSight AI…"
          />
          <button
            disabled={!!pending || !query.trim()}
            className="primary"
            aria-label="Send"
          >
            <Send />
          </button>
        </form>
      </Panel>
      <Panel title="Visual answer">
        {pending ? (
          <p>Preparing answer…</p>
        ) : history.length ? (
          <Visual question={history[history.length - 1]} />
        ) : (
          <>
            <p>Cash available · Sample</p>
            <div className="metric">$82,420</div>
            <Trend />
          </>
        )}
      </Panel>
    </div>
  );
}
function Visual({ question }: { question: string }) {
  const a = answer(question);
  return (
    <>
      <p>{a.source}</p>
      {a.visual ?? <h2>{a.text}</h2>}
    </>
  );
}
