import {
  ArrowRightLeft,
  Clock,
  ChartLine,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";
import { Trend, Mix } from "../charts";
export function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <article className="panel">
      <h2>
        {Icon && <Icon />}
        {title}
      </h2>
      {children}
    </article>
  );
}
export function Table({
  headers,
  rows,
  onSelect,
}: {
  headers: string[];
  rows: string[][];
  onSelect?: (row: string[]) => void;
}) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {headers.map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((x, j) => (
                <td key={j}>
                  {!j && onSelect ? (
                    <button onClick={() => onSelect(row)}>{x}</button>
                  ) : (
                    x
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>No matching records. Try another search.</p>}
    </div>
  );
}
export function Overview() {
  return (
    <div className="grid overview">
      <Panel title="Cash available" icon={ArrowRightLeft}>
        <div className="metric">$82,420</div>
        <div className="mono">Operating accounts</div>
        <Trend />
      </Panel>
      <Panel title="Cash flow overview" icon={ArrowRightLeft}>
        <div className="metric">$34,950</div>
        <div className="mono">Net inflows · Sample period</div>
        <Trend />
      </Panel>
      <Panel title="Recent activity" icon={Clock}>
        <Table
          headers={["Activity", "Status"]}
          rows={[
            ["Journal posted", "Completed"],
            ["Invoice review", "Pending"],
            ["Document indexed", "Ready"],
          ]}
        />
      </Panel>
      <Panel title="Expense mix" icon={ChartLine}>
        <Mix />
      </Panel>
      <Panel title="Expense trend" icon={LayoutGrid}>
        <Trend bars />
        <div className="mono">Illustrative monthly trend</div>
      </Panel>
    </div>
  );
}
export function Progress({
  title,
  labels,
  values,
}: {
  title: string;
  labels: string[];
  values: number[];
}) {
  return (
    <Panel title={title}>
      {labels.map((x, i) => (
        <div className="progress" key={x}>
          {x}
          <span>{values[i]}%</span>
          <progress max="100" value={values[i]} aria-label={x} />
        </div>
      ))}
    </Panel>
  );
}
