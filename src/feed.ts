import { published, pathFor, type Entry } from './writing';
import { site } from './site';

function escape(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export async function atom(origin: URL, kind: Entry['data']['kind']) {
  const entries = await published(kind);
  const notes = kind === 'til';
  const path = notes ? '/feed/til.xml' : '/feed.xml';
  // The old Jekyll feeds used double slashes and no file extensions in opaque IDs.
  // Keep these stable so feed readers don't mark the archive as new.
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${site.name}${notes ? ' | Today I Learned' : ''}</title>
  <author><name>${site.founder}</name></author>
  <link href="${new URL(path, origin)}" rel="self" type="application/atom+xml"/>
  <link href="${new URL(notes ? '/til/' : '/writing/', origin)}" rel="alternate"/>
  <id>${origin}${path}</id>
  <updated>${(entries[0]?.data.date ?? new Date()).toISOString()}</updated>
  ${entries.map(entry => {
    const path = pathFor(entry);
    const url = new URL(path, origin);
    const date = entry.data.date.toISOString();
    if (!entry.rendered?.html) throw new Error('Missing feed content for ' + path);
    return `<entry>
    <id>${origin}${path.replace(/(\.html|\/)$/, '')}</id>
    <title>${escape(entry.data.title)}</title>
    <link href="${url}" rel="alternate"/>
    <published>${date}</published>
    <updated>${date}</updated>
    <content type="html" xml:base="${url}">${escape(entry.rendered.html)}</content>
  </entry>`;
  }).join('\n  ')}
</feed>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
