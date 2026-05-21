"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Eye, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { AmbientAudio } from "@/components/AmbientAudio";
import { AtmosphereCanvas } from "@/components/AtmosphereCanvas";
import { BloomingFlower } from "@/components/BloomingFlower";
import { ConstellationGame } from "@/components/ConstellationGame";
import { endings, experienceCopy, toneChoices, type ChoiceTone } from "@/config/experience";
import { pulseHaptic } from "@/lib/haptics";
import { useReducedMotionPreference } from "@/lib/useReducedMotionPreference";
import type { ExperienceState, Scene } from "@/types";

const sceneOrder: Scene[] = ["garden", "memory", "constellation", "bloom", "reveal", "release"];

export function FlowerExperience() {
  const [state, setState] = useState<ExperienceState>({
    scene: "garden",
    tone: "mystery",
    memoryStep: 0,
    constellationProgress: 0,
    touchedFlower: false,
    secret: false
  });
  const [releaseMessage, setReleaseMessage] = useState("");
  const pingRef = useRef<(() => void) | null>(null);
  const reducedMotion = useReducedMotionPreference();
  const tone = toneChoices.find((choice) => choice.id === state.tone) ?? toneChoices[3];

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 50, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 50, damping: 24 });
  const parallaxX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const parallaxY = useTransform(smoothY, [-1, 1], [-12, 12]);

  const sceneIndex = sceneOrder.indexOf(state.scene);
  const intensity = useMemo(() => 0.4 + sceneIndex * 0.28 + state.constellationProgress * 0.12, [sceneIndex, state.constellationProgress]);

  const handleMove = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const ping = () => pingRef.current?.();

  const continueFromGarden = () => {
    ping();
    pulseHaptic(12);
    setState((current) => ({ ...current, scene: "memory" }));
  };

  const chooseMemory = () => {
    ping();
    pulseHaptic(8);
    setState((current) => ({ ...current, memoryStep: current.memoryStep + 1 }));
  };

  const chooseTone = (choice: ChoiceTone) => {
    ping();
    pulseHaptic([12, 22, 12]);
    setState((current) => ({ ...current, tone: choice, memoryStep: 3 }));
    window.setTimeout(() => setState((current) => ({ ...current, scene: "constellation" })), 1250);
  };

  const completeConstellation = () => {
    ping();
    setState((current) => ({ ...current, constellationProgress: 1 }));
    window.setTimeout(() => setState((current) => ({ ...current, scene: "bloom" })), 1250);
    window.setTimeout(() => setState((current) => ({ ...current, scene: "reveal" })), 9000);
  };

  const touchFlower = () => {
    ping();
    pulseHaptic([20, 42, 28]);
    setState((current) => ({ ...current, scene: "release", touchedFlower: true }));
    setReleaseMessage(endings[state.tone]);
    window.setTimeout(() => setReleaseMessage(experienceCopy.afterTouch), 2500);
  };

  const revealSecret = () => {
    ping();
    pulseHaptic(24);
    setState((current) => ({ ...current, secret: true }));
  };

  const reset = () => {
    setReleaseMessage("");
    setState({
      scene: "garden",
      tone: "mystery",
      memoryStep: 0,
      constellationProgress: 0,
      touchedFlower: false,
      secret: false
    });
  };

  return (
    <main
      className="grain relative h-dvh min-h-[620px] overflow-hidden bg-[#06070b] text-amber-50"
      onPointerMove={handleMove}
      style={{ backgroundColor: tone.palette.sky }}
    >
      <AmbientAudio scene={state.scene} tone={state.tone} onInteractRef={pingRef} />
      <AtmosphereCanvas scene={state.scene} palette={tone.palette} intensity={intensity} reducedMotion={reducedMotion} />
      <motion.div
        aria-hidden
        className="absolute inset-0 z-[1]"
        style={{
          x: reducedMotion ? 0 : parallaxX,
          y: reducedMotion ? 0 : parallaxY,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,.08), transparent 18%), radial-gradient(circle at 50% 82%, rgba(255,206,151,.16), transparent 22%), linear-gradient(to top, rgba(0,0,0,.94), transparent 42%)"
        }}
      />
      <GardenSilhouette />

      <BloomingFlower
        scene={state.scene}
        palette={tone.palette}
        interactive={state.scene === "reveal"}
        onTouch={touchFlower}
        secret={state.secret}
      />

      <AnimatePresence mode="wait">
        {state.scene === "garden" && <GardenScene key="garden" onContinue={continueFromGarden} onSecret={revealSecret} />}
        {state.scene === "memory" && (
          <MemoryScene
            key="memory"
            memoryStep={state.memoryStep}
            tone={state.tone}
            onMemory={chooseMemory}
            onTone={chooseTone}
          />
        )}
        {state.scene === "constellation" && (
          <motion.div key="constellation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ConstellationGame palette={tone.palette} onComplete={completeConstellation} onPing={ping} />
          </motion.div>
        )}
        {state.scene === "bloom" && <BloomScene key="bloom" />}
        {state.scene === "reveal" && <RevealScene key="reveal" onTouch={touchFlower} />}
        {state.scene === "release" && <ReleaseScene key="release" message={releaseMessage} onReset={reset} />}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-50 mx-auto flex w-full max-w-5xl items-center justify-between px-4 text-[11px] uppercase tracking-[.28em] text-white/42 sm:px-7">
        <span>{experienceCopy.title}</span>
        <span>{Math.max(1, sceneIndex + 1)} / {sceneOrder.length}</span>
      </div>
    </main>
  );
}

function GardenScene({ onContinue, onSecret }: { onContinue: () => void; onSecret: () => void }) {
  return (
    <motion.section
      className="absolute inset-0 z-40 grid place-items-center px-5 pb-[22vh] text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 1.1 }}
    >
      <div>
        <motion.p
          className="mx-auto max-w-2xl font-serif text-4xl leading-[1.05] text-amber-50/92 sm:text-6xl"
          initial={{ opacity: 0, y: 22, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.8, delay: 0.6 }}
        >
          {experienceCopy.opening}
        </motion.p>
        <motion.button
          type="button"
          onClick={onContinue}
          aria-label="Follow the glowing orb"
          className="relative mx-auto mt-12 grid h-20 w-20 place-items-center rounded-full border border-amber-100/20 bg-amber-100/10 shadow-bloom backdrop-blur-sm transition hover:scale-105 hover:bg-amber-100/16"
          initial={{ opacity: 0, scale: 0.65 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.1, duration: 1 }}
        >
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full bg-amber-100/10"
            animate={{ scale: [1, 1.18, 1], opacity: [0.7, 0.2, 0.7] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          />
          <Sparkles size={26} className="text-amber-100" />
        </motion.button>
        <button
          type="button"
          onClick={onSecret}
          aria-label="Notice a hidden shimmer"
          className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[.24em] text-white/28 transition hover:text-white/62"
        >
          <Eye size={13} /> look closer
        </button>
      </div>
    </motion.section>
  );
}

function MemoryScene({
  memoryStep,
  tone,
  onMemory,
  onTone
}: {
  memoryStep: number;
  tone: ChoiceTone;
  onMemory: () => void;
  onTone: (tone: ChoiceTone) => void;
}) {
  const question = experienceCopy.memoryQuestions[memoryStep];
  return (
    <motion.section
      className="absolute inset-x-0 top-[9%] z-40 mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:top-[12%]"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -28 }}
      transition={{ duration: 0.8 }}
    >
      <p className="mb-5 text-xs uppercase tracking-[.32em] text-white/45">{experienceCopy.memoryIntro}</p>
      {memoryStep < 2 ? (
        <motion.div key={memoryStep} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full">
          <h1 className="font-serif text-4xl text-amber-50/95 sm:text-6xl">{question.prompt}</h1>
          <div className="mx-auto mt-9 grid max-w-2xl gap-3 sm:grid-cols-2">
            {question.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={onMemory}
                className="min-h-24 border border-white/12 bg-white/[.055] px-6 py-5 text-left text-base leading-relaxed text-white/82 shadow-bloom backdrop-blur-md transition hover:border-amber-100/35 hover:bg-white/[.09]"
              >
                {choice}
              </button>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full">
          <h1 className="font-serif text-4xl text-amber-50/95 sm:text-6xl">{experienceCopy.toneQuestion}</h1>
          <div className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {toneChoices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => onTone(choice.id)}
                className="group min-h-28 border border-white/12 bg-black/18 px-4 py-5 text-center backdrop-blur-lg transition hover:-translate-y-1 hover:border-white/30 hover:bg-white/[.08]"
                style={{ boxShadow: tone === choice.id ? `0 0 42px ${choice.palette.mist}` : undefined }}
              >
                <span className="mx-auto mb-4 block h-7 w-7 rounded-full" style={{ background: choice.palette.bloom, boxShadow: `0 0 24px ${choice.palette.accent}` }} />
                <span className="text-sm uppercase tracking-[.22em] text-white/75 group-hover:text-white">{choice.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}

function BloomScene() {
  return (
    <motion.section
      className="absolute inset-x-0 top-[9%] z-40 mx-auto max-w-3xl px-5 text-center sm:top-[12%]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {experienceCopy.bloomLines.map((line, index) => (
        <motion.p
          key={line}
          className="font-serif text-4xl leading-tight text-amber-50/92 sm:text-6xl"
          initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -14], filter: ["blur(8px)", "blur(0px)", "blur(0px)", "blur(8px)"] }}
          transition={{ duration: 3.1, delay: index * 1.9, times: [0, 0.22, 0.76, 1] }}
        >
          {line}
        </motion.p>
      ))}
    </motion.section>
  );
}

function RevealScene({ onTouch }: { onTouch: () => void }) {
  return (
    <motion.section
      className="absolute inset-x-0 top-[11%] z-40 mx-auto max-w-3xl px-5 text-center"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.3 }}
    >
      <h1 className="font-serif text-4xl leading-tight text-amber-50/95 sm:text-6xl">{experienceCopy.final}</h1>
      <button
        type="button"
        onClick={onTouch}
        className="mt-9 border border-amber-100/24 bg-amber-50/[.07] px-7 py-4 text-xs uppercase tracking-[.28em] text-amber-50/86 shadow-bloom backdrop-blur-md transition hover:border-amber-100/45 hover:bg-amber-50/[.12]"
      >
        {experienceCopy.touch}
      </button>
    </motion.section>
  );
}

function ReleaseScene({ message, onReset }: { message: string; onReset: () => void }) {
  return (
    <motion.section
      className="absolute inset-x-0 top-[12%] z-40 mx-auto max-w-3xl px-5 text-center"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
    >
      <AnimatePresence mode="wait">
        <motion.h1
          key={message}
          className="min-h-32 font-serif text-4xl leading-tight text-amber-50/95 sm:text-6xl"
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
        >
          {message || "The garden exhales."}
        </motion.h1>
      </AnimatePresence>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/20 text-white/72 backdrop-blur-md transition hover:bg-white/10"
        aria-label="Begin again"
      >
        <RotateCcw size={16} />
      </button>
    </motion.section>
  );
}

function GardenSilhouette() {
  return (
    <div aria-hidden className="garden-mask absolute inset-x-0 bottom-0 z-10 h-[40vh]">
      <div className="absolute inset-x-[-8%] bottom-[-10px] h-[33vh] bg-[radial-gradient(ellipse_at_center,rgba(18,31,25,.74),rgba(2,4,5,.96)_68%)]" />
      {Array.from({ length: 18 }).map((_, index) => (
        <motion.span
          key={index}
          className="absolute bottom-0 block w-[2px] origin-bottom rounded-full bg-emerald-100/10"
          style={{ left: `${3 + index * 5.7}%`, height: `${90 + (index % 7) * 22}px` }}
          animate={{ rotate: [-2, 3, -2] }}
          transition={{ duration: 4 + (index % 4), repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}
