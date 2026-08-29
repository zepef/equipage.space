// Assemble dist/ à partir de src/ : gabarit + pages (front matter) + fichiers statiques.
// Zéro dépendance : `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, "src");
const dist = join(root, "dist");

const site = JSON.parse(readFileSync(join(src, "site.json"), "utf8"));
const layout = readFileSync(join(src, "layout.html"), "utf8");

const LANGS = ["fr", "en"];
const prefix = { fr: "", en: "/en" };
const url = (lang, slug) => (slug === "index" ? prefix[lang] || "/" : `${prefix[lang]}/${slug}`);

function parsePageWith(raw, file, required) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error(`${file} : front matter manquant`);
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const k of required) if (!meta[k]) throw new Error(`${file} : « ${k} » manquant`);
  return { meta, body: m[2].trim() };
}
const parsePage = (raw, file) => parsePageWith(raw, file, ["title", "description"]);

function render(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`variable inconnue : ${k}`);
    return vars[k];
  });
}

// --- textes des membres : textes/*.md (front matter membre/date/source/titre/langue + corps tel quel)
const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function renderCorps(md) {
  return md
    .trim()
    .split(/\n\s*\n/)
    .map((p) => {
      let h = escapeHtml(p.trim()).replace(/(https?:\/\/[^\s<]*[^\s<.,;:!?)»])/g, '<a href="$1">$1</a>');
      return `<p>${h.replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");
}
function loadTextes() {
  const dir = join(root, "textes");
  const out = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("_"))) {
    const { meta, body } = parsePageWith(readFileSync(join(dir, file), "utf8"), file, ["membre", "date"]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${file} : date attendue AAAA-MM-JJ`);
    out.push({ id: file.replace(/\.md$/, ""), ...meta, body });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
}
function renderTextes(textes, lang) {
  const t = site[lang].textes;
  if (!textes.length) return `<p class="muted">${t.vide}</p>`;
  const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return textes
    .map((x) => {
      const date = fmt.format(new Date(x.date + "T00:00:00Z"));
      const source = x.source ? ` · <a href="${escapeHtml(x.source)}">${t.source}</a>` : "";
      const titre = x.titre ? `<h2>${escapeHtml(x.titre)}</h2>` : "";
      const langAttr = x.langue ? ` lang="${escapeHtml(x.langue)}"` : "";
      return (
        `<section class="texte" id="${escapeHtml(x.id)}">\n` +
        `  <p class="texte-meta"><span class="texte-membre">${escapeHtml(x.membre)}</span> · <time datetime="${x.date}">${date}</time>${source}</p>\n` +
        `  ${titre}\n  <div class="texte-corps"${langAttr}>\n${renderCorps(x.body)}\n  </div>\n</section>`
      );
    })
    .join("\n");
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(src, "static"), dist, { recursive: true });

const textes = loadTextes();
const pages = [];
for (const lang of LANGS) {
  const dir = join(src, "pages", lang);
  const t = site[lang];
  const other = lang === "fr" ? "en" : "fr";
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".html"))) {
    const slug = file.replace(/\.html$/, "");
    const { meta, body } = parsePage(readFileSync(join(dir, file), "utf8"), file);
    const nav = t.nav
      .map((n) => `<a href="${url(lang, n.slug)}"${n.slug === slug ? ' aria-current="page"' : ""}>${n.label}</a>`)
      .join("\n      ");
    const langSwitch = LANGS.map(
      (l) => `<a href="${url(l, slug)}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ""}>${l.toUpperCase()}</a>`
    ).join('<span aria-hidden="true">|</span>');
    const headTitle = slug === "index" ? `${site.name} — ${site.domain}` : `${meta.title} — ${site.name}`;
    const html = render(layout, {
      lang,
      og_locale: t.og_locale,
      head_title: headTitle,
      og_title: slug === "index" ? headTitle : meta.title,
      description: meta.description,
      canonical: site.origin + url(lang, slug),
      alt_fr: site.origin + url("fr", slug),
      alt_en: site.origin + url("en", slug),
      home: url(lang, "index"),
      other_lang: url(other, slug),
      nav,
      lang_switch: langSwitch,
      skip: t.skip,
      nav_label: t.nav_label,
      lang_label: t.lang_label,
      colophon: url(lang, "colophon"),
      colophon_label: t.colophon,
      body_class: slug === "index" ? "home" : "page",
      content: render(body, { textes: renderTextes(textes, lang) }),
    });
    const out = join(dist, prefix[lang].replace(/^\//, ""), `${slug}.html`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
    pages.push({ lang, slug });
  }
}

// sitemap.xml avec alternates hreflang, robots.txt
const slugs = [...new Set(pages.map((p) => p.slug))];
const entry = (lang, slug) =>
  `  <url>\n    <loc>${site.origin + url(lang, slug)}</loc>\n` +
  LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${site.origin + url(l, slug)}"/>`).join("\n") +
  `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${site.origin + url("fr", slug)}"/>\n  </url>`;
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  slugs.flatMap((slug) => LANGS.map((lang) => entry(lang, slug))).join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(dist, "sitemap.xml"), sitemap);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`);

console.log(`${pages.length} pages, ${textes.length} texte(s) → dist/`);
