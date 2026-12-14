#!/usr/bin/env node
/**
 * Vérifie l'intégrité du contenu : front-matter, slugs, images et PDF référencés présents,
 * absence de texte de remplissage. La validation complète (schémas Zod) est faite au rendu
 * et au build : `npm run build` échoue si un contenu est invalide.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const root = path.resolve(process.cwd(), process.env.CONTENT_DIR || 'content');
const pub = path.join(process.cwd(), 'public');
const errors = [];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const exists = (p) => fs.existsSync(path.join(pub, p));
const filler = /lorem ipsum|dolor sit amet/i;

for (const c of ['actualites', 'discours', 'communiques']) {
  const dir = path.join(root, c);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const slug = f.replace(/(\.ar)?\.md$/, '');
    if (!SLUG.test(slug)) errors.push(`${c}/${f} : nom de fichier non conforme`);
    const { data, content } = matter(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (f.endsWith('.ar.md')) continue;
    for (const k of ['title', 'date', 'summary']) if (!data[k]) errors.push(`${c}/${f} : champ « ${k} » manquant`);
    if (data.image && !exists(data.image.src)) errors.push(`${c}/${f} : image introuvable ${data.image.src}`);
    if (data.pdf && !exists(data.pdf)) errors.push(`${c}/${f} : PDF introuvable ${data.pdf}`);
    if (filler.test(content) || filler.test(data.title ?? '')) errors.push(`${c}/${f} : texte de remplissage détecté`);
  }
}
const gal = path.join(root, 'galerie');
if (fs.existsSync(gal)) for (const f of fs.readdirSync(gal).filter((x) => x.endsWith('.json'))) {
  const a = JSON.parse(fs.readFileSync(path.join(gal, f), 'utf8'));
  if (`${a.slug}.json` !== f) errors.push(`galerie/${f} : le nom du fichier doit être <slug>.json`);
  for (const p of a.photos ?? []) if (!exists(p.src)) errors.push(`galerie/${f} : photo introuvable ${p.src}`);
}
const docs = path.join(root, 'documents.json');
if (fs.existsSync(docs)) for (const d of JSON.parse(fs.readFileSync(docs, 'utf8'))) if (!exists(d.file)) errors.push(`documents.json : fichier introuvable ${d.file}`);

for (const f of ['site.json', 'president.json']) {
  const j = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
  for (const img of [j.hero, j.logo, j.portrait, j.secondaryPortrait].filter(Boolean)) if (!exists(img.src)) errors.push(`${f} : image introuvable ${img.src}`);
}

if (errors.length) { console.error(`✗ ${errors.length} problème(s) :\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`✓ Contenu valide (${path.relative(process.cwd(), root)})`);
