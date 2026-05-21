import type { ChoiceTone } from "@/config/experience";

export type Scene = "garden" | "memory" | "constellation" | "bloom" | "reveal" | "release";

export type ExperienceState = {
  scene: Scene;
  tone: ChoiceTone;
  memoryStep: number;
  constellationProgress: number;
  touchedFlower: boolean;
  secret: boolean;
};
