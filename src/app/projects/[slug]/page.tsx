import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { CardMedia, Chips, SectionTitle } from "@/components/Parts";
import { caseStudyHref, caseStudyRouteParams, findNextPublished, findPublished, publishedCaseStudies } from "@/data/publishedCaseStudies";
import { pageMetadata, titleFor } from "@/lib/pageMetadata";

export const generateStaticParams = caseStudyRouteParams;

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const entry = findPublished(publishedCaseStudies, slug);
  if (!entry) notFound();
  return pageMetadata({ title: titleFor(entry.project.name), description: entry.study.tagline, path: caseStudyHref(entry.project.slug) });
}

const twoDigit = (value: number) => String(value).padStart(2, "0");

export default async function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const entry = findPublished(publishedCaseStudies, slug);
  if (!entry) notFound();
  const { project, study } = entry;
  const next = findNextPublished(publishedCaseStudies, slug);
  let sectionCount = 0;
  const numbered = (name: string) => `${twoDigit(++sectionCount)} / ${name}`;

  return (
    <>
      <Nav />
      <main id="content" className="case-study" tabIndex={-1}>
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
          <CardMedia media={project.media} placement="hero" />
        </section>

        <section className="case-section wrap case-overview">
          <p className="eyebrow">{numbered("Overview")}</p>
          <div>
            <h2>{study.overviewTitle}</h2>
            <p className="lead">{study.overview}</p>
          </div>
        </section>

        {study.footage && (
          <section className="case-section wrap footage">
            <SectionTitle eyebrow={numbered("In Action")} title={study.footage.title} />
            <div className="clip-grid">
              {study.footage.clips.map((clip, i) => (
                <figure key={clip.src} className={clip.wide ? "wide" : undefined}>
                  <video src={clip.src} poster={clip.poster} aria-labelledby={`clip-${i}`} controls loop={clip.loop} playsInline preload="none" />
                  <figcaption id={`clip-${i}`}>{clip.caption}</figcaption>
                </figure>
              ))}
            </div>
            <p className="clip-note">{study.footage.note}</p>
          </section>
        )}

        <section className="case-dark">
          <div className="wrap case-split">
            <div>
              <p className="eyebrow">{numbered("The Problem")}</p>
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
          <SectionTitle eyebrow={numbered("Objectives")} title={study.objectivesTitle} />
          <div className="objective-grid">
            {study.objectives.map(([title, text], i) => (
              <div key={title}>
                <span>{twoDigit(i + 1)}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="case-section wrap architecture">
          <SectionTitle eyebrow={numbered("Architecture")} title={study.architectureTitle} />
          <div className="architecture-diagram">
            {study.architecture.map(([name, stack], i) => (
              <Fragment key={name}>
                {i > 0 && <i />}
                <div>
                  <span>{twoDigit(i + 1)}</span>
                  <b>{name}</b>
                  <small>{stack}</small>
                </div>
              </Fragment>
            ))}
          </div>
        </section>

        <section className="case-dark">
          <div className="wrap role-grid">
            {study.role && (
              <>
                <div>
                  <p className="eyebrow">{numbered("My Role")}</p>
                  <h2>{study.role.title}</h2>
                </div>
                <div className="role-list">
                  {study.role.items.map((item, i) => (
                    <p key={item}>
                      <span>{twoDigit(i + 1)}</span>
                      {item}
                    </p>
                  ))}
                </div>
              </>
            )}
            <div className="tech-block">
              <p className="eyebrow">Technologies</p>
              <Chips tags={study.technologies} />
            </div>
          </div>
        </section>

        <section className="next-project">
          <div className="wrap">
            <p className="eyebrow">{next ? `Next Project / ${next.project.no}` : "More work"}</p>
            <Link href={next ? caseStudyHref(next.project.slug) : "/#projects"}>
              {next ? next.project.name : "All projects"} <Arrow />
            </Link>
            {next && <p>{next.project.label}</p>}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
