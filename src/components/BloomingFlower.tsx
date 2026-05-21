"use client";

import { motion } from "framer-motion";
import type { Choice } from "@/config/experience";
import type { Scene } from "@/types";

type Props = {
  scene: Scene;
  palette: Choice["palette"];
  onTouch?: () => void;
  interactive?: boolean;
  secret?: boolean;
};

export function BloomingFlower({ scene, palette, onTouch, interactive = false, secret = false }: Props) {
  const isBlooming = scene === "bloom" || scene === "reveal" || scene === "release";
  const isRelease = scene === "release";
  const dead = scene === "garden" || scene === "memory" || scene === "constellation";

  return (
    <div className="absolute left-1/2 top-[58%] z-20 h-[390px] w-[300px] -translate-x-1/2 -translate-y-1/2 sm:top-[59%] sm:h-[470px] sm:w-[370px]">
      <motion.button
        type="button"
        aria-label={interactive ? "Touch the flower" : "The waiting flower"}
        disabled={!interactive}
        onClick={onTouch}
        className="touch-callout h-full w-full bg-transparent p-0 disabled:cursor-default"
        animate={{
          rotateY: scene === "reveal" || scene === "release" ? -10 : 0,
          y: isBlooming ? -18 : 18,
          scale: isBlooming ? 1.06 : 0.94
        }}
        transition={{ duration: 2.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <svg viewBox="0 0 360 480" className="h-full w-full overflow-visible" role="img">
        <defs>
          <filter id="flowerGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0.95  0 1 0 0 0.74  0 0 1 0 0.62  0 0 0 .82 0"
            />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="petal" cx="48%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#fff8ec" />
            <stop offset="46%" stopColor={palette.bloom} />
            <stop offset="100%" stopColor={palette.accent} stopOpacity=".68" />
          </radialGradient>
          <linearGradient id="stem" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#a2c8a0" />
            <stop offset="100%" stopColor="#314d3e" />
          </linearGradient>
        </defs>

        <motion.ellipse
          cx="180"
          cy="435"
          rx="74"
          ry="16"
          fill={palette.accent}
          opacity={isBlooming ? 0.26 : 0.08}
          animate={{ rx: isBlooming ? 100 : 62, opacity: isRelease ? 0.44 : isBlooming ? 0.24 : 0.07 }}
          transition={{ duration: 2.2 }}
          filter="url(#flowerGlow)"
        />

        <motion.path
          d="M181 426 C176 350 178 290 181 223"
          fill="none"
          stroke={dead ? "#4e5147" : "url(#stem)"}
          strokeWidth="8"
          strokeLinecap="round"
          pathLength={isBlooming ? 1 : 0.62}
          initial={false}
          animate={{ pathLength: isBlooming ? 1 : 0.62, opacity: dead ? 0.55 : 1 }}
          transition={{ duration: 2.4, ease: "easeInOut" }}
        />

        {[
          "M179 335 C126 319 97 289 78 245 C128 243 164 268 182 321",
          "M183 360 C236 345 266 313 286 267 C231 270 198 298 182 346"
        ].map((d, index) => (
          <motion.path
            key={d}
            d={d}
            fill={dead ? "#31362e" : "#6b946f"}
            opacity={dead ? 0.48 : 0.86}
            initial={false}
            animate={{
              scale: isBlooming ? 1 : 0.62,
              rotate: isBlooming ? 0 : index === 0 ? 14 : -12,
              opacity: isBlooming ? 0.84 : 0.3
            }}
            style={{ transformOrigin: "180px 350px" }}
            transition={{ duration: 1.9, delay: 0.5 + index * 0.24, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}

        <g filter={isBlooming ? "url(#flowerGlow)" : undefined}>
          {Array.from({ length: secret ? 14 : 11 }).map((_, index) => {
            const angle = (360 / (secret ? 14 : 11)) * index;
            const delay = 0.95 + index * 0.08;
            return (
              <motion.path
                key={index}
                d="M180 218 C150 169 159 119 180 91 C202 119 211 169 180 218"
                fill={dead ? "#403944" : "url(#petal)"}
                opacity={dead ? 0.18 : 0.92}
                style={{ transformOrigin: "180px 218px" }}
                initial={false}
                animate={{
                  rotate: isBlooming ? angle : angle * 0.35,
                  scale: isBlooming ? 1 : 0.19,
                  y: isBlooming ? 0 : 68,
                  opacity: isBlooming ? 0.92 : 0.16
                }}
                transition={{ duration: 1.75, delay, ease: [0.16, 1, 0.3, 1] }}
              />
            );
          })}
          <motion.circle
            cx="180"
            cy="218"
            r={isBlooming ? 22 : 9}
            fill={dead ? "#514235" : "#ffe6b8"}
            animate={{
              r: isBlooming ? [18, 24, 20] : 9,
              opacity: isBlooming ? 1 : 0.45
            }}
            transition={{ duration: 2.2, repeat: isBlooming ? Infinity : 0, repeatType: "mirror" }}
          />
        </g>

        {isRelease &&
          Array.from({ length: 22 }).map((_, index) => (
            <motion.ellipse
              key={index}
              cx="180"
              cy="218"
              rx="7"
              ry="14"
              fill={palette.bloom}
              initial={{ x: 0, y: 0, rotate: index * 17, opacity: 0.95, scale: 0.6 }}
              animate={{
                x: Math.cos(index * 1.7) * (110 + index * 10),
                y: -120 - Math.sin(index) * 220,
                rotate: index * 58,
                opacity: 0,
                scale: 1.15
              }}
              transition={{ duration: 2.4, delay: index * 0.025, ease: "easeOut" }}
            />
          ))}
        </svg>
      </motion.button>
    </div>
  );
}
