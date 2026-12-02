export const SITE = {
  name: 's1m0wn',
  title: 'Simon Claros (s1m0wn): Offensive Security Pentester',
  description:
    'CTF writeups, reverse engineering, and low-level notes, with the full reasoning: what I tried, why it failed, and how it ended.',
  url: 'https://s1m0wn.github.io',
  github: 'https://github.com/s1m0wn',
  repo: 'https://github.com/s1m0wn/s1m0wn.github.io',
  focus: ['pwn', 'reversing', 'web'],
  tools: ['Ghidra', 'pwntools', 'gdb'],
} as const;

export const NAV = [
  { href: '/writeups/', label: 'Writeups' },
  { href: '/arsenal/', label: 'Arsenal' },
  { href: '/about/', label: 'About' },
] as const;

export const KINDS = {
  writeup: 'Writeup',
  note: 'Note',
  tooling: 'Tooling',
  meta: 'Meta',
} as const;

export const TOOL_KINDS = {
  tool: 'Tool',
  config: 'Configuration',
  project: 'Project',
} as const;
