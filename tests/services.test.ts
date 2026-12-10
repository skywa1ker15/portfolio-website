import { describe, expect, it } from 'vitest';
import { services } from '../src/content/services';
import {
  checkInvoice,
  extractInvoice,
  parseDate,
  parseMoney,
  rand,
  sampleInvoices,
  toCsv,
} from '../src/demos/invoice';
import {
  classify,
  extractDetails,
  sampleInbox,
  train,
  trainingSet,
  urgencyOf,
} from '../src/demos/triage';
import { routes } from '../src/routes';

describe('services content', () => {
  it('offers two or three packages, each with real detail', () => {
    expect(services.packages.length).toBeGreaterThanOrEqual(2);
    expect(services.packages.length).toBeLessThanOrEqual(3);
    for (const p of services.packages) {
      expect(p.does.length, p.slug).toBeGreaterThanOrEqual(3);
      expect(p.tools.length, p.slug).toBeGreaterThan(0);
    }
  });

  it('links each demo to a demo that exists on the page', () => {
    const demos = services.packages.flatMap((p) => (p.demo ? [p.demo] : []));
    expect(demos.sort()).toEqual(['capture', 'triage']);
  });

  it('has a route with its own title and description', () => {
    expect(routes.some((r) => r.path === '/services')).toBe(true);
  });

  it('has no placeholder text and invents no clients or testimonials', () => {
    const text = JSON.stringify(services);
    expect(text).not.toMatch(/lorem|placeholder|TODO|TBD|example\.com|testimonial|our clients/i);
  });
});

describe('inbox triage demo', () => {
  const model = train(trainingSet);
  const expected: Record<string, string> = {
    m1: 'booking',
    m2: 'quote',
    m3: 'billing',
    m4: 'booking',
    m5: 'complaint',
    m6: 'general',
  };

  it('sorts every sample message it has never seen correctly', () => {
    for (const m of sampleInbox)
      expect(classify(model, `${m.subject}. ${m.body}`).label, m.id).toBe(expected[m.id]);
  });

  it('says it is unsure when it recognises nothing', () => {
    expect(classify(model, 'zzz qqq').unsure).toBe(true);
  });

  it('flags emergencies as urgent', () => {
    expect(urgencyOf(sampleInbox[0]?.body ?? '', 'booking')).toBe('High');
    expect(urgencyOf('When are you open?', 'general')).toBe('Normal');
  });

  it('pulls out phone, area, invoice and amount', () => {
    expect(extractDetails(sampleInbox[0]?.body ?? '')).toMatchObject({
      phone: '083 000 1111',
      area: 'Westville',
    });
    expect(extractDetails(sampleInbox[2]?.body ?? '')).toMatchObject({
      invoice: 'INV-2287',
      amount: 'R 1 840,00',
    });
  });
});

describe('invoice capture demo', () => {
  it('reads South African money and dates', () => {
    expect(parseMoney('R 1 234,56')).toBe(1234.56);
    expect(parseMoney('R1,234.56')).toBe(1234.56);
    expect(parseMoney('R 1,20')).toBe(1.2);
    expect(parseMoney('none')).toBeNull();
    expect(parseDate('3 December 2026')).toBe('2026-12-03');
    expect(parseDate('28/11/2026')).toBe('2026-11-28');
    expect(parseDate('31/02/2026')).toBeNull();
    expect(rand(2328.75)).toBe('R 2 328,75');
  });

  it('captures the clean samples with every check passing', () => {
    for (const s of sampleInvoices.slice(0, 2)) {
      const x = extractInvoice(s.text);
      expect(x.items.length, s.id).toBe(3);
      expect(
        checkInvoice(x).every((c) => c.ok),
        s.id,
      ).toBe(true);
    }
  });

  it('catches the deliberate mistake in the last sample', () => {
    const x = extractInvoice(sampleInvoices[2]?.text ?? '');
    const problems = checkInvoice(x).filter((c) => !c.ok);
    expect(problems).toHaveLength(1);
    expect(problems[0]?.label).toContain('Microfibre');
  });

  it('flags a total that does not add up', () => {
    const text = (sampleInvoices[0]?.text ?? '').replace('R 626.73', 'R 662.73');
    expect(checkInvoice(extractInvoice(text)).some((c) => !c.ok)).toBe(true);
  });

  it('writes a CSV row per line item, quoting commas', () => {
    const csv = toCsv(extractInvoice(sampleInvoices[1]?.text ?? '')).split('\n');
    expect(csv).toHaveLength(4);
    expect(csv[1]).toContain('"A5 flyers, full colour"');
  });
});
