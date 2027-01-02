import { expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const origin = 'https://epicserve.com';
const read = path => readFileSync('dist' + path, 'utf8');
const file = path => path.endsWith('/') ? path + 'index.html' : path;
const articles = [
  '/django/2022/08/27/serialize-django-data-for-js.html',
  '/django/2022/12/26/github-action-permission-errors.html',
  '/django/2022/12/30/using-flyio-with-the-django-base-site.html',
  '/django/node/docker/2023/08/30/node-permission-bug.html',
  '/django/2024/10/24/improving-the-new-django-developer-experience.html',
  '/django/2024/10/29/debug-random-data.html',
];
const notes = [
  '/til/2024/10/30/pathlib-read-and-write-shortcuts/',
  '/til/2024/11/03/uv-tools/',
  '/til/2024/11/07/jekyll-seo-tag/',
  '/til/2024/11/15/python-html-module/',
];

test('the archive preserves old URLs, links and Atom IDs', () => {
  const archive = read('/writing/index.html');
  for (const [feedPath, paths] of [['/feed.xml', articles], ['/feed/til.xml', notes]]) {
    const feed = read(feedPath);
    for (const path of paths) {
      expect(archive).toContain(`href="${path}"`);
      expect(read(file(path))).toContain(`rel="canonical" href="${origin}${path}"`);
      expect(feed).toContain(`href="${origin}${path}"`);
      expect(feed).toContain(`<id>${origin}/${path.replace(/(\.html|\/)$/, '')}</id>`);
    }
  }
  expect(read('/til/index.html')).not.toContain(articles[0]);
});

test('every published page and its local resources exist and match the sitemap', () => {
  const sitemap = read('/sitemap-0.xml');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  const pages = [];
  for (const name of readdirSync('dist', { recursive: true })) {
    if (!name.endsWith('.html') || name === '404.html') continue;
    const path = '/' + name.replace(/index\.html$/, '');
    const html = read('/' + name);
    expect(html).toContain(`rel="canonical" href="${origin}${path}"`);
    if (!html.includes('name="robots" content="noindex"')) pages.push(origin + path);
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      expect(existsSync('dist' + file(link)), path + ' links to ' + link).toBe(true);
    }
  }
  expect(urls.sort()).toEqual(pages.sort());
});

test('drafts, Liquid markup and unredacted connection strings stay out of the build', () => {
  for (const name of readdirSync('dist', { recursive: true })) {
    if (!/\.(html|xml)$/.test(name)) continue;
    const text = read('/' + name);
    expect(name).not.toContain('django-datetime-cheatsheet');
    expect(text).not.toMatch(/django-datetime-cheatsheet|Django Datetime Cheatsheet|{% (highlight|raw)|postgres:\/\/[^: ]+:\w+@/);
  }
});

test('contact stays in the browser and the private inbox is absent even from feeds and scripts', () => {
  for (const name of readdirSync('dist', { recursive: true })) {
    if (!/\.(html|xml|js|json|txt)$/.test(name)) continue;
    const content = read('/' + name);
    expect(content).not.toMatch(/mailto:|@epicserve\.com/i);
    if (name.endsWith('.html')) {
      const footer = content.split('<footer')[1];
      expect(footer).toContain('href="/contact/"');
      expect(footer).not.toContain('github.com');
    }
  }
  expect(read('/contact/index.html')).toContain('action="https://contact.epicserve.com/" method="post"');
  expect(read('/sitemap-0.xml')).not.toContain('/contact/sent/');
});

test('the contact form has a real Turnstile sitekey, not a blank or test one', () => {
  expect(read('/contact/index.html')).toMatch(/id="turnstile" data-sitekey="0x[\w-]+"/);
});

test('the homepage loads the adaptive favicon and avoids a blocking stylesheet', () => {
  const page = read('/index.html');
  expect(page).toContain('href="/favicon.svg"');
  expect(read('/favicon.svg')).toContain('prefers-color-scheme: dark');
  expect(page).not.toContain('rel="stylesheet"');
  expect(page).not.toContain('latin-600-normal');
});
