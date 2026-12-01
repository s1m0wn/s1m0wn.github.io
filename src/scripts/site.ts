// Progressive enhancement. The site reads the same without this file.

const root = document.documentElement;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

// ── dimension: the yellow portal (default) or the green C-137 portal ──
type Dim = 'morty' | 'c137';

function setDim(dim: Dim, persist = true) {
  root.dataset.dim = dim;
  document.querySelectorAll<HTMLButtonElement>('[data-dim-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(dim === 'c137'));
    btn.title = dim === 'c137' ? 'Switch back to the yellow portal' : 'Switch to the green portal (C-137)';
  });
  if (persist) {
    try {
      localStorage.setItem('dim', dim);
    } catch {
      /* Storage is blocked: the choice lasts for this page only. */
    }
  }
  window.dispatchEvent(new CustomEvent('dimchange', { detail: dim }));
}

setDim(root.dataset.dim === 'c137' ? 'c137' : 'morty', false);

document.querySelectorAll<HTMLButtonElement>('[data-dim-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => setDim(root.dataset.dim === 'c137' ? 'morty' : 'c137'));
});

// ── code blocks: a copy button ───────────────────────────────
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// A hidden status line, so that a screen reader announces the result of a copy.
const status = document.querySelector<HTMLElement>('[data-status]');

function flash(label: HTMLElement, host: HTMLElement, ok: boolean, idle: string) {
  label.textContent = ok ? 'Copied' : 'Copy failed';
  if (status) status.textContent = ok ? 'Copied to the clipboard.' : 'The copy failed. Select the text and copy it by hand.';
  host.classList.toggle('is-done', ok);
  window.setTimeout(() => {
    label.textContent = idle;
    host.classList.remove('is-done');
  }, 1600);
}

document.querySelectorAll<HTMLPreElement>('.prose pre').forEach((pre) => {
  const wrap = document.createElement('div');
  wrap.className = 'code';
  pre.replaceWith(wrap);
  wrap.append(pre);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy';
  btn.textContent = 'Copy';
  btn.setAttribute('aria-label', 'Copy the code block');
  btn.addEventListener('click', async () => {
    const code = pre.querySelector('code');
    flash(btn, btn, await copyText((code ?? pre).innerText.replace(/\n$/, '')), 'Copy');
  });
  wrap.append(btn);
});

// Standalone buttons with data-copy (clone commands).
document.querySelectorAll<HTMLButtonElement>('button[data-copy]').forEach((btn) => {
  const label = btn.querySelector<HTMLElement>('[data-copy-label]') ?? btn;
  const idle = label.textContent ?? 'Copy';
  btn.addEventListener('click', async () => {
    flash(label, btn, await copyText(btn.dataset.copy ?? ''), idle);
  });
});

// ── wide tables: their own scroll area, reachable from the keyboard ──
document.querySelectorAll<HTMLTableElement>('.prose table').forEach((table) => {
  const wrap = document.createElement('div');
  wrap.className = 'table-scroll';
  table.replaceWith(wrap);
  wrap.append(table);
  if (wrap.scrollWidth > wrap.clientWidth) {
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Table that scrolls sideways');
  }
});

// ── headings: a direct link to each section ──────────────────
document.querySelectorAll<HTMLElement>('.prose h2[id], .prose h3[id]').forEach((h) => {
  const a = document.createElement('a');
  a.className = 'anchor';
  a.href = `#${h.id}`;
  a.textContent = '#';
  a.setAttribute('aria-label', `Link to the section "${h.textContent?.trim()}"`);
  h.append(a);
});

// ── table of contents: mark the section on screen ────────────
const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc] a'));
if (tocLinks.length) {
  const byId = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const heads = Array.from(byId.keys())
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => !!el);
  let current: HTMLAnchorElement | undefined;
  let ticking = false;

  const mark = () => {
    ticking = false;
    // The active section is the last one whose heading passed the header.
    const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 90) + 8;
    let active: HTMLElement | undefined;
    for (const h of heads) {
      if (h.getBoundingClientRect().top <= line) active = h;
      else break;
    }
    const next = active ? byId.get(active.id) : undefined;
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(mark);
      }
    },
    { passive: true },
  );
  mark();
}

// ── search (Ctrl/⌘ K, or "/") ────────────────────────────────
type Item = { t: string; u: string; d: string; k: string; g: string; x?: string };

const palette = document.querySelector<HTMLDialogElement>('#palette');
if (palette && typeof palette.showModal === 'function') {
  const input = palette.querySelector<HTMLInputElement>('#palette-q')!;
  const list = palette.querySelector<HTMLUListElement>('#palette-list')!;
  const empty = palette.querySelector<HTMLElement>('[data-palette-empty]')!;
  const error = palette.querySelector<HTMLElement>('[data-palette-error]')!;
  let items: Item[] | null = null;
  let loading: Promise<void> | null = null;
  let options: HTMLLIElement[] = [];
  let active = 0;

  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const load = () =>
    (loading ??= fetch('/search.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: Item[]) => {
        items = data;
      })
      .catch(() => {
        loading = null;
        error.hidden = false;
      }));

  const score = (item: Item, terms: string[]) => {
    const title = norm(item.t);
    const rest = norm(`${item.d} ${item.x ?? ''} ${item.k}`);
    let total = 0;
    for (const term of terms) {
      const at = title.indexOf(term);
      if (at === 0) total += 12;
      else if (at > 0) total += title[at - 1] === ' ' ? 9 : 6;
      else if (rest.includes(term)) total += 2;
      else return 0;
    }
    return item.g === 'Sections' ? total - 1 : total;
  };

  const select = (index: number, scroll = true) => {
    if (!options.length) return;
    active = (index + options.length) % options.length;
    options.forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', options[active].id);
    if (scroll) options[active].scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    if (!items) return;
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    const found = terms.length
      ? items
          .map((item) => ({ item, s: score(item, terms) }))
          .filter((r) => r.s > 0)
          .sort((a, b) => b.s - a.s)
          .slice(0, 14)
          .map((r) => r.item)
      : items.filter((item) => item.g !== 'Sections').slice(0, 12);

    list.textContent = '';
    options = [];
    let group = '';
    found.forEach((item, i) => {
      if (!terms.length && item.g !== group) {
        group = item.g;
        const head = document.createElement('li');
        head.className = 'group';
        head.setAttribute('role', 'presentation');
        head.textContent = group;
        list.append(head);
      }
      const li = document.createElement('li');
      li.className = 'item';
      li.id = `palette-opt-${i}`;
      li.setAttribute('role', 'option');
      const a = document.createElement('a');
      a.href = item.u;
      a.tabIndex = -1;
      const t = document.createElement('span');
      t.className = 't';
      t.textContent = item.t;
      const k = document.createElement('span');
      k.className = 'k';
      k.textContent = item.k;
      const d = document.createElement('span');
      d.className = 'd';
      d.textContent = item.d;
      a.append(t, k, d);
      li.append(a);
      li.addEventListener('pointermove', () => select(i, false));
      list.append(li);
      options.push(li);
    });

    empty.hidden = found.length > 0;
    list.hidden = found.length === 0;
    if (found.length) select(0);
    else input.removeAttribute('aria-activedescendant');
  };

  const open = async () => {
    if (palette.open) return;
    error.hidden = true;
    input.value = '';
    palette.showModal();
    input.focus();
    await load();
    render();
  };

  document.querySelectorAll<HTMLElement>('[data-palette-open]').forEach((btn) => {
    btn.addEventListener('click', open);
    btn.addEventListener('pointerenter', load, { once: true });
    btn.addEventListener('focus', load, { once: true });
  });
  document.querySelectorAll<HTMLElement>('[data-palette-kbd]').forEach((kbd) => {
    if (isMac) kbd.textContent = '⌘\u00a0K';
  });
  palette.querySelector('[data-palette-close]')?.addEventListener('click', () => palette.close());

  palette.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    // A click on the backdrop closes the dialog. So does a click on a result:
    // a link to a section of the current page does not load a new page.
    if (target === palette || target.closest('.item a')) palette.close();
  });

  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      select(active + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      select(active - 1);
    } else if (e.key === 'Enter') {
      const link = options[active]?.querySelector('a');
      if (link) {
        e.preventDefault();
        link.click();
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    const typing =
      e.target instanceof HTMLElement &&
      (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey) && !e.altKey) {
      e.preventDefault();
      palette.open ? palette.close() : open();
    } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  });
}

// One line for anyone who opens the developer tools.
console.log(
  '%c s1m0wn %c outside the curve ',
  'background:#e9c765;color:#1b1403;font-weight:700;padding:3px 6px;border-radius:3px 0 0 3px',
  'background:#131830;color:#eceef6;padding:3px 6px;border-radius:0 3px 3px 0',
);
