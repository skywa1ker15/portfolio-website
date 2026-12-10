/**
 * Inbox triage demo: a small multinomial naive Bayes classifier, trained in
 * the browser on labelled sample messages, plus rule-based urgency and
 * detail extraction. Every message here is made up for the demo.
 */

export type Category = 'quote' | 'booking' | 'complaint' | 'billing' | 'general';

export const categories: Record<Category, { label: string; route: string }> = {
  quote: { label: 'Quote request', route: 'Sales: add to the leads sheet' },
  booking: { label: 'Booking or callout', route: 'Diary: check the calendar' },
  complaint: { label: 'Complaint', route: 'Owner: reply personally today' },
  billing: { label: 'Invoice or payment', route: 'Accounts: match to the invoice' },
  general: { label: 'General question', route: 'Front desk: send the standard answer' },
};

/** Labelled training messages for a fictional plumbing business in Durban. */
export const trainingSet: { text: string; label: Category }[] = [
  { label: 'quote', text: 'Can you give me a quote to replace my geyser?' },
  { label: 'quote', text: 'How much would it cost to install a new toilet and basin?' },
  { label: 'quote', text: 'Please send a price for fixing a leaking kitchen tap' },
  { label: 'quote', text: 'Looking for an estimate to redo the plumbing in our bathroom' },
  { label: 'quote', text: 'What do you charge to unblock a drain? Need pricing first' },
  { label: 'quote', text: 'Could I get a quotation for a solar geyser installation' },
  { label: 'quote', text: 'Interested in a new water tank, what are your rates' },
  { label: 'quote', text: 'Roughly what would a full bathroom renovation cost' },
  { label: 'quote', text: 'Do you quote for commercial jobs? We need pipes replaced at our shop' },
  { label: 'quote', text: 'Price please for moving a sink to the other wall' },
  { label: 'booking', text: 'Can someone come out on Thursday morning to look at the shower?' },
  { label: 'booking', text: 'I need to reschedule my appointment from Monday to Wednesday' },
  { label: 'booking', text: 'Is the plumber still coming tomorrow at 10?' },
  { label: 'booking', text: 'Please book a visit for next week, any afternoon works' },
  { label: 'booking', text: 'Can we move the booking to Friday, I will not be home' },
  { label: 'booking', text: 'What time will your technician arrive today?' },
  { label: 'booking', text: 'I would like to book a service for my geyser on Saturday' },
  { label: 'booking', text: 'Need to cancel the appointment on the 14th, sorry' },
  { label: 'booking', text: 'When is your next available slot for a callout' },
  { label: 'booking', text: 'Confirming that Tuesday at 2pm suits us for the inspection' },
  { label: 'complaint', text: 'The leak you fixed last week is dripping again, not happy' },
  { label: 'complaint', text: 'Your plumber left a mess in my kitchen and did not clean up' },
  { label: 'complaint', text: 'Very disappointed, nobody arrived for the appointment' },
  { label: 'complaint', text: 'The new tap is already broken, this is poor workmanship' },
  { label: 'complaint', text: 'I was overcharged and the job is still not done properly' },
  { label: 'complaint', text: 'Terrible service, I have been waiting three days for a call back' },
  { label: 'complaint', text: 'The technician was rude and the problem is worse now' },
  { label: 'complaint', text: 'Unacceptable, water damage after your team worked here' },
  { label: 'complaint', text: 'I am unhappy with the work and want someone to fix it' },
  { label: 'complaint', text: 'Still waiting for the warranty repair you promised' },
  { label: 'billing', text: 'Please resend the invoice for the job at our house' },
  { label: 'billing', text: 'I paid by EFT yesterday, can you confirm you received payment' },
  { label: 'billing', text: 'Your invoice amount does not match the quote' },
  { label: 'billing', text: 'Proof of payment attached for invoice INV-2231' },
  { label: 'billing', text: 'What are your banking details for the deposit' },
  { label: 'billing', text: 'Can I pay the account in two instalments' },
  { label: 'billing', text: 'Statement shows an amount owing but I settled it last month' },
  { label: 'billing', text: 'Please send a VAT invoice with our company name' },
  { label: 'billing', text: 'Is the callout fee included in this invoice' },
  { label: 'billing', text: 'Account query, I think I was billed twice' },
  { label: 'general', text: 'What are your opening hours over the holidays?' },
  { label: 'general', text: 'Do you work in the Ballito area?' },
  { label: 'general', text: 'Are your plumbers registered and certified?' },
  { label: 'general', text: 'Do you sell spare parts or only do installations' },
  { label: 'general', text: 'Which brands of geyser do you recommend' },
  { label: 'general', text: 'Do you have an emergency number after hours' },
  { label: 'general', text: 'Is there parking at your branch for collections' },
  { label: 'general', text: 'Do you offer any guarantee on your work' },
  { label: 'general', text: 'Can you tell me if you cover Pietermaritzburg' },
  { label: 'general', text: 'Do you also do electrical work or only plumbing' },
  { label: 'quote', text: 'Need a quote for a new outside tap and hose pipe' },
  { label: 'quote', text: 'Can you price a geyser replacement for a three bedroom house' },
  { label: 'quote', text: 'Please quote me for fitting a new shower mixer' },
  { label: 'quote', text: 'What would you charge to install a dishwasher connection' },
  { label: 'quote', text: 'Looking for pricing on a pressure pump for our borehole' },
  { label: 'quote', text: 'Send me an estimate for re-piping the kitchen' },
  { label: 'booking', text: 'Pipe burst in the garage, please send someone urgently' },
  { label: 'booking', text: 'Water everywhere from the geyser, can a plumber come out now' },
  { label: 'booking', text: 'Please send a technician to unblock the drain this afternoon' },
  { label: 'booking', text: 'Can you fit us in on Monday for the leaking geyser' },
  { label: 'booking', text: 'Need a plumber at our flat today, the toilet will not stop running' },
  { label: 'booking', text: 'Please arrange a callout for the blocked sewer line tomorrow' },
  { label: 'complaint', text: 'Not happy at all, the geyser you installed has stopped working' },
  { label: 'complaint', text: 'Nobody has returned my calls about the job you did badly' },
  { label: 'complaint', text: 'The tiles were cracked by your team and nobody has apologised' },
  { label: 'complaint', text: 'Shocking work, the drain is blocked again after two days' },
  { label: 'complaint', text: 'I want a refund, the problem was never fixed' },
  { label: 'complaint', text: 'Your plumber was two hours late and did not finish' },
  { label: 'billing', text: 'Please send your banking details so I can pay' },
  { label: 'billing', text: 'Received your invoice, when is the payment due' },
  { label: 'billing', text: 'Can you email a copy of the receipt for my records' },
  { label: 'billing', text: 'I need a statement for the last three months' },
  { label: 'billing', text: 'Please check the invoice, the VAT looks wrong' },
  { label: 'billing', text: 'Has my deposit payment reflected yet' },
  { label: 'general', text: 'What areas do you service around Durban' },
  { label: 'general', text: 'Are you open on Saturdays' },
  { label: 'general', text: 'Do you do work for body corporates and complexes' },
  { label: 'general', text: 'How long have you been in business' },
  { label: 'general', text: 'Do your plumbers carry ID when they visit' },
  { label: 'general', text: 'Do you install water filters as well' },
];

const stopwords = new Set(
  'a an and are am as at be but by can could do does for from had has have i if in is it its me my of on or our please so that the their them this to us was we were what when which will with would you your yes hi hello thanks thank regards how morning'.split(
    ' ',
  ),
);

/** Words that mean the same thing to this business, folded together. */
const synonyms: Record<string, string> = {
  quotation: 'quote',
  estimate: 'quote',
  pric: 'price',
  cost: 'price',
  charge: 'price',
  rate: 'price',
  much: 'price',
  unhappy: 'disappoint',
  disappointed: 'disappoint',
  callout: 'visit',
  technician: 'plumber',
};

/** Lowercase words with stopwords removed and a light suffix trim, so "leaking" meets "leak". */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopwords.has(w) && !/^\d+$/.test(w))
    .map((w) =>
      w.length > 5 ? w.replace(/(ing|ed|es)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w,
    )
    .map((w) => synonyms[w] ?? w);
}

export interface Model {
  labels: Category[];
  logPrior: Record<Category, number>;
  counts: Record<Category, Map<string, number>>;
  totals: Record<Category, number>;
  vocab: Set<string>;
}

export function train(data: { text: string; label: Category }[]): Model {
  const labels = Object.keys(categories) as Category[];
  const counts = {} as Record<Category, Map<string, number>>;
  const totals = {} as Record<Category, number>;
  const docs = {} as Record<Category, number>;
  const vocab = new Set<string>();
  for (const l of labels) {
    counts[l] = new Map();
    totals[l] = 0;
    docs[l] = 0;
  }
  for (const { text, label } of data) {
    docs[label]++;
    for (const w of tokenize(text)) {
      counts[label].set(w, (counts[label].get(w) ?? 0) + 1);
      totals[label]++;
      vocab.add(w);
    }
  }
  const logPrior = {} as Record<Category, number>;
  for (const l of labels) logPrior[l] = Math.log((docs[l] + 1) / (data.length + labels.length));
  return { labels, logPrior, counts, totals, vocab };
}

function logLikelihood(model: Model, label: Category, word: string): number {
  // Laplace smoothing keeps unseen words from zeroing out a category.
  return Math.log(
    ((model.counts[label].get(word) ?? 0) + 1) / (model.totals[label] + model.vocab.size),
  );
}

export interface Classification {
  label: Category;
  /** Probability of each category, highest first. */
  scores: { label: Category; p: number }[];
  /** Known words that pushed the decision most toward the winning category. */
  evidence: string[];
  /** True when the model is not confident enough to act on its own. */
  unsure: boolean;
}

export function classify(model: Model, text: string): Classification {
  const words = tokenize(text).filter((w) => model.vocab.has(w));
  const raw = model.labels.map((label) => ({
    label,
    s: model.logPrior[label] + words.reduce((sum, w) => sum + logLikelihood(model, label, w), 0),
  }));
  const max = Math.max(...raw.map((r) => r.s));
  const exp = raw.map((r) => ({ label: r.label, e: Math.exp(r.s - max) }));
  const z = exp.reduce((s, r) => s + r.e, 0);
  const scores = exp.map((r) => ({ label: r.label, p: r.e / z })).sort((a, b) => b.p - a.p);
  const top = scores[0] ?? { label: model.labels[0] as Category, p: 0 };
  const label = top.label;
  const others = model.labels.filter((l) => l !== label);
  const lift = (w: string) =>
    logLikelihood(model, label, w) -
    others.reduce((s, l) => s + logLikelihood(model, l, w), 0) / others.length;
  const evidence = [...new Set(words)]
    .map((w) => ({ w, lift: lift(w) }))
    .filter((x) => x.lift > 0.4)
    .sort((a, b) => b.lift - a.lift)
    .slice(0, 4)
    .map((x) => x.w);
  return { label, scores, evidence, unsure: words.length === 0 || top.p < 0.5 };
}

export type Urgency = 'High' | 'Medium' | 'Normal';

const urgentPattern =
  /\b(urgent|asap|emergency|burst|flood(ing|ed)?|no water|gushing|right now|immediately|tonight)\b/i;

export function urgencyOf(text: string, label: Category): Urgency {
  if (urgentPattern.test(text)) return 'High';
  if (label === 'complaint' || /\b(today|this morning|this afternoon)\b/i.test(text))
    return 'Medium';
  return 'Normal';
}

export const kznAreas = [
  'Amanzimtoti',
  'Ballito',
  'Berea',
  'Chatsworth',
  'Durban North',
  'Glenwood',
  'Hillcrest',
  'Kloof',
  'La Lucia',
  'Morningside',
  'Musgrave',
  'Phoenix',
  'Pietermaritzburg',
  'Pinetown',
  'Scottburgh',
  'Umhlanga',
  'Umlazi',
  'Westville',
];

export interface Details {
  phone?: string;
  area?: string;
  when?: string;
  invoice?: string;
  amount?: string;
}

/** Pulls the details a person would copy into a job card. */
export function extractDetails(text: string): Details {
  const d: Details = {};
  const phone = text.match(/(?:\+27\s?|\b0)(?:\d{2})[\s-]?\d{3}[\s-]?\d{4}\b/);
  if (phone) d.phone = phone[0].trim();
  const area = kznAreas.find((a) => new RegExp(`\\b${a}\\b`, 'i').test(text));
  if (area) d.area = area;
  const when = text.match(
    /\b(today|tomorrow|tonight|next week|(?:on\s)?(?:mon|tues|wednes|thurs|fri|satur|sun)day(?:\s(?:morning|afternoon|at \d{1,2}(?::\d{2})?\s?(?:am|pm)?))?|\d{1,2}(?:st|nd|rd|th)?\s(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|the \d{1,2}(?:st|nd|rd|th))\b/i,
  );
  if (when) d.when = when[0].replace(/^on\s/i, '');
  const invoice = text.match(/\bINV[-\s]?\d{2,}\b/i);
  if (invoice) d.invoice = invoice[0].toUpperCase().replace(/\s/, '-');
  const amount = text.match(/\bR\s?\d[\d\s,]*(?:[.,]\d{2})?\b/);
  if (amount) d.amount = amount[0].trim();
  return d;
}

/** A first draft for a person to check and send, never sent automatically. */
export function draftReply(label: Category, name: string, d: Details): string {
  const hi = `Hi ${name},`;
  const area = d.area ? ` in ${d.area}` : '';
  const when = d.when ? ` for ${d.when}` : '';
  switch (label) {
    case 'quote':
      return `${hi}\n\nThanks for asking. To give you an accurate quote${area}, could you send a photo or two of the job and the best time for a site visit? We will come back to you with a fixed price.\n\nKind regards`;
    case 'booking':
      return `${hi}\n\nThanks, we have your request${when}. We will confirm the exact time shortly${d.phone ? ` on ${d.phone}` : ''}.\n\nKind regards`;
    case 'complaint':
      return `${hi}\n\nI am sorry to hear this and I want to put it right. I will call you today${d.phone ? ` on ${d.phone}` : ''} to arrange a time for us to come back at no charge.\n\nKind regards`;
    case 'billing':
      return `${hi}\n\nThank you. We are checking ${d.invoice ? `invoice ${d.invoice}` : 'your account'} and will reply with an updated statement by end of day.\n\nKind regards`;
    default:
      return `${hi}\n\nThanks for getting in touch. Here is the answer to your question, and you are welcome to call us during office hours if anything is unclear.\n\nKind regards`;
  }
}

export interface InboxMessage {
  id: string;
  from: string;
  subject: string;
  body: string;
}

/** Messages the model has never seen, to show it working on new text. */
export const sampleInbox: InboxMessage[] = [
  {
    id: 'm1',
    from: 'Thandi',
    subject: 'Burst pipe!!',
    body: 'Urgent, a pipe burst under the sink and water is everywhere. We are in Westville, please send someone now. 083 000 1111',
  },
  {
    id: 'm2',
    from: 'Pieter',
    subject: 'New geyser',
    body: 'Hi, how much would you charge to supply and install a 150 litre geyser in Hillcrest?',
  },
  {
    id: 'm3',
    from: 'Ayesha',
    subject: 'Payment',
    body: 'Morning, I have paid INV-2287 by EFT, can you confirm you received it? Amount was R 1 840,00.',
  },
  {
    id: 'm4',
    from: 'Sipho',
    subject: 'Change of date',
    body: 'Can we move the plumber visit to Friday afternoon instead? I have to work on Thursday.',
  },
  {
    id: 'm5',
    from: 'Grace',
    subject: 'Not happy',
    body: 'The toilet you repaired is leaking again and there is water damage on the floor. Very disappointed.',
  },
  {
    id: 'm6',
    from: 'Kumar',
    subject: 'Question',
    body: 'Do you cover Umhlanga, and are you open on public holidays?',
  },
];
