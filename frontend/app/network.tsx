"use client";
import { useEffect, useRef } from "react";

// Light-mode canvas follows the supplied prototype's density and connection radius.
export default function Network() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function restart() {
      cancelAnimationFrame(frame);
      if (!document.documentElement.classList.contains("light")) return;
      const w = innerWidth,
        h = innerHeight,
        d = Math.min(devicePixelRatio, 2);
      canvas.width = w * d;
      canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const points = Array.from(
        { length: Math.min(95, Math.max(35, Math.floor((w * h) / 14000))) },
        () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.38,
          vy: (Math.random() - 0.5) * 0.32,
          r: 1 + Math.random() * 2,
        }),
      );
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        points.forEach((a, i) => {
          if (!motion.matches) {
            a.x = (a.x + a.vx + w) % w;
            a.y = (a.y + a.vy + h) % h;
          }
          for (let j = i + 1; j < points.length; j++) {
            const b = points[j],
              dx = a.x - b.x,
              dy = a.y - b.y,
              squared = dx * dx + dy * dy;
            if (squared >= 170 * 170) continue;
            const distance = Math.sqrt(squared);
            ctx.strokeStyle =
              "rgba(26,130,119," + (1 - distance / 170) * 0.22 + ")";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
          ctx.fillStyle = "rgba(26,130,119,.45)";
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
        });
        if (!motion.matches) frame = requestAnimationFrame(draw);
      };
      draw();
    }
    const observer = new MutationObserver(restart);
    observer.observe(document.documentElement, { attributeFilter: ["class"] });
    window.addEventListener("resize", restart);
    motion.addEventListener("change", restart);
    restart();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", restart);
      motion.removeEventListener("change", restart);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="network" />;
}
