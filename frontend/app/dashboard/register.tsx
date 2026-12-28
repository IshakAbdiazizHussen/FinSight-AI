"use client";
import { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import sample from "./sample.json";
import { Panel, Table, Progress } from "./widgets";
import { Mix, Trend } from "../charts";
import { url } from "./navigation";

function Analytics({ page }: { page: number }) {
  switch (page) {
    case 2:
      return (
        <div className="grid">
          <Panel title="Balance sheet composition">
            <Mix assets />
          </Panel>
          <Panel title="Trial balance control">
            <div className="metric">$97,020 = $97,020</div>
            <p>Debits equal credits · Balanced</p>
          </Panel>
        </div>
      );
    case 3:
      return (
        <div className="grid">
          <Panel title="Cash flow trend">
            <Trend />
          </Panel>
          <Progress
            title="Budget utilization"
            labels={["Operations", "Supplies", "Technology"]}
            values={[92, 86, 51]}
          />
        </div>
      );
    case 4:
      return (
        <div className="grid">
          <Progress
            title="Receivable aging"
            labels={["Current", "1–30 days", "31+ days"]}
            values={[66, 34, 0]}
          />
          <Panel title="Upcoming settlements">
            <Table
              headers={["Invoice", "Due", "Amount"]}
              rows={[
                ["NS-019", "Dec 5", "$8,650"],
                ["AT-104", "Dec 10", "$9,600"],
                ["HS-021", "Dec 15", "$5,000"],
              ]}
            />
          </Panel>
        </div>
      );
    case 5:
      return (
        <div className="grid">
          <Progress
            title="Indexing pipeline"
            labels={["Text extraction", "Embedding", "Validation"]}
            values={[100, 95, 95]}
          />
          <Panel title="Evidence library">
            <p>
              Search indexed policies and handbook passages. Invoice 001 is
              waiting for review.
            </p>
            <Link href="/dashboard/search">Search evidence →</Link>
          </Panel>
        </div>
      );
    case 6:
      return (
        <Panel title="Related sources">
          <Link href="/dashboard/documents">Expense policy.pdf · Page 2 ↗</Link>
          <Link href="/dashboard/documents">
            Finance handbook.pdf · Pages 8 and 12 ↗
          </Link>
        </Panel>
      );
    case 8:
      return (
        <div className="grid three">
          {[
            "JE-003 requires invoice evidence.",
            "Operations has $2,500 remaining.",
            "Inspect repeated references on JE-004.",
          ].map((x, i) => (
            <Panel
              key={x}
              title={["High priority", "Budget monitor", "Duplicate check"][i]}
            >
              <p>{x}</p>
              <Link href={url([10, 3, 1][i])}>Inspect evidence →</Link>
            </Panel>
          ))}
        </div>
      );
    case 9:
      return (
        <div className="grid">
          <Panel title="Revenue & expense trend">
            <Trend report />
            <p>Revenue in mint · Expenses in teal · USD thousands</p>
          </Panel>
          <Panel title="Expense breakdown">
            <Mix />
          </Panel>
        </div>
      );
    case 10:
      return (
        <Panel title="Decision requirements">
          <p>
            Verify supporting evidence, confirm the journal balances, then
            record a reviewer decision. JE-003 is missing its invoice.
          </p>
        </Panel>
      );
    case 11:
      return (
        <Panel title="Activity timeline">
          {sample[10].rows.map(([time, user, event, ref]) => (
            <div className="event" key={time}>
              <b>{time}</b>
              <div>
                {event}
                <p>
                  {user} · {ref}
                </p>
              </div>
            </div>
          ))}
        </Panel>
      );
    case 12:
      return (
        <Panel title="Permission matrix">
          <Table
            headers={["Role", "Read", "Draft", "Approve", "Admin"]}
            rows={[
              "Administrator",
              "Finance officer",
              "Analyst",
              "Reviewer",
            ].map((name, i) => [
              name,
              "Yes",
              i === 1 ? "Yes" : "—",
              i === 3 ? "Yes" : "—",
              i === 0 ? "Yes" : "—",
            ])}
          />
        </Panel>
      );
    case 13:
      return (
        <Progress
          title="Import validation"
          labels={["Schema checks", "Mapping readiness", "Access metadata"]}
          values={[100, 67, 100]}
        />
      );
    case 14:
      return (
        <div className="grid">
          <Panel title="AI safety">
            <p>
              Read-only tools and role-scoped retrieval. Each answer needs
              evidence.
            </p>
            <Link href="/dashboard/assistant">Try the demo assistant →</Link>
          </Panel>
          <Panel title="Change control">
            <p>Policy changes require authorized review.</p>
            <Link href="/dashboard/audit">View audit trail →</Link>
          </Panel>
        </div>
      );
    default:
      return null;
  }
}
function csv(rows: string[][]) {
  return (
    "data:text/csv;charset=utf-8," +
    encodeURIComponent(
      rows
        .map((row, index) =>
          [
            ...row,
            index === 0 ? "Data source" : "FinSight demo - synthetic data",
          ]
            .map((cell) => '"' + cell.replaceAll('"', '""') + '"')
            .join(","),
        )
        .join("\r\n"),
    )
  );
}
export default function Register({ page }: { page: number }) {
  const { metrics, title, headers, rows } = sample[page - 1];
  const [query, search] = useState("");
  const [picked, pick] = useState(0);
  const [statuses, update] = useState<Record<number, string>>({});
  const items = rows.map((r, i) =>
    statuses[i] ? [...r.slice(0, -1), statuses[i]] : r,
  );
  const results = items.filter((r) =>
    r.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const row = results.includes(items[picked]) ? items[picked] : results[0];
  const selected = items.indexOf(row);
  const change = (status: string) =>
    update({ ...statuses, [selected]: status });
  const preview = [
    sample[1],
    {
      headers: ["November cash flow", "USD"],
      rows: [
        ["Opening balance", "$47,470"],
        ["Net inflow", "$34,950"],
        ["Closing balance", "$82,420"],
      ],
    },
    sample[2],
    sample[10],
  ][selected];
  const related = [0, 0, 0, 0, 0, 6, 5, 0, 1, 0, 1, 1, 14, 5, 12][page];
  return (
    <div className="stack">
      <div className="grid three">
        {metrics.map((x) => {
          const [label, value] = x.split(" · ");
          return (
            <div className="panel" key={x}>
              <div className="mono">{label}</div>
              <h3>{value}</h3>
            </div>
          );
        })}
      </div>
      {[2, 3, 8, 9, 11].includes(page) && <Analytics page={page} />}
      <Panel title={title}>
        <div className="row actions">
          <input
            aria-label={"Search " + title}
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder={
              page === 6 ? "Filter evidence by keyword" : "Search records"
            }
          />
          <a
            download={"FinSight-demo-" + title + ".csv"}
            href={csv([headers, ...results])}
          >
            <Download />
            Export CSV
          </a>
        </div>
        <Table
          headers={headers}
          rows={results}
          onSelect={(r) => pick(items.indexOf(r))}
        />
      </Panel>
      {results.includes(row) && (
        <Panel
          title={
            page === 1
              ? "Journal inspection"
              : page === 9
                ? "Report preview"
                : page === 6
                  ? "Citation"
                  : "Record details"
          }
        >
          <div className="actions row">
            {row.map((x, i) => (
              <div key={headers[i]}>
                <p>{headers[i]}</p>
                {x}
              </div>
            ))}
          </div>
          {page === 1 && (
            <Table
              headers={["Account", "Debit", "Credit"]}
              rows={[
                [
                  [
                    "Operating cash",
                    "Payables",
                    "Office supplies",
                    "Receivables",
                  ][selected],
                  row[3].replace("−", ""),
                  "—",
                ],
                [
                  [
                    "Service revenue",
                    "Operating cash",
                    "Payables",
                    "Service revenue",
                  ][selected],
                  "—",
                  row[3].replace("−", ""),
                ],
              ]}
            />
          )}
          {page === 9 && (
            <>
              <Table headers={preview.headers} rows={preview.rows} />
              <a
                download={"FinSight-demo-" + row[0] + ".csv"}
                href={csv([preview.headers, ...preview.rows])}
              >
                Download {row[0]} ↓
              </a>
            </>
          )}
          {page === 6 && (
            <p>
              “{row[0]}” — {row[1]}, p. {row[2]}
            </p>
          )}
          {[1, 8, 10, 13].includes(page) && (
            <p className="notice">
              Demo only · Actions change this preview locally. No records,
              approvals or payments are sent or saved.
            </p>
          )}
          <div className="row actions">
            {page === 1 && row[4] === "Draft" && (
              <button onClick={() => change("Pending")}>Submit draft</button>
            )}
            {page === 8 && row[3] !== "Reviewed" && (
              <button onClick={() => change("Reviewed")}>Mark reviewed</button>
            )}
            {page === 10 && row[3] === "Pending" && (
              <>
                {selected !== 0 && (
                  <button onClick={() => change("Approved")}>
                    Approve preview
                  </button>
                )}
                <button onClick={() => change("Changes requested")}>
                  Request changes
                </button>
              </>
            )}
            {page === 13 && row[3] === "Pending" && (
              <button onClick={() => change("Mapping required")}>
                Validate preview
              </button>
            )}
            {page === 5 && (
              <p>
                {
                  [
                    "Expenses above $500 require approval.",
                    "Awaiting verification of the supplier invoice.",
                    "Retain supporting invoices and review monthly budget variance.",
                  ][selected]
                }
              </p>
            )}
            {related > 0 && (
              <Link href={url(related)}>Open related records →</Link>
            )}
          </div>
          {statuses[selected] && (
            <p role="status">Simulated result · {statuses[selected]}</p>
          )}
        </Panel>
      )}
      {![2, 3, 8, 9, 11].includes(page) && <Analytics page={page} />}
    </div>
  );
}
