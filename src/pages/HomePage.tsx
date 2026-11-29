import { ExternalLink } from '../components/ExternalLink';
import { SectionRail } from '../components/SectionRail';
import { certifications, education, experience, skillGroups } from '../content/career';
import { type Project, projects } from '../content/projects';
import { site } from '../content/site';

function Hero() {
  const [first, last] = site.name.split(' ');
  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__light" aria-hidden="true" />
      <h1 id="hero-name" className="hero__name">
        <span className="hero__line">{first}</span>
        <span className="hero__line hero__line--offset">{last}</span>
      </h1>
      <p className="hero__position">{site.positioning}</p>
      <dl className="hero__facts data">
        <div>
          <dt>Now</dt>
          <dd>{site.role}, Meridian Group</dd>
        </div>
        <div>
          <dt>Based in</dt>
          <dd>{site.location}</dd>
        </div>
      </dl>
      <div className="hero__actions">
        <a className="button button--primary" href="#work">
          See my work
        </a>
        <a className="button" href="#contact">
          Get in touch
        </a>
      </div>
    </section>
  );
}

function Practice() {
  return (
    <section id="practice" className="section practice" aria-labelledby="practice-title">
      <h2 id="practice-title">Two practices, one habit</h2>
      <p className="section__lead">
        I work in AI, automation and data. In my own time I build simulations and games. Both run on
        the same habit: build it, measure it, test it, ship it.
      </p>
      <div className="practice__columns">
        <article className="practice__side">
          <h3>AI, automation and data</h3>
          <p>
            At Meridian Group I apply AI tools and automation to business work, build Excel-based
            data processing and solve technical problems for people on site and remotely. My degree
            is in data science, so Python, SQL, machine learning and analytics are home ground.
          </p>
        </article>
        <article className="practice__side">
          <h3>Simulations and games</h3>
          <p>
            Outside work I build complex systems end to end: an artificial world that evolves in the
            cloud, a laboratory running on a real physics engine and a movement game you can play
            today. They are where I practise architecture, testing and performance.
          </p>
        </article>
      </div>
    </section>
  );
}

function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="work-row">
      <div className="work-row__head">
        <h3>{project.name}</h3>
        <p className="work-row__status data">
          {project.live && <span className="live-dot" aria-hidden="true" />}
          {project.status}
        </p>
      </div>
      <p className="work-row__summary">{project.summary}</p>
      <ul className="work-row__stack data" role="list" aria-label="Built with">
        {project.stack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <ul className="work-row__links" role="list">
          {project.links.map((link) => (
            <li key={link.href}>
              <ExternalLink href={link.href}>
                {link.label}
                <span className="visually-hidden">: {project.name}</span>
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Work() {
  const featured = projects.filter((p) => p.tier === 'case-study');
  const workshop = projects.filter((p) => p.tier === 'workshop');
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <h2 id="work-title">Selected work</h2>
      <p className="section__lead">
        Systems I designed, built and tested myself. Each one says exactly how finished it is.
      </p>
      <ul className="work-list" role="list">
        {featured.map((p) => (
          <ProjectRow key={p.slug} project={p} />
        ))}
      </ul>
      <h3 className="work-subhead">In the workshop</h3>
      <ul className="work-list work-list--compact" role="list">
        {workshop.map((p) => (
          <ProjectRow key={p.slug} project={p} />
        ))}
      </ul>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <ol className="timeline" role="list">
        {experience.map((role) => (
          <li key={role.organisation} className="timeline__item" data-current={role.current}>
            <p className="timeline__period data">{role.period}</p>
            <div>
              <h3>{role.title ?? role.descriptor}</h3>
              <p className="timeline__org">{role.organisation}</p>
              <ul className="timeline__points">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Skills() {
  const sides = [
    { key: 'professional', title: 'Professional technology' },
    { key: 'creative', title: 'Creative technology' },
  ] as const;
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <h2 id="skills-title">Skills</h2>
      <div className="skills">
        {sides.map((side) => (
          <div key={side.key} className="skills__side">
            <h3>{side.title}</h3>
            {skillGroups
              .filter((g) => g.side === side.key)
              .map((group) => (
                <div key={group.name} className="skills__group">
                  <h4>{group.name}</h4>
                  <ul role="list" className="skills__list">
                    {group.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="education" className="section" aria-labelledby="education-title">
      <h2 id="education-title">Education</h2>
      <div className="education">
        <div>
          <h3>{education.degree}</h3>
          <p className="education__meta">
            {education.institution}, {education.year}
          </p>
        </div>
        <div>
          <h3>Certifications</h3>
          <ul className="education__certs" role="list">
            {certifications.map((c) => (
              <li key={c.name}>
                <span className="education__provider">{c.provider ?? ''}</span>
                <span>{c.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="contact__light" aria-hidden="true" />
      <h2 id="contact-title">Get in touch</h2>
      <p className="section__lead">
        I am interested in roles and collaborations in AI, automation, data and software. LinkedIn
        is the quickest way to reach me.
      </p>
      {site.email && (
        <p className="contact__email">
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      )}
      <ul className="contact__links" role="list">
        {site.links.map((link) => (
          <li key={link.href}>
            <ExternalLink href={link.href}>
              <span className="contact__label">{link.label}</span>
              <span className="contact__note">{link.note}</span>
            </ExternalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomePage() {
  return (
    <div className="page-grid">
      <SectionRail />
      <div className="page-grid__content">
        <Hero />
        <Practice />
        <Work />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </div>
    </div>
  );
}
