const fs = require('fs');
const path = require('path');
const express = require('express');
const compression = require('compression');
const carService = require('./services/carService');
const { business, siteUrl } = require('./config/business');

// Serves the finished website (frontend/dist) next to the API, with a proper title, description and
// sharing picture for each page, so search engines and chat apps can show it.
const PAGES = {
  '/': [`${business.name} | Performance and luxury cars`, `Browse performance and luxury cars, customize them in 3D and book a test drive at ${business.name}.`],
  '/cars': ['All cars', 'Compare prices, power and range, and see every car in 3D.'],
  '/configurator': ['Customize', 'Choose the paint, lights, wheels, roof and engine, and see your car change in 3D.'],
  '/interior': ['Interiors', 'Look around inside each car and try different leather and trim.'],
  '/accessories': ['Accessories', 'Wheels, performance parts and interior accessories for your car.'],
  '/compare': ['Compare', 'Compare up to three cars side by side.'],
  '/booking': ['Book a test drive', 'Choose a car, a showroom and a time. Test drives are free.'],
  '/contact': ['Contact', `Call, email or write to ${business.name}.`],
  '/privacy': ['Privacy', `How ${business.name} uses and protects your information.`],
  '/terms': ['Terms', `The terms for using the ${business.name} website.`]
};
// Personal pages: they work, but search engines should leave them alone.
const PRIVATE = ['/favourites', '/login', '/register', '/verify-otp', '/forgot-password', '/dashboard', '/profile', '/admin'];

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function describe(route) {
  if (PAGES[route]) {
    const [title, description] = PAGES[route];
    return { title: route === '/' ? title : `${title} | ${business.name}`, description };
  }
  if (PRIVATE.includes(route)) return { title: business.name, description: '', noindex: true };
  const [, section, id] = /^\/(cars|configurator|interior)\/([\w-]+)$/.exec(route) || [];
  const car = id && (await carService.getCarById(id));
  if (!car) return null;
  return {
    title: `${{ cars: '', configurator: 'Customize the ', interior: 'Inside the ' }[section]}${car.name} | ${business.name}`,
    description: car.tagline,
    image: car.images?.[0]?.url,
    canonical: section === 'cars' ? `/cars/${car.slug}` : `/${section}/${car.slug}`
  };
}

function website(dist = path.join(__dirname, '../../frontend/dist')) {
  const router = express.Router();
  const file = path.join(dist, 'index.html');
  if (!fs.existsSync(file)) return router;
  const page = fs.readFileSync(file, 'utf8');

  router.use(compression());

  router.get('/robots.txt', (req, res) =>
    res.type('text').send(`User-agent: *\n${['/api/', ...PRIVATE].map((p) => `Disallow: ${p}`).join('\n')}\n\nSitemap: ${siteUrl()}/sitemap.xml\n`));

  router.get('/sitemap.xml', async (req, res, next) => {
    try {
      const urls = [...Object.keys(PAGES), ...(await carService.listCars()).map((c) => `/cars/${c.slug}`)];
      res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${escape(siteUrl() + u)}</loc></url>`).join('\n')}\n</urlset>\n`);
    } catch (err) {
      next(err);
    }
  });

  router.use(express.static(dist, {
    index: false,
    setHeaders(res, name) {
      const rel = path.relative(dist, name).replace(/\\/g, '/');
      // Files in assets/ get a new name whenever they change. The others keep theirs, so browsers check again.
      if (rel.startsWith('assets/')) res.set('Cache-Control', 'public, max-age=31536000, immutable');
      else if (/^(models|hdri|images|places|fonts|draco|sound)\//.test(rel)) res.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      else res.set('Cache-Control', 'no-cache');
    }
  }));

  router.get('*', async (req, res, next) => {
    try {
      if (path.extname(req.path)) return res.status(404).type('text').send('Not found');
      const route = req.path.replace(/\/+$/, '') || '/';
      const about = await describe(route);
      const url = siteUrl() + (about?.canonical || route);
      const { title, description, image = '/images/cars/porsche-911.jpg', noindex } = about || { title: `Page not found | ${business.name}`, description: '', noindex: true };
      const tags = [
        noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${escape(url)}" />`,
        `<meta name="description" content="${escape(description)}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${escape(business.name)}" />`,
        `<meta property="og:title" content="${escape(title)}" />`,
        `<meta property="og:description" content="${escape(description)}" />`,
        `<meta property="og:url" content="${escape(url)}" />`,
        `<meta property="og:image" content="${escape(siteUrl() + image)}" />`,
        '<meta name="twitter:card" content="summary_large_image" />'
      ];
      const html = page
        .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
        .replace(/<meta\s+name="description"[^>]*>/, () => tags.join('\n    '));
      return res.status(about ? 200 : 404).set('Cache-Control', 'no-cache').type('html').send(html);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = website;
