export type ChoiceTone = "comfort" | "excitement" | "peace" | "mystery";

export type Choice = {
  id: ChoiceTone;
  label: string;
  response: string;
  palette: {
    sky: string;
    bloom: string;
    accent: string;
    mist: string;
  };
};

export const experienceCopy = {
  title: "The Flower That Chose You",
  opening: "Some flowers only bloom for the right person.",
  memoryIntro: "The garden listens before it answers.",
  memoryQuestions: [
    {
      prompt: "What makes someone unforgettable?",
      choices: ["The way they understand silence", "The courage in their softness"]
    },
    {
      prompt: "Choose a feeling.",
      choices: ["A hand finding yours in the dark", "A laugh you remember later"]
    }
  ],
  toneQuestion: "What matters more?",
  bloomLines: [
    "Beautiful things take time.",
    "Some are worth waiting for.",
    "And some...",
    "Bloom unexpectedly."
  ],
  final: "I think you are one of those rare things.",
  touch: "Touch the flower",
  afterTouch: "Now you know why it waited."
};

export const toneChoices: Choice[] = [
  {
    id: "comfort",
    label: "Comfort",
    response: "The air warms, as if the garden remembers being held.",
    palette: {
      sky: "#111119",
      bloom: "#ffd6be",
      accent: "#f7b98f",
      mist: "rgba(255, 203, 166, .16)"
    }
  },
  {
    id: "excitement",
    label: "Excitement",
    response: "The sparks quicken. Even the shadows lean closer.",
    palette: {
      sky: "#0d101a",
      bloom: "#ffb7d6",
      accent: "#ff7ab4",
      mist: "rgba(255, 122, 180, .14)"
    }
  },
  {
    id: "peace",
    label: "Peace",
    response: "The night settles into a softer breath.",
    palette: {
      sky: "#071012",
      bloom: "#c9fff1",
      accent: "#7ee8d4",
      mist: "rgba(126, 232, 212, .13)"
    }
  },
  {
    id: "mystery",
    label: "Mystery",
    response: "Something unseen moves beneath the soil.",
    palette: {
      sky: "#0b0a13",
      bloom: "#d7c3ff",
      accent: "#a88cff",
      mist: "rgba(168, 140, 255, .14)"
    }
  }
];

export const endings: Record<ChoiceTone, string> = {
  comfort: "It waited for the kind of warmth that does not ask to be loud.",
  excitement: "It waited for the spark that makes even darkness feel awake.",
  peace: "It waited for the calm that turns a place into home.",
  mystery: "It waited for the wonder that refuses to be ordinary."
};
