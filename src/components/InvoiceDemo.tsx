import { useId, useState } from 'react';
import { checkInvoice, extractInvoice, rand, sampleInvoices, toCsv } from '../demos/invoice';

/** Capture an invoice in the browser: pick a sample or paste the text of your own. */
export function InvoiceDemo() {
  const [selected, setSelected] = useState(sampleInvoices[0]?.id ?? 'own');
  const [text, setText] = useState(sampleInvoices[0]?.text ?? '');
  const textId = useId();

  const pick = (id: string) => {
    const sample = sampleInvoices.find((s) => s.id === id);
    setSelected(id);
    setText(sample ? sample.text : '');
  };

  const x = extractInvoice(text);
  const checks = text.trim() ? checkInvoice(x) : [];
  const problems = checks.filter((c) => !c.ok);

  const download = () => {
    const blob = new Blob([toCsv(x)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(x.invoiceNumber ?? 'invoice').replace(/[^\w-]/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields: [string, string | null][] = [
    ['Supplier', x.supplier],
    ['Invoice number', x.invoiceNumber],
    ['Invoice date', x.invoiceDate],
    ['Due date', x.dueDate],
    ['Supplier VAT number', x.vatNumber],
    ['Subtotal', x.subtotal === null ? null : rand(x.subtotal)],
    ['VAT', x.vat === null ? null : rand(x.vat)],
    ['Total', x.total === null ? null : rand(x.total)],
  ];

  return (
    <div className="demo lit-border" data-spot>
      <div className="demo__bar data">
        <span>Demo 2</span>
        <span>Runs in your browser, nothing is sent anywhere</span>
      </div>
      <div className="demo__choices" role="group" aria-label="Sample invoices">
        {sampleInvoices.map((s) => (
          <button
            key={s.id}
            type="button"
            className="chip"
            aria-pressed={selected === s.id}
            onClick={() => pick(s.id)}
          >
            {s.name}
          </button>
        ))}
        <button
          type="button"
          className="chip"
          aria-pressed={selected === 'own'}
          onClick={() => pick('own')}
        >
          Paste your own
        </button>
      </div>
      <div className="demo__grid demo__grid--even">
        <div className="demo__field">
          <label htmlFor={textId} className="demo__label data">
            Invoice text
          </label>
          <textarea
            id={textId}
            className="demo__source"
            rows={18}
            spellCheck={false}
            value={text}
            placeholder="Paste the text of an invoice, from a PDF or an email."
            onChange={(e) => {
              setText(e.target.value);
              setSelected('own');
            }}
          />
        </div>

        <div className="demo__result" aria-live="polite">
          {text.trim() ? (
            <>
              <p className="demo__verdict" data-ok={problems.length === 0}>
                {problems.length === 0
                  ? 'Ready to capture: every check passed'
                  : `Hold before paying: ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'} found`}
              </p>
              <dl className="demo__facts">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd data-missing={value === null}>{value ?? 'Not found'}</dd>
                  </div>
                ))}
              </dl>

              {x.items.length > 0 && (
                <div className="demo__table">
                  <table>
                    <caption className="demo__label data">Line items</caption>
                    <thead>
                      <tr>
                        <th scope="col">Item</th>
                        <th scope="col">Qty</th>
                        <th scope="col">Unit</th>
                        <th scope="col">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {x.items.map((i, n) => (
                        <tr key={`${i.description}-${n}`}>
                          <td>{i.description}</td>
                          <td>{i.qty}</td>
                          <td>{rand(i.unitPrice)}</td>
                          <td>{rand(i.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <ul className="checks" role="list">
                {checks.map((c) => (
                  <li key={c.label} data-ok={c.ok}>
                    <span className="checks__mark" aria-hidden="true">
                      {c.ok ? '✓' : '!'}
                    </span>
                    <span>
                      <span className="visually-hidden">{c.ok ? 'Passed: ' : 'Problem: '}</span>
                      {c.label}
                      <span className="checks__detail">{c.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <button type="button" className="button" onClick={download}>
                Download as CSV
              </button>
            </>
          ) : (
            <p className="demo__note">Paste an invoice to see what it captures.</p>
          )}
        </div>
      </div>
      <p className="demo__foot">
        How it works: pattern rules read the fields from the text, then arithmetic checks every
        line, the subtotal and VAT at 15%. The three invoices are made up, and the last one has a
        deliberate mistake. A real build can also read PDFs and scans, and write straight into your
        spreadsheet.
      </p>
    </div>
  );
}
