import { clientWork, expertise, projects } from "../data/content.ts";
import { site } from "../data/site.ts";

const skills = () => [...new Set(expertise.flatMap((area) => area.tags))];

export const personSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.person.fullName,
  alternateName: site.name,
  givenName: site.person.givenName,
  familyName: site.person.familyName,
  jobTitle: site.role,
  description: site.description,
  url: site.url,
  image: new URL(site.portrait.src, site.url).toString(),
  address: { "@type": "PostalAddress", addressLocality: site.person.city, addressCountry: site.person.country },
  knowsAbout: skills(),
  sameAs: [site.linkedin, site.github],
});

export const jsonForScript = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");

export const llmsText = () =>
  [
    `# ${site.person.fullName}`,
    "",
    `> ${site.description}`,
    "",
    "## Expertise",
    ...expertise.map((area) => `- ${area.title}: ${area.text} (${area.tags.join(", ")})`),
    "",
    "## Client work",
    ...clientWork.map((work) => `- ${work.client}: ${work.text}`),
    "",
    "## Projects",
    ...projects.map((project) => `- ${project.name}: ${project.text}`),
    "",
    "## Links",
    `- Website: ${site.url}`,
    `- CV: ${new URL(site.cvPath, site.url)}`,
    `- LinkedIn: ${site.linkedin}`,
    `- GitHub: ${site.github}`,
    "",
  ].join("\n");
