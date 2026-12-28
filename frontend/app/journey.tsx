"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const segment = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const stops = [0, 0.28, 0.56, 0.94];
function layer(el: HTMLElement, alpha: number) {
  const hidden = alpha <= 0.001;
  el.style.opacity = String(alpha);
  el.style.visibility = hidden ? "hidden" : "visible";
  if (el.inert !== hidden) el.inert = hidden;
}

function install(root: HTMLElement) {
  const one = (q: string) => root.querySelector<HTMLElement>(q)!;
  const all = (q: string) => Array.from(root.querySelectorAll<HTMLElement>(q));
  const story = one("#story"),
    stage = one(".stage"),
    camera = one(".camera"),
    headline = one(".headline");
  const [vision, intelligence, analytics] = all(".beat");
  const words = all(".vision .word"),
    explanation = all(".account .word"),
    spots = all(".spot");
  const glass = one(".glass"),
    number = one(".number span"),
    spark = one(".glass polyline"),
    features = all(".features a");
  const tokens = all(".coin"),
    captions = all(".caption,.hint,.proof"),
    meter = one(".meter i");
  const links = all("aside a"),
    solutions = one("#scene5");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover:hover) and (pointer:fine)");
  let progress = 0,
    goal = 0,
    x = 0,
    y = 0,
    mx = 0,
    my = 0,
    frame = 0,
    last = 0,
    active = -1,
    range = 1,
    zoom = 0.65;
  const money = new Intl.NumberFormat("en-US");
  // Include both endpoints so jumps and reverse scrolling paint the final state.
  let previous = -1;
  function paint(p: number) {
    const first = previous < 0;
    const low = Math.min(previous, p),
      high = Math.max(previous, p);
    const changed = previous !== p;
    previous = p;
    const v = ease(segment(p, 0.05, 0.7)),
      h = segment(p, 0.02, 0.1),
      f = segment(p, 0.02, 0.2);
    camera.style.transform =
      "translate(" +
      -x * 20 +
      "px," +
      (-y * 14 - v * 35) +
      "px) scale(" +
      (1 + zoom * v) +
      ")";
    if (first || (changed && low < 0.2)) {
      layer(headline, 1 - h);
      headline.style.transform =
        "translateY(" + -80 * h + "px) scale(" + (1 + 0.12 * h) + ")";
      headline.style.filter =
        h > 0 && h < 1 ? "blur(" + h * 14 + "px)" : "none";
      captions.forEach((el) => layer(el, 1 - segment(p, 0.02, 0.08)));
      tokens.forEach((el, i) => {
        layer(el, 1 - f);
        el.style.transform =
          "translate(" +
          (i ? 70 : -21) * f +
          "vw," +
          (i ? 33 : -36) * f +
          "vh) scale(" +
          (1 + f * f * 2) +
          ")";
      });
    }
    if (first || (changed && high > 0.16 && low < 0.42)) {
      const vi = segment(p, 0.16, 0.27),
        vo = segment(p, 0.34, 0.42);
      layer(vision, vi * (1 - vo));
      if (vi > 0 && vo < 1)
        words.forEach((word, i) => {
          const k = clamp(vi * 1.6 - i * 0.08);
          word.style.opacity = String(k * (1 - vo));
          word.style.filter =
            k === 1 && !vo
              ? "none"
              : "blur(" + ((1 - k) * 12 + vo * 14) + "px)";
          word.style.transform =
            "translateY(" + ((1 - k) * 30 - vo * 60) + "px)";
        });
    }
    if (first || (changed && high > 0.45 && low < 0.68)) {
      const ai = segment(p, 0.45, 0.55),
        ao = segment(p, 0.63, 0.68);
      layer(intelligence, ai * (1 - ao));
      if (ai > 0 && ao < 1) {
        explanation.forEach((word, i) => {
          const k = clamp(ai * 2.2 - (i / explanation.length) * 1.2);
          word.style.opacity = String(0.15 + 0.85 * k);
          word.style.filter = k === 1 ? "none" : "blur(" + (1 - k) * 6 + "px)";
        });
        spots.forEach((spot, i) => {
          const amount =
            segment(p, 0.49 + i * 0.02, 0.53 + i * 0.02) * (1 - ao);
          spot.style.transform = "scale(" + amount + ")";
          spot.inert = amount < 0.1;
        });
      }
    }
    if (first || high > 0.72) {
      layer(analytics, segment(p, 0.72, 0.82));
      glass.style.transform =
        "perspective(1000px) translateY(" +
        (1 - ease(segment(p, 0.74, 0.86))) * 60 +
        "px) rotateY(" +
        x * 8 +
        "deg)";
      if (changed) {
        const value =
          "$" + money.format(Math.round(82420 * segment(p, 0.76, 0.9)));
        if (number.textContent !== value) number.textContent = value;
        spark.style.strokeDashoffset = String(1 - segment(p, 0.77, 0.92));
        features.forEach((row, i) => {
          const k = ease(segment(p, 0.76 + i * 0.025, 0.82 + i * 0.025));
          row.style.opacity = String(k);
          row.style.transform = "translateX(" + (1 - k) * 40 + "px)";
          row.inert = k < 0.1;
        });
      }
    }
    if (changed) meter.style.transform = "scaleX(" + p + ")";
  }
  function mark(index: number) {
    if (active === index) return;
    active = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
  }
  function tick(t: number) {
    frame = 0;
    const dt = last ? Math.min(64, t - last) : 16.7;
    last = t;
    progress += (goal - progress) * (1 - 0.86 ** (dt / 16.7));
    const follow = 1 - 0.94 ** (dt / 16.7);
    x += (mx - x) * follow;
    y += (my - y) * follow;
    if (Math.abs(goal - progress) < 0.0001) progress = goal;
    if (Math.abs(mx - x) + Math.abs(my - y) < 0.002) {
      x = mx;
      y = my;
    }
    // Finish geometry reads before changing styles or counter text.
    const inSolutions =
      solutions.getBoundingClientRect().top < innerHeight * 0.55;
    paint(progress);
    mark(
      inSolutions
        ? 4
        : progress < 0.16
          ? 0
          : progress < 0.435
            ? 1
            : progress < 0.7
              ? 2
              : 3,
    );
    if (goal !== progress || mx !== x || my !== y)
      frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const scenes = all("#scene1,#scene2,#scene3,#scene4,#scene5");
  function scroll() {
    if (reduced.matches) {
      mark(
        Math.max(
          0,
          scenes.filter(
            (s) => s.getBoundingClientRect().top < innerHeight * 0.5,
          ).length - 1,
        ),
      );
      return;
    }
    goal = clamp(-story.getBoundingClientRect().top / range);
    schedule();
  }
  function measure() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    range = Math.max(1, story.offsetHeight - stage.offsetHeight);
    zoom = innerWidth <= 680 ? 0.36 : innerWidth <= 950 ? 0.51 : 0.65;
    if (reduced.matches) {
      all("#story [style]").forEach((el) => {
        if (el.classList.contains("spot")) el.style.removeProperty("transform");
        else el.removeAttribute("style");
      });
      all("#story [inert]").forEach((el) => (el.inert = false));
      number.textContent = "$82,420";
      scroll();
    } else {
      scroll();
      progress = goal;
      previous = -1;
      paint(progress);
    }
  }
  function move(e: PointerEvent) {
    if (
      reduced.matches ||
      !pointer.matches ||
      e.pointerType === "touch" ||
      goal === 1
    )
      return;
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
    schedule();
  }
  function jump(i: number, instant = false) {
    if (reduced.matches || i === 4) {
      scenes[i].scrollIntoView({
        behavior: instant || reduced.matches ? "instant" : "smooth",
      });
      return;
    }
    window.scrollTo({
      top: scrollY + story.getBoundingClientRect().top + range * stops[i],
      behavior: instant ? "instant" : "smooth",
    });
  }
  function hash() {
    const i = scenes.findIndex((s) => "#" + s.id === location.hash);
    if (i >= 0) jump(i, true);
  }
  function click(e: MouseEvent) {
    const link = (e.target as Element).closest("a");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const i = scenes.findIndex((s) => "#" + s.id === link.getAttribute("href"));
    if (i < 0) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    jump(i);
  }
  const cleanup = animateSolutions(root, reduced);
  measure();
  hash();
  const resize = new ResizeObserver(measure);
  resize.observe(stage);
  reduced.addEventListener("change", measure);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("hashchange", hash);
  root.addEventListener("click", click);
  return () => {
    cleanup();
    resize.disconnect();
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", measure);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("hashchange", hash);
    root.removeEventListener("click", click);
  };
}

function animateSolutions(root: HTMLElement, reduced: MediaQueryList) {
  const frames = new Map<Element, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        const stats = target.classList.contains("stats");
        if (intersectionRatio < (stats ? 0.1 : 0.2)) continue;
        observer.unobserve(target);
        target.classList.add("revealed");
        const counters = Array.from(
          target.querySelectorAll<HTMLElement>("[data-value]"),
          (el) => {
            const raw = el.dataset.value!,
              decimals = raw.includes(".") ? 1 : 0;
            const format = new Intl.NumberFormat("en-US", {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            });
            const n = Number(raw.replace(/[^\d.]/g, ""));
            return (k: number) => {
              el.textContent =
                (raw.startsWith("+") ? "+" : "") +
                format.format(n * k) +
                (raw.endsWith("%") ? "%" : "");
            };
          },
        );
        const start = performance.now();
        function count(t: number) {
          const k = reduced.matches
            ? 1
            : ease(clamp((t - start) / (stats ? 1600 : 1500)));
          counters.forEach((update) => update(k));
          if (k < 1) frames.set(target, requestAnimationFrame(count));
          else frames.delete(target);
        }
        count(start);
      }
    },
    { threshold: [0.1, 0.2] },
  );
  const cards = root.querySelectorAll<HTMLElement>(".growth,.stats");
  function tilt(e: PointerEvent) {
    if (reduced.matches || e.pointerType === "touch") return;
    const el = e.currentTarget as HTMLElement,
      r = el.getBoundingClientRect();
    el.style.transform =
      "perspective(1000px) rotateY(" +
      ((e.clientX - r.left) / r.width - 0.5) * 5 +
      "deg) rotateX(" +
      (0.5 - (e.clientY - r.top) / r.height) * 5 +
      "deg) translateY(-5px)";
  }
  function reset(e: PointerEvent) {
    (e.currentTarget as HTMLElement).style.transform = "";
  }
  cards.forEach((card) => {
    observer.observe(card);
    if (card.classList.contains("growth")) {
      card.addEventListener("pointermove", tilt);
      card.addEventListener("pointerleave", reset);
    }
  });
  return () => {
    observer.disconnect();
    frames.forEach((id) => cancelAnimationFrame(id));
    cards.forEach((card) => {
      card.removeEventListener("pointermove", tilt);
      card.removeEventListener("pointerleave", reset);
    });
  };
}
export default function Journey({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => install(root.current!), []);
  return (
    <main className="home" ref={root}>
      {children}
    </main>
  );
}
