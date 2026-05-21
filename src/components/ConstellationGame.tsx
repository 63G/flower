"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { Choice } from "@/config/experience";
import { pulseHaptic } from "@/lib/haptics";

type Props = {
  palette: Choice["palette"];
  onComplete: () => void;
  onPing: () => void;
};

const stars = [
  { x: 50, y: 22 },
  { x: 66, y: 34 },
  { x: 72, y: 54 },
  { x: 58, y: 70 },
  { x: 39, y: 69 },
  { x: 26, y: 53 },
  { x: 31, y: 33 },
  { x: 50, y: 43 }
];

export function ConstellationGame({ palette, onComplete, onPing }: Props) {
  const [selected, setSelected] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const lines = useMemo(() => {
    return selected.slice(1).map((id, index) => [selected[index], id]);
  }, [selected]);

  const select = (index: number) => {
    if (done || selected.includes(index)) return;
    const next = [...selected, index];
    setSelected(next);
    onPing();
    pulseHaptic(10);
    if (next.length === stars.length) {
      setDone(true);
      pulseHaptic([18, 40, 28]);
      window.setTimeout(onComplete, 1300);
    }
  };

  return (
    <div className="absolute inset-x-0 top-[12%] z-30 mx-auto h-[46vh] max-h-[420px] min-h-[310px] w-full max-w-[760px] px-5">
      <motion.p
        className="mx-auto mb-4 max-w-lg text-center font-serif text-2xl text-amber-50/88 sm:text-3xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Draw what the night has been hiding.
      </motion.p>
      <div className="relative h-full w-full">
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <filter id="lineGlow">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {lines.map(([from, to], index) => (
            <motion.line
              key={`${from}-${to}`}
              x1={stars[from].x}
              y1={stars[from].y}
              x2={stars[to].x}
              y2={stars[to].y}
              stroke={palette.bloom}
              strokeWidth="0.75"
              strokeLinecap="round"
              filter="url(#lineGlow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.86 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: index * 0.02 }}
            />
          ))}
          {done &&
            Array.from({ length: 8 }).map((_, index) => (
              <motion.path
                key={index}
                d="M50 48 C42 34 45 20 50 12 C55 20 58 34 50 48"
                fill={palette.bloom}
                opacity=".2"
                style={{ transformOrigin: "50px 48px" }}
                initial={{ scale: 0, rotate: index * 45 }}
                animate={{ scale: 1.25, rotate: index * 45 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              />
            ))}
        </svg>

        {stars.map((star, index) => {
          const active = selected.includes(index);
          return (
            <button
              key={index}
              type="button"
              aria-label={`Connect star ${index + 1}`}
              onClick={() => select(index)}
              className="absolute grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
            >
              <motion.span
                className="block rounded-full"
                style={{ background: active ? palette.bloom : "#fff5d7", boxShadow: `0 0 24px ${active ? palette.bloom : "#fff3c2"}` }}
                animate={{
                  width: active ? 13 : [7, 10, 7],
                  height: active ? 13 : [7, 10, 7],
                  opacity: active ? 1 : [0.56, 1, 0.56]
                }}
                transition={{ duration: 1.8, repeat: active ? 0 : Infinity, delay: index * 0.14 }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
