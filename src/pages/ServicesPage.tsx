import { ExternalLink } from '../components/ExternalLink';
import { InvoiceDemo } from '../components/InvoiceDemo';
import { Knob } from '../components/Knob';
import { SectionHead } from '../components/SectionHead';
import { TriageDemo } from '../components/TriageDemo';
import { services } from '../content/services';
import { site } from '../content/site';

const demoNames: Record<string, string> = {
  triage: 'Try the inbox demo',
  capture: 'Try the invoice demo',
};

function ContactActions() {
  const linkedin = site.links.find((l) => l.label === 'LinkedIn');
  return (
    <div className="contact__actions">
      {site.email && (
        <a
          className="button button--signal"
          href={`mailto:${site.email}?subject=${encodeURIComponent('Automation for my business')}`}
          data-magnetic
        >
          Email me about your business
          <Knob />
        </a>
      )}
      {linkedin && (
        <ExternalLink
          className={site.email ? 'button' : 'button button--signal'}
          href={linkedin.href}
          data-magnetic
        >
          Message me on LinkedIn
          {!site.email && <Knob />}
        </ExternalLink>
      )}
    </div>
  );
}

export function ServicesPage() {
  return (
    <>
      <div className="guides" aria-hidden="true" />
      <div className="services">
        <header className="services__hero">
          <p className="section-head__index data">
            <span>For small businesses</span>
            <span className="section-head__rule" />
            <span>{site.location}</span>
          </p>
          <h1 className="services__title display">
            Less admin, <em className="grad">more business.</em>
          </h1>
          <p className="section__lead">{services.intro}</p>
          <p className="services__audience">{services.audience}</p>
          <div className="hero__actions">
            <a className="button button--primary" href="#demos" data-magnetic>
              Try the demos
              <Knob />
            </a>
            <a className="button" href="#start" data-magnetic>
              Start a project
            </a>
          </div>
        </header>

        <section id="packages" className="section" aria-labelledby="packages-title">
          <SectionHead index="01" label="Services" id="packages-title">
            What I can <em className="grad">automate</em>
          </SectionHead>
          <ol className="packages" role="list">
            {services.packages.map((p) => (
              <li key={p.slug} className="package lit-border reveal" data-spot>
                <h3 className="package__name">{p.name}</h3>
                <p className="package__for">{p.forWho}</p>
                <ul className="package__does">
                  {p.does.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <p className="package__tools data">{p.tools.join(' · ')}</p>
                <p className="package__price">{p.price ?? 'Fixed quote after a short call'}</p>
                {p.demo && (
                  <a className="package__demo" href={`#${p.demo}`}>
                    {demoNames[p.demo]}
                  </a>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section id="demos" className="section" aria-labelledby="demos-title">
          <SectionHead index="02" label="Demos" id="demos-title">
            See it <em className="grad">working</em>
          </SectionHead>
          <p className="section__lead">
            Two small, real automations you can use right here. The businesses, messages and
            invoices are made up.
          </p>
          <div id="triage" className="demo-block">
            <h3 className="demo-block__title">Sort an inbox</h3>
            <p className="demo-block__lead">
              Pick a message to see its category, urgency, the details pulled out of it and a draft
              reply. Or type your own.
            </p>
            <TriageDemo />
          </div>
          <div id="capture" className="demo-block">
            <h3 className="demo-block__title">Capture an invoice</h3>
            <p className="demo-block__lead">
              Pick an invoice to see the fields and checks, or paste the text of one of your own.
            </p>
            <InvoiceDemo />
          </div>
        </section>

        <section id="how" className="section" aria-labelledby="how-title">
          <SectionHead index="03" label="How it works" id="how-title">
            How a project <em className="grad">runs</em>
          </SectionHead>
          <ol className="loop__grid process" role="list">
            {services.process.map((step, i) => (
              <li key={step.name} className="loop__cell reveal" data-spot>
                <span className="loop__index data">{String(i + 1).padStart(2, '0')}</span>
                <span className="loop__name">{step.name}</span>
                <span className="loop__text">{step.text}</span>
              </li>
            ))}
          </ol>
          <ul className="principles" role="list">
            {services.principles.map((p) => (
              <li key={p.name} className="reveal">
                <h3>{p.name}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="start" className="section contact" aria-labelledby="start-title">
          <div className="contact__banner lit-border" data-spot>
            <div className="contact__flare" aria-hidden="true" />
            <h2 id="start-title" className="contact__title">
              What eats <em className="grad">your week?</em>
            </h2>
            <p className="contact__lead">
              Tell me the task you would most like to stop doing by hand. I will tell you honestly
              whether it is worth automating, and what it would take.
            </p>
            {site.email && (
              <p className="contact__email">
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            )}
            <ContactActions />
          </div>
        </section>
      </div>
    </>
  );
}
