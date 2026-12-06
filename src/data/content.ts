export type Visual = "machine" | "hospital" | "facility" | "car" | "pingpong" | "forklift";

export const expertise = [
  {
    no: "01",
    title: "XR & Immersive",
    text: "Spatial experiences that make complex environments intuitive, safe and measurable.",
    tags: ["Unity", "C#", "OpenXR", "AR Foundation", "Meta Quest"],
  },
  {
    no: "02",
    title: "Software Engineering",
    text: "Robust platforms and tooling designed around maintainable systems and real-world constraints.",
    tags: [".NET", "TypeScript", "PostgreSQL", "Python"],
  },
  {
    no: "03",
    title: "AI & Machine Learning",
    text: "Intelligent systems that turn operational data into better decisions and adaptive experiences.",
    tags: ["Python", "Computer Vision", "ML"],
  },
  {
    no: "04",
    title: "3D & Interactive Systems",
    text: "Optimized real-time worlds, digital twins and technical pipelines built for performance.",
    tags: ["Blender", "Shaders", "Unity", "3D Pipelines"],
  },
];

export const clientWork: {
  client: string;
  code: string;
  title: string;
  text: string;
  tags: string[];
  visual: Visual;
}[] = [
  {
    client: "DAK",
    code: "IND / 01",
    title: "Industrial safety, simulated.",
    text: "VR machine-safety training and an immersive paper-rolling-machine simulation.",
    tags: ["Unity", "VR", "C#", "Training"],
    visual: "machine",
  },
  {
    client: "SasimIT",
    code: "MED / 02",
    title: "Clinical training without risk.",
    text: "A hospital training simulation built for repeatable, high-stakes learning.",
    tags: ["Unity", "Simulation", "OpenXR"],
    visual: "hospital",
  },
  {
    client: "African Technopreneurs",
    code: "AEC / 03",
    title: "Inside infrastructure.",
    text: "VR walkthrough and explainer for ACTOM facilities using spatial 360° video.",
    tags: ["360 Video", "VR", "Quest"],
    visual: "facility",
  },
];

export const confidentialWork: {
  code: string;
  title: string;
  text: string;
  tags: string[];
}[] = [
  {
    code: "R&D / 04",
    title: "Confidential XR project.",
    text: "Meta Quest mixed-reality experience, currently in development.",
    tags: ["Meta Quest", "Mixed Reality"],
  },
];

type ProjectCard = {
  slug: string;
  no: string;
  name: string;
  label: string;
  text: string;
  tags: readonly string[];
  visual: Visual;
};

export const projects = [
  {
    slug: "neoxr-ar-showroom",
    no: "01",
    name: "NEOXR AR Showroom",
    label: "Augmented commerce platform",
    text: "An AR vehicle showroom connecting immersive product exploration with affordability estimates and dealership analytics.",
    tags: ["AR Foundation", "Unity", "Analytics", "Mobile"],
    visual: "car",
  },
  {
    slug: "ping-pong-vr",
    no: "02",
    name: "Ping-Pong VR",
    label: "Immersive sports simulation",
    text: "A VR table-tennis game for Meta Quest with an AI opponent, a guided tutorial and online play.",
    tags: ["OpenXR", "C#", "Physics", "Meta Quest"],
    visual: "pingpong",
  },
  {
    slug: "framework",
    no: "03",
    name: "Framework",
    label: "Unity sequencing packages",
    text: "Reusable Unity packages for telling guided flows as ordered steps, used in a forklift training scene and the Ping-Pong VR tutorial.",
    tags: ["Unity", "Blender", "Shaders", "Tooling"],
    visual: "forklift",
  },
] as const satisfies readonly ProjectCard[];

export type ProjectSlug = (typeof projects)[number]["slug"];

export const philosophy = [
  ["Understand", "Define the real problem."],
  ["Architect", "Design for change."],
  ["Engineer", "Build with discipline."],
  ["Validate", "Test in context."],
  ["Deliver", "Ship with confidence."],
];
