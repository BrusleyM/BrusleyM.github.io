import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { Arrow, Chevron, Lock } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { Chips, SectionTitle, TechnicalVisual } from "@/components/Parts";
import { clientWork, confidentialWork, expertise, philosophy, projects } from "@/data/content";
import { caseStudyHref, publishedSlugs } from "@/data/publishedCaseStudies";
import { site } from "@/data/site";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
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
              <a className="button secondary" href={site.cvPath} download>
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
          <div className="core-frame">
            <div className="corner top-left" />
            <div className="corner top-right" />
            <div className="corner bottom-left" />
            <div className="corner bottom-right" />
            <Image
              src="/cyan-core.webp"
              alt="Futuristic mechanical holographic core glowing cyan"
              width={1024}
              height={1024}
              priority
            />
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
              <div className="portrait-figure">B</div>
              <span>Portrait / Brusley</span>
              <small>XR + SOFTWARE ENGINEER</small>
            </div>
            <div className="about-copy">
              <p className="large">
                I’m Brusley, a software engineer focused on the space where physical operations meet digital intelligence.
              </p>
              <div className="about-columns">
                <p>
                  My work spans immersive training, industrial simulation, AR product experiences and the software
                  infrastructure beneath them.
                </p>
                <p>
                  I care about clear thinking, resilient architecture and technology that performs when it leaves the lab.
                </p>
              </div>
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

        <section className="section expertise-section">
          <div className="wrap">
            <SectionTitle
              eyebrow="03 / Expertise"
              title="Across realities. Down to the system."
              intro="A multidisciplinary practice built around real-time technology, software craft and useful outcomes."
            />
            <div className="expertise-grid">
              {expertise.map((item) => (
                <article className="expertise-card" key={item.title}>
                  <span className="card-number">{item.no}</span>
                  <div className="expertise-icon">
                    <i />
                    <i />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <Chips tags={item.tags} />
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
              <article className="work-card" key={work.client}>
                <TechnicalVisual type={work.visual} label={work.client} />
                <div className="work-content">
                  <p className="work-code">{work.code}</p>
                  <h3>{work.title}</h3>
                  <p>{work.text}</p>
                  <Chips tags={work.tags} />
                </div>
              </article>
            ))}
            {confidentialWork.map((work) => (
              <article className="work-card confidential" key={work.code}>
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
                <article className={`project-row ${index % 2 ? "reverse" : ""}`} key={project.slug}>
                  <TechnicalVisual type={project.visual} label={project.name} />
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
                  <a href={site.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn <Arrow />
                  </a>
                )}
                <a href={site.github} target="_blank" rel="noreferrer">
                  GitHub <Arrow />
                </a>
              </div>
              <a className="button secondary cv-button" href={site.cvPath} download>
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
