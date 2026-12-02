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
  /** The year it was earned, or the year it is expected. */
  year?: string;
  status?: 'earned' | 'in progress';
  /** A link that lets a reader verify the credential. */
  url?: string;
}

export interface CtfResult {
  event: string;
  year: string;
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
  role: 'Offensive Security Pentester',
  /** Optional: the current employer, shown under the role. */
  org: 'Fluid Attacks',
  orgUrl: 'https://fluidattacks.com',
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

  // Newest first. Example of one in progress:
  // { name: 'OSEP', issuer: 'OffSec', year: '2027', status: 'in progress' },
  credentials: [
    { name: 'OSWE', title: 'OffSec Web Expert', issuer: 'OffSec', year: '2026', badge: '/badges/oswe.svg' },
    { name: 'PWPE', title: 'Practical Web Pentest Expert', issuer: 'TCM Security', year: '2025', badge: '/badges/pwpe.webp' },
    { name: 'PMPA', title: 'Practical Mobile Pentest Associate', issuer: 'TCM Security', year: '2025', badge: '/badges/pmpa.webp' },
    { name: 'OSCP+', title: 'OffSec Certified Professional+', issuer: 'OffSec', year: '2025', badge: '/badges/oscp-plus.svg' },
  ] as Credential[],

  // Example:
  // { event: 'Example CTF', year: '2026', place: 'Top 10', team: 'my-team' },
  ctf: [
    {
      event: 'Kaspersky {CTF} 2026: North America, South America, and the Caribbean',
      year: '2026',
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
