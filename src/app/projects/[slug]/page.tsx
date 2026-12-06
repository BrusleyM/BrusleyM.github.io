import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { Chips, SectionTitle, TechnicalVisual } from "@/components/Parts";
import { caseStudies } from "@/data/caseStudies";
import { projects } from "@/data/content";

export function generateStaticParams() {
  return projects
    .filter((item) => item.hasCaseStudy && caseStudies[item.slug])
    .map((item) => ({ slug: item.slug }));
}

export const dynamicParams = false;

export default async function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const study = caseStudies[slug];
  const project = projects.find((item) => item.slug === slug);
  if (!study || !project) notFound();
  const next = projects.find((item) => item.slug === study.nextSlug);

  return (
    <>
      <Nav />
      <main className="case-study">
        <section className="case-hero wrap">
          <Link className="back-link" href="/#projects">
            ← All projects
          </Link>
          <p className="eyebrow">Case Study / {project.no}</p>
          <div className="case-heading">
            <h1>
              {study.title[0]}
              <br />
              {study.title[1]}
              <span>.</span>
            </h1>
            <div>
              <p>{study.tagline}</p>
              <span>{study.kicker}</span>
            </div>
          </div>
          <TechnicalVisual type={`${project.visual} hero-${project.visual}`} label={project.name} />
        </section>

        <section className="case-section wrap case-overview">
          <p className="eyebrow">01 / Overview</p>
          <div>
            <h2>{study.overviewTitle}</h2>
            <p className="lead">{study.overview}</p>
          </div>
        </section>

        <section className="case-dark">
          <div className="wrap case-split">
            <div>
              <p className="eyebrow">02 / The Problem</p>
              <h2>{study.problemTitle}</h2>
            </div>
            <div>
              {study.problem.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="case-section wrap">
          <SectionTitle eyebrow="03 / Objectives" title="A clear system of outcomes." />
          <div className="objective-grid">
            {study.objectives.map(([title, text], i) => (
              <div key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="case-section wrap architecture">
          <SectionTitle eyebrow="04 / Architecture" title="From interaction to insight." />
          <div className="architecture-diagram">
            {study.architecture.map(([name, stack], i) => (
              <div key={name} style={{ display: "contents" }}>
                {i > 0 && <i />}
                <div>
                  <span>0{i + 1}</span>
                  <b>{name}</b>
                  <small>{stack}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="case-dark">
          <div className="wrap role-grid">
            <div>
              <p className="eyebrow">05 / My Role</p>
              <h2>End-to-end XR engineering.</h2>
            </div>
            <div className="role-list">
              {study.role.map((item, i) => (
                <p key={item}>
                  <span>0{i + 1}</span>
                  {item}
                </p>
              ))}
            </div>
            <div className="tech-block">
              <p className="eyebrow">Technologies</p>
              <Chips tags={study.technologies} />
            </div>
          </div>
        </section>

        {next && (
          <section className="next-project">
            <div className="wrap">
              <p className="eyebrow">Next Project / {next.no}</p>
              <Link href="/#projects">
                {next.name} <Arrow />
              </Link>
              <p>{next.label}</p>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
