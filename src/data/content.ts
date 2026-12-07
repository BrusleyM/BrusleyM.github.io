export type Cover = { src: string; srcSet: string; width: number; height: number; alt: string };

const cover = (file: string, alt: string): Cover => ({
  src: `/covers/${file}-1280.webp`,
  srcSet: `/covers/${file}-720.webp 720w, /covers/${file}-1280.webp 1280w`,
  width: 1280,
  height: 714,
  alt,
});

export type ExpertiseIconName = "headset" | "code" | "network" | "cube";

export const expertise: { no: string; icon: ExpertiseIconName; title: string; text: string; tags: string[]; design?: string }[] = [
  {
    no: "01",
    icon: "headset",
    title: "XR & Immersive",
    text: "Spatial experiences that make complex environments intuitive, safe and measurable.",
    tags: ["Unity", "C#", "OpenXR", "AR Foundation", "Meta Quest"],
  },
  {
    no: "02",
    icon: "code",
    title: "Web & Software",
    text: "Web apps, platforms and tooling designed around maintainable systems and real-world constraints.",
    tags: [".NET", "React", "Next.js", "TypeScript", "PostgreSQL"],
    design: "UI design in Figma Make",
  },
  {
    no: "03",
    icon: "network",
    title: "AI & Machine Learning",
    text: "Intelligent systems that turn operational data into better decisions and adaptive experiences.",
    tags: ["Python", "Computer Vision", "ML"],
  },
  {
    no: "04",
    icon: "cube",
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
  media: Cover;
}[] = [
  {
    client: "DAK",
    code: "IND / 01",
    title: "Industrial safety, simulated.",
    text: "VR machine-safety training and an immersive paper-rolling-machine simulation.",
    tags: ["Unity", "VR", "C#", "Training"],
    media: cover("dak", "Illustration of a worker in a VR headset beside a paper rolling machine enclosed by safety barriers"),
  },
  {
    client: "SasimIT",
    code: "MED / 02",
    title: "Clinical training without risk.",
    text: "A hospital training simulation that taught CPR, built for repeatable, high-stakes learning.",
    tags: ["Unity", "Simulation", "OpenXR"],
    media: cover("sasimit-cpr", "Illustration of a person in a VR headset practising CPR on a manikin beside a hospital bed"),
  },
  {
    client: "African Technopreneurs",
    code: "AEC / 03",
    title: "Inside infrastructure.",
    text: "VR walkthrough and explainer for ACTOM facilities using spatial 360° video.",
    tags: ["360 Video", "VR", "Quest"],
    media: cover("african-technopreneurs", "Illustration of a person in a VR headset looking around a panorama of transformers and switchgear"),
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
  media: Cover;
};

export const projects = [
  {
    slug: "neoxr-ar-showroom",
    no: "01",
    name: "NEOXR AR Showroom",
    label: "Augmented commerce platform",
    text: "An AR vehicle showroom connecting immersive product exploration with affordability estimates and dealership analytics.",
    tags: ["AR Foundation", "Unity", "Analytics", "Mobile"],
    media: cover("neoxr", "Illustration of a man holding a tablet that shows a wireframe vehicle, facing a larger wireframe vehicle on a showroom turntable"),
  },
  {
    slug: "ping-pong-vr",
    no: "02",
    name: "Ping-Pong VR",
    label: "Immersive sports simulation",
    text: "A VR table-tennis game for Meta Quest with an AI opponent and a guided tutorial.",
    tags: ["OpenXR", "C#", "Physics", "Meta Quest"],
    media: cover("ping-pong", "Illustration of a player in a VR headset playing table tennis"),
  },
  {
    slug: "framework",
    no: "03",
    name: "Framework",
    label: "Unity sequencing packages",
    text: "Reusable Unity packages for telling guided flows as ordered steps, used in a forklift training scene and the Ping-Pong VR tutorial.",
    tags: ["Unity", "Blender", "Shaders", "Tooling"],
    media: cover("framework", "Illustration of a person in a VR headset using hand controllers on a virtual forklift"),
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
