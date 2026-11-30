// Prerenders each route into dist/<route>/index.html after `vite build`.
// Run via the build script: vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr && node prerender.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const template = readFileSync(join(root, 'dist/index.html'), 'utf-8')
const { render, posts, BRIDGEPIN_FAQ } = await import('./dist-ssr/entry-server.js')

const BASE_TITLE = 'EMKE: Track Your Evolution | Apps by EMKE, home of Trackr'
const BASE_DESC =
  'EMKE builds apps for personal progress. Trackr, our first app, records weight with photos, tracks every exercise, and gives you an overall fitness score.'

const routes = [
  { path: '/', title: BASE_TITLE, desc: BASE_DESC },
  {
    path: '/apps',
    title: 'Our Apps | EMKE',
    desc: 'Explore the EMKE app portfolio. Trackr records weight with photos, tracks every exercise, and gives you an overall fitness score. More apps are on the way.',
  },
  {
    path: '/trackr',
    title: 'Trackr: Weight, Workout & Progress Tracker | EMKE',
    desc: 'Trackr records your weight with progress photos, logs every exercise and set, and turns it all into one overall fitness score. Available on the App Store.',
  },
  {
    path: '/bridgepin',
    title: 'Bridgepin: Reverb Sync for Shopify Stores | EMKE',
    desc: 'Bridgepin is a Shopify app that keeps store stock and Reverb listings matched by SKU, imports Reverb orders into Shopify, and sends tracking back. $39 a month, 14 days free.',
  },
  {
    path: '/thicket',
    title: 'Thicket: Stealth Escape | EMKE',
    desc: 'Thicket is a top down stealth game. Twenty four mazes, guards who draw their sight on the floor, and tall grass that hides you as long as you hold your breath. Offline, no account.',
  },
  {
    path: '/thicket/privacy',
    title: 'Thicket Privacy Policy | EMKE',
    desc: 'What Thicket: Stealth Escape records and what it does not. No accounts, no ads, no advertising identifier, no tracking.',
    noindex: true,
  },
  {
    path: '/vision',
    title: 'Our Vision | EMKE',
    desc: 'Why EMKE exists: apps that make personal progress visible. Track your evolution in fitness and beyond, one data point at a time.',
  },
  {
    path: '/contact',
    title: 'Contact | EMKE',
    desc: 'Get in touch with the EMKE team. Questions, feedback, or partnership ideas: reach us at info@emke.app.',
  },
  {
    path: '/support',
    title: 'Support | EMKE',
    desc: 'Need help with Trackr or another EMKE app? Find answers and contact support at info@emke.app.',
  },
  {
    path: '/steelsurvivor',
    title: 'Steel Survivor: Tank War | Tank Roguelite by EMKE',
    desc: 'One tank against a field full of them. Twelve missions, three stars each, and a build you put together one card at a time. Out now on the App Store.',
  },
  {
    path: '/steelsurvivor/privacy',
    title: 'Steel Survivor Privacy Policy | EMKE',
    desc: 'What Steel Survivor: Tank War records and what it does not. No accounts, no ads, no advertising identifier, no tracking.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | EMKE',
    desc: 'How EMKE apps collect, use, and protect your data. Read the full privacy policy for Trackr and other EMKE apps.',
  },
  {
    path: '/privacy/tr',
    lang: 'tr',
    title: 'Gizlilik Politikası ve KVKK Aydınlatma Metni | EMKE',
    desc: 'EMKE uygulamalarının (Trackr) ve emke.app sitesinin kişisel verileri nasıl işlediğini anlatan Türkçe gizlilik politikası ve KVKK aydınlatma metni.',
  },
  {
    path: '/terms',
    title: 'Terms of Service | EMKE',
    desc: 'The terms of service for using Trackr and other EMKE apps.',
  },
  {
    path: '/blog',
    title: 'Blog | EMKE',
    desc: 'Notes on tracking progress, training smarter, and building better habits, from the team behind Trackr.',
    noindex: posts.length === 0,
  },
  ...posts.map((p) => ({
    path: `/blog/${p.slug}`,
    title: `${p.title} | EMKE Blog`,
    desc: p.description,
    lastmod: p.date,
    post: p,
  })),
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Blog cover image URLs, derived from post.cover.src (base path without extension).
// Social cards use the 1200x800 JPG; the sitemap points at the largest webp.
const SITE = 'https://www.emke.app'
const coverOg = (p) => (p?.cover ? `${SITE}${p.cover.src}-og.jpg` : null)
const coverLarge = (p) => (p?.cover ? `${SITE}${p.cover.src}-1536.webp` : null)

// Stable entity ids so every page points at the same Organization / WebSite / app node.
const ORG_ID = 'https://www.emke.app/#organization'
const SITE_ID = 'https://www.emke.app/#website'
const APP_ID = 'https://www.emke.app/trackr#app'
const APP_STORE_URL = 'https://apps.apple.com/app/id6759034748'
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=app.emkellc.trackr'
const LOGO = 'https://www.emke.app/trackr-logo.png'

const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'EMKE',
  legalName: 'Emke Seismic Isolation LLC',
  url: 'https://www.emke.app/',
  logo: { '@type': 'ImageObject', url: LOGO },
  description:
    'EMKE builds minimalist mobile apps for personal progress. Its first app, Trackr, records weight with progress photos, logs every exercise, and turns it into one overall fitness score.',
  email: 'info@emke.app',
  // One canonical spelling across every property; variants listed so they resolve
  // to the same person rather than looking like separate founders.
  founder: {
    '@type': 'Person',
    name: 'Kerim Efe Ozcanli',
    alternateName: ['Efe Ozcanli', 'Kerim Efe Özcanlı', 'Efe Özcanlı'],
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'support@emke.app',
    telephone: '+1-775-770-0677',
    availableLanguage: ['English', 'Turkish'],
  },
  sameAs: [APP_STORE_URL, PLAY_STORE_URL],
}

const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: 'https://www.emke.app/',
  name: 'EMKE',
  inLanguage: 'en',
  publisher: { '@id': ORG_ID },
}

// Facts mirror the live App Store listing (free, Health & Fitness, iOS 15.1+, rated 4+).
// aggregateRating is deliberately omitted: the real review count is too small to be meaningful.
const trackrApp = {
  '@type': 'MobileApplication',
  '@id': APP_ID,
  name: 'Trackr',
  alternateName: 'Trackr: Weight Loss Tracker',
  applicationCategory: 'HealthApplication',
  applicationSubCategory: 'Weight and workout tracking',
  operatingSystem: 'iOS 15.1 or later, Android',
  url: 'https://www.emke.app/trackr',
  image: LOGO,
  description:
    'Trackr records your weight together with progress photos, logs every exercise and set, and turns it all into one overall fitness score.',
  downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
  installUrl: [APP_STORE_URL, PLAY_STORE_URL],
  softwareVersion: '1.3.5',
  datePublished: '2026-03-17',
  contentRating: '4+',
  inLanguage: ['en', 'es', 'tr', 'de', 'fr'],
  publisher: { '@id': ORG_ID },
  author: { '@id': ORG_ID },
  featureList: [
    'Weight entries automatically paired with progress photos',
    'Side by side progress photo comparison over time',
    'Workout logging down to the individual set',
    'One overall fitness score combining weight and training',
    'Body measurement tracking',
    'Cloud backup that syncs across devices (Trackr Pro)',
  ],
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    description: 'Free to download. Optional Trackr Pro subscription unlocks cloud backup, unlimited photo storage, and advanced analytics.',
  },
}

// Mirrors the FAQ rendered on /support — keep the two in sync when either changes.
const supportFaq = [
  ['How do I track my weight?', "Tap the '+' button on the home screen, enter your weight, and optionally add a photo. Your entry will appear on your timeline and charts immediately."],
  ['How do I take progress photos?', 'When adding a new entry, tap the camera icon to take a photo or choose one from your gallery. You can compare your photos side by side in the Timeline tab.'],
  ['How do I change the language?', 'Go to Profile, then Language, and select your preferred language. Trackr is available in English, Spanish, Turkish, German, and French.'],
  ['What is included in Trackr Pro?', 'Trackr Pro includes unlimited progress photo storage, cloud backup that syncs across devices, advanced body measurement tracking, detailed analytics, and priority support.'],
  ['How do I cancel my subscription?', "Open Settings on your device, tap your name, then Subscriptions, then Trackr, then Cancel Subscription. You'll keep Pro access until the end of your billing period."],
  ['Can I restore my purchases on a new device?', "Yes. Sign in with the same account you used to subscribe and your Pro status will be restored automatically. If it doesn't restore right away, go to Profile, then tap Restore Purchases."],
  ['How does cloud backup work?', 'Pro users can enable cloud backup in Profile, then Cloud Backup. Your data syncs automatically across all devices signed into the same account.'],
  ['Is my data private?', 'Yes. We never sell your personal data. Progress photos are stored locally on your device by default. Cloud data is encrypted at rest by Google Cloud. You can turn off usage analytics in Profile.'],
  ['How do I delete my account?', 'Go to Profile, then Delete Account. This permanently removes all your data from our servers. This action cannot be undone.'],
  ['The app is not working properly. What should I do?', 'Try closing and reopening the app. If the issue persists, make sure you have the latest version installed. If you still need help, email support@emke.app with a description of the problem.'],
]

const faqPage = (id, pairs) => ({
  '@type': 'FAQPage',
  '@id': id,
  mainEntity: pairs.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
})

// JSON-LD: Organization + WebSite on every page, plus whatever that route is actually about.
const jsonLd = (route, url) => {
  const graph = [organization, website]
  const p = route.post

  if (route.path === '/' || route.path === '/trackr' || route.path === '/apps') {
    graph.push(route.path === '/trackr' ? { ...trackrApp, mainEntityOfPage: { '@type': 'WebPage', '@id': url } } : trackrApp)
  }
  if (route.path === '/bridgepin') {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': url + '#app',
      name: 'Bridgepin: Reverb Sync',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Shopify app, marketplace inventory and order sync',
      operatingSystem: 'Web (Shopify admin)',
      url,
      image: 'https://www.emke.app/bridgepin-icon.png',
      description:
        'Bridgepin links Shopify products to Reverb listings by SKU, keeps stock matched in both directions, imports Reverb orders into Shopify, and sends tracking numbers back to Reverb.',
      publisher: { '@id': ORG_ID },
      author: { '@id': ORG_ID },
      featureList: [
        'Two way stock sync between Shopify and Reverb',
        'Reverb orders imported as Shopify orders',
        'Tracking numbers sent back to Reverb',
        'Reverb draft listings created from Shopify products',
        'Optional price rule between store price and Reverb price',
        'Sync log with automatic retries',
      ],
      offers: {
        '@type': 'Offer',
        price: '39.00',
        priceCurrency: 'USD',
        description: 'One plan, billed every 30 days through Shopify, with a 14 day free trial.',
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    })
    graph.push(faqPage(url + '#faq', BRIDGEPIN_FAQ))
  }
  if (route.path === '/support') {
    graph.push(faqPage(url + '#faq', supportFaq))
  }
  if (route.path === '/contact') {
    graph.push({ '@type': 'ContactPage', '@id': url, url, about: { '@id': ORG_ID } })
  }

  if (p) {
    graph.push({
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.description,
      image: coverOg(p) || LOGO,
      datePublished: `${p.date}T09:00:00Z`,
      dateModified: `${p.updated || p.date}T09:00:00Z`,
      inLanguage: 'en',
      author: { '@id': ORG_ID },
      publisher: { '@id': ORG_ID },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    })
    if (p.faq?.length) {
      graph.push(faqPage(url + '#faq', p.faq.map((f) => [f.q, f.a])))
    }
  }

  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  return `    <script type="application/ld+json">${data.replace(/</g, '\\u003c')}</script>\n`
}

// lastmod, gercek icerik degisiminden turetilir.
// Onceki hali her build'de "bugun" damgaliyordu: degismemis 9 sayfa da her seferinde
// yeni tarih aliyordu. Google lastmod'u ancak tutarli ve dogrulanabilir oldugunda
// dikkate aldigi icin bu, guvendigimiz sinyali kendi elimizle asindiriyordu.
// Hash girdisi bilerek SADECE route'a ozgu icerik: template'teki asset dosya adlari
// her JS derlemesinde degistigi icin disarida birakildi, aksi halde tek bir bundle
// degisikligi butun sayfalarin tarihini zipliyordu.
const MANIFEST = join(root, 'lastmod.json')
const onceki = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf-8')) : {}
const yeni = {}
const bugun = new Date().toISOString().slice(0, 10)

for (const route of routes) {
  const appHtml = render(route.path)
  const url = 'https://www.emke.app' + (route.path === '/' ? '/' : route.path)

  const ld = jsonLd(route, url)
  const og = coverOg(route.post)

  let html = template
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
    .replace('</title>', route.noindex ? '</title>\n    <meta name="robots" content="noindex" />' : '</title>')
    .replace(`<title>${BASE_TITLE}</title>`, `<title>${esc(route.title).replace(/&quot;/g, '"')}</title>`)
    .replace(`<link rel="canonical" href="https://www.emke.app/" />`, `<link rel="canonical" href="${url}" />`)
    .replace(`<meta property="og:url" content="https://www.emke.app/" />`, `<meta property="og:url" content="${url}" />`)
    .replace(`<meta property="og:title" content="EMKE: Track Your Evolution" />`, `<meta property="og:title" content="${esc(route.title)}" />`)
    .replace(`<meta name="twitter:title" content="EMKE: Track Your Evolution" />`, `<meta name="twitter:title" content="${esc(route.title)}" />`)
    .replaceAll(`content="${BASE_DESC}"`, `content="${esc(route.desc)}"`)
    .replace('  </head>', `${ld}  </head>`)
  if (route.lang) html = html.replace('<html lang="en">', `<html lang="${route.lang}">`)

  if (og) {
    // Fail the build rather than ship a post whose cover or social card 404s.
    for (const suffix of ['-800.webp', '-1536.webp', '-og.jpg']) {
      const f = join(root, 'public', route.post.cover.src + suffix)
      if (!existsSync(f)) throw new Error(`cover file missing for ${route.path}: public${route.post.cover.src}${suffix} (run ~/Projects/blog-gorsel/emke_gorsel.sh)`)
    }
    const alt = esc(route.post.cover.alt)
    html = html
      .replace(
        `<meta property="og:image" content="${LOGO}" />`,
        `<meta property="og:image" content="${og}" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="800" />\n    <meta property="og:image:alt" content="${alt}" />`
      )
      .replace(`<meta name="twitter:image" content="${LOGO}" />`, `<meta name="twitter:image" content="${og}" />\n    <meta name="twitter:image:alt" content="${alt}" />`)
      .replace(`<meta name="twitter:card" content="summary" />`, `<meta name="twitter:card" content="summary_large_image" />`)
      .replace(`<meta property="og:type" content="website" />`, `<meta property="og:type" content="article" />`)
    if (!route.noindex && !html.includes('<meta name="robots"')) {
      html = html.replace('</title>', '</title>\n    <meta name="robots" content="index, follow, max-image-preview:large" />')
    }
    for (const needle of [og, 'summary_large_image', 'max-image-preview:large']) {
      if (!html.includes(needle)) throw new Error(`cover meta missing on ${route.path}: ${needle}`)
    }
  }

  const outDir = route.path === '/' ? join(root, 'dist') : join(root, 'dist', route.path.slice(1))
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'index.html'), html)

  const hash = createHash('sha256')
    .update(appHtml + '\n' + route.title + '\n' + route.desc + '\n' + ld)
    .digest('hex')
    .slice(0, 16)
  const kayit = onceki[route.path]
  // Sayfa yeni ise: blog yazisinin kendi tarihi varsa onu al, yoksa bugun.
  // Degismemisse onceki tarihi AYNEN koru. Degismisse bugun.
  route.lastmod = kayit && kayit.hash === hash ? kayit.date : (kayit ? bugun : route.lastmod || bugun)
  yeni[route.path] = { hash, date: route.lastmod }

  const durum = !kayit ? 'yeni' : kayit.hash === hash ? 'degismedi' : 'DEGISTI'
  console.log(`prerendered ${route.path} -> ${join(outDir, 'index.html').replace(root + '/', '')}  [${durum} ${route.lastmod}]`)
}

writeFileSync(MANIFEST, JSON.stringify(yeni, null, 2) + '\n')

// Regenerate sitemap.xml from the same route list (noindex routes excluded).
const sitemapEntries = routes
  .filter((r) => !r.noindex)
  .map((r) => {
    const url = 'https://www.emke.app' + (r.path === '/' ? '/' : r.path)
    const img = coverLarge(r.post)
    const imgTag = img ? `\n    <image:image>\n      <image:loc>${img}</image:loc>\n    </image:image>` : ''
    return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${r.lastmod}</lastmod>${imgTag}\n  </url>`
  })
  .join('\n')
writeFileSync(
  join(root, 'dist/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapEntries}\n</urlset>\n`
)
console.log('sitemap.xml written:', routes.filter((r) => !r.noindex).length, 'URLs')

rmSync(join(root, 'dist-ssr'), { recursive: true, force: true })
console.log('prerender complete:', routes.length, 'routes')
