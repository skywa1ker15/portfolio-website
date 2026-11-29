import type { ReactNode } from 'react';
import {
  AfterHoursExhibit,
  GenesisExhibit,
  MomentumExhibit,
  RealityBreakExhibit,
  VelocityExhibit,
} from '../components/Exhibits';
import { ExternalLink } from '../components/ExternalLink';
import { HeroField } from '../components/HeroField';
import { SectionRail } from '../components/SectionRail';
import { certifications, education, experience, skillGroups } from '../content/career';
import { projects } from '../content/projects';
import { site } from '../content/site';

/** A heading that rises out of a mask as it scrolls into view. */
function Display({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="display">
      <span className="mask">
        <span className="mask__inner">{children}</span>
      </span>
    </h2>
  );
}

function Hero() {
  const [first, last] = site.name.split(' ');
  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__light" aria-hidden="true" />
      <h1 id="hero-name" className="hero__name">
        <span className="hero__mask">
          <span className="hero__line">{first}</span>
        </span>{' '}
        <span className="hero__mask">
          <span className="hero__line hero__line--offset">{last}</span>
        </span>
      </h1>
      <div className="hero__intro">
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
      </div>
      <p className="hero__hint data" aria-hidden="true">
        Move to disturb it. Click to send a pulse.
      </p>
    </section>
  );
}

function Practice() {
  return (
    <section id="practice" className="section practice" aria-labelledby="practice-title">
      <Display id="practice-title">Two practices, one habit</Display>
      <p className="section__lead reveal">
        I work in AI, automation and data. In my own time I build simulations and games. Both run on
        the same habit: build it, measure it, test it, ship it.
      </p>
      <div className="practice__columns">
        <article className="practice__side reveal">
          <p className="practice__kicker data">At work</p>
          <h3>AI, automation and data</h3>
          <p>
            At Meridian Group I apply AI tools and automation to business work, build Excel-based
            data processing and solve technical problems for people on site and remotely. My degree
            is in data science, so Python, SQL, machine learning and analytics are home ground.
          </p>
        </article>
        <article className="practice__side reveal">
          <p className="practice__kicker data">On my own time</p>
          <h3>Simulations and games</h3>
          <p>
            I build complex systems end to end: an artificial world that evolves in the cloud, a
            laboratory running on a real physics engine and a movement game you can play today. They
            are where I practise architecture, testing and performance.
          </p>
        </article>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <Display id="work-title">Selected work</Display>
      <p className="section__lead reveal">
        Systems I designed, built and tested myself. Each one says exactly how finished it is.
      </p>
      <VelocityExhibit />
      <GenesisExhibit />
      <MomentumExhibit />
      <div className="workshop">
        <h3 className="workshop__title">In the workshop</h3>
        <p className="workshop__lead reveal">
          Earlier in their build. What is shown is what exists today.
        </p>
        <AfterHoursExhibit />
        <RealityBreakExhibit />
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <Display id="experience-title">Experience</Display>
      <ol className="timeline" role="list">
        {experience.map((role) => (
          <li key={role.organisation} className="timeline__item reveal" data-current={role.current}>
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
  const nameOf = (slug: string) => projects.find((p) => p.slug === slug)?.name ?? slug;
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <Display id="skills-title">Skills</Display>
      <div className="skills">
        {sides.map((side) => (
          <div key={side.key} className="skills__side">
            <h3 className="skills__title">{side.title}</h3>
            <dl className="skills__index">
              {skillGroups
                .filter((g) => g.side === side.key)
                .map((group) => (
                  <div key={group.name} className="skills__row reveal">
                    <dt>{group.name}</dt>
                    <dd>
                      <span className="skills__items">{group.skills.join(', ')}</span>
                      {group.evidence.length > 0 && (
                        <span className="skills__evidence data">
                          Seen in{' '}
                          {group.evidence.map((slug, i) => (
                            <span key={slug}>
                              {i > 0 && ', '}
                              <a href={`#project-${slug}`}>{nameOf(slug)}</a>
                            </span>
                          ))}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="education" className="section" aria-labelledby="education-title">
      <Display id="education-title">Education</Display>
      <div className="education">
        <div className="reveal">
          <h3>{education.degree}</h3>
          <p className="education__meta">
            {education.institution}, {education.year}
          </p>
        </div>
        <div className="reveal">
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
      <Display id="contact-title">Get in touch</Display>
      <p className="section__lead reveal">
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
          <li key={link.href} className="reveal">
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
    <>
      <HeroField />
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
    </>
  );
}
