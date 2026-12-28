"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOut, PanelLeft } from "lucide-react";
import { Brand, Theme } from "../ui";
import { pages, groups, url } from "./navigation";
import "./dashboard.css";
export default function Dashboard({ children }: { children: React.ReactNode }) {
  const [open, toggle] = useState(false);
  const path = usePathname();
  const current = pages.findIndex((_, i) => url(i) === path);
  const { name, icon: Icon } = pages[current] || pages[0];
  function closeMobile() {
    if (window.matchMedia("(max-width: 760px)").matches) toggle(false);
  }
  const trigger = (
    <button
      aria-label="Toggle sidebar"
      aria-expanded={open}
      onClick={() => toggle(!open)}
    >
      <PanelLeft />
    </button>
  );
  return (
    <div className={"shell " + (open ? "expanded" : "")}>
      <header>
        <div className="row">
          {trigger}
          <Brand />
        </div>
        <nav aria-label="Sections">
          {groups.map(([label, start], i) => {
            const Mark = pages[start].icon;
            return (
              <Link
                href={url(start)}
                aria-current={
                  current >= start &&
                  current < (groups[i + 1]?.[1] ?? pages.length)
                    ? "true"
                    : undefined
                }
                key={label}
                onClick={closeMobile}
              >
                <Mark />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="row">
          <Theme />
          <Link href="/">
            <LogOut />
            Exit
          </Link>
        </div>
      </header>
      {open && (
        <button
          className="shade"
          aria-label="Close sidebar"
          onClick={() => toggle(false)}
        />
      )}
      <nav className="rail" aria-label="Workspace">
        {trigger}
        {groups.map(([section, start], i) => (
          <div key={section}>
            {pages
              .slice(start, groups[i + 1]?.[1])
              .map(({ name, icon: Mark }, j) => (
                <Link
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-current={start + j === current ? "page" : undefined}
                  href={url(start + j)}
                  onClick={closeMobile}
                >
                  <Mark />
                  <span>{name}</span>
                </Link>
              ))}
          </div>
        ))}
      </nav>
      <main className="workspace">
        <h1>
          <Icon />
          {name}
        </h1>
        <p>FinSight workspace · Illustrative prototype data</p>
        {children}
      </main>
    </div>
  );
}
