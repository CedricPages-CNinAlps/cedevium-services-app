import type { SeoConfig, ActivitiesData } from '../contexts/AdminDataContext';

const published = <T,>(x: T) => (x as { published?: boolean }).published !== false;

// Données structurées schema.org : lues par Google (résultats enrichis) et par les moteurs IA (GEO)
export function buildJsonLd(seo: SeoConfig, activities: ActivitiesData['activities']) {
  const url = seo.siteUrl.endsWith('/') ? seo.siteUrl : seo.siteUrl + '/';
  const orgId = `${url}#organization`;
  const address = {
    '@type': 'PostalAddress',
    streetAddress: seo.streetAddress,
    postalCode: seo.postalCode,
    addressLocality: seo.locality,
    addressRegion: seo.region || undefined,
    addressCountry: seo.country,
  };
  const hasGeo = seo.latitude && seo.longitude;
  const sameAs = seo.sameAs.filter(Boolean);
  const faq = seo.faq.filter(f => published(f) && f.question && f.answer);
  const sections = (seo.sections || []).filter(s => published(s) && s.anchor && s.name);

  const graph: object[] = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: seo.businessName,
      url,
      logo: { '@type': 'ImageObject', url: seo.ogImage },
      description: seo.businessDescription,
      address,
      ...(sameAs.length ? { sameAs } : {}),
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: seo.email || undefined,
        telephone: seo.phone || undefined,
        availableLanguage: 'French',
      },
    },
    { '@type': 'WebSite', '@id': `${url}#website`, url, name: seo.businessName, inLanguage: 'fr-FR', publisher: { '@id': orgId } },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: seo.title,
      description: seo.description,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${url}#website` },
      about: { '@id': orgId },
      // Les ancres ne sont pas indexées séparément : on les décrit comme parties de la page
      ...(sections.length ? {
        hasPart: sections.map(s => ({
          '@type': 'WebPageElement',
          '@id': `${url}#${s.anchor}`,
          url: `${url}#${s.anchor}`,
          name: s.name,
          description: s.description || undefined,
        })),
      } : {}),
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${url}#business`,
      name: seo.businessName,
      url,
      image: seo.ogImage,
      description: seo.businessDescription,
      address,
      ...(hasGeo ? { geo: { '@type': 'GeoCoordinates', latitude: Number(seo.latitude), longitude: Number(seo.longitude) } } : {}),
      telephone: seo.phone || undefined,
      email: seo.email || undefined,
      areaServed: seo.areaServed,
      currenciesAccepted: 'EUR',
      priceRange: seo.priceRange || undefined,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `Services ${seo.businessName}`,
        itemListElement: activities.filter(published).map(a => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: a.subtitle || a.title, description: a.description, provider: { '@id': orgId } },
        })),
      },
    },
  ];
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) { el?.remove(); return; }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function applySeo(seo: SeoConfig, activities: ActivitiesData['activities']) {
  document.title = seo.title;
  setMeta('name', 'description', seo.description);
  setMeta('name', 'keywords', seo.keywords);
  setMeta('name', 'robots', seo.indexable ? 'index, follow' : 'noindex, nofollow');
  setMeta('property', 'og:title', seo.title);
  setMeta('property', 'og:description', seo.description);
  setMeta('property', 'og:url', seo.siteUrl);
  setMeta('property', 'og:site_name', seo.businessName);
  setMeta('property', 'og:image', seo.ogImage);
  setMeta('name', 'twitter:title', seo.title);
  setMeta('name', 'twitter:description', seo.description);
  setMeta('name', 'twitter:image', seo.ogImage);

  const position = seo.latitude && seo.longitude ? `${seo.latitude};${seo.longitude}` : '';
  setMeta('name', 'geo.region', seo.regionCode);
  setMeta('name', 'geo.placename', seo.locality);
  setMeta('name', 'geo.position', position);
  setMeta('name', 'ICBM', position.replace(';', ', '));

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = seo.siteUrl;

  let ld = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  if (!ld) {
    ld = document.createElement('script');
    ld.type = 'application/ld+json';
    document.head.appendChild(ld);
  }
  ld.textContent = JSON.stringify(buildJsonLd(seo, activities));
}
