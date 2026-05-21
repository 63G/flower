"use client";

import { useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { Music2, Volume2, VolumeX } from "lucide-react";
import type { Scene } from "@/types";
import type { ChoiceTone } from "@/config/experience";

type Props = {
  scene: Scene;
  tone: ChoiceTone;
  onInteractRef: MutableRefObject<(() => void) | null>;
};

const toneFrequencies: Record<ChoiceTone, number> = {
  comfort: 196,
  excitement: 246.94,
  peace: 174.61,
  mystery: 220
};

export function AmbientAudio({ scene, tone, onInteractRef }: Props) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const padRef = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    return () => {
      padRef.current.forEach((osc) => osc.stop());
      ctxRef.current?.close();
    };
  }, []);

  useEffect(() => {
    onInteractRef.current = () => {
      if (!enabled || !ctxRef.current || !masterRef.current) return;
      const ctx = ctxRef.current;
      const gain = ctx.createGain();
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = scene === "bloom" ? 740 : 520;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.42);
      osc.connect(gain).connect(masterRef.current);
      osc.start();
      osc.stop(ctx.currentTime + 0.48);
    };
  }, [enabled, onInteractRef, scene]);

  useEffect(() => {
    if (!enabled || !ctxRef.current || !masterRef.current) return;
    const ctx = ctxRef.current;
    const base = toneFrequencies[tone];
    const intensity = scene === "constellation" ? 1.24 : scene === "bloom" ? 1.42 : 1;
    padRef.current.forEach((osc, index) => {
      osc.frequency.setTargetAtTime(base * [1, 1.5, 2][index] * intensity, ctx.currentTime, 0.7);
    });
    masterRef.current.gain.setTargetAtTime(scene === "garden" ? 0.16 : scene === "reveal" ? 0.22 : 0.2, ctx.currentTime, 1);
  }, [enabled, scene, tone]);

  const toggle = async () => {
    if (!enabled) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 980;
      master.gain.value = 0.0001;
      filter.connect(master).connect(ctx.destination);
      const base = toneFrequencies[tone];
      padRef.current = [1, 1.5, 2].map((ratio, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = index === 0 ? "sine" : "triangle";
        osc.frequency.value = base * ratio;
        gain.gain.value = index === 0 ? 0.18 : 0.055;
        osc.connect(gain).connect(filter);
        osc.start();
        return osc;
      });
      master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 1.4);
      ctxRef.current = ctx;
      masterRef.current = master;
      setEnabled(true);
      return;
    }
    masterRef.current?.gain.setTargetAtTime(0.0001, ctxRef.current?.currentTime ?? 0, 0.25);
    setEnabled(false);
  };

  return (
    <button
      type="button"
      aria-pressed={enabled}
      aria-label={enabled ? "Mute ambient soundtrack" : "Play ambient soundtrack"}
      onClick={toggle}
      className="fixed right-4 top-4 z-50 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/28 text-amber-50/90 shadow-bloom backdrop-blur-md transition hover:border-white/30 hover:bg-white/10 sm:right-6 sm:top-6"
    >
      {enabled ? <Volume2 size={18} /> : scene === "garden" ? <Music2 size={18} /> : <VolumeX size={18} />}
    </button>
  );
}
