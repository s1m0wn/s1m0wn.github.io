import { getCollection, type CollectionEntry } from 'astro:content';

export type Writeup = CollectionEntry<'writeups'>;

export async function getWriteups(): Promise<Writeup[]> {
  const all = await getCollection('writeups', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function readingMinutes(body: string | undefined): number {
  if (!body) return 1;
  // People read code more slowly than prose, so count the two separately.
  const code = (body.match(/```[\s\S]*?```/g) ?? []).join('\n');
  const prose = body.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  const codeLines = code.split('\n').length;
  return Math.max(1, Math.round(words / 210 + codeLines / 40));
}

const long = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const fmtLong = (d: Date) => long.format(d);
export const fmtMonthYear = (d: Date) => monthYear.format(d);
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** "2026-04" becomes "April 2026". A plain year stays as it is. */
export const fmtYearMonth = (ym: string) =>
  /^\d{4}-\d{2}$/.test(ym) ? monthYear.format(new Date(`${ym}-01T00:00:00Z`)) : ym;

export function allTags(posts: Writeup[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'en'));
}
