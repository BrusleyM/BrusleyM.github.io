import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { trackedClick } from "@/lib/analytics";
import CyanCoreSequence from "@/components/CyanCoreSequence";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { Arrow, Chevron, Lock } from "@/components/Icons";
import { RotatableModel } from "@/components/RotatableModel";
import { Nav } from "@/components/Nav";
import { CardSpotlight } from "@/components/CardSpotlight";
import { CardMedia, Chips, SectionTitle } from "@/components/Parts";
import { clientWork, confidentialWork, expertise, philosophy, projects } from "@/data/content";
import { caseStudyHref, publishedSlugs } from "@/data/publishedCaseStudies";
import { site } from "@/data/site";
import { homeTitle, pageMetadata } from "@/lib/pageMetadata";
import { jsonForScript, personSchema } from "@/lib/profile";

export const metadata = pageMetadata({ title: homeTitle, description: site.description, path: "/" });

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(personSchema()) }} />
      <Nav />
      <CardSpotlight />
      <main id="content" tabIndex={-1}>
        <section className="hero wrap" id="home">
          <div className="hero-copy">
            <p className="eyebrow">XR Developer / Software Engineer</p>
            <h1>
              Engineering beyond the screen<span>.</span>
            </h1>
            <p className="hero-sub">Immersive training, simulation and intelligent systems.</p>
            <p className="hero-description">
              I design and engineer spatial tools that help people learn, understand and operate in complex environments.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#projects">
                Explore Projects <Arrow />
              </a>
              <a className="button secondary" href={site.cvPath} download {...trackedClick("cvDownload")}>
                View CV <Arrow down />
              </a>
            </div>
            <div className="hero-meta">
              <span>
                Scroll to explore <i />
              </span>
              <span>01 / Introduction</span>
            </div>
          </div>
          <div className="core-stage">
            <CyanCoreSequence />
            <div className="core-label">
              <span>Cyan Core</span>
              <small>Real-time systems / 001</small>
            </div>
          </div>
        </section>

        <section className="section wrap about" id="about">
          <SectionTitle eyebrow="02 / About" title="Building systems that change how we learn and work." />
          <div className="about-grid">
            <div className="portrait">
              <Image {...site.portrait} alt={site.portrait.alt} />
            </div>
            <div className="about-copy">
              <p className="large">
                I’m {site.person.fullName}, a software engineer in {site.person.city} working across immersive technology, web,
                backends and DevOps.
              </p>
              <p className="about-detail">
                I love playing games, so I gamify learning to make training something a workforce enjoys, and I build systems
                that tackle real issues, from medicine and digital twinning to games.
              </p>
              <div className="stats">
                <div>
                  <strong>{String(clientWork.length + confidentialWork.length).padStart(2, "0")}</strong>
                  <span>Client engagements</span>
                </div>
                <div>
                  <strong>{String(projects.length).padStart(2, "0")}</strong>
                  <span>Featured products</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section expertise-section" id="expertise">
          <div className="wrap">
            <SectionTitle
              eyebrow="03 / Expertise"
              title="Across realities. Down to the system."
              intro="A multidisciplinary practice built around real-time technology, software craft and useful outcomes. Drag a model to turn it."
            />
            <div className="expertise-grid">
              {expertise.map((item) => (
                <article className="expertise-card spotlight" key={item.title}>
                  <span className="card-number">{item.no}</span>
                  <RotatableModel name={item.icon} title={item.title} />
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <Chips tags={item.tags} />
                  {item.design && <p className="design-note">{item.design}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section wrap" id="work">
          <SectionTitle
            eyebrow="04 / Client Work"
            title="Immersive systems for real operations."
            intro="Selected commercial work across industry, healthcare and infrastructure."
          />
          <div className="work-grid">
            {clientWork.map((work) => (
              <article className="work-card spotlight" key={work.client}>
                <CardMedia media={work.media} />
                <div className="work-content">
                  <p className="work-code">
                    {work.client} · {work.code}
                  </p>
                  <h3>{work.title}</h3>
                  <p>{work.text}</p>
                  <Chips tags={work.tags} />
                </div>
              </article>
            ))}
            {confidentialWork.map((work) => (
              <article className="work-card confidential spotlight" key={work.code}>
                <div className="lock-wrap">
                  <Lock />
                  <span>Protected work</span>
                </div>
                <div className="work-content">
                  <p className="work-code">{work.code}</p>
                  <h3>{work.title}</h3>
                  <p>{work.text}</p>
                  <Chips tags={work.tags} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section projects-section" id="projects">
          <div className="wrap">
            <SectionTitle eyebrow="05 / Featured Projects" title="Selected experiments and engineered products." />
            <div className="projects-list">
              {projects.map((project, index) => (
                <article className={`project-row spotlight ${index % 2 ? "reverse" : ""}`} key={project.slug}>
                  <CardMedia media={project.media} />
                  <div className="project-content">
                    <p className="eyebrow">
                      {project.no} / {project.label}
                    </p>
                    <h3>{project.name}</h3>
                    <p>{project.text}</p>
                    <Chips tags={[...project.tags]} />
                    {publishedSlugs.has(project.slug) && (
                      <Link className="text-button" href={caseStudyHref(project.slug)}>
                        View case study <Chevron />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section wrap philosophy">
          <SectionTitle
            eyebrow="06 / Engineering Philosophy"
            title="Clarity at every stage."
            intro="The best immersive systems begin long before the headset goes on."
          />
          <div className="process">
            {philosophy.map(([step, text], i) => (
              <div className="process-step" key={step}>
                <span>0{i + 1}</span>
                <i />
                <h3>{step}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="wrap contact-grid">
            <div className="contact-copy">
              <p className="eyebrow">07 / Contact</p>
              <h2>
                Let’s build what’s next<span>.</span>
              </h2>
              <p>
                Have an immersive problem, a technical challenge or an ambitious idea? I’d like to hear about it.
              </p>
              {site.email && (
                <a href={`mailto:${site.email}`} className="email-link">
                  {site.email} <Arrow />
                </a>
              )}
              <div className="social-row">
                {site.linkedin && (
                  <ExternalLink href={site.linkedin} {...trackedClick("linkedin")}>
                    LinkedIn <Arrow />
                  </ExternalLink>
                )}
                <ExternalLink href={site.github}>
                  GitHub <Arrow />
                </ExternalLink>
              </div>
              <a className="button secondary cv-button" href={site.cvPath} download {...trackedClick("cvDownload")}>
                Download CV <Arrow down />
              </a>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
