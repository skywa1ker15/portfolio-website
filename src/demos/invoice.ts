/**
 * Invoice capture demo: reads the text of a supplier invoice, pulls out the
 * fields a bookkeeper would type in, and checks the sums and South African
 * VAT (15%). Every invoice here is made up for the demo.
 */

export const VAT_RATE = 0.15;

/**
 * Reads South African money formats: "R 1 234,56", "R1,234.56", "1234.56".
 * Returns null when the text holds no number.
 */
export function parseMoney(raw: string): number | null {
  let s = raw.replace(/[R\s ]/gi, '').replace(/[^\d.,-]/g, '');
  if (!/\d/.test(s)) return null;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    // Both present: whichever comes last is the decimal mark.
    const decimal = lastComma > lastDot ? ',' : '.';
    const thousands = decimal === ',' ? '.' : ',';
    s = s.split(thousands).join('').replace(decimal, '.');
  } else if (lastComma > -1) {
    s = /,\d{2}$/.test(s) ? s.replace(/,(?=\d{2}$)/, '.').replace(/,/g, '') : s.replace(/,/g, '');
  }
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');

/** Reads "3 December 2026", "2026-12-03" and "03/12/2026" (day first) into ISO dates. */
export function parseDate(raw: string): string | null {
  const iso = raw.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  const pad = (n: number) => String(n).padStart(2, '0');
  const valid = (y: number, m: number, d: number) => {
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCMonth() === m - 1 && date.getUTCDate() === d
      ? `${y}-${pad(m)}-${pad(d)}`
      : null;
  };
  if (iso) return valid(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const slash = raw.match(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/);
  if (slash) return valid(Number(slash[3]), Number(slash[2]), Number(slash[1]));
  const words = raw.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,9})\.?,?\s+(\d{4})\b/i);
  if (words) {
    const m = months.indexOf((words[2] ?? '').slice(0, 3).toLowerCase());
    if (m > -1) return valid(Number(words[3]), m + 1, Number(words[1]));
  }
  return null;
}

export interface LineItem {
  description: string;
  qty: number;
  unitPrice: number;
  amount: number;
}

export interface Extracted {
  supplier: string | null;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  dueDate: string | null;
  vatNumber: string | null;
  items: LineItem[];
  subtotal: number | null;
  vat: number | null;
  total: number | null;
}

export interface Check {
  label: string;
  ok: boolean;
  detail: string;
}

const moneyToken = String.raw`R?\s?-?\d{1,3}(?:[  ,]\d{3})*(?:[.,]\d{2})|R?\s?-?\d+(?:[.,]\d{2})?`;

/** The money value at the end of a labelled line, such as "VAT (15%): R 120,00". */
function labelled(lines: string[], label: RegExp, exclude?: RegExp): number | null {
  for (const line of lines) {
    if (!label.test(line) || exclude?.test(line)) continue;
    const values = [...line.matchAll(new RegExp(moneyToken, 'g'))]
      .map((m) => m[0])
      .filter((v) => !/^\s*1?5$/.test(v.replace(/[R\s]/g, ''))); // skip the "15" in "VAT 15%"
    const last = values.at(-1);
    if (last) return parseMoney(last);
  }
  return null;
}

function lineItem(line: string): LineItem | null {
  const m = line.match(
    new RegExp(
      String.raw`^\s*(.+?)\s{2,}(\d+(?:[.,]\d+)?)\s+(${moneyToken})\s+(${moneyToken})\s*$`,
    ),
  );
  if (!m) return null;
  const [, description = '', qtyText = '', unitText = '', amountText = ''] = m;
  const qty = Number.parseFloat(qtyText.replace(',', '.'));
  const unitPrice = parseMoney(unitText);
  const amount = parseMoney(amountText);
  if (unitPrice === null || amount === null || !Number.isFinite(qty)) return null;
  return { description: description.trim(), qty, unitPrice, amount };
}

const summaryLine = /\b(sub-?total|total|vat|amount due|balance|excl|incl)\b/i;

export function extractInvoice(text: string): Extracted {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\t/g, '  '));
  const nonEmpty = lines.map((l) => l.trim()).filter(Boolean);

  const fromLine = nonEmpty.find((l) => /^(from|supplier)\s*:/i.test(l));
  const supplier = fromLine
    ? fromLine.replace(/^(from|supplier)\s*:\s*/i, '')
    : (nonEmpty.find((l) => !/invoice|^date|^to\b|^bill/i.test(l)) ?? null);

  const numberMatch = text.match(
    /\b(?:invoice|inv)\s*(?:no\.?|number|num|#)?\s*[:#]?\s*([A-Z]{0,4}[-/]?\d[\w/-]*)/i,
  );
  const dateLine = nonEmpty.find((l) => /\b(invoice\s+)?date\b/i.test(l) && !/due/i.test(l));
  const dueLine = nonEmpty.find((l) => /\bdue\b/i.test(l) && parseDate(l));
  const vatNo = text.match(
    /\bVAT\s*(?:reg(?:istration)?\.?\s*)?(?:no\.?|number|#)\s*:?\s*(4\d{9})\b/i,
  );

  const items = lines
    .filter((l) => !summaryLine.test(l))
    .map(lineItem)
    .filter((i): i is LineItem => i !== null);

  return {
    supplier: supplier?.trim() || null,
    invoiceNumber: numberMatch?.[1] ?? null,
    invoiceDate: dateLine ? parseDate(dateLine) : null,
    dueDate: dueLine ? parseDate(dueLine) : null,
    vatNumber: vatNo?.[1] ?? null,
    items,
    subtotal: labelled(lines, /\b(sub-?total|excl(?:uding|\.)?\s*vat|total\s+excl)/i),
    vat: labelled(lines, /\bvat\b/i, /\b(excl|incl|reg|no\.?\s*:|number|total)/i),
    total: labelled(
      lines,
      /\b(total\s+(incl|due)|amount\s+due|balance\s+due|grand\s+total|^\s*total\b)/i,
      /excl|sub/i,
    ),
  };
}

const near = (a: number, b: number) => Math.abs(a - b) <= 0.02;
/** "R 2 025,00": formatted by hand so the server and every browser print the same thing. */
export function rand(n: number): string {
  const [whole = '0', cents = '00'] = Math.abs(n).toFixed(2).split('.');
  return `${n < 0 ? '-' : ''}R ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${cents}`;
}

/** The checks a careful bookkeeper does before capturing an invoice. */
export function checkInvoice(x: Extracted): Check[] {
  const checks: Check[] = [];
  for (const [label, value] of [
    ['Supplier found', x.supplier],
    ['Invoice number found', x.invoiceNumber],
    ['Invoice date found', x.invoiceDate],
  ] as const)
    checks.push({ label, ok: Boolean(value), detail: value ?? 'Not found, needs a person' });

  for (const item of x.items) {
    const expected = Math.round(item.qty * item.unitPrice * 100) / 100;
    if (!near(expected, item.amount))
      checks.push({
        label: `Line "${item.description}"`,
        ok: false,
        detail: `${item.qty} × ${rand(item.unitPrice)} is ${rand(expected)}, not ${rand(item.amount)}`,
      });
  }
  if (x.items.length && x.subtotal !== null) {
    const sum = Math.round(x.items.reduce((s, i) => s + i.amount, 0) * 100) / 100;
    checks.push({
      label: 'Lines add up to the subtotal',
      ok: near(sum, x.subtotal),
      detail: `Lines ${rand(sum)}, subtotal ${rand(x.subtotal)}`,
    });
  }
  if (x.subtotal !== null && x.vat !== null) {
    const expected = Math.round(x.subtotal * VAT_RATE * 100) / 100;
    checks.push({
      label: 'VAT is 15% of the subtotal',
      ok: near(expected, x.vat),
      detail: `Expected ${rand(expected)}, invoice says ${rand(x.vat)}`,
    });
  }
  if (x.subtotal !== null && x.vat !== null && x.total !== null) {
    const expected = Math.round((x.subtotal + x.vat) * 100) / 100;
    checks.push({
      label: 'Subtotal plus VAT equals the total',
      ok: near(expected, x.total),
      detail: `Expected ${rand(expected)}, invoice says ${rand(x.total)}`,
    });
  } else {
    checks.push({
      label: 'Totals found',
      ok: false,
      detail: 'Subtotal, VAT or total is missing, needs a person',
    });
  }
  return checks;
}

const csvCell = (v: string | number | null) => {
  const s = v === null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** One row per line item, with the invoice's details repeated, ready for Excel. */
export function toCsv(x: Extracted): string {
  const head = ['Supplier', 'Invoice', 'Date', 'Description', 'Qty', 'Unit price', 'Amount'];
  const rows = (x.items.length ? x.items : [null]).map((i) => [
    x.supplier,
    x.invoiceNumber,
    x.invoiceDate,
    i?.description ?? '',
    i?.qty ?? '',
    i?.unitPrice ?? '',
    i?.amount ?? '',
  ]);
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
}

export interface SampleInvoice {
  id: string;
  name: string;
  text: string;
}

export const sampleInvoices: SampleInvoice[] = [
  {
    id: 'hardware',
    name: 'Hardware supplier',
    text: `Kestrel Hardware (fictional)
12 Sample Road, Pinetown
VAT No: 4000000001

TAX INVOICE
Invoice No: KH-10482
Date: 3 December 2026
Due date: 2 January 2027

Description                 Qty   Unit price    Amount
PVC pipe 40mm, 3m length      4   R 85.00       R 340.00
Elbow joint 40mm             10   R 12.50       R 125.00
Tap washer set                2   R 39.99       R 79.98

Subtotal                                        R 544.98
VAT 15%                                         R 81.75
Total due                                       R 626.73`,
  },
  {
    id: 'printing',
    name: 'Print shop, comma decimals',
    text: `Supplier: Bluegum Print & Signs (fictional)
Tax invoice #BP/2026/311
Invoice date: 28/11/2026

Item                          Qty    Price        Line total
A5 flyers, full colour        500    R 1,20       R 600,00
Vehicle magnet signs            2    R 450,00     R 900,00
Design time (hours)           1,5    R 350,00     R 525,00

Amount excl. VAT:   R 2 025,00
VAT @ 15%:          R 303,75
Amount due:         R 2 328,75`,
  },
  {
    id: 'cleaning',
    name: 'Cleaning supplies, with an error',
    text: `Coastline Cleaning Supplies (fictional)
INVOICE
Inv number: CCS-7731
Date: 2026-12-05

Floor cleaner 5L              3    R 189.00     R 567.00
Microfibre cloths (pack)      6    R 45.00      R 290.00
Refuse bags (roll)           12    R 32.50      R 390.00

Sub-total                                      R 1 247.00
VAT                                            R 187.05
Total                                          R 1 434.05`,
  },
];
