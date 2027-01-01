import { getCollection, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'writing'>;

export async function published(kind?: Entry['data']['kind']) {
  const entries = await getCollection('writing', ({ data }) =>
    !data.draft && (!kind || data.kind === kind)
  );
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function pathFor({ id, data }: Entry) {
  const path = id.replace(/^(\d{4})-(\d{2})-(\d{2})-/, '$1/$2/$3/');
  return data.kind === 'til' ? '/til/' + path + '/' : '/' + data.section + '/' + path + '.html';
}

export function dateLabel(date: Date) {
  return date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
}
