import { useId, useMemo, useState } from 'react';
import {
  type Category,
  categories,
  classify,
  draftReply,
  extractDetails,
  sampleInbox,
  train,
  trainingSet,
  urgencyOf,
} from '../demos/triage';

const model = train(trainingSet);

const detailLabels = {
  phone: 'Phone',
  area: 'Area',
  when: 'When',
  invoice: 'Invoice',
  amount: 'Amount',
} as const;

/** Sort an inbox in the browser: pick a sample message or type your own. */
export function TriageDemo() {
  const [selected, setSelected] = useState(sampleInbox[0]?.id ?? 'own');
  const [own, setOwn] = useState('');
  const ownId = useId();
  const message = sampleInbox.find((m) => m.id === selected);
  const usingOwn = selected === 'own';
  const text = usingOwn ? own : `${message?.subject ?? ''}. ${message?.body ?? ''}`;
  const name = usingOwn ? 'there' : (message?.from ?? 'there');

  const sorted = useMemo(
    () =>
      sampleInbox.map((m) => {
        const c = classify(model, `${m.subject}. ${m.body}`);
        return { id: m.id, label: c.label, urgency: urgencyOf(m.body, c.label) };
      }),
    [],
  );

  const result = text.trim() ? classify(model, text) : null;
  const urgency = result ? urgencyOf(text, result.label) : null;
  const details = extractDetails(text);
  const detailEntries = Object.entries(details) as [keyof typeof detailLabels, string][];

  return (
    <div className="demo lit-border" data-spot>
      <div className="demo__bar data">
        <span>Demo 1</span>
        <span>Runs in your browser, nothing is sent anywhere</span>
      </div>
      <div className="demo__grid">
        <div className="demo__inbox">
          <p className="demo__label data">Sample inbox</p>
          <ul className="inbox" role="list">
            {sampleInbox.map((m) => {
              const s = sorted.find((x) => x.id === m.id);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    className="inbox__item"
                    aria-pressed={selected === m.id}
                    onClick={() => setSelected(m.id)}
                  >
                    <span className="inbox__from">{m.from}</span>
                    <span className="inbox__subject">{m.subject}</span>
                    {s && (
                      <span className="inbox__tags">
                        <span className="tag" data-cat={s.label}>
                          {categories[s.label].label}
                        </span>
                        {s.urgency === 'High' && (
                          <span className="tag" data-urgent="true">
                            Urgent
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                className="inbox__item"
                aria-pressed={usingOwn}
                onClick={() => setSelected('own')}
              >
                <span className="inbox__from">You</span>
                <span className="inbox__subject">Type your own message</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="demo__work">
          {usingOwn ? (
            <div className="demo__field">
              <label htmlFor={ownId} className="demo__label data">
                Your message
              </label>
              <textarea
                id={ownId}
                rows={4}
                value={own}
                placeholder="For example: Can you come out tomorrow morning? The geyser in Ballito is leaking."
                onChange={(e) => setOwn(e.target.value)}
              />
            </div>
          ) : (
            message && (
              <div className="demo__message">
                <p className="demo__label data">From {message.from}</p>
                <p className="demo__subject">{message.subject}</p>
                <p>{message.body}</p>
              </div>
            )
          )}

          {result ? (
            <div className="demo__result" aria-live="polite">
              <dl className="demo__facts">
                <div>
                  <dt>Category</dt>
                  <dd>
                    {result.unsure
                      ? 'Not sure, a person should look'
                      : categories[result.label].label}
                  </dd>
                </div>
                <div>
                  <dt>Urgency</dt>
                  <dd data-urgency={urgency}>{urgency}</dd>
                </div>
                <div>
                  <dt>Send to</dt>
                  <dd>
                    {result.unsure ? 'Front desk to check' : categories[result.label].route}
                  </dd>
                </div>
                {detailEntries.map(([key, value]) => (
                  <div key={key}>
                    <dt>{detailLabels[key]}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="scores" aria-label="How sure the model is">
                {result.scores.map((s) => (
                  <div key={s.label} className="scores__row">
                    <span>{categories[s.label as Category].label}</span>
                    <span className="scores__bar">
                      <span style={{ width: `${Math.round(s.p * 100)}%` }} />
                    </span>
                    <span className="data">{Math.round(s.p * 100)}%</span>
                  </div>
                ))}
              </div>
              {result.evidence.length > 0 && (
                <p className="demo__note">
                  Words that decided it: <span className="data">{result.evidence.join(', ')}</span>
                </p>
              )}

              {!result.unsure && (
                <div className="demo__draft">
                  <p className="demo__label data">Draft reply, waiting for your approval</p>
                  <pre>{draftReply(result.label, name, details)}</pre>
                </div>
              )}
            </div>
          ) : (
            <p className="demo__note">Type a message to see how it would be sorted.</p>
          )}
        </div>
      </div>
      <p className="demo__foot">
        How it works: a naive Bayes text classifier trained in your browser on{' '}
        {trainingSet.length} labelled sample messages for a made-up Durban plumbing business, plus
        rules for urgency and for picking out details. A real build learns from your own past
        emails.
      </p>
    </div>
  );
}
