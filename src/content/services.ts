/**
 * The automation services offered to small businesses, shown on /services.
 *
 * `price` stays null until Rushil sets one; the page then says each job gets
 * a fixed quote instead of showing a number. Set it as text, for example
 * 'From R 4 000', to show it on the card.
 */

export interface ServicePackage {
  slug: string;
  name: string;
  /** Who it is for, in their words. */
  forWho: string;
  /** What the automation does, one outcome per line. */
  does: readonly string[];
  tools: readonly string[];
  /** Id of the working demo on the page, if there is one. */
  demo: string | null;
  price: string | null;
}

export const services = {
  intro:
    'I build small automations that take the repetitive admin off your plate: sorting enquiries, capturing invoices and producing the weekly numbers. You keep the tools you already use.',
  audience: 'For small businesses in KwaZulu-Natal: trades, practices, shops and agencies.',
  packages: [
    {
      slug: 'inbox',
      name: 'Inbox and enquiry sorting',
      forWho: 'You get more emails and form enquiries than you can answer in a day.',
      does: [
        'Sorts each message into quotes, bookings, complaints, payments and questions',
        'Flags the urgent ones, such as a burst pipe or an angry customer',
        'Pulls out the phone number, area, date and invoice number',
        'Drafts a reply for you to check and send, nothing goes out on its own',
        'Logs new leads to a spreadsheet so none are forgotten',
      ],
      tools: ['Microsoft 365 or Gmail', 'Power Automate or Python', 'Excel or Google Sheets'],
      demo: 'triage',
      price: null,
    },
    {
      slug: 'capture',
      name: 'Invoice and document capture',
      forWho: 'Someone types supplier invoices or delivery notes into Excel or your accounts.',
      does: [
        'Reads supplier, invoice number, dates, line items, VAT and totals',
        'Checks every line, the subtotal and VAT at 15% before anything is captured',
        'Holds back invoices that do not add up, with the reason',
        'Writes clean rows to Excel, Google Sheets or a CSV your accounting package imports',
      ],
      tools: ['Python', 'Excel or Google Sheets', 'Your accounting package import'],
      demo: 'capture',
      price: null,
    },
    {
      slug: 'reports',
      name: 'Weekly reports and dashboards',
      forWho: 'You export sales or stock figures and build the same report by hand every week.',
      does: [
        'Cleans the exports from your till, online store or accounting system',
        'Builds the report automatically every week, in Excel or Power BI',
        'Shows sales, stock running low and invoices that are overdue',
        'Emails it to you, or to whoever needs it, on a schedule',
      ],
      tools: ['Python and Pandas', 'Power BI or Excel', 'SQL where the data lives in a database'],
      demo: null,
      price: null,
    },
  ] satisfies ServicePackage[],
  process: [
    {
      name: 'Talk',
      text: 'A short call where you show me the task that eats your week.',
    },
    {
      name: 'Quote',
      text: 'A fixed quote: what it will do, what it costs and when it is ready, before any work starts.',
    },
    {
      name: 'Build',
      text: 'I build and test it on your real examples, and you try it before it goes live.',
    },
    {
      name: 'Hand over',
      text: 'It runs on your own accounts, with a short written guide for your team.',
    },
  ],
  principles: [
    {
      name: 'You stay in control',
      text: 'Drafts wait for a person to approve them. Nothing is sent or paid automatically unless you ask for it.',
    },
    {
      name: 'Your data stays yours',
      text: 'Wherever possible it runs inside your own Microsoft 365 or Google account, not on a service you do not control.',
    },
    {
      name: 'Plain answers',
      text: 'If a task is not worth automating, I will tell you, and suggest a simpler fix.',
    },
  ],
} as const;
