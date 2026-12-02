// The public dossier: the facts that the home page shows about the author.
// Edit this file to update the page. A section with an empty list does not appear,
// so add an entry when it becomes true and the page grows with it.

export interface Focus {
  /** The writeup tag that counts as evidence for this area. */
  tag: string;
  name: string;
  note?: string;
}

export interface Experience {
  role: string;
  org: string;
  /** For example "2025" or "March 2025". Leave empty to hide the dates. */
  start?: string;
  /** Leave empty for a current role. */
  end?: string;
  summary?: string;
  highlights?: string[];
  url?: string;
}

export interface Credential {
  /** The short name, for example "OSWE". */
  name: string;
  /** The full name of the certification. */
  title?: string;
  issuer: string;
  /** The official badge: a path to an image in public/badges/. */
  badge?: string;
  /** The month it was earned, as "YYYY-MM". */
  issued?: string;
  /** For one in progress: the year it is expected. */
  year?: string;
  status?: 'earned' | 'in progress';
  /** The issuer's page that lets a reader verify the credential. */
  url?: string;
  /** A public announcement, for example a LinkedIn post. The card links to it when `url` is empty. */
  post?: string;
}

export interface CtfResult {
  event: string;
  /** A short name for the facts panel at the top of the home page. */
  short?: string;
  year: string;
  /** Optional: the month of the event, as "YYYY-MM". Used only to order the timeline. */
  date?: string;
  /** For example "1st", "Top 10", or "Finalist". */
  place: string;
  team?: string;
  note?: string;
  url?: string;
}

export interface Contact {
  label: string;
  handle: string;
  href: string;
}

export const dossier = {
  /** Optional: the real name, shown under the alias. Leave empty to show only the alias. */
  name: 'Simon Claros',
  /** One or two sentences for the top of the home page. */
  summary:
    'I find and exploit security flaws, and I play CTF with the Fluid Attacks team. This site holds my writeups, with the full reasoning: what I tried, why it failed, and how it ended.',
  role: 'Offensive Security Pentester',
  /** Optional: the current employer, shown under the role. */
  org: 'Fluid Attacks',
  orgUrl: 'https://fluidattacks.com',
  /** Optional: where the author is based. */
  location: 'Medellín, Colombia',
  /** Optional: a public page that lists every credential. */
  wallet: 'https://credentials.offsec.com/profile/sim0wn/wallet',
  /** Optional: a path to a PDF in public/, for example "/cv.pdf". */
  cv: '',

  focus: [
    { tag: 'pwn', name: 'Binary exploitation', note: 'Stack overflows, mitigations, and how to get past them' },
    { tag: 'reversing', name: 'Reverse engineering', note: 'Static and dynamic analysis of ELF binaries' },
    { tag: 'web', name: 'Web' },
  ] as Focus[],

  // Example:
  // { role: 'Security intern', org: 'Example Corp', start: '2026', summary: 'Web application testing.' },
  experience: [
    { role: 'Offensive Security Pentester', org: 'Fluid Attacks', url: 'https://fluidattacks.com' },
  ] as Experience[],

  // The page always lists OffSec certifications first. Each `url` is the page of the issuer that
  // verifies the credential. Example of one in progress:
  // { name: 'OSEP', issuer: 'OffSec', year: '2027', status: 'in progress' },
  credentials: [
    {
      name: 'OSWE',
      title: 'OffSec Web Expert',
      issuer: 'OffSec',
      issued: '2026-04',
      badge: '/badges/oswe.svg',
      url: 'https://credentials.offsec.com/e98fe958-bdf7-43c2-8064-9af5cc70817b',
    },
    {
      name: 'OSCP+',
      title: 'OffSec Certified Professional+',
      issuer: 'OffSec',
      issued: '2025-06',
      badge: '/badges/oscp-plus.svg',
      url: 'https://credentials.offsec.com/c8477dc3-92e2-4306-a23c-4ed9719c25a6',
    },
    {
      name: 'OSCP',
      title: 'OffSec Certified Professional',
      issuer: 'OffSec',
      issued: '2025-06',
      badge: '/badges/oscp.webp',
      url: 'https://credentials.offsec.com/bd451742-d885-47e2-b57d-48a0e0259373',
    },
    {
      name: 'PWPE',
      title: 'Practical Web Pentest Expert',
      issuer: 'TCM Security',
      issued: '2025-09',
      badge: '/badges/pwpe.webp',
      url: 'https://certified.tcm-sec.com/63887e7f-553a-4d8e-b5e6-550cc3071270',
    },
    {
      name: 'PMPA',
      title: 'Practical Mobile Pentest Associate',
      issuer: 'TCM Security',
      issued: '2025-08',
      badge: '/badges/pmpa.webp',
      url: 'https://certified.tcm-sec.com/f5c6ad8f-9067-4357-bbdd-9c9862a0e4ba',
    },
    {
      name: 'eJPT',
      title: 'Junior Penetration Tester',
      issuer: 'INE Security',
      issued: '2025-01',
      badge: '/badges/ejpt.webp',
      url: 'https://certs.ine.com/e30d66f2-d936-4ab7-a1a6-bee73dd9c3d2',
    },
  ] as Credential[],

  // Example:
  // { event: 'Example CTF', year: '2026', place: 'Top 10', team: 'my-team' },
  ctf: [
    {
      event: 'Kaspersky {CTF} 2026: North America, South America, and the Caribbean',
      short: 'Kaspersky {CTF} 2026',
      year: '2026',
      date: '2026-08',
      place: '1st',
      team: 'Fluid Attacks',
      note: 'qualified for the SAS CTF 2026 finals',
      url: 'https://www.linkedin.com/posts/fluidattacks_what-a-moment-for-our-team-fluid-attacks-activity-7500655605645299712-HnWu',
    },
  ] as CtfResult[],

  contact: [
    { label: 'LinkedIn', handle: 'simonclaros', href: 'https://www.linkedin.com/in/simonclaros/' },
    { label: 'GitHub', handle: '@s1m0wn', href: 'https://github.com/s1m0wn' },
  ] as Contact[],
};
