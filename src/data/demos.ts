// Data for the animated diagrams. The data lives here so that a writeup and the
// home page can show the same example without a copy. Every address is an example.

const RBP = '0x7ffe3b4c5d90';
const RET_MAIN = '0x4012c5';
const WIN = '0x401196';
const CANARY = '0x5d3a91f2c07be400';

export const ret2win = {
  title: 'ret2win: 40 bytes of padding, then the address of win()',
  regions: [
    { label: 'buf[32]', bytes: 32, kind: 'buffer' as const },
    { label: 'saved rbp', bytes: 8, kind: 'saved' as const, value: RBP },
    { label: 'return address', bytes: 8, kind: 'ret' as const, value: RET_MAIN, hint: 'main+47' },
  ],
  payload: [
    { label: 'b"A" * 40', bytes: 40, fill: 0x41 },
    { label: 'p64(win)', bytes: 8, value: WIN, hint: 'win()' },
  ],
  steps: [
    {
      upTo: 0,
      text: 'The stack frame before the program reads any input: 32 bytes for <code>buf</code>, then the saved <code>rbp</code>, then the address that <code>ret</code> returns to. The addresses are examples.',
    },
    {
      upTo: 32,
      text: 'The first 32 bytes of the payload fill <code>buf</code>, as the program expects. Nothing is wrong yet.',
    },
    {
      upTo: 40,
      text: 'The function keeps copying and never checks the size. The next 8 bytes overwrite the saved <code>rbp</code>. This is why the padding is 40 bytes and not 32.',
    },
    {
      upTo: 48,
      text: 'The last 8 bytes are <code>p64(win)</code>: the address of <code>win()</code> in little-endian byte order. They replace the return address.',
    },
    {
      upTo: 48,
      text: 'When the function finishes, <code>ret</code> takes that address from the stack and jumps to it. The program runs <code>win()</code> and never returns to <code>main</code>.',
      outcome: { tone: 'jump' as const, text: 'ret &rarr; rip = 0x401196, win()' },
    },
  ],
};

const canaryRegions = [
  { label: 'buf[24]', bytes: 24, kind: 'buffer' as const },
  { label: 'canary', bytes: 8, kind: 'canary' as const, value: CANARY, hint: 'random' },
  { label: 'saved rbp', bytes: 8, kind: 'saved' as const, value: RBP },
  { label: 'return address', bytes: 8, kind: 'ret' as const, value: RET_MAIN, hint: 'main+47' },
];

export const canaryAbort = {
  title: 'With a canary: the same overflow ends in abort()',
  regions: canaryRegions,
  payload: [
    { label: 'b"A" * 40', bytes: 40, fill: 0x41 },
    { label: 'p64(win)', bytes: 8, value: WIN, hint: 'win()' },
  ],
  steps: [
    {
      upTo: 0,
      text: 'With <code>-fstack-protector</code>, the compiler places a random value, the canary, between the local buffers and the control data. The lowest byte of the canary is <code>00</code>.',
    },
    { upTo: 24, text: 'The payload fills the buffer. Nothing is wrong yet.' },
    {
      upTo: 32,
      text: 'The overflow continues toward higher addresses. The first thing that it reaches is the canary.',
    },
    {
      upTo: 48,
      text: 'Then the overflow overwrites the saved <code>rbp</code> and the return address, the same as in a binary with no protection.',
    },
    {
      upTo: 48,
      text: 'Before <code>ret</code>, the function epilogue compares the canary with the original copy at <code>fs:0x28</code>. The two values differ, so the function calls <code>__stack_chk_fail</code>. The process dies and never uses the overwritten address.',
      outcome: { tone: 'abort' as const, text: '*** stack smashing detected ***: terminated' },
    },
  ],
};

export const canaryBypass = {
  title: 'With a leaked canary: write the same value back',
  regions: canaryRegions,
  payload: [
    { label: 'b"A" * 24', bytes: 24, fill: 0x41 },
    { label: 'p64(canary)', bytes: 8, value: CANARY, keep: true },
    { label: 'b"B" * 8', bytes: 8, fill: 0x42 },
    { label: 'p64(win)', bytes: 8, value: WIN, hint: 'win()' },
  ],
  steps: [
    {
      upTo: 0,
      text: 'The same frame. This time, an earlier bug leaked the value of the canary. A format string bug is one example.',
    },
    { upTo: 24, text: 'The padding stops exactly at the end of <code>buf</code>.' },
    {
      upTo: 32,
      text: 'Next, the payload writes the canary with the value that it already has. Nothing changes in memory.',
    },
    {
      upTo: 48,
      text: 'The rest is the usual: 8 bytes over the saved <code>rbp</code>, then the address of <code>win()</code>.',
    },
    {
      upTo: 48,
      text: 'The epilogue compares the canary, finds it intact, and continues. <code>ret</code> jumps to <code>win()</code>.',
      outcome: { tone: 'jump' as const, text: 'canary intact, ret &rarr; rip = 0x401196, win()' },
    },
  ],
};

export const lazyBinding = {
  title: 'Lazy binding: the first call to puts()',
  actors: ['main', 'puts@plt', 'GOT[puts]', 'ld.so', 'libc'],
  intro:
    'With <code>Partial RELRO</code>, the loader resolves a libc function the first time that the program calls it. This is the path of the first call to <code>puts</code>.',
  messages: [
    {
      from: 0,
      to: 1,
      label: 'call puts@plt',
      text: 'The code does not call libc directly. It calls a short stub in the <code>.plt</code> section.',
    },
    {
      from: 1,
      to: 2,
      label: 'jmp *GOT[puts]',
      text: 'The stub jumps to the address stored in its GOT entry. That address is not <code>puts</code> yet.',
    },
    {
      from: 2,
      to: 3,
      label: '_dl_runtime_resolve',
      text: 'The entry still points back into the PLT, and the PLT passes control to the resolver of the loader.',
    },
    {
      from: 3,
      to: 2,
      label: 'write &puts',
      tone: 'write' as const,
      text: 'The loader finds <code>puts</code> in libc and stores its real address in the GOT. The page must be writable for this step.',
    },
    {
      from: 3,
      to: 4,
      label: 'jmp puts',
      text: 'Then the loader jumps to <code>puts</code>. From the second call on, the path is direct: PLT, GOT, libc.',
    },
  ],
};

export const gotOverwrite = {
  title: 'GOT overwrite: the entry points where the attacker decides',
  actors: ['exploit', 'main', 'puts@plt', 'GOT[puts]', 'system'],
  intro: 'If the GOT is still writable, one arbitrary write is enough to redirect a whole function.',
  messages: [
    {
      from: 0,
      to: 3,
      label: 'write &system',
      tone: 'evil' as const,
      text: 'With a write primitive (a format string bug, or an index with no bounds check), the exploit overwrites the <code>puts</code> entry with the address of <code>system</code>.',
    },
    {
      from: 1,
      to: 2,
      label: 'call puts@plt',
      text: 'The program continues and calls <code>puts</code> with a string that the attacker controls.',
    },
    {
      from: 2,
      to: 3,
      label: 'jmp *GOT[puts]',
      text: 'The stub does what it always does: it jumps to the address in the GOT.',
    },
    {
      from: 3,
      to: 4,
      label: 'jmp system',
      tone: 'evil' as const,
      text: 'The GOT no longer points to <code>puts</code>. The jump lands in <code>system</code>, with the argument that was meant for <code>puts</code>. With <code>Full RELRO</code>, step 1 fails with <code>SIGSEGV</code> because the table is read-only.',
    },
  ],
};
