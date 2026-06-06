import { readdir, writeFile, mkdir } from 'fs/promises';
import { join, extname, basename } from 'path';
import { fileURLToPath } from 'url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const imageExt = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

const ALT_TEMPLATES = [
  'Dekorime fasade nga stiropori për shtëpi moderne në Kosovë',
  'Dekorime luksoze për shtëpi me montim profesional nga A&D Dekor',
  'Shtylla dekorative dhe ornamente fasade nga stiropori në Kosovë',
  'Fasada dekorative moderne me elemente EPS dhe profile stiropori',
  'Dekorime të brendshme luksoze — kamina dhe harqe dekorative',
  'Dekorime për vila me stil klasik dhe montim në gjithë Kosovën',
  'Elemente dekorative fasade — punime dekorative profesionale',
  'Dekorime nga stiropori për enterier dhe eksterier modern',
  'Renovim fasade me dekorime polisterol dhe pamje luksoze',
  'Korniza dritaresh dekorative dhe sims dekorativ nga A&D Dekor',
  'Dekorime me LED dhe tavan dekorativ për shtëpi moderne',
  'Dekorime për lokale dhe biznese — projekte të përfunduara në Kosovë',
  'Hapje dekorative dhe harqe nga stiropori për shtëpi me stil',
  'Dekorime të jashtme për oborr, ballkon dhe hyrje shtëpie',
  'Zbukurim shtëpie me ornamente dekorative dhe kualitet të lartë',
];

const CATEGORY_MAP = [
  { match: /imitim|druri/i, title: 'Dekor Imitim Druri', desc: 'Dekor imitim druri nga stiropori për fasada dhe enterier luksoz.' },
  { match: /led|hapsira/i, title: 'Dekor me LED Hapsira', desc: 'Dekorime me LED dhe hapësira dekorative për tavan dhe mure moderne.' },
  { match: /hapja|hapje|goja|tulla/i, title: 'Hapje Dekorative', desc: 'Hapje dekorative, harqe dhe goja për tulla — elemente klasike nga stiropori.' },
  { match: /kamina/i, title: 'Kamina Dekorative', desc: 'Kamina dekorative nga stiropori për shtëpi, studio dhe enterier elegant.' },
  { match: /mante|termik/i, title: 'Mante Termike', desc: 'Mante termike nga stiropori — izolim dhe dekorim në një zgjidhje.' },
  { match: /shtylla/i, title: 'Shtylla Dekorative', desc: 'Shtylla dekorative nga stiropori për fasada luksoze dhe shtëpi me stil.' },
  { match: /sims/i, title: 'Sims Dekorativ', desc: 'Sims dekorativ dhe profile stiropori për finish premium të fasadës.' },
];

function naturalSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

async function listImages(dir) {
  try {
    const files = await readdir(dir);
    return files
      .filter((f) => imageExt.has(extname(f).toLowerCase()))
      .sort(naturalSort);
  } catch {
    return [];
  }
}

function mapCategory(filename) {
  const base = basename(filename);
  for (const rule of CATEGORY_MAP) {
    if (rule.match.test(base)) {
      return { ...rule, src: `/LLOJET/${encodeURIComponent(filename)}`, file: filename };
    }
  }
  const title = base.replace(extname(base), '').replace(/[_-]+/g, ' ').trim();
  return {
    title: title || 'Produkt Dekorativ',
    desc: 'Elemente dekorative nga stiropori — prodhim dhe montim profesional.',
    src: `/LLOJET/${encodeURIComponent(filename)}`,
    file: filename,
  };
}

async function main() {
  const galeriDir = join(root, 'GALERI');
  const llojetDir = join(root, 'LLOJET');
  const outDir = join(root, 'src', 'data');

  const [galeriFiles, llojetFiles] = await Promise.all([
    listImages(galeriDir),
    listImages(llojetDir),
  ]);

  const gallery = galeriFiles.map((file, i) => ({
    src: `/GALERI/${encodeURIComponent(file)}`,
    file,
    alt: ALT_TEMPLATES[i % ALT_TEMPLATES.length],
    title: `Projekt A&D Dekor ${i + 1}`,
  }));

  const servicesRaw = llojetFiles.map(mapCategory);
  const seen = new Set();
  const services = servicesRaw.filter((s) => {
    if (seen.has(s.title)) return false;
    seen.add(s.title);
    return true;
  });

  const manifest = {
    generatedAt: new Date().toISOString(),
    logo: '/LOGO.jpeg',
    gallery,
    services,
  };

  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'media.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Manifest: ${gallery.length} gallery, ${services.length} services`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
