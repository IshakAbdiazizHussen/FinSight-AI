"use client";
import { Moon, Sun, Hexagon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
export function Brand() {
  return (
    <Link className="brand" href="/">
      <Hexagon />
      FinSight AI
    </Link>
  );
}
export function Theme() {
  const [light, set] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("appearance") === "light";
    document.documentElement.classList.toggle("light", saved);
    if (saved) requestAnimationFrame(() => set(true));
  }, []);
  return (
    <button
      aria-label="Light theme"
      aria-pressed={light}
      onClick={() => {
        document.documentElement.classList.toggle("light", !light);
        localStorage.setItem("appearance", light ? "dark" : "light");
        set(!light);
      }}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
