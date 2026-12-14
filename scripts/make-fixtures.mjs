/**
 * Génère un jeu de contenu de TEST (jamais publié) pour vérifier les gabarits :
 *  - tests/.fixtures-content/  (Markdown/JSON)
 *  - public/media/_fixtures/   (images neutres étiquetées « IMAGE DE TEST »)
 * Ces deux dossiers sont ignorés par git. Usage : CONTENT_DIR=tests/.fixtures-content npm start
 * Aucun texte ici ne prétend être un contenu officiel : tout est marqué [TEST].
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const out = path.join(root, 'tests/.fixtures-content');
const media = path.join(root, 'public/media/_fixtures');
fs.rmSync(out, { recursive: true, force: true });
fs.rmSync(media, { recursive: true, force: true });
for (const d of ['actualites', 'discours', 'communiques', 'galerie']) fs.mkdirSync(path.join(out, d), { recursive: true });
fs.mkdirSync(media, { recursive: true });

for (const f of ['site.json', 'president.json', 'presidence.json']) fs.copyFileSync(path.join(root, 'content', f), path.join(out, f));

const tones = ['#2c4a6b', '#4a5d70', '#5c6b5a', '#6b5a4a', '#3d3f5c', '#55606b'];
async function img(name, w, h, i) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tones[i % tones.length]}"/><stop offset="1" stop-color="#0b2745"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <text x="50%" y="50%" font-family="sans-serif" font-size="${Math.round(w / 22)}" fill="#ffffff" fill-opacity=".55" text-anchor="middle" letter-spacing="6">IMAGE DE TEST ${i + 1}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toFile(path.join(media, name));
  return { src: `/media/_fixtures/${name}`, alt: `Image de test numéro ${i + 1}`, width: w, height: h };
}

const cats = ['audiences', 'deplacements-officiels', 'conseil-des-ministres', 'inaugurations', 'cooperation-internationale', 'ceremonies', 'activites'];
const body = (n) => `Ceci est un **contenu de test n°${n}**, généré automatiquement pour vérifier la mise en page. Il ne constitue en aucun cas une publication officielle.\n\n## Intertitre de test\n\nParagraphe de vérification typographique : longueur de ligne, interlignage, intertitres, listes et citations.\n\n- Premier élément de liste de test\n- Deuxième élément de liste de test\n\n> Citation de test destinée à vérifier le style des citations.\n\nDernier paragraphe de test.`;

function fm(o) {
  return '---\n' + Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : JSON.stringify(v)}`).join('\n') + '\n---\n';
}

const day = (i) => new Date(Date.UTC(2026, 10, 28) - i * 86400000 * 5).toISOString().slice(0, 10);
for (let i = 0; i < 16; i++) {
  const image = i % 5 === 4 ? undefined : await img(`actu-${i + 1}.jpg`, 1600, 1067, i);
  fs.writeFileSync(path.join(out, 'actualites', `test-actualite-${i + 1}.md`), fm({
    title: `[TEST] Actualité de démonstration n°${i + 1} pour la vérification des gabarits`,
    title_ar: i < 3 ? `[اختبار] خبر تجريبي رقم ${i + 1}` : undefined,
    date: day(i), category: cats[i % cats.length], featured: i < 4,
    summary: `[TEST] Résumé de test n°${i + 1} : texte fictif servant uniquement à contrôler l'affichage des cartes et des listes.`,
    image, place: i % 2 ? "[TEST] N'Djamena" : undefined,
  }) + body(i + 1));
}
for (let i = 0; i < 5; i++) {
  fs.writeFileSync(path.join(out, 'discours', `test-discours-${i + 1}.md`), fm({
    title: `[TEST] Discours de démonstration n°${i + 1}`, date: day(i * 3 + 1),
    summary: `[TEST] Résumé fictif du discours de test n°${i + 1}.`, featured: false,
  }) + body(i + 1));
}
for (let i = 0; i < 6; i++) {
  fs.writeFileSync(path.join(out, 'communiques', `test-communique-${i + 1}.md`), fm({
    title: `[TEST] Communiqué de démonstration n°${i + 1}`, date: day(i * 4 + 2), reference: `TEST-${100 + i}`,
    category: i === 0 ? 'conseil-des-ministres' : undefined,
    summary: `[TEST] Résumé fictif du communiqué de test n°${i + 1}.`,
  }) + body(i + 1));
}
const gcats = ['audiences', 'deplacements-officiels', 'ceremonies', 'rencontres-internationales', 'evenements-nationaux'];
for (let a = 0; a < 5; a++) {
  const photos = [];
  for (let p = 0; p < 7; p++) {
    const portrait = p % 3 === 1;
    photos.push({ ...(await img(`album-${a + 1}-${p + 1}.jpg`, portrait ? 1000 : 1600, portrait ? 1400 : 1067, a + p)), caption: `[TEST] Légende de test ${p + 1}` });
  }
  fs.writeFileSync(path.join(out, 'galerie', `test-album-${a + 1}.json`), JSON.stringify({
    slug: `test-album-${a + 1}`, title: `[TEST] Album de démonstration n°${a + 1}`, date: day(a * 2), category: gcats[a],
    description: '[TEST] Album fictif servant à vérifier la mosaïque et la visionneuse.', photos,
  }, null, 2));
}
console.log('Fixtures de test générées dans', path.relative(root, out), 'et', path.relative(root, media));
