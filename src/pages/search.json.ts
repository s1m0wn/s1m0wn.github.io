import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { KINDS, TOOL_KINDS } from '../consts';
import { getWriteups } from '../lib/posts';

// The index for the search dialog (Ctrl K). Astro builds it once; the site has no server.
export const GET: APIRoute = async () => {
  const posts = await getWriteups();
  const tools = (await getCollection('arsenal')).sort((a, b) => a.data.order - b.data.order);

  const items: { t: string; u: string; d: string; k: string; g: string; x?: string }[] = [
    { t: 'Home', u: '/', d: 'The front page', k: 'Page', g: 'Pages' },
    { t: 'Writeups', u: '/writeups/', d: 'Every writeup, with a filter by tag', k: 'Page', g: 'Pages' },
    { t: 'Arsenal', u: '/arsenal/', d: 'Tools, configuration, and projects', k: 'Page', g: 'Pages' },
    { t: 'About', u: '/about/', d: 'Who writes this blog and how to reach me', k: 'Page', g: 'Pages' },
    { t: 'RSS', u: '/feed.xml', d: 'The feed, for a feed reader', k: 'Feed', g: 'Pages' },
  ];

  for (const post of posts) {
    const url = `/writeups/${post.id}/`;
    items.push({
      t: post.data.title,
      u: url,
      d: post.data.description,
      k: KINDS[post.data.kind],
      g: 'Writeups',
      x: post.data.tags.join(' '),
    });
    const { headings } = await render(post);
    for (const h of headings.filter((h) => h.depth === 2)) {
      items.push({ t: h.text, u: `${url}#${h.slug}`, d: post.data.title, k: 'Section', g: 'Sections' });
    }
  }

  for (const tool of tools) {
    items.push({
      t: tool.data.name,
      u: `/arsenal/#${tool.id}`,
      d: tool.data.summary,
      k: TOOL_KINDS[tool.data.kind],
      g: 'Arsenal',
      x: tool.data.language ?? '',
    });
  }

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
