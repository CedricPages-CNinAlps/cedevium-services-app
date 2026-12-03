import { buildJsonLd } from './seo';
import { seoConfig, activitiesData } from '../data';

test('buildJsonLd: offres depuis les activités publiées, FAQ et géo optionnelles', () => {
  const acts = [...activitiesData.activities, { ...activitiesData.activities[0], published: false }];
  const ld: any = buildJsonLd({ ...seoConfig, siteUrl: 'https://x.fr', latitude: '45.2', longitude: '5.78', faq: [] }, acts as any);
  const business = ld['@graph'].find((n: any) => n['@type'] === 'ProfessionalService');
  expect(business['@id']).toBe('https://x.fr/#business');
  expect(business.hasOfferCatalog.itemListElement).toHaveLength(activitiesData.activities.length);
  expect(business.geo).toEqual({ '@type': 'GeoCoordinates', latitude: 45.2, longitude: 5.78 });
  expect(ld['@graph'].some((n: any) => n['@type'] === 'FAQPage')).toBe(false);

  const withFaq: any = buildJsonLd(seoConfig, activitiesData.activities);
  expect(withFaq['@graph'].find((n: any) => n['@type'] === 'FAQPage').mainEntity).toHaveLength(seoConfig.faq.length);
  expect(withFaq['@graph'].find((n: any) => n['@type'] === 'ProfessionalService').geo).toBeUndefined();
});

test('buildJsonLd: sections publiées en WebPageElement avec URL #ancre', () => {
  const sections = [{ anchor: 'portfolio', name: 'Réalisations', description: 'd' }, { anchor: 'games', name: 'Jeux', description: '', published: false }];
  const ld: any = buildJsonLd({ ...seoConfig, siteUrl: 'https://x.fr/', sections }, activitiesData.activities);
  const page = ld['@graph'].find((n: any) => n['@type'] === 'WebPage');
  expect(page.hasPart).toEqual([{ '@type': 'WebPageElement', '@id': 'https://x.fr/#portfolio', url: 'https://x.fr/#portfolio', name: 'Réalisations', description: 'd' }]);
});
