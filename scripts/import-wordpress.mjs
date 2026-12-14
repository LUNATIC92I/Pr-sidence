#!/usr/bin/env node
/**
 * Importe des publications AUTHENTIQUES depuis l'API REST WordPress d'un site source
 * (par défaut https://presidence.td) vers content/<collection>/*.md, en téléchargeant
 * les images à la une dans public/media/<collection>/.
 *
 * À exécuter par la Présidence (ou avec son autorisation) depuis un poste autorisé.
 * Le texte est importé tel quel (converti en Markdown), sans réécriture ; l'URL d'origine
 * est conservée dans le champ `source` pour assurer la traçabilité.
 *
 * Exemples :
 *   node scripts/import-wordpress.mjs --collection actualites --wp-category 12 --category audiences
 *   node scripts/import-wordpress.mjs --collection discours --wp-category 7 --limit 200
 *   node scripts/import-wordpress.mjs --collection communiques --search "communiqué" --dry-run
 *
 * Options :
 *   --base <url>          Site source (défaut https://presidence.td)
 *   --collection <c>      actualites | discours | communiques (obligatoire)
 *   --wp-category <id>    Filtrer sur une catégorie WordPress (identifiant numérique)
 *   --category <slug>     Catégorie du portail à attribuer (voir src/lib/content/schema.ts)
 *   --search <texte>      Filtre de recherche WordPress
 *   --limit <n>           Nombre maximal d'articles (défaut 100)
 *   --dry-run             Affiche ce qui serait importé sans rien écrire
 *   --overwrite           Remplace les fichiers existants
 */
import fs from 'node:fs';
import path from 'node:path';
import TurndownService from 'turndown';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
    return acc;
  }, []),
);
const base = String(args.base || 'https://presidence.td').replace(/\/$/, '');
const collection = args.collection;
const COLLECTIONS = ['actualites', 'discours', 'communiques'];
const CATEGORIES = ['audiences', 'deplacements-officiels', 'conseil-des-ministres', 'inaugurations', 'ceremonies', 'cooperation-internationale', 'decisions', 'activites', 'evenements-nationaux', 'rencontres-internationales'];
if (!COLLECTIONS.includes(collection)) { console.error(`--collection doit valoir : ${COLLECTIONS.join(', ')}`); process.exit(1); }
if (args.category && !CATEGORIES.includes(args.category)) { console.error(`--category inconnue. Valeurs : ${CATEGORIES.join(', ')}`); process.exit(1); }
const limit = Number(args.limit || 100);
const dry = Boolean(args['dry-run']);

const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*' });
td.remove(['script', 'style', 'iframe', 'form', 'noscript']);

const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#8217;|&rsquo;/g, '’').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/\s+/g, ' ').trim();
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'publication';
const yamlStr = (s) => JSON.stringify(s);

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'presidence-td-import/1.0' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return { data: await res.json(), total: Number(res.headers.get('x-wp-totalpages') || 1) };
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`image ${res.status} ${url}`);
  const type = res.headers.get('content-type') || '';
  if (!/^image\/(jpeg|png|webp|avif)/.test(type)) throw new Error(`type d'image refusé (${type})`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

const outDir = path.join(process.cwd(), 'content', collection);
let imported = 0;
for (let page = 1; imported < limit; page++) {
  const q = new URLSearchParams({ per_page: '50', page: String(page), _embed: '1', orderby: 'date', order: 'desc' });
  if (args['wp-category']) q.set('categories', String(args['wp-category']));
  if (args.search) q.set('search', String(args.search));
  let res;
  try { res = await getJson(`${base}/wp-json/wp/v2/posts?${q}`); } catch (e) {
    if (page === 1) { console.error(`Impossible d'interroger ${base} : ${e.message}`); process.exit(2); }
    break;
  }
  for (const post of res.data) {
    if (imported >= limit) break;
    const title = decode(post.title?.rendered || '');
    const slug = slugify(post.slug ? decodeURIComponent(post.slug) : title);
    const file = path.join(outDir, `${slug}.md`);
    if (fs.existsSync(file) && !args.overwrite) { console.log(`= déjà présent : ${slug}`); continue; }
    const body = td.turndown(post.content?.rendered || '').trim();
    const summary = decode(post.excerpt?.rendered || '').slice(0, 400) || body.replace(/[#*>\[\]()_-]/g, '').slice(0, 280);
    const media = post._embedded?.['wp:featuredmedia']?.[0];
    let image;
    if (media?.source_url && media.media_details?.width) {
      const ext = path.extname(new URL(media.source_url).pathname).toLowerCase() || '.jpg';
      const rel = `/media/${collection}/${slug}${ext}`;
      image = { src: rel, alt: decode(media.alt_text || '') || title, width: media.media_details.width, height: media.media_details.height, ...(media.caption?.rendered ? { caption: decode(media.caption.rendered) } : {}) };
      if (!dry) {
        try { await download(media.source_url, path.join(process.cwd(), 'public', rel)); } catch (e) { console.warn(`  ! image non importée (${e.message})`); image = undefined; }
      }
    }
    const fm = [
      '---',
      `title: ${yamlStr(title)}`,
      `date: ${yamlStr(post.date_gmt ? `${post.date_gmt}Z` : post.date)}`,
      ...(post.modified_gmt && post.modified_gmt !== post.date_gmt ? [`updated: ${yamlStr(`${post.modified_gmt}Z`)}`] : []),
      `summary: ${yamlStr(summary)}`,
      ...(args.category ? [`category: ${args.category}`] : []),
      ...(image ? [`image: ${JSON.stringify(image)}`] : []),
      `source: ${yamlStr(post.link)}`,
      '---',
      '',
    ].join('\n');
    if (dry) console.log(`→ ${collection}/${slug}.md  (${title})`);
    else { fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(file, fm + body + '\n'); console.log(`+ ${collection}/${slug}.md`); }
    imported++;
  }
  if (page >= res.total) break;
}
console.log(`${imported} publication(s) ${dry ? 'à importer' : 'importée(s)'}. Vérifiez ensuite : npm run content:check`);
