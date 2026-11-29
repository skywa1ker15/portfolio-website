import type { ReactNode } from 'react';
import { DotGlyph, type GlyphName } from '../components/DotGlyph';
import {
  AfterHoursExhibit,
  GenesisExhibit,
  MomentumExhibit,
  RealityBreakExhibit,
  VelocityExhibit,
} from '../components/Exhibits';
import { ExternalLink } from '../components/ExternalLink';
import { HeroField } from '../components/HeroField';
import { Knob } from '../components/Knob';
import { LightTrails } from '../components/LightTrails';
import { ScrollBadge } from '../components/ScrollBadge';
import { SectionRail } from '../components/SectionRail';
import { Telemetry } from '../components/Telemetry';
import { certifications, education, experience, skillGroups } from '../content/career';
import { projects } from '../content/projects';
import { site } from '../content/site';

/** Section heading: its place in the page, then a title that rises out of a mask. */
function SectionHead({
  index,
  label,
  id,
  children,
}: {
  index: string;
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="section-head">
      <span className="ghost" aria-hidden="true">
        {label}
      </span>
      <p className="section-head__index data" aria-hidden="true">
        <span>{index}</span>
        <span className="section-head__rule" />
        <span>{label}</span>
      </p>
      <h2 id={id} className="display">
        <span className="mask">
          <span className="mask__inner">{children}</span>
        </span>
      </h2>
    </div>
  );
}

function Hero() {
  const [first, last] = site.name.split(' ');
  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__light" aria-hidden="true" />
      <LightTrails />
      <p className="hero__creed">
        Creator. Developer.
        <br />
        Experimentalist.
      </p>
      <h1 id="hero-name" className="hero__name">
        <span className="hero__mask">
          <span className="hero__line" data-spot>
            {first}
          </span>
        </span>{' '}
        <span className="hero__mask">
          <span className="hero__line" data-spot>
            {last}
          </span>
        </span>
      </h1>
      <Telemetry />
      <ScrollBadge />
      <p className="hero__hint data" aria-hidden="true">
        Move to disturb it. Click to send a pulse.
      </p>
      <div className="hero__row">
        <div className="hero__who">
          <p className="hero__role">{site.role}</p>
          <p className="hero__where data">Meridian Group, {site.location}</p>
        </div>
        <p className="hero__position">{site.positioning}</p>
        <div className="hero__actions">
          <a className="button button--primary" href="#work" data-magnetic>
            See my work
            <Knob />
          </a>
          <a className="button" href="#contact" data-magnetic>
            Get in touch
          </a>
        </div>
      </div>
    </section>
  );
}

/** The real tools, drifting past as a transition out of the hero. */
function Ticker() {
  const items = skillGroups.flatMap((g) => g.skills);
  const run = (hidden: boolean) => (
    <ul className="ticker__run" role="list" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
  return (
    <section className="ticker" aria-label="Tools I work with">
      <div className="ticker__track">
        {run(false)}
        {run(true)}
      </div>
    </section>
  );
}

const loop: { glyph: GlyphName; name: string; text: string }[] = [
  { glyph: 'build', name: 'Build', text: 'Design the system and write it, end to end.' },
  { glyph: 'measure', name: 'Measure', text: 'Profile it on real hardware and keep the numbers.' },
  {
    glyph: 'test',
    name: 'Test',
    text: 'Automated tests, headless simulations and browser checks.',
  },
  { glyph: 'ship', name: 'Ship', text: 'Deploy it somewhere people can actually use it.' },
];

function About() {
  return (
    <section id="practice" className="section about" aria-labelledby="practice-title">
      <SectionHead index="01" label="About" id="practice-title">
        Hello. I’m Rushil.
      </SectionHead>
      <div className="about__intro">
        <p className="about__lead reveal">
          I am based in {site.location}. I graduated in {education.year} with a BSc in Information
          Technology, majoring in data science, and I now work as an AI &amp; Automation Specialist
          at Meridian Group.
        </p>
        <p className="about__body reveal">
          I am drawn to artificial intelligence, machine learning, automation and data, and to the
          creative side of technology: simulations, interactive experiences and games. I learn by
          building, so most of what I know shows up in something I have made.
        </p>
      </div>

      <div className="practice__columns">
        <article className="practice__side lit-border reveal" data-spot>
          <p className="practice__kicker data">At work</p>
          <h3>AI, automation and data</h3>
          <p>
            At Meridian Group I apply AI tools and automation to business work, build Excel-based
            data processing and solve technical problems for people on site and remotely. Python,
            SQL, machine learning and analytics are home ground.
          </p>
        </article>
        <article className="practice__side lit-border reveal" data-spot>
          <p className="practice__kicker data">On my own time</p>
          <h3>Simulations and games</h3>
          <p>
            I build complex systems end to end: an artificial world that evolves in the cloud, a
            laboratory running on a real physics engine and a movement game you can play today. They
            are where I practise architecture, testing and performance.
          </p>
        </article>
      </div>

      <div className="loop">
        <h3 className="loop__title">Two practices, one loop</h3>
        <ol className="loop__grid">
          {loop.map((step, i) => (
            <li key={step.name} className="loop__cell reveal" data-spot>
              <span className="loop__index data">{String(i + 1).padStart(2, '0')}</span>
              <DotGlyph name={step.glyph} />
              <span className="loop__name">{step.name}</span>
              <span className="loop__text">{step.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const previews: Record<string, string> = {
  'velocity-shift': '/media/vs-verticality-960.webp',
  genesis: '/media/gen-world-960.webp',
  momentum: '/media/mom-test-chamber-960.webp',
  'after-hours': '/media/ah-night-960.webp',
};

/** Every project at a glance; hovering a row reveals its frame inside the row. */
function ProjectIndex() {
  return (
    <div className="project-index">
      <ol className="project-index__list">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <a href={`#project-${p.slug}`} className="project-index__row" data-spot>
              {previews[p.slug] && (
                <span className="project-index__reveal" aria-hidden="true">
                  <img src={previews[p.slug]} alt="" width={480} height={270} loading="lazy" />
                </span>
              )}
              <span className="project-index__num data">{String(i + 1).padStart(2, '0')}</span>
              <span className="project-index__name">{p.name}</span>
              <span className="project-index__tag">{p.tagline}</span>
              <span className="project-index__status data" data-live={p.live}>
                {p.live ? 'Live' : p.tier === 'case-study' ? 'Complete' : 'In progress'}
              </span>
              <Knob />
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <SectionHead index="02" label="Work" id="work-title">
        Selected work
      </SectionHead>
      <p className="section__lead reveal">
        Systems I designed, built and tested myself. Each one says exactly how finished it is.
      </p>
      <ProjectIndex />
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

/** A band of type that slides as you scroll past it: the loop, stated plainly. */
function Statement() {
  return (
    <div className="statement" aria-hidden="true">
      <p className="statement__line">
        <span>Build it.</span> <span className="statement__outline">Measure it.</span>{' '}
        <span>Test it.</span> <span className="statement__outline">Ship it.</span>
      </p>
    </div>
  );
}

function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <SectionHead index="03" label="Experience" id="experience-title">
        Experience
      </SectionHead>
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
      <SectionHead index="04" label="Skills" id="skills-title">
        Skills
      </SectionHead>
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
      <SectionHead index="05" label="Education" id="education-title">
        Education
      </SectionHead>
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
  const [github, linkedin] = [
    site.links.find((l) => l.label === 'GitHub'),
    site.links.find((l) => l.label === 'LinkedIn'),
  ];
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="contact__banner lit-border" data-spot>
        <div className="contact__flare" aria-hidden="true" />
        <p className="section-head__index data" aria-hidden="true">
          <span>06</span>
          <span className="section-head__rule" />
          <span>Contact</span>
        </p>
        <h2 id="contact-title" className="contact__title">
          <span className="mask">
            <span className="mask__inner">Have something worth building?</span>
          </span>
        </h2>
        <p className="contact__lead">
          I am interested in roles and collaborations in AI, automation, data and software. LinkedIn
          is the quickest way to reach me.
        </p>
        {site.email && (
          <p className="contact__email">
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        )}
        <div className="contact__actions">
          {linkedin && (
            <ExternalLink className="button button--signal" href={linkedin.href} data-magnetic>
              Message me on LinkedIn
              <Knob />
            </ExternalLink>
          )}
          {github && (
            <ExternalLink className="button" href={github.href} data-magnetic>
              See my code on GitHub
            </ExternalLink>
          )}
        </div>
      </div>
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
      <div className="guides" aria-hidden="true" />
      <div className="page-grid page-grid--hero">
        <Hero />
      </div>
      <Ticker />
      <div className="page-grid">
        <SectionRail />
        <div className="page-grid__content">
          <About />
          <Work />
          <Statement />
          <Experience />
          <Skills />
          <Education />
          <Contact />
        </div>
      </div>
    </>
  );
}
