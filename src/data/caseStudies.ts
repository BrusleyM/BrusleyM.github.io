import type { ProjectSlug } from "./content.ts";

export type CaseStudyStatus = "draft" | "published";

export type Clip = { src: string; poster: string; caption: string; loop: boolean; wide?: boolean };

const clip = (project: string, name: string, caption: string): Clip => ({
  src: `/videos/${project}/${name}.mp4`,
  poster: `/videos/${project}/${name}.jpg`,
  caption,
  loop: true,
});

export type CaseStudy = {
  status: CaseStudyStatus;
  title: [string, string];
  tagline: string;
  kicker: string;
  overviewTitle: string;
  overview: string;
  problemTitle: string;
  problem: string[];
  objectivesTitle: string;
  objectives: [string, string][];
  architectureTitle: string;
  architecture: [string, string][];
  role?: { title: string; items: string[] };
  footage?: { title: string; note: string; clips: Clip[] };
  technologies: string[];
};

export const caseStudies: Partial<Record<ProjectSlug, CaseStudy>> = {
  "neoxr-ar-showroom": {
    status: "published",
    title: ["NEOXR", "AR Showroom"],
    tagline: "Reimagining the dealership as an intelligent, spatial product experience.",
    kicker: "AR / COMMERCE",
    overviewTitle: "Bringing the showroom to any space.",
    overview:
      "NEOXR is an augmented reality showroom that lets customers explore full-scale vehicles, understand affordability and make informed choices before entering a dealership.",
    problemTitle: "High consideration. Low context.",
    problem: [
      "Vehicle buyers often begin online, but flat catalog imagery cannot communicate scale, presence or detail. Dealerships also lack insight into which features genuinely hold attention.",
      "The opportunity was to connect immersive discovery with practical purchase information and useful behavioral data.",
    ],
    objectivesTitle: "A clear system of outcomes.",
    objectives: [
      ["Make it spatial", "Place accurate, full-scale vehicles in the customer’s environment."],
      ["Make it practical", "Connect exploration with affordability estimates."],
      ["Make it measurable", "Give dealerships engagement analytics."],
    ],
    architectureTitle: "From interaction to insight.",
    architecture: [
      ["Mobile AR Client", "Unity / AR Foundation"],
      ["Experience API", ".NET / PostgreSQL / Lead scoring"],
      ["Web Dashboards", "React"],
    ],
    footage: {
      title: "The app on a phone.",
      note: "Recorded from an earlier development build.",
      clips: [
        clip("neoxr", "car-selection", "Choose a vehicle"),
        clip("neoxr", "ar-placement", "Place it in your space"),
        clip("neoxr", "customise", "Change wheels, paint and trim"),
        clip("neoxr", "estimator", "Estimate and send to the dealer"),
      ],
    },
    role: {
      title: "Designed and led development.",
      items: [
        "Started it in 2025 as a passion project; study time later gave me the focus to take it to where it is today.",
        "Built the AR app, from placement and customisation to affordability estimates, with vehicle models I created.",
        "Built the .NET API and React dashboards, with lead scoring running inside the API.",
        "Designed privacy in for POPIA: customers can export or delete their data.",
      ],
    },
    technologies: ["Unity", "C#", "AR Foundation", ".NET", "PostgreSQL", "React", "Machine learning"],
  },
  "ping-pong-vr": {
    status: "published",
    title: ["Ping-Pong", "VR"],
    tagline: "A VR table-tennis game for Meta Quest with an AI opponent and a guided tutorial.",
    kicker: "VR / SPORTS",
    overviewTitle: "Table tennis, taught and played in VR.",
    overview:
      "Ping Pong Mania is a table-tennis game for Meta Quest built in Unity 6 with OpenXR and the Meta XR SDK. Players can play solo against an AI opponent or a friend on the same Wi-Fi; online play through Photon Fusion is in testing. A new player is sent to a guided tutorial the first time.",
    problemTitle: "One game, one set of rules.",
    problem: [
      "The game is played against an AI opponent, or against another headset on the same Wi-Fi, with online play in testing. The match rules, such as let serves and the serving order, are code shared by every mode.",
      "The tutorial teaches the controls and the rules inside the headset.",
    ],
    objectivesTitle: "What it covers.",
    objectives: [
      ["Guided tutorial", "Lights the table halves, reacts to shots the player already made, and ends with the scoring rule."],
      ["Shared rules code", "Match rules live in an assembly with no references, so every play mode uses the same logic."],
      ["Ways to play", "Solo vs AI and same-Wi-Fi play, with online play in testing and an optional passthrough view of the real room."],
    ],
    architectureTitle: "Layered assemblies.",
    architecture: [
      ["Rules and physics core", "PingPong.Core, no references"],
      ["Gameplay, presentation, tutorial", "Unity / C# / Framework sequencer"],
      ["Platform adapters", "Meta XR / OpenXR / NGO / Photon Fusion"],
    ],
    footage: {
      title: "From the menu to the final point.",
      note: "Trimmed. Captured in the Unity editor, not on a headset. The game’s AI moves both paddles. Sound is game audio only.",
      clips: [{ ...clip("ping-pong-vr", "match", "Editor capture of an AI-versus-AI match"), wide: true, loop: false }],
    },
    role: {
      title: "Designed and led development.",
      items: [
        "Kept the rules in a Unity-free core, with local and online transports behind one network interface.",
        "Built flight simulation on the joining player’s side to smooth the ball between host updates.",
        "Built a late-return window that holds the point verdict for the measured network delay.",
      ],
    },
    technologies: ["Unity 6", "C#", "OpenXR", "Meta XR SDK", "Photon Fusion", "Netcode for GameObjects", "Input System", "XR Hands"],
  },
  framework: {
    status: "draft",
    title: ["Framework", "Packages"],
    tagline: "Reusable Unity sequencing packages, used in a forklift training scene and a VR game.",
    kicker: "TOOLING / TRAINING",
    overviewTitle: "Guided flows, as ordered steps.",
    overview:
      "Framework is a pair of Unity packages: a sequencer for telling a guided flow, such as a tutorial or a training course, as an ordered list of stages and steps, and a core package of building blocks such as check points, outlines and timers. A forklift training scene in the Framework test project uses both, and the Ping-Pong VR tutorial runs on the sequencer.",
    problemTitle: "A guided flow as one reusable runner.",
    problem: [
      "The sequencer lets a guided flow be written as an ordered list of stages and steps, with skip, go back, pause, restart and cancel, and clean-up of the step that was running.",
      "The core package adds scene objects that mark progress, object outlines and timers, which the forklift training scene uses to check parts of the truck in order.",
    ],
    objectivesTitle: "What it provides.",
    objectives: [
      ["Plain C# runner", "The sequence runner has no engine references; the caller supplies the time, so it can be driven from tests."],
      ["Steps finish on events", "Steps finish on events and conditions, and a stage groups steps so skipping, going back and restarting work on a whole stage."],
      ["Used in two places", "A forklift training scene with a pre-use check, lockout and tagout, and operation sections, and the Ping-Pong VR tutorial."],
    ],
    architectureTitle: "Layers of the packages.",
    architecture: [
      ["Sequencing core", "Framework.Sequencing.Core, plain C#"],
      ["Unity layer and tasks", "SequentialTask / GuidedTask / XR conditions"],
      ["Core building blocks", "CheckPoints / Outline / Timing / Tools"],
    ],
    technologies: ["Unity", "C#", "Blender", "Universal Render Pipeline", "XR Interaction Toolkit", "Unity Test Framework"],
  },
};
