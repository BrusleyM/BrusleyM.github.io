export type CaseStudy = {
  title: string[];
  tagline: string;
  kicker: string;
  overviewTitle: string;
  overview: string;
  problemTitle: string;
  problem: string[];
  objectives: [string, string][];
  architecture: [string, string][];
  role: string[];
  technologies: string[];
  nextSlug: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  "neoxr-ar-showroom": {
    title: ["NEOXR", "AR Showroom"],
    tagline: "Reimagining the dealership as an intelligent, spatial product experience.",
    kicker: "AR / COMMERCE",
    overviewTitle: "Bringing the showroom to any space.",
    overview:
      "NEOXR is an augmented reality showroom concept that lets customers explore full-scale vehicles, understand affordability and make informed choices before entering a dealership.",
    problemTitle: "High consideration. Low context.",
    problem: [
      "Vehicle buyers often begin online, but flat catalog imagery cannot communicate scale, presence or detail. Dealerships also lack insight into which features genuinely hold attention.",
      "The opportunity was to connect immersive discovery with practical purchase information and useful behavioral data.",
    ],
    objectives: [
      ["Make it spatial", "Place accurate, full-scale vehicles in the customer’s environment."],
      ["Make it practical", "Connect exploration with affordability estimates."],
      ["Make it measurable", "Give dealerships engagement analytics."],
    ],
    architecture: [
      ["Mobile AR Client", "Unity / AR Foundation"],
      ["Experience API", ".NET / PostgreSQL"],
      ["Analytics + ML", "Events / Estimation"],
    ],
    role: [
      "Experience architecture",
      "AR interaction design",
      "Unity implementation",
      "Backend and data model",
      "Analytics event design",
      "Technical validation",
    ],
    technologies: ["Unity", "C#", "AR Foundation", ".NET", "PostgreSQL", "Machine learning"],
    nextSlug: "ping-pong-vr",
  },
  "ping-pong-vr": {
    title: ["Ping-Pong", "VR"],
    tagline: "A VR table-tennis game for Meta Quest with an AI opponent, a guided tutorial and online play.",
    kicker: "VR / SPORTS",
    overviewTitle: "Table tennis, taught and played in VR.",
    overview:
      "Ping Pong Mania is a table-tennis game for Meta Quest built in Unity 6 with OpenXR and the Meta XR SDK. Players can play solo against an AI opponent, play a friend on the same Wi-Fi, or play online through Photon Fusion, with voice chat. A new player is sent to a guided tutorial the first time.",
    problemTitle: "Easy to love. Hard to learn in VR.",
    problem: [
      "Table tennis depends on rules most players only half know, such as let serves, serving rotation and which half of the table a ball must land on, and in VR there is no coach beside the player.",
      "The game also has to work in three situations that behave very differently: against a computer opponent, against a friend in the same room, and against a friend somewhere else online.",
    ],
    objectives: [
      ["Teach in the headset", "A guided tutorial that lights the table halves, reacts to what the player already did, and ends with the scoring rule."],
      ["One ruleset, any opponent", "Match rules kept as pure code so solo, same-Wi-Fi and online matches use the same logic."],
      ["Play it anywhere", "Solo vs AI, same-Wi-Fi and online play, with optional passthrough to play in the real room."],
    ],
    architecture: [
      ["Rules and physics core", "PingPong.Core, no references"],
      ["Gameplay, presentation, tutorial", "Unity / C# / Framework sequencer"],
      ["Platform adapters", "Meta XR / OpenXR / NGO / Photon Fusion"],
    ],
    role: [
      "Unity and C# development",
      "Layered assembly architecture",
      "Tutorial built on the Framework sequencer",
      "Online multiplayer integration",
      "Release pipeline to Meta",
    ],
    technologies: ["Unity 6", "C#", "OpenXR", "Meta XR SDK", "Photon Fusion 2", "Netcode for GameObjects", "Input System", "XR Hands"],
    nextSlug: "framework",
  },
  framework: {
    title: ["Framework", "Packages"],
    tagline: "A reusable Unity sequencing framework, proven in a forklift training scene and a VR game.",
    kicker: "TOOLING / TRAINING",
    overviewTitle: "Guided flows, told as code.",
    overview:
      "Framework is a pair of Unity packages: a sequencer for telling a guided flow, such as a tutorial or a training course, as an ordered list of stages and steps, and a core package of building blocks such as check points, outlines and timers. A forklift training scene in the Framework test project exercises both, and the Ping-Pong VR tutorial runs on the sequencer.",
    problemTitle: "Every guided experience rebuilds the same plumbing.",
    problem: [
      "Tutorials and training courses in Unity tend to be written as one-off scripts: step ordering, reminders, skipping, going back and clean-up are reinvented each time.",
      "Industrial training adds a second need: scene objects that mark progress, highlight the part to inspect and wait for the learner to look at it.",
    ],
    objectives: [
      ["Pure core", "A sequence runner in plain C# with no engine references, driven by a caller-supplied clock so it can be tested without Unity."],
      ["Events, not polling", "Steps finish through events and conditions, and the whole sequence can be skipped, rewound, paused, restarted or cancelled with clean-up."],
      ["Prove it in context", "Exercise the packages in a forklift training scene with a pre-use check, lockout and tagout, and operation, and in the Ping-Pong VR tutorial."],
    ],
    architecture: [
      ["Sequencing core", "Framework.Sequencing.Core, plain C#"],
      ["Unity layer and tasks", "SequentialTask / GuidedTask / XR conditions"],
      ["Core building blocks", "CheckPoints / Outline / Timing / Tools"],
    ],
    role: [
      "Package architecture",
      "Unity and C# development",
      "Forklift training scene",
      "Forklift model in Blender",
      "Automated tests and package releases",
    ],
    technologies: ["Unity", "C#", "Blender", "Universal Render Pipeline", "XR Interaction Toolkit", "Unity Test Framework"],
    nextSlug: "neoxr-ar-showroom",
  },
};
