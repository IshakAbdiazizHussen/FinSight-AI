"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { LogOut, PanelLeft } from "lucide-react";
import { Brand, Theme } from "../ui";
import { pages, groups, url } from "./navigation";

export default function Dashboard({ children }: { children: React.ReactNode }) {
  const [open, toggle] = useState(false);
  const rail = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement>(null);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const mobile = matchMedia("(max-width: 760px)");
    const drawer = rail.current!,
      header = opener.current!,
      workspace = main.current!;
    const button = header.querySelector("button")!;
    const first = drawer.querySelector("button")!;
    const links = drawer.querySelectorAll("a");
    const last = links[links.length - 1];
    function sync() {
      header.inert = workspace.inert = mobile.matches;
      if (mobile.matches) first.focus();
    }
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        toggle(false);
        return;
      }
      if (!mobile.matches || e.key !== "Tab") return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    sync();
    mobile.addEventListener("change", sync);
    document.addEventListener("keydown", keyboard);
    return () => {
      mobile.removeEventListener("change", sync);
      document.removeEventListener("keydown", keyboard);
      header.inert = workspace.inert = false;
      if (mobile.matches) button.focus();
    };
  }, [open]);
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
      <header ref={opener}>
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
          tabIndex={-1}
          aria-label="Close sidebar"
          onClick={() => toggle(false)}
        />
      )}
      <nav ref={rail} className="rail" aria-label="Workspace">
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
      <main ref={main} className="workspace">
        <h1>
          <Icon />
          {name}
        </h1>
        <p>FinSight workspace · Demo · Synthetic financial data</p>
        {children}
      </main>
    </div>
  );
}
