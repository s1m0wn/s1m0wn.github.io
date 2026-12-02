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
  /** For example "2025" or "March 2025". */
  start: string;
  /** Leave empty for a current role. */
  end?: string;
  summary?: string;
  highlights?: string[];
  url?: string;
}

export interface Credential {
  name: string;
  issuer: string;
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
  role: 'Offensive security student, CTF player',
  /** Optional: a path to a PDF in public/, for example "/cv.pdf". */
  cv: '',

  focus: [
    { tag: 'pwn', name: 'Binary exploitation', note: 'Stack overflows, mitigations, and how to get past them' },
    { tag: 'reversing', name: 'Reverse engineering', note: 'Static and dynamic analysis of ELF binaries' },
    { tag: 'web', name: 'Web' },
  ] as Focus[],

  // Example:
  // { role: 'Security intern', org: 'Example Corp', start: '2026', summary: 'Web application testing.' },
  experience: [] as Experience[],

  // Example:
  // { name: 'OSCP', issuer: 'OffSec', year: '2027', status: 'in progress' },
  credentials: [] as Credential[],

  // Example:
  // { event: 'Example CTF', year: '2026', place: 'Top 10', team: 'my-team' },
  ctf: [] as CtfResult[],

  contact: [{ label: 'GitHub', handle: '@s1m0wn', href: 'https://github.com/s1m0wn' }] as Contact[],
};
