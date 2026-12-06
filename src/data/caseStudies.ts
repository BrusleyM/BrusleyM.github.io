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
};
