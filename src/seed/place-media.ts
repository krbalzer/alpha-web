/**
 * Photography placed by hand-off (Kevin picks, Claude crops), shipped with the repo and applied once.
 * Each placement uploads its file only if a Media item with that filename does not exist yet, so a later
 * hand edit in the CMS is never overwritten by a redeploy. Runs in prebuild.
 */
import fs from 'node:fs'
import path from 'node:path'
import type { Payload } from 'payload'

const dir = path.resolve(process.cwd(), 'src/seed/media')
type Doc = Record<string, unknown> & { id: number }

const PLACEMENTS: { file: string; alt: string; apply: (p: Payload, id: number) => Promise<unknown> }[] = [
  // Alpha team headshots, Dec 2026 (Kevin's new studio set, resized to 1600px)
  { file: 'team/preston-chakara.jpg', alt: 'Preston Chakara', apply: (p, id) => teamShot(p, 'preston-chakara', id) },
  { file: 'team/tyler-stewart.jpg', alt: 'Tyler Stewart', apply: (p, id) => teamShot(p, 'tyler-stewart', id) },
  { file: 'team/henry-neely.jpg', alt: 'Henry Neely', apply: (p, id) => teamShot(p, 'henry-neely', id) },
  { file: 'team/andrew-goldfein.jpg', alt: 'Andrew Goldfein', apply: (p, id) => teamShot(p, 'andrew-goldfein', id) },
  { file: 'team/jill-myrick.jpg', alt: 'Jill Myrick', apply: (p, id) => teamShot(p, 'jill-myrick', id) },
  { file: 'team/rachel-morin.jpg', alt: 'Rachel Morin', apply: (p, id) => teamShot(p, 'rachel-morin', id) },
  { file: 'team/katie-gaffney.jpg', alt: 'Katie Gaffney', apply: (p, id) => teamShot(p, 'katie-marto', id) },
  { file: 'team/michelle-ruffin.jpg', alt: 'Michelle Ruffin', apply: (p, id) => teamShot(p, 'michelle-ruffin', id) },
  // Jeff Peel, studio set (Dec 2026): square headshot everywhere; the half-length portrait is his profile hero
  { file: 'team/jeff-peel-2.jpg', alt: 'Jeff Peel', apply: (p, id) => teamShot(p, 'jeff-peel', id) },
  { file: 'team/jeff-peel-portrait.jpg', alt: 'Jeff Peel', apply: async (p, id) => {
    const m = (await p.find({ collection: 'team', where: { slug: { equals: 'jeff-peel' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { portrait: id } as never })
  } },
  { file: 'team/andrea-beck.jpg', alt: 'Andrea Beck', apply: (p, id) => teamShot(p, 'andrea-beck-2', id) },
  { file: 'team/bear-beltz.jpg', alt: 'Bear Beltz', apply: (p, id) => teamShot(p, 'bear-beltz', id) },
  { file: 'team/eric-redd.jpg', alt: 'Eric Redd', apply: (p, id) => teamShot(p, 'eric-redd', id) },
  { file: 'team/sarah-kiser.jpg', alt: 'Sarah Kiser', apply: (p, id) => teamShot(p, 'sarah-kiser', id) },
  // John Wheeler, studio set (Dec 2026): square headshot everywhere; the full-length cutout is his profile hero
  { file: 'team/john-wheeler.jpg', alt: 'John Wheeler', apply: (p, id) => teamByName(p, 'John Wheeler', { headshot: id }) },
  { file: 'team/john-wheeler-full-length-3.jpg', alt: 'John Wheeler', apply: (p, id) => teamByName(p, 'John Wheeler', { portrait: id }) },
  { file: 'team/john-wheeler-yearbook.jpg', alt: 'John Wheeler, yearbook photo', apply: async (p, id) => {
    const m = (await p.find({ collection: 'team', where: { name: { equals: 'John Wheeler' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; yearbook?: Record<string, unknown> } | undefined
    if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { yearbook: { ...(m.yearbook || {}), photo: id } } as never })
  } },
  { file: 'team/lauren-larocca-full-length-2.jpg', alt: 'Lauren Larocca', apply: (p, id) => teamByName(p, 'Lauren Larocca', { portrait: id }) },
  // Lauren Larocca + Julia Stiger, studio set (Dec 2026): square headshot everywhere; the full-length cutout is the profile hero
  { file: 'team/lauren-larocca.jpg', alt: 'Lauren Larocca', apply: (p, id) => teamByName(p, 'Lauren Larocca', { headshot: id }) },
  { file: 'team/julia-stiger.jpg', alt: 'Julia Stiger', apply: (p, id) => teamByName(p, 'Julia Stiger', { headshot: id }) },
  { file: 'team/julia-stiger-full-length.jpg', alt: 'Julia Stiger', apply: (p, id) => teamByName(p, 'Julia Stiger', { portrait: id }) },
  // Mitchell Outka, studio set (Dec 2026)
  { file: 'team/mitchell-outka-2.jpg', alt: 'Mitchell Outka', apply: (p, id) => teamByName(p, 'Mitchell Outka', { headshot: id }) },
  { file: 'team/mitchell-outka-full-length-2.jpg', alt: 'Mitchell Outka', apply: (p, id) => teamByName(p, 'Mitchell Outka', { portrait: id }) },
  // Studio set headshots (Dec 12): Andrew Goldfein (replaces his first), Janelle Cordtz, Rebekah Brannon; Karin Durham full-length
  { file: 'team/andrew-goldfein-2.jpg', alt: 'Andrew Goldfein', apply: (p, id) => teamShot(p, 'andrew-goldfein', id) },
  // Studio set retouches (Dec 12): Andrew (final), Jeff Peel, Henry Neely; Karin Durham's headshot
  { file: 'team/andrew-goldfein-3.jpg', alt: 'Andrew Goldfein', apply: (p, id) => teamShot(p, 'andrew-goldfein', id) },
  { file: 'team/jeff-peel-3.jpg', alt: 'Jeff Peel', apply: (p, id) => teamShot(p, 'jeff-peel', id) },
  { file: 'team/henry-neely-2.jpg', alt: 'Henry Neely', apply: (p, id) => teamShot(p, 'henry-neely', id) },
  { file: 'team/karin-durham.jpg', alt: 'Karin Durham', apply: async (p, id) => {
    const m = (await p.find({ collection: 'team', where: { slug: { in: ['karin-durham', 'karen-durham'] } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { headshot: id } as never })
  } },
  { file: 'team/janelle-cordtz.jpg', alt: 'Janelle Cordtz', apply: (p, id) => teamByName(p, 'Janelle Cordtz', { headshot: id }) },
  { file: 'team/rebekah-brannon.jpg', alt: 'Rebekah Brannon', apply: (p, id) => teamByName(p, 'Rebekah Brannon', { headshot: id }) },
  { file: 'team/karin-durham-full-length.jpg', alt: 'Karin Durham', apply: async (p, id) => {
    const m = (await p.find({ collection: 'team', where: { slug: { in: ['karin-durham', 'karen-durham'] } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { portrait: id } as never })
  } },
  // Janelle Cordtz (DSC01426) + Rebekah Brannon (DSC01454), studio set (Dec 2026): full-length cutouts as profile heroes
  { file: 'team/janelle-cordtz-full-length.jpg', alt: 'Janelle Cordtz', apply: (p, id) => teamByName(p, 'Janelle Cordtz', { portrait: id }) },
  { file: 'team/rebekah-brannon-full-length.jpg', alt: 'Rebekah Brannon', apply: (p, id) => teamByName(p, 'Rebekah Brannon', { portrait: id }) },
  // IT team shoot (Dec 14): Eric Herrera, Juliet Rosales, Alexandra (Sassy) FitzPatrick
  { file: 'team/eric-herrera.jpg', alt: 'Eric Herrera', apply: (p, id) => teamByName(p, 'Eric Herrera', { headshot: id }) },
  { file: 'team/eric-herrera-full-length.jpg', alt: 'Eric Herrera', apply: (p, id) => teamByName(p, 'Eric Herrera', { portrait: id }) },
  { file: 'team/juliet-rosales.jpg', alt: 'Juliet Rosales', apply: (p, id) => teamByName(p, 'Juliet Rosales', { headshot: id }) },
  { file: 'team/juliet-rosales-full-length.jpg', alt: 'Juliet Rosales', apply: (p, id) => teamByName(p, 'Juliet Rosales', { portrait: id }) },
  { file: 'team/alexandra-fitzpatrick.jpg', alt: 'Alexandra FitzPatrick', apply: (p, id) => teamByName(p, 'Alexandra FitzPatrick', { headshot: id }) },
  { file: 'team/alexandra-fitzpatrick-full-length.jpg', alt: 'Alexandra FitzPatrick', apply: (p, id) => teamByName(p, 'Alexandra FitzPatrick', { portrait: id }) },
  { file: 'team/robyn-palazzolo.jpg', alt: 'Robyn Palazzolo', apply: (p, id) => teamByName(p, 'Robyn Palazzolo', { headshot: id }) },
  { file: 'team/robyn-palazzolo-full-length.jpg', alt: 'Robyn Palazzolo', apply: (p, id) => teamByName(p, 'Robyn Palazzolo', { portrait: id }) },
  { file: 'team/kevin-balzer.jpg', alt: 'Kevin Balzer', apply: (p, id) => teamByName(p, 'Kevin Balzer', { headshot: id }) },
  { file: 'team/kevin-balzer-full-length-2.webp', alt: 'Kevin Balzer', apply: (p, id) => teamByName(p, 'Kevin Balzer', { portrait: id }) },
  { file: 'team/karlee-fleury.jpg', alt: 'Karlee Fleury', apply: (p, id) => teamByName(p, 'Karlee Fleury', { headshot: id }) },
  { file: 'team/karlee-fleury-full-length.jpg', alt: 'Karlee Fleury', apply: (p, id) => teamByName(p, 'Karlee Fleury', { portrait: id }) },
  // Sebastian Cotofana, Chief Medical Officer (Dec 18 shoot)
  { file: 'team/sebastian-cotofana.jpg', alt: 'Sebastian Cotofana', apply: (p, id) => teamByName(p, 'Sebastian Cotofana', { headshot: id }) },
  { file: 'team/sebastian-cotofana-full-length.jpg', alt: 'Sebastian Cotofana', apply: (p, id) => teamByName(p, 'Sebastian Cotofana', { portrait: id }) },
  { file: 'team/henry-neely-full-length.jpg', alt: 'Henry Neely', apply: async (p, id) => { const m = (await p.find({ collection: 'team', where: { slug: { equals: 'henry-neely' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]; if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { portrait: id } as never }) } }, // seated, knees cropped: shows in the waist-up layout
  // Waist-up test (Dec 15): Karin's full-length cropped at the waist, to try the waist layout on a live profile
  { file: 'team/karin-durham-waist.jpg', alt: 'Karin Durham', apply: async (p, id) => {
    const m = (await p.find({ collection: 'team', where: { slug: { in: ['karin-durham', 'karen-durham'] } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { portrait: id } as never })
  } },
  // Matthew Feldman, studio set (Dec 2026): the 2:3 shot as his headshot, the square one as his profile hero (per Kevin)
  { file: 'team/matthew-feldman.jpg', alt: 'Matthew Feldman', apply: (p, id) => teamShot(p, 'matthew-feldman', id) },
  { file: 'team/matthew-feldman-portrait.jpg', alt: 'Matthew Feldman', apply: (p, id) => teamByName(p, 'Matthew Feldman', { portrait: id }) },
  { file: 'preva/practice-team.jpg', alt: 'The Preva team between appointments', apply: (p, id) => brand(p, 'preva', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'preva/why-reception.jpg', alt: 'Preva reception through the gold doorway', apply: (p, id) => brand(p, 'preva', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'preva/film-poster-laser.jpg', alt: 'Laser treatment at Preva', apply: (p, id) => brand(p, 'preva', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'preva/founder-michelle-paty.jpg', alt: 'Michelle Paty', apply: async (p, id) => {
    const f = (await p.find({ collection: 'founders', where: { slug: { equals: 'michelle-paty' } }, limit: 1, depth: 0 })).docs[0]
    if (f) await p.update({ collection: 'founders', id: f.id, data: { headshot: id } })
  } },
  // Preva (016), Denver + Encinitas shoot, Nov 2026 (Kevin's picks, named CTAs, final headshot)
  { file: 'preva/founder-michelle-paty-final.jpg', alt: 'Michelle Paty', apply: (p, id) => founder(p, 'michelle-paty', { headshot: id }) },
  { file: 'preva/location-denver.jpg', alt: 'A street toward downtown Denver', apply: (p, id) => location(p, 'preva-denver-co', { photo: id }) },
  { file: 'preva/location-encinitas.jpg', alt: 'Preva Aesthetics, Encinitas', apply: (p, id) => location(p, 'preva-encinitas-ca', { photo: id }) },
  { file: 'preva/cta-denver-bridge.jpg', alt: 'A footbridge over the South Platte, Denver', apply: async (p, id) => { await cta(p, 'Preva / Denver', 'preva-denver-co', id); await p.update({ collection: 'cta-images', where: { label: { equals: 'Preva' } }, data: { active: false } as never }) } },
  { file: 'preva/cta-denver-bridge-2.jpg', alt: 'A footbridge over the South Platte, Denver', apply: (p, id) => cta(p, 'Preva / Denver 2', 'preva-denver-co', id) },
  { file: 'preva/cta-encinitas.jpg', alt: 'The Pacific at sunset, Encinitas', apply: (p, id) => cta(p, 'Preva / Encinitas', 'preva-encinitas-ca', id) },
  { file: 'preva/gal-denver-1.jpg', alt: 'A treatment room at Preva, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'arrival') },
  { file: 'preva/gal-denver-2.jpg', alt: 'A treatment by the window, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'treatment-room') },
  { file: 'preva/gal-denver-3.jpg', alt: 'A laser treatment, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'treatment-room') },
  { file: 'preva/gal-denver-4.jpg', alt: 'A consult in the window light, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'consult') },
  { file: 'preva/gal-denver-5.jpg', alt: 'A laser treatment, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'treatment-room') },
  { file: 'preva/gal-denver-6.jpg', alt: 'A consult at Preva, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'consult') },
  { file: 'preva/gal-denver-7.jpg', alt: 'The South Platte, Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'detail') },
  { file: 'preva/gal-denver-8.jpg', alt: 'A plaza in downtown Denver', apply: (p, id) => gallery(p, 'preva-denver-co', id, 'detail') },
  { file: 'preva/gal-encinitas-1.jpg', alt: 'The reception at Preva, Encinitas', apply: (p, id) => gallery(p, 'preva-encinitas-ca', id, 'arrival') },
  { file: 'preva/gal-encinitas-2.jpg', alt: 'In the hallway at Encinitas', apply: (p, id) => gallery(p, 'preva-encinitas-ca', id, 'front-desk') },
  { file: 'preva/gal-encinitas-3.jpg', alt: 'A treatment room at Encinitas', apply: (p, id) => gallery(p, 'preva-encinitas-ca', id, 'treatment-room') },
  { file: 'preva/gal-encinitas-4.jpg', alt: 'Michelle Paty with a patient, Encinitas', apply: (p, id) => gallery(p, 'preva-encinitas-ca', id, 'treatment-room') },
  { file: 'preva/gal-encinitas-5.jpg', alt: 'The Preva team, Encinitas', apply: (p, id) => gallery(p, 'preva-encinitas-ca', id, 'detail') },
  { file: 'preva/inside-encinitas-lifeguard.jpg', alt: 'A lifeguard tower, Encinitas', apply: (p, id) => inside(p, 'preva', id, 'Lifeguard tower / Encinitas') },
  { file: 'preva/inside-encinitas-team.jpg', alt: 'The Preva team between appointments', apply: (p, id) => inside(p, 'preva', id, 'The team / Encinitas') },
  { file: 'preva/inside-encinitas-treatment.jpg', alt: 'A treatment room at Encinitas', apply: (p, id) => inside(p, 'preva', id, 'Treatment room / Encinitas') },
  { file: 'preva/inside-denver-union-station.jpg', alt: 'Union Station, Denver', apply: (p, id) => inside(p, 'preva', id, 'Union Station / Denver') },
  { file: 'preva/inside-denver-laser.jpg', alt: 'A laser treatment at Denver', apply: (p, id) => inside(p, 'preva', id, 'Laser / Denver') },
  { file: 'preva/inside-encinitas-beach.jpg', alt: 'Surfers on the beach, Encinitas', apply: (p, id) => inside(p, 'preva', id, 'The beach / Encinitas') },
  { file: 'preva/inside-encinitas-desk.jpg', alt: 'In the hallway at Encinitas', apply: (p, id) => inside(p, 'preva', id, 'Hallway / Encinitas') },
  { file: 'preva/inside-denver-river.jpg', alt: 'The South Platte, Denver', apply: (p, id) => inside(p, 'preva', id, 'The South Platte / Denver') },
  { file: 'preva/inside-encinitas-injection.jpg', alt: 'Michelle Paty with a patient', apply: (p, id) => inside(p, 'preva', id, 'Michelle Paty / Encinitas') },
  { file: 'preva/inside-denver-street.jpg', alt: 'A street toward downtown Denver', apply: (p, id) => inside(p, 'preva', id, 'Downtown / Denver') },
  { file: 'preva/inside-denver-transform.jpg', alt: 'Downtown Denver', apply: (p, id) => inside(p, 'preva', id, 'Downtown / Denver') },
  { file: 'preva/inside-denver-plaza.jpg', alt: 'A plaza in downtown Denver', apply: (p, id) => inside(p, 'preva', id, 'Downtown / Denver') },
  // Privé (014), Lexington shoot, Nov 2026
  { file: 'prive/practice-hallway.jpg', alt: 'The treatment hallway at Privé', apply: (p, id) => brand(p, 'prive', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'prive/why-brandice.jpg', alt: 'Brandice Harrison with a patient at Privé', apply: (p, id) => brand(p, 'prive', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'prive/film-poster-keeneland.jpg', alt: 'Keeneland barn in the snow, Lexington', apply: (p, id) => brand(p, 'prive', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'prive/location-lexington.jpg', alt: 'The Privé mark on marble, Lexington', apply: (p, id) => location(p, 'prive-lexington-ky', { photo: id }) },
  { file: 'prive/founder-brandice-harrison.jpg', alt: 'Brandice Harrison', apply: (p, id) => founder(p, 'brandice-harrison', { headshot: id }) },
  { file: 'prive/portrait-brandice-harrison.jpg', alt: 'Brandice Harrison at Privé', apply: (p, id) => founder(p, 'brandice-harrison', { portrait: id }) },
  { file: 'prive/founder-becky-mcdonald.jpg', alt: 'Becky McDonald', apply: (p, id) => founder(p, 'becky-mcdonald', { headshot: id }) },
  { file: 'prive/founder-becky-mcdonald-final.jpg', alt: 'Becky McDonald', apply: (p, id) => founder(p, 'becky-mcdonald', { headshot: id }) },
  { file: 'prive/founder-brandice-harrison-final.jpg', alt: 'Brandice Harrison', apply: (p, id) => founder(p, 'brandice-harrison', { headshot: id }) },
  { file: 'prive/practice-front-desk.jpg', alt: 'The front desk at Privé', apply: (p, id) => brand(p, 'prive', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'prive/cta-lexington-seats.jpg', alt: 'The grandstand seats at Keeneland', apply: async (p, id) => { await p.update({ collection: 'cta-images', where: { label: { equals: 'Privé / Lexington' } }, data: { active: false } as never }); await cta(p, 'Privé / Lexington, Keeneland seats', 'prive-lexington-ky', id) } },
  // LexRx (015), Boston shoot, Nov 2026
  { file: 'lexrx/practice-team.jpg', alt: 'The LexRx team at the front bar', apply: (p, id) => brand(p, 'lexrx', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'lexrx/why-mirror.jpg', alt: 'Alexa Nicholls Costa handing a patient the mirror', apply: (p, id) => brand(p, 'lexrx', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'lexrx/film-poster-studio.jpg', alt: 'LexRx', apply: (p, id) => brand(p, 'lexrx', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'lexrx/founder-alexa-nicholls-costa.jpg', alt: 'Alexa Nicholls Costa', apply: (p, id) => founder(p, 'alexa-nicholls-costa', { headshot: id }) },
  { file: 'lexrx/portrait-alexa-nicholls-costa.jpg', alt: 'Alexa Nicholls Costa at LexRx', apply: (p, id) => founder(p, 'alexa-nicholls-costa', { portrait: id }) },
  // LexRx, Boston shoot finals (Nov 2026): final headshot, the mirror moves to practice, a new Why Alpha, the inside rail
  { file: 'lexrx/founder-alexa-nicholls-costa-final.jpg', alt: 'Alexa Nicholls Costa', apply: (p, id) => founder(p, 'alexa-nicholls-costa', { headshot: id }) },
  { file: 'lexrx/practice-mirror.jpg', alt: 'Alexa Nicholls Costa handing a patient the mirror', apply: (p, id) => brand(p, 'lexrx', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'lexrx/why-alexa.jpg', alt: 'Alexa Nicholls Costa at LexRx', apply: (p, id) => brand(p, 'lexrx', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'lexrx/inside-storefront.jpg', alt: 'The LexRx storefront in the snow', apply: (p, id) => inside(p, 'lexrx', id, 'Storefront / Boston') },
  { file: 'lexrx/inside-consult.jpg', alt: 'A consult at LexRx', apply: (p, id) => inside(p, 'lexrx', id, 'Consult') },
  { file: 'lexrx/inside-acorn-st.jpg', alt: 'Acorn Street, Beacon Hill', apply: (p, id) => inside(p, 'lexrx', id, 'Acorn Street / Beacon Hill') },
  { file: 'lexrx/inside-front-desk.jpg', alt: 'The front desk at LexRx', apply: (p, id) => inside(p, 'lexrx', id, 'Front desk') },
  { file: 'lexrx/inside-serum.jpg', alt: 'LexRx serum on the shelf', apply: (p, id) => inside(p, 'lexrx', id, 'The shelf') },
  { file: 'lexrx/inside-treatment.jpg', alt: 'A treatment at LexRx', apply: (p, id) => inside(p, 'lexrx', id, 'Treatment room') },
  { file: 'lexrx/inside-harbor.jpg', alt: 'Boston Harbor', apply: (p, id) => inside(p, 'lexrx', id, 'The harbor / Boston') },
  { file: 'lexrx/inside-coffee.jpg', alt: 'Coffee on a brick sidewalk', apply: (p, id) => inside(p, 'lexrx', id, 'Between appointments / Boston') },
  { file: 'lexrx/inside-shop.jpg', alt: 'The shop at LexRx', apply: (p, id) => inside(p, 'lexrx', id, 'The shop') },
  { file: 'lexrx/inside-bunker-hill.jpg', alt: 'Bunker Hill Monument from the street', apply: (p, id) => inside(p, 'lexrx', id, 'Bunker Hill / Charlestown') },
  { file: 'lexrx/inside-bakery.jpg', alt: 'A bakery stop', apply: (p, id) => inside(p, 'lexrx', id, 'A bakery stop / Boston') },
  { file: 'lexrx/inside-lex-lab.jpg', alt: 'The Lex Lab', apply: (p, id) => inside(p, 'lexrx', id, 'Lex Lab') },
  // LexRx location pages: photo, gallery and CTA per location (Nantucket keeps its current set; nothing shot there)
  { file: 'lexrx/location-beacon-hill.jpg', alt: 'The LexRx steps on Charles Street, Beacon Hill', apply: (p, id) => location(p, 'lexrx-beacon-hill-ma', { photo: id }) },
  { file: 'lexrx/cta-beacon-hill.jpg', alt: 'Brick row houses, Beacon Hill', apply: (p, id) => cta(p, 'LexRx / Beacon Hill', 'lexrx-beacon-hill-ma', id) },
  { file: 'lexrx/gal-beacon-hill-1.jpg', alt: 'The front desk at Beacon Hill', apply: (p, id) => gallery(p, 'lexrx-beacon-hill-ma', id, 'front-desk') },
  { file: 'lexrx/gal-beacon-hill-2.jpg', alt: 'A treatment at Beacon Hill', apply: (p, id) => gallery(p, 'lexrx-beacon-hill-ma', id, 'treatment-room') },
  { file: 'lexrx/gal-beacon-hill-3.jpg', alt: 'A treatment at Beacon Hill', apply: (p, id) => gallery(p, 'lexrx-beacon-hill-ma', id, 'treatment-room') },
  { file: 'lexrx/gal-beacon-hill-4.jpg', alt: 'Acorn Street, Beacon Hill', apply: (p, id) => gallery(p, 'lexrx-beacon-hill-ma', id, 'detail') },
  { file: 'lexrx/gal-beacon-hill-5.jpg', alt: 'Coffee on Beacon Hill', apply: (p, id) => gallery(p, 'lexrx-beacon-hill-ma', id, 'detail') },
  { file: 'lexrx/location-charlestown.jpg', alt: 'The LexRx window, Charlestown', apply: (p, id) => location(p, 'lexrx-charlestown-ma', { photo: id }) },
  { file: 'lexrx/cta-charlestown.jpg', alt: 'The harbor at Charlestown', apply: (p, id) => cta(p, 'LexRx / Charlestown', 'lexrx-charlestown-ma', id) },
  { file: 'lexrx/gal-charlestown-1.jpg', alt: 'Alexa Nicholls Costa at LexRx', apply: (p, id) => gallery(p, 'lexrx-charlestown-ma', id, 'consult') },
  { file: 'lexrx/gal-charlestown-2.jpg', alt: 'The harbor at Charlestown', apply: (p, id) => gallery(p, 'lexrx-charlestown-ma', id, 'detail') },
  { file: 'lexrx/gal-charlestown-3.jpg', alt: 'Bunker Hill Monument, Charlestown', apply: (p, id) => gallery(p, 'lexrx-charlestown-ma', id, 'detail') },
  { file: 'lexrx/location-south-boston.jpg', alt: 'A treatment room at LexRx, South Boston', apply: (p, id) => location(p, 'lexrx-south-boston-ma', { photo: id }) },
  { file: 'lexrx/cta-south-boston.jpg', alt: 'The shop at LexRx, South Boston', apply: (p, id) => cta(p, 'LexRx / South Boston', 'lexrx-south-boston-ma', id) },
  { file: 'lexrx/gal-south-boston-1.jpg', alt: 'The shop at South Boston', apply: (p, id) => gallery(p, 'lexrx-south-boston-ma', id, 'retail') },
  { file: 'lexrx/gal-south-boston-2.jpg', alt: 'LexRx serum', apply: (p, id) => gallery(p, 'lexrx-south-boston-ma', id, 'retail') },
  { file: 'lexrx/gal-south-boston-3.jpg', alt: 'The Lex Lab', apply: (p, id) => gallery(p, 'lexrx-south-boston-ma', id, 'detail') },
  // Anne Therese (007), Ohio + Cape Coral shoot, Nov 2026
  { file: 'atam/practice-front-desk.jpg', alt: 'The front desk at Anne Therese, Lewis Center', apply: (p, id) => brand(p, 'anne-therese-aesthetic-medicine', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'atam/why-anne.jpg', alt: 'Dr. Anne Therese Stubbs with a patient', apply: (p, id) => brand(p, 'anne-therese-aesthetic-medicine', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'atam/film-poster-canal.jpg', alt: 'A Cape Coral canal at dawn', apply: (p, id) => brand(p, 'anne-therese-aesthetic-medicine', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'atam/founder-anne-therese-stubbs.jpg', alt: 'Dr. Anne Therese Stubbs', apply: (p, id) => founder(p, 'anne-therese-stubbs', { headshot: id }) },
  { file: 'atam/portrait-anne-therese-stubbs.jpg', alt: 'Dr. Anne Therese Stubbs at Anne Therese', apply: (p, id) => founder(p, 'anne-therese-stubbs', { portrait: id }) },
  { file: 'atam/location-lewis-center.jpg', alt: 'The lobby at Anne Therese, Lewis Center', apply: (p, id) => location(p, 'anne-therese-aesthetic-medicine-columbus-ohio', { photo: id }) },
  { file: 'atam/location-gahanna.jpg', alt: 'Anne Therese, Gahanna', apply: (p, id) => location(p, 'anne-therese-aesthetic-medicine-gahanna-oh', { photo: id }) },
  { file: 'atam/location-cape-coral.jpg', alt: 'Anne Therese on Cape Coral Parkway', apply: (p, id) => location(p, 'anne-therese-aesthetic-medicine-cape-coral-fl', { photo: id }) },
  { file: 'atam/cta-cape-coral.jpg', alt: 'Sunrise on the water, Cape Coral', apply: (p, id) => cta(p, 'Anne Therese / Cape Coral', 'anne-therese-aesthetic-medicine-cape-coral-fl', id) },
  // Lewis Center CTA swap (Nov 2026): replaces the image on the existing CTA rather than adding a second one
  { file: 'atam/cta-lewis-center-hall.jpg', alt: 'Looking down the hall into a treatment room at Anne Therese, Lewis Center', apply: async (p, id) => { const n = (await p.update({ collection: 'cta-images', where: { label: { equals: 'Anne Therese / Lewis Center' } }, data: { image: id, active: true } as never })).docs.length; if (!n) await cta(p, 'Anne Therese / Lewis Center', 'anne-therese-aesthetic-medicine-columbus-ohio', id) } },
  { file: 'atam/cta-gahanna.jpg', alt: 'A crystal sconce at Anne Therese, Gahanna', apply: (p, id) => cta(p, 'Anne Therese / Gahanna', 'anne-therese-aesthetic-medicine-gahanna-oh', id) },
  // Inside the practice rail (brand page) and location galleries
  { file: 'atam/inside-lobby-chandeliers.jpg', alt: 'Chandeliers in the Lewis Center lobby', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Lobby / Lewis Center') },
  { file: 'atam/inside-lewis-center-desk.jpg', alt: 'The front desk at Lewis Center', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Front desk / Lewis Center') },
  { file: 'atam/inside-anne-treatment.jpg', alt: 'Dr. Anne Therese Stubbs treating a patient', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Dr. Anne Therese Stubbs / Lewis Center') },
  { file: 'atam/inside-lewis-center-room.jpg', alt: 'A treatment at Lewis Center', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Treatment room / Lewis Center') },
  { file: 'atam/inside-gahanna-desk.jpg', alt: 'The front desk at Gahanna', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Front desk / Gahanna') },
  { file: 'atam/inside-gahanna-laser.jpg', alt: 'A laser treatment at Gahanna', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Laser / Gahanna') },
  { file: 'atam/inside-gahanna-skincare.jpg', alt: 'The skincare wall at Gahanna', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Skincare / Gahanna') },
  { file: 'atam/inside-gahanna-facial.jpg', alt: 'A facial at Gahanna', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Facial / Gahanna') },
  { file: 'atam/inside-cape-coral-desk.jpg', alt: 'The front desk at Cape Coral', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Front desk / Cape Coral') },
  { file: 'atam/inside-cape-coral-room.jpg', alt: 'A treatment at Cape Coral', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Treatment room / Cape Coral') },
  { file: 'atam/inside-cape-coral-palm.jpg', alt: 'A palm on Cape Coral Parkway', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Cape Coral') },
  { file: 'atam/gal-lewis-center-1.jpg', alt: 'The lobby at Lewis Center', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-columbus-ohio', id, 'arrival') },
  { file: 'atam/gal-lewis-center-2.jpg', alt: 'The front desk at Lewis Center', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-columbus-ohio', id, 'front-desk') },
  { file: 'atam/gal-lewis-center-3.jpg', alt: 'A treatment room at Lewis Center', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-columbus-ohio', id, 'treatment-room') },
  { file: 'atam/gal-lewis-center-4.jpg', alt: 'A treatment room at Lewis Center', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-columbus-ohio', id, 'treatment-room') },
  { file: 'atam/gal-lewis-center-5.jpg', alt: 'Syringes on a crystal tray at Lewis Center', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-columbus-ohio', id, 'detail') },
  { file: 'atam/gal-gahanna-1.jpg', alt: 'Anne Therese, Gahanna, from the walk', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-gahanna-oh', id, 'arrival') },
  { file: 'atam/gal-gahanna-2.jpg', alt: 'The front desk at Gahanna', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-gahanna-oh', id, 'front-desk') },
  { file: 'atam/gal-gahanna-3.jpg', alt: 'A laser treatment at Gahanna', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-gahanna-oh', id, 'treatment-room') },
  { file: 'atam/gal-gahanna-4.jpg', alt: 'A consult at Gahanna', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-gahanna-oh', id, 'consult') },
  { file: 'atam/gal-gahanna-5.jpg', alt: 'The skincare wall at Gahanna', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-gahanna-oh', id, 'retail') },
  { file: 'atam/gal-cape-coral-1.jpg', alt: 'Anne Therese on Cape Coral Parkway', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-cape-coral-fl', id, 'arrival') },
  { file: 'atam/gal-cape-coral-2.jpg', alt: 'The front desk at Cape Coral', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-cape-coral-fl', id, 'front-desk') },
  { file: 'atam/gal-cape-coral-3.jpg', alt: 'A treatment at Cape Coral', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-cape-coral-fl', id, 'treatment-room') },
  { file: 'atam/gal-cape-coral-4.jpg', alt: 'A consult at Cape Coral', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-cape-coral-fl', id, 'consult') },
  { file: 'atam/gal-cape-coral-5.jpg', alt: 'The treatment room hallway at Cape Coral', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-cape-coral-fl', id, 'treatment-room') },
  // Refined at Blossom (Winchester, tuck-in), Nov 2026 shoot
  { file: 'ra/location-winchester.jpg', alt: 'The lobby at Refined at Blossom, Winchester', apply: (p, id) => location(p, 'refined-aesthetics-winchester', { photo: id }) },
  { file: 'ra/gal-winchester-1.jpg', alt: 'The lobby and skincare wall at Refined at Blossom', apply: (p, id) => gallery(p, 'refined-aesthetics-winchester', id, 'arrival') },
  { file: 'ra/gal-winchester-2.jpg', alt: 'A treatment room at Refined at Blossom', apply: (p, id) => gallery(p, 'refined-aesthetics-winchester', id, 'treatment-room') },
  { file: 'ra/gal-winchester-3.jpg', alt: 'A Halo laser treatment at Refined at Blossom', apply: (p, id) => gallery(p, 'refined-aesthetics-winchester', id, 'treatment-room') },
  { file: 'ra/gal-winchester-4.jpg', alt: 'A consult at Refined at Blossom', apply: (p, id) => gallery(p, 'refined-aesthetics-winchester', id, 'consult') },
  { file: 'ra/gal-winchester-5.jpg', alt: 'A facial at Refined at Blossom', apply: (p, id) => gallery(p, 'refined-aesthetics-winchester', id, 'treatment-room') },
  { file: 'ra/lead-lynn-nieman.jpg', alt: 'Dr. Lynn Nieman', apply: (p, id) => location(p, 'refined-aesthetics-winchester', { lead: { name: 'Dr. Lynn Nieman', credentials: 'MD', title: 'Medical Director', photo: id } }) },
  { file: 'ra/cta-winchester.jpg', alt: 'A treatment room at Refined at Blossom', apply: (p, id) => cta(p, 'Refined at Blossom / Winchester', 'refined-aesthetics-winchester', id) },
  // Bonita Springs (de novo), branding shoot, Nov 2025
  { file: 'atam/location-bonita-springs.jpg', alt: 'Anne Therese, Suite 154, Bonita Springs', apply: (p, id) => location(p, 'anne-therese-aesthetic-medicine-bonita-springs-fl', { photo: id }) },
  { file: 'atam/gal-bonita-springs-1.jpg', alt: 'The colonnade at Suite 154, Bonita Springs', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-bonita-springs-fl', id, 'arrival') },
  { file: 'atam/gal-bonita-springs-2.jpg', alt: 'The front desk at Bonita Springs', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-bonita-springs-fl', id, 'front-desk') },
  { file: 'atam/gal-bonita-springs-3.jpg', alt: 'A treatment at Bonita Springs', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-bonita-springs-fl', id, 'treatment-room') },
  { file: 'atam/gal-bonita-springs-4.jpg', alt: 'A facial at Bonita Springs', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-bonita-springs-fl', id, 'treatment-room') },
  { file: 'atam/gal-bonita-springs-5.jpg', alt: 'The skincare wall at Bonita Springs', apply: (p, id) => gallery(p, 'anne-therese-aesthetic-medicine-bonita-springs-fl', id, 'retail') },
  // story film posters (the brand page film card), one place frame per brand
  { file: 'rne/film-poster-rocks.jpg', alt: 'Surf on the rocks, North Shore', apply: (p, id) => brand(p, 'rn-esthetics', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'lcm/film-poster-marina.jpg', alt: 'The Marin waterfront', apply: (p, id) => brand(p, 'the-laser-center-of-marin', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'twc/film-poster-saratoga.jpg', alt: 'Welcome to Saratoga Springs', apply: (p, id) => brand(p, 'williams-center', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'mn/film-poster-breakwater.jpg', alt: 'The breakwater lighthouse off Lewes', apply: (p, id) => brand(p, 'mint-needle', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'flawless/film-poster-old-town.jpg', alt: 'Adobe in Old Town Albuquerque', apply: (p, id) => brand(p, 'flawless-medspa-wellness', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'htb/film-poster-rocks.jpg', alt: 'On the rocks above the Pacific, HTB rebrand shoot', apply: (p, id) => brand(p, 'holden-timeless-beauty', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'ec/film-poster-consult.jpg', alt: 'A surgical consult at Esthetics Center', apply: (p, id) => brand(p, 'esthetics-center', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'cami/why-launch-hug.jpg', alt: 'Guests at the cami launch party', apply: (p, id) => brand(p, 'cami', (b) => ({ why: { ...(b.why as object), image: id } })) },
  // cami (010), Huntersville + brand, Apr 2026 shoot and 2025 branding (Kevin's picks, Nov 2026). One upload per file; a file used twice applies both in one go.
  { file: 'cami/location-huntersville.jpg', alt: 'The marina on Lake Norman, Huntersville', apply: async (p, id) => { await location(p, 'cami-huntersville-nc', { photo: id }); await inside(p, 'cami', id, 'Lake Norman / Huntersville') } },
  { file: 'cami/cta-hv-gazebo.jpg', alt: 'A gazebo on Lake Norman at sunset', apply: async (p, id) => { await cta(p, 'Cami / Huntersville', 'cami-huntersville-nc', id); await inside(p, 'cami', id, 'The lake at sunset / Huntersville') } },
  { file: 'cami/gal-hv-products.jpg', alt: 'Colorescience sunscreen on the shelf at cami', apply: async (p, id) => { await gallery(p, 'cami-huntersville-nc', id, 'retail'); await inside(p, 'cami', id, 'The shelf / Huntersville') } },
  { file: 'cami/gal-hv-filler.jpg', alt: 'A filler treatment at cami, Huntersville', apply: (p, id) => gallery(p, 'cami-huntersville-nc', id, 'treatment-room') },
  { file: 'cami/gal-hv-bbl.jpg', alt: 'A BBL laser treatment at cami', apply: async (p, id) => { await gallery(p, 'cami-huntersville-nc', id, 'treatment-room'); await inside(p, 'cami', id, 'BBL / Huntersville') } },
  { file: 'cami/gal-hv-hydrafacial.jpg', alt: 'A HydraFacial at cami', apply: async (p, id) => { await gallery(p, 'cami-huntersville-nc', id, 'treatment-room'); await inside(p, 'cami', id, 'HydraFacial / Huntersville') } },
  { file: 'cami/gal-hv-tox.jpg', alt: 'A neurotoxin treatment at cami', apply: async (p, id) => { await gallery(p, 'cami-huntersville-nc', id, 'treatment-room'); await inside(p, 'cami', id, 'Treatment room / Huntersville') } },
  { file: 'cami/gal-hv-pellets.jpg', alt: 'Hormone pellets on a steel tray', apply: (p, id) => gallery(p, 'cami-huntersville-nc', id, 'detail') },
  { file: 'cami/gal-hv-dock.jpg', alt: 'A dock on Lake Norman, Huntersville', apply: (p, id) => gallery(p, 'cami-huntersville-nc', id, 'detail') },
  { file: 'cami/gal-hv-leaves.jpg', alt: 'Autumn leaves against a blue sky, Huntersville', apply: (p, id) => gallery(p, 'cami-huntersville-nc', id, 'detail') },
  { file: 'cami/film-poster-lake.jpg', alt: 'On the lake, Cami rebrand shoot', apply: (p, id) => brand(p, 'cami', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'dontage/film-poster-injector.jpg', alt: 'An injection at Dontage', apply: (p, id) => brand(p, 'dontage', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'inbloom/film-poster-town.jpg', alt: 'Southern New Hampshire from above', apply: (p, id) => brand(p, 'inbloom', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  // RN Esthetics, location shoot May 2026 (Kevin's red-tagged picks + North Shore details)
  { file: 'rne/practice-front-desk.jpg', alt: 'The front desk at RN Esthetics, Salem', apply: (p, id) => brand(p, 'rn-esthetics', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'rne/why-provider.jpg', alt: 'A treatment at RN Esthetics, Salem', apply: (p, id) => brand(p, 'rn-esthetics', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'rne/inside-marblehead-light.jpg', alt: 'Marblehead Light', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Marblehead Light / North Shore') },
  { file: 'rne/inside-newburyport-lobby.jpg', alt: 'The lobby at Newburyport', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Lobby / Newburyport') },
  { file: 'rne/inside-salem-lounge.jpg', alt: 'The lounge at Salem', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Lounge / Salem') },
  { file: 'rne/inside-newburyport-hall.jpg', alt: 'The treatment hall at Newburyport', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Hall / Newburyport') },
  { file: 'rne/inside-salem-laser.jpg', alt: 'A laser treatment at Salem', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Laser / Salem') },
  { file: 'rne/inside-lynnfield-skincare.jpg', alt: 'The skincare wall at Lynnfield', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Skincare / Lynnfield') },
  { file: 'rne/inside-newburyport-laser.jpg', alt: 'A laser treatment at Newburyport', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Laser / Newburyport') },
  { file: 'rne/inside-newburyport-flowers.jpg', alt: 'The lobby table at Newburyport', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Lobby / Newburyport') },
  { file: 'rne/inside-lynnfield-facial.jpg', alt: 'A facial at Lynnfield', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Facial / Lynnfield') },
  { file: 'rne/inside-salem-downtown.jpg', alt: 'Downtown Salem', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Downtown / Salem') },
  { file: 'rne/inside-salem-facial.jpg', alt: 'A facial at Salem', apply: (p, id) => inside(p, 'rn-esthetics', id, 'Facial / Salem') },
  { file: 'rne/inside-pink-house.jpg', alt: 'The Pink House, Newbury', apply: (p, id) => inside(p, 'rn-esthetics', id, 'The Pink House / Newbury') },
  { file: 'rne/location-salem.jpg', alt: 'The RN Esthetics sign, Salem', apply: (p, id) => location(p, 'rn-esthetics-salem', { photo: id }) },
  { file: 'rne/gal-salem-1.jpg', alt: 'The lounge at Salem', apply: (p, id) => gallery(p, 'rn-esthetics-salem', id, 'arrival') },
  { file: 'rne/gal-salem-2.jpg', alt: 'The front desk at Salem', apply: (p, id) => gallery(p, 'rn-esthetics-salem', id, 'front-desk') },
  { file: 'rne/gal-salem-3.jpg', alt: 'A laser treatment at Salem', apply: (p, id) => gallery(p, 'rn-esthetics-salem', id, 'treatment-room') },
  { file: 'rne/gal-salem-4.jpg', alt: 'A treatment at Salem', apply: (p, id) => gallery(p, 'rn-esthetics-salem', id, 'treatment-room') },
  { file: 'rne/gal-salem-5.jpg', alt: 'The skincare shelves at Salem', apply: (p, id) => gallery(p, 'rn-esthetics-salem', id, 'retail') },
  { file: 'rne/cta-salem.jpg', alt: 'The lounge at Salem', apply: (p, id) => cta(p, 'RN Esthetics / Salem', 'rn-esthetics-salem', id) },
  { file: 'rne/location-newburyport.jpg', alt: 'RN Esthetics, Newburyport', apply: (p, id) => location(p, 'rn-esthetics-newburyport', { photo: id }) },
  { file: 'rne/gal-newburyport-1.jpg', alt: 'The lobby at Newburyport', apply: (p, id) => gallery(p, 'rn-esthetics-newburyport', id, 'arrival') },
  { file: 'rne/gal-newburyport-2.jpg', alt: 'The front desk at Newburyport', apply: (p, id) => gallery(p, 'rn-esthetics-newburyport', id, 'front-desk') },
  { file: 'rne/gal-newburyport-3.jpg', alt: 'A laser treatment at Newburyport', apply: (p, id) => gallery(p, 'rn-esthetics-newburyport', id, 'treatment-room') },
  { file: 'rne/gal-newburyport-4.jpg', alt: 'A treatment room at Newburyport', apply: (p, id) => gallery(p, 'rn-esthetics-newburyport', id, 'treatment-room') },
  { file: 'rne/gal-newburyport-5.jpg', alt: 'The skincare wall at Newburyport', apply: (p, id) => gallery(p, 'rn-esthetics-newburyport', id, 'retail') },
  { file: 'rne/cta-newburyport-pink.jpg', alt: 'An old pink house, Newbury', apply: (p, id) => cta(p, 'RN Esthetics / Newburyport', 'rn-esthetics-newburyport', id) },
  { file: 'rne/location-lynnfield.jpg', alt: 'The 1690 house in Lynnfield', apply: (p, id) => location(p, 'rn-esthetics-lynnfield', { photo: id }) },
  { file: 'rne/gal-lynnfield-1.jpg', alt: 'A treatment room at Lynnfield', apply: (p, id) => gallery(p, 'rn-esthetics-lynnfield', id, 'treatment-room') },
  { file: 'rne/gal-lynnfield-2.jpg', alt: 'A consult at Lynnfield', apply: (p, id) => gallery(p, 'rn-esthetics-lynnfield', id, 'consult') },
  { file: 'rne/gal-lynnfield-3.jpg', alt: 'A laser treatment at Lynnfield', apply: (p, id) => gallery(p, 'rn-esthetics-lynnfield', id, 'treatment-room') },
  { file: 'rne/gal-lynnfield-4.jpg', alt: 'A facial at Lynnfield', apply: (p, id) => gallery(p, 'rn-esthetics-lynnfield', id, 'treatment-room') },
  { file: 'rne/gal-lynnfield-5.jpg', alt: 'The skincare wall at Lynnfield', apply: (p, id) => gallery(p, 'rn-esthetics-lynnfield', id, 'retail') },
  { file: 'rne/cta-lynnfield.jpg', alt: 'A treatment at Lynnfield', apply: (p, id) => cta(p, 'RN Esthetics / Lynnfield', 'rn-esthetics-lynnfield', id) },
  // The Laser Center of Marin, finaltlc exports
  { file: 'lcm/practice-room.jpg', alt: 'A treatment room at the Laser Center of Marin', apply: (p, id) => brand(p, 'the-laser-center-of-marin', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'lcm/why-consult.jpg', alt: 'A consult at the Laser Center of Marin', apply: (p, id) => brand(p, 'the-laser-center-of-marin', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'lcm/inside-waterfront.jpg', alt: 'Boats on the Marin waterfront', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Marin waterfront') },
  { file: 'lcm/inside-provider.jpg', alt: 'A provider at the Laser Center of Marin', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Provider / Corte Madera') },
  { file: 'lcm/inside-consult-mirror.jpg', alt: 'A consult with a hand mirror', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Consult / Corte Madera') },
  { file: 'lcm/inside-laser.jpg', alt: 'A laser treatment', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Laser / Corte Madera') },
  { file: 'lcm/inside-laser-2.jpg', alt: 'A laser treatment', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Laser / Corte Madera') },
  { file: 'lcm/inside-provider-2.jpg', alt: 'A provider between treatments', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Provider / Corte Madera') },
  { file: 'lcm/inside-treatment.jpg', alt: 'A treatment', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Treatment / Corte Madera') },
  { file: 'lcm/inside-laser-3.jpg', alt: 'A laser treatment', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Laser / Corte Madera') },
  { file: 'lcm/inside-treatment-2.jpg', alt: 'A microneedling treatment', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Treatment / Corte Madera') },
  { file: 'lcm/inside-boat.jpg', alt: 'A sailboat on the Marin waterfront', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Marin waterfront') },
  { file: 'lcm/inside-skyline.jpg', alt: 'San Francisco from across the bay', apply: (p, id) => inside(p, 'the-laser-center-of-marin', id, 'Across the bay') },
  { file: 'lcm/location-corte-madera.jpg', alt: 'The entrance at 770 Tamalpais Dr, Corte Madera', apply: (p, id) => location(p, 'the-laser-center-of-marin-corte-matero-ca', { photo: id }) },
  { file: 'lcm/gal-corte-madera-1.jpg', alt: 'The courtyard outside the Laser Center of Marin', apply: (p, id) => gallery(p, 'the-laser-center-of-marin-corte-matero-ca', id, 'arrival') },
  { file: 'lcm/gal-corte-madera-2.jpg', alt: 'A consult at Corte Madera', apply: (p, id) => gallery(p, 'the-laser-center-of-marin-corte-matero-ca', id, 'consult') },
  { file: 'lcm/gal-corte-madera-3.jpg', alt: 'A laser treatment at Corte Madera', apply: (p, id) => gallery(p, 'the-laser-center-of-marin-corte-matero-ca', id, 'treatment-room') },
  { file: 'lcm/gal-corte-madera-4.jpg', alt: 'A laser treatment at Corte Madera', apply: (p, id) => gallery(p, 'the-laser-center-of-marin-corte-matero-ca', id, 'treatment-room') },
  { file: 'lcm/gal-corte-madera-5.jpg', alt: 'A treatment device screen', apply: (p, id) => gallery(p, 'the-laser-center-of-marin-corte-matero-ca', id, 'detail') },
  { file: 'lcm/cta-corte-madera.jpg', alt: 'The Golden Gate Bridge at dusk', apply: (p, id) => cta(p, 'The Laser Center of Marin / Corte Madera', 'the-laser-center-of-marin-corte-matero-ca', id) },
  // Williams Center, Latham shoot Aug 2025
  { file: 'twc/practice-surgery.jpg', alt: 'A surgery in progress at the Williams Center, Latham', apply: (p, id) => brand(p, 'williams-center', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'twc/why-consult.jpg', alt: 'A consult at the Williams Center', apply: (p, id) => brand(p, 'williams-center', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'twc/inside-facade.jpg', alt: 'The Williams Center, Latham', apply: (p, id) => inside(p, 'williams-center', id, 'The Williams Center / Latham') },
  { file: 'twc/inside-lounge.jpg', alt: 'The lounge at Latham', apply: (p, id) => inside(p, 'williams-center', id, 'Lounge / Latham') },
  { file: 'twc/inside-staircase.jpg', alt: 'The staircase at Latham', apply: (p, id) => inside(p, 'williams-center', id, 'Staircase / Latham') },
  { file: 'twc/inside-hair-desk.jpg', alt: 'The Saratoga Hair Center desk', apply: (p, id) => inside(p, 'williams-center', id, 'Saratoga Hair Center / Latham') },
  { file: 'twc/inside-consult-mirror.jpg', alt: 'A consult with a hand mirror', apply: (p, id) => inside(p, 'williams-center', id, 'Consult / Latham') },
  { file: 'twc/inside-surgery.jpg', alt: 'The operating room at Latham', apply: (p, id) => inside(p, 'williams-center', id, 'Surgery / Latham') },
  { file: 'twc/inside-surgeon.jpg', alt: 'A surgeon at work', apply: (p, id) => inside(p, 'williams-center', id, 'Surgery / Latham') },
  { file: 'twc/inside-injectable.jpg', alt: 'An injectable treatment', apply: (p, id) => inside(p, 'williams-center', id, 'Injectables / Latham') },
  { file: 'twc/inside-rejuva.jpg', alt: 'The Rejuva Center at Williams', apply: (p, id) => inside(p, 'williams-center', id, 'The Rejuva Center / Latham') },
  { file: 'twc/inside-waiting.jpg', alt: 'The Rejuva Center waiting room', apply: (p, id) => inside(p, 'williams-center', id, 'Waiting room / Latham') },
  { file: 'twc/inside-procedure.jpg', alt: 'A procedure at Latham', apply: (p, id) => inside(p, 'williams-center', id, 'Procedure / Latham') },
  { file: 'twc/inside-facial.jpg', alt: 'A facial at the Rejuva Center', apply: (p, id) => inside(p, 'williams-center', id, 'Facial / Latham') },
  { file: 'twc/location-latham.jpg', alt: 'The Williams Center building, Latham', apply: (p, id) => location(p, 'williams-center-latham-ny', { photo: id }) },
  { file: 'twc/gal-latham-1.jpg', alt: 'The entrance at Latham', apply: (p, id) => gallery(p, 'williams-center-latham-ny', id, 'arrival') },
  { file: 'twc/gal-latham-2.jpg', alt: 'The Saratoga Hair Center front desk', apply: (p, id) => gallery(p, 'williams-center-latham-ny', id, 'front-desk') },
  { file: 'twc/gal-latham-3.jpg', alt: 'The operating room at Latham', apply: (p, id) => gallery(p, 'williams-center-latham-ny', id, 'treatment-room') },
  { file: 'twc/gal-latham-4.jpg', alt: 'A consult at Latham', apply: (p, id) => gallery(p, 'williams-center-latham-ny', id, 'consult') },
  { file: 'twc/gal-latham-5.jpg', alt: 'The skincare shelves at the Rejuva Center', apply: (p, id) => gallery(p, 'williams-center-latham-ny', id, 'retail') },
  { file: 'twc/cta-latham.jpg', alt: 'The lounge at Latham', apply: (p, id) => cta(p, 'Williams Center / Latham', 'williams-center-latham-ny', id) },
  // Williams Center, Saratoga Springs shoot Sep 2025
  { file: 'twc/location-saratoga-springs.jpg', alt: 'The Wise Building entrance, 60 Railroad Pl, Saratoga Springs', apply: (p, id) => location(p, 'williams-center-saratoga-springs', { photo: id }) },
  { file: 'twc/gal-saratoga-springs-1.jpg', alt: 'The Rejuva Center door, Suite 102', apply: (p, id) => gallery(p, 'williams-center-saratoga-springs', id, 'arrival') },
  { file: 'twc/gal-saratoga-springs-2.jpg', alt: 'The front desk at Saratoga Springs', apply: (p, id) => gallery(p, 'williams-center-saratoga-springs', id, 'front-desk') },
  { file: 'twc/gal-saratoga-springs-3.jpg', alt: 'A treatment room at Saratoga Springs', apply: (p, id) => gallery(p, 'williams-center-saratoga-springs', id, 'treatment-room') },
  { file: 'twc/gal-saratoga-springs-4.jpg', alt: 'A consult at Saratoga Springs', apply: (p, id) => gallery(p, 'williams-center-saratoga-springs', id, 'consult') },
  { file: 'twc/gal-saratoga-springs-5.jpg', alt: 'A treatment tray', apply: (p, id) => gallery(p, 'williams-center-saratoga-springs', id, 'detail') },
  { file: 'twc/cta-saratoga-springs.jpg', alt: 'The carousel in Congress Park, Saratoga Springs', apply: (p, id) => cta(p, 'Williams Center / Saratoga Springs', 'williams-center-saratoga-springs', id) },
  // Mint + Needle, Lewes + Middletown shoot Mar 2025 (finalmn)
  { file: 'mn/practice-hall.jpg', alt: 'The treatment hall at Mint + Needle, Middletown', apply: (p, id) => brand(p, 'mint-needle', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'mn/why-injectable.jpg', alt: 'An injectable treatment at Mint + Needle', apply: (p, id) => brand(p, 'mint-needle', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'mn/inside-beach.jpg', alt: 'The beach at Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'The beach / Lewes') },
  { file: 'mn/inside-lighthouse.jpg', alt: 'The breakwater lighthouse off Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'Breakwater / Lewes') },
  { file: 'mn/inside-lewes-building.jpg', alt: 'Mint + Needle on 3rd St, Lewes', apply: (p, id) => inside(p, 'mint-needle', id, '3rd St / Lewes') },
  { file: 'mn/inside-lewes-lounge.jpg', alt: 'The lounge at Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'Lounge / Lewes') },
  { file: 'mn/inside-skincare.jpg', alt: 'The skincare shelves at Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'Skincare / Lewes') },
  { file: 'mn/inside-provider.jpg', alt: 'A provider at Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'Provider / Lewes') },
  { file: 'mn/inside-injectable.jpg', alt: 'An injectable treatment at Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'Injectables / Lewes') },
  { file: 'mn/inside-lightship.jpg', alt: 'The Overfalls lightship, Lewes', apply: (p, id) => inside(p, 'mint-needle', id, 'Overfalls / Lewes') },
  { file: 'mn/inside-middletown-street.jpg', alt: 'Main Street, Middletown', apply: (p, id) => inside(p, 'mint-needle', id, 'Main Street / Middletown') },
  { file: 'mn/inside-middletown-lounge.jpg', alt: 'The lounge at Middletown', apply: (p, id) => inside(p, 'mint-needle', id, 'Lounge / Middletown') },
  { file: 'mn/inside-treatment.jpg', alt: 'A treatment at Middletown', apply: (p, id) => inside(p, 'mint-needle', id, 'Treatment / Middletown') },
  { file: 'mn/inside-facial-steam.jpg', alt: 'A facial', apply: (p, id) => inside(p, 'mint-needle', id, 'Facial / Middletown') },
  { file: 'mn/inside-facial-light.jpg', alt: 'A facial under the lamp', apply: (p, id) => inside(p, 'mint-needle', id, 'Facial / Middletown') },
  { file: 'mn/inside-training.jpg', alt: 'Team training at Middletown', apply: (p, id) => inside(p, 'mint-needle', id, 'Training / Middletown') },
  { file: 'mn/location-lewes.jpg', alt: 'Mint + Needle on the corner of 3rd St, Lewes', apply: (p, id) => location(p, 'mint-needle-lewes-de', { photo: id }) },
  { file: 'mn/gal-lewes-1.jpg', alt: 'The entrance at Lewes', apply: (p, id) => gallery(p, 'mint-needle-lewes-de', id, 'arrival') },
  { file: 'mn/gal-lewes-2.jpg', alt: 'The front desk at Lewes', apply: (p, id) => gallery(p, 'mint-needle-lewes-de', id, 'front-desk') },
  { file: 'mn/gal-lewes-3.jpg', alt: 'A treatment room at Lewes', apply: (p, id) => gallery(p, 'mint-needle-lewes-de', id, 'treatment-room') },
  { file: 'mn/gal-lewes-4.jpg', alt: 'A provider preparing a treatment at Lewes', apply: (p, id) => gallery(p, 'mint-needle-lewes-de', id, 'treatment-room') },
  { file: 'mn/gal-lewes-5.jpg', alt: 'The skincare shelves at Lewes', apply: (p, id) => gallery(p, 'mint-needle-lewes-de', id, 'retail') },
  { file: 'mn/cta-lewes.jpg', alt: 'The Lewes harbor', apply: (p, id) => cta(p, 'Mint + Needle / Lewes', 'mint-needle-lewes-de', id) },
  { file: 'mn/location-middletown.jpg', alt: 'The hall at Mint + Needle, Middletown', apply: (p, id) => location(p, 'mint-needle-middletown-de', { photo: id }) },
  { file: 'mn/gal-middletown-1.jpg', alt: 'The hall at Middletown', apply: (p, id) => gallery(p, 'mint-needle-middletown-de', id, 'arrival') },
  { file: 'mn/gal-middletown-2.jpg', alt: 'The lounge at Middletown', apply: (p, id) => gallery(p, 'mint-needle-middletown-de', id, 'detail') },
  { file: 'mn/gal-middletown-3.jpg', alt: 'A treatment room at Middletown', apply: (p, id) => gallery(p, 'mint-needle-middletown-de', id, 'treatment-room') },
  { file: 'mn/gal-middletown-4.jpg', alt: 'A treatment at Middletown', apply: (p, id) => gallery(p, 'mint-needle-middletown-de', id, 'consult') },
  { file: 'mn/gal-middletown-5.jpg', alt: 'A treatment at Middletown', apply: (p, id) => gallery(p, 'mint-needle-middletown-de', id, 'treatment-room') },
  { file: 'mn/cta-middletown.jpg', alt: 'The team at Middletown', apply: (p, id) => cta(p, 'Mint + Needle / Middletown', 'mint-needle-middletown-de', id) },
  // Flawless, Taylor Ranch + Menaul Blvd shoot Jan 2025 (finalflawl)
  { file: 'flawless/practice-lobby.jpg', alt: 'The lobby and skincare wall at Flawless, Menaul Blvd', apply: (p, id) => brand(p, 'flawless-medspa-wellness', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'flawless/why-provider.jpg', alt: 'A provider at Flawless', apply: (p, id) => brand(p, 'flawless-medspa-wellness', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'flawless/inside-taylor-sign.jpg', alt: 'The Flawless sign at Taylor Ranch', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Taylor Ranch') },
  { file: 'flawless/inside-disco.jpg', alt: 'Mirror balls at Flawless', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Detail / Menaul Blvd') },
  { file: 'flawless/inside-consult.jpg', alt: 'A consult at Taylor Ranch', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Consult / Taylor Ranch') },
  { file: 'flawless/inside-lounge.jpg', alt: 'The lounge at Menaul Blvd', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Lounge / Menaul Blvd') },
  { file: 'flawless/inside-hall.jpg', alt: 'The hall at Menaul Blvd', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Hall / Menaul Blvd') },
  { file: 'flawless/inside-room.jpg', alt: 'A treatment room at Menaul Blvd', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Treatment room / Menaul Blvd') },
  { file: 'flawless/inside-injectable.jpg', alt: 'An injectable treatment', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Injectables / Menaul Blvd') },
  { file: 'flawless/inside-doorway.jpg', alt: 'Through the doorway at Menaul Blvd', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Menaul Blvd') },
  { file: 'flawless/inside-provider-desk.jpg', alt: 'A provider at his desk', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Provider / Menaul Blvd') },
  { file: 'flawless/inside-salsa-saint.jpg', alt: 'Chile ristras in Old Town', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Old Town / Albuquerque') },
  { file: 'flawless/inside-cactus.jpg', alt: 'Prickly pear outside', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Albuquerque') },
  { file: 'flawless/inside-red-nook.jpg', alt: 'A corner at Taylor Ranch', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Detail / Taylor Ranch') },
  { file: 'flawless/inside-laser-room.jpg', alt: 'A laser room at Menaul Blvd', apply: (p, id) => inside(p, 'flawless-medspa-wellness', id, 'Laser / Menaul Blvd') },
  { file: 'flawless/location-taylor-ranch.jpg', alt: 'The Flawless sign, Taylor Ranch', apply: (p, id) => location(p, 'flawless-medspa-wellness-albuquerque-nm-2', { photo: id }) },
  { file: 'flawless/gal-taylor-ranch-1.jpg', alt: 'The lobby at Taylor Ranch', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm-2', id, 'arrival') },
  { file: 'flawless/gal-taylor-ranch-2.jpg', alt: 'A consult at Taylor Ranch', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm-2', id, 'consult') },
  { file: 'flawless/gal-taylor-ranch-3.jpg', alt: 'The hall at Taylor Ranch', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm-2', id, 'detail') },
  { file: 'flawless/gal-taylor-ranch-4.jpg', alt: 'Flowers at Taylor Ranch', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm-2', id, 'detail') },
  { file: 'flawless/gal-taylor-ranch-5.jpg', alt: 'The lounge at Taylor Ranch', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm-2', id, 'arrival') },
  { file: 'flawless/cta-taylor-ranch.jpg', alt: 'Mirror balls at Taylor Ranch', apply: (p, id) => cta(p, 'Flawless / Taylor Ranch', 'flawless-medspa-wellness-albuquerque-nm-2', id) },
  { file: 'flawless/location-menaul.jpg', alt: 'Flawless on Menaul Blvd', apply: (p, id) => location(p, 'flawless-medspa-wellness-albuquerque-nm', { photo: id }) },
  { file: 'flawless/gal-menaul-1.jpg', alt: 'The lobby at Menaul Blvd', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm', id, 'arrival') },
  { file: 'flawless/gal-menaul-2.jpg', alt: 'The front desk at Menaul Blvd', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm', id, 'front-desk') },
  { file: 'flawless/gal-menaul-3.jpg', alt: 'A treatment room at Menaul Blvd', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm', id, 'treatment-room') },
  { file: 'flawless/gal-menaul-4.jpg', alt: 'A treatment at Menaul Blvd', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm', id, 'treatment-room') },
  { file: 'flawless/gal-menaul-5.jpg', alt: 'The skincare shelves at Menaul Blvd', apply: (p, id) => gallery(p, 'flawless-medspa-wellness-albuquerque-nm', id, 'retail') },
  { file: 'flawless/cta-menaul.jpg', alt: 'Late light at Menaul Blvd', apply: (p, id) => cta(p, 'Flawless / Menaul Blvd', 'flawless-medspa-wellness-albuquerque-nm', id) },
  // Refined Aesthetics, brand + Leesburg (finalra)
  { file: 'ra/inside-leesburg-sign.jpg', alt: 'The Refined sign on Church St, Leesburg', apply: (p, id) => brand(p, 'refined-aesthetics', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'ra/why-partnercon.jpg', alt: 'Refined Aesthetics on the dance floor at PartnerCon', apply: (p, id) => brand(p, 'refined-aesthetics', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'ra/inside-leesburg-room.jpg', alt: 'A treatment room at Leesburg', apply: (p, id) => brand(p, 'refined-aesthetics', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'ra/inside-leesburg-treatment.jpg', alt: 'A laser treatment at Leesburg', apply: (p, id) => inside(p, 'refined-aesthetics', id, 'Laser / Leesburg') },
  { file: 'ra/inside-king-st.jpg', alt: 'Downtown Leesburg at dusk', apply: (p, id) => inside(p, 'refined-aesthetics', id, 'Downtown / Leesburg') },
  { file: 'ra/inside-horse.jpg', alt: 'A horse at the fence, Loudoun County', apply: (p, id) => brand(p, 'refined-aesthetics', (b) => ({ film: { ...(b.film as object), poster: id } })) },
  { file: 'ra/inside-pasture.jpg', alt: 'A gate onto the pasture', apply: (p, id) => inside(p, 'refined-aesthetics', id, 'Loudoun County') },
  { file: 'ra/location-leesburg.jpg', alt: 'The Refined sign on Church St, Leesburg', apply: (p, id) => location(p, 'refined-aesthetics-leesburgh-vg', { photo: id }) },
  { file: 'ra/gal-leesburg-1.jpg', alt: 'The porch at Leesburg', apply: (p, id) => gallery(p, 'refined-aesthetics-leesburgh-vg', id, 'arrival') },
  { file: 'ra/gal-leesburg-2.jpg', alt: 'A treatment room at Leesburg', apply: (p, id) => gallery(p, 'refined-aesthetics-leesburgh-vg', id, 'treatment-room') },
  { file: 'ra/gal-leesburg-3.jpg', alt: 'A laser treatment at Leesburg', apply: (p, id) => gallery(p, 'refined-aesthetics-leesburgh-vg', id, 'treatment-room') },
  { file: 'ra/gal-leesburg-4.jpg', alt: 'Downtown Leesburg at dusk', apply: (p, id) => gallery(p, 'refined-aesthetics-leesburgh-vg', id, 'detail') },
  { file: 'ra/cta-leesburg.jpg', alt: 'Horses in a Loudoun County pasture', apply: (p, id) => cta(p, 'Refined Aesthetics / Leesburg', 'refined-aesthetics-leesburgh-vg', id) },
  // Privé, Lexington shoot (prive-DSC05xxx on Extreme Pro): Inside rail, gallery, closer
  { file: 'prive/inside-keeneland-barn.jpg', alt: 'A Keeneland barn in the snow', apply: (p, id) => inside(p, 'prive', id, 'Keeneland / Lexington') },
  { file: 'prive/inside-hall-art.jpg', alt: 'The hallway at Privé', apply: (p, id) => inside(p, 'prive', id, 'Hallway / Lexington') },
  { file: 'prive/inside-room.jpg', alt: 'A treatment room at Privé', apply: (p, id) => inside(p, 'prive', id, 'Treatment room / Lexington') },
  { file: 'prive/inside-injectable.jpg', alt: 'An injectable treatment', apply: (p, id) => inside(p, 'prive', id, 'Injectables / Lexington') },
  { file: 'prive/inside-laser-glow.jpg', alt: 'A laser treatment', apply: (p, id) => inside(p, 'prive', id, 'Laser / Lexington') },
  { file: 'prive/inside-grandstand.jpg', alt: 'The grandstand at Keeneland', apply: (p, id) => inside(p, 'prive', id, 'Keeneland / Lexington') },
  { file: 'prive/inside-consult.jpg', alt: 'A consult at Privé', apply: (p, id) => inside(p, 'prive', id, 'Consult / Lexington') },
  { file: 'prive/inside-bbl.jpg', alt: 'A BBL treatment', apply: (p, id) => inside(p, 'prive', id, 'BBL / Lexington') },
  { file: 'prive/inside-keeneland-clock.jpg', alt: 'The Keeneland clock', apply: (p, id) => inside(p, 'prive', id, 'Keeneland / Lexington') },
  { file: 'prive/inside-room-2.jpg', alt: 'A treatment at Privé', apply: (p, id) => inside(p, 'prive', id, 'Treatment / Lexington') },
  { file: 'prive/inside-facial.jpg', alt: 'A facial at Privé', apply: (p, id) => inside(p, 'prive', id, 'Facial / Lexington') },
  { file: 'prive/inside-moxi.jpg', alt: 'A Moxi treatment', apply: (p, id) => inside(p, 'prive', id, 'Moxi / Lexington') },
  { file: 'prive/gal-lexington-1.jpg', alt: 'The hallway at Privé', apply: (p, id) => gallery(p, 'prive-lexington-ky', id, 'arrival') },
  { file: 'prive/gal-lexington-2.jpg', alt: 'A treatment room at Privé', apply: (p, id) => gallery(p, 'prive-lexington-ky', id, 'treatment-room') },
  { file: 'prive/gal-lexington-3.jpg', alt: 'A consult at Privé', apply: (p, id) => gallery(p, 'prive-lexington-ky', id, 'consult') },
  { file: 'prive/gal-lexington-4.jpg', alt: 'A laser treatment at Privé', apply: (p, id) => gallery(p, 'prive-lexington-ky', id, 'treatment-room') },
  { file: 'prive/gal-lexington-5.jpg', alt: 'A treatment detail', apply: (p, id) => gallery(p, 'prive-lexington-ky', id, 'detail') },
  { file: 'prive/cta-lexington.jpg', alt: 'Keeneland in the snow, Lexington', apply: (p, id) => cta(p, 'Privé / Lexington', 'prive-lexington-ky', id) },
  { file: 'htb/founder-amanda-holden.jpg', alt: 'Dr. Amanda Holden', apply: (p, id) => founder(p, 'amanda-holden-md', { headshot: id }) },
  { file: 'htb/portrait-amanda-holden.jpg', alt: 'Dr. Amanda Holden at HTB', apply: (p, id) => founder(p, 'amanda-holden-md', { portrait: id }) },
  // studio portrait on the hero tone (Dec 12): the founder hero now reads like the team profile heroes
  { file: 'ra/portrait-sarah-safa-2.jpg', alt: 'Sarah Safa', apply: (p, id) => founder(p, 'sarah-safa', { portrait: id }) },
  { file: 'htb/portrait-amanda-holden-3.jpg', alt: 'Dr. Amanda Holden', apply: (p, id) => founder(p, 'amanda-holden-md', { portrait: id }) },
  { file: 'dontage/portrait-waseem-garbia.jpg', alt: 'Waseem Garbia', apply: (p, id) => founder(p, 'waseem-garbia', { portrait: id }) },
  { file: 'dontage/founder-waseem-garbia-2.jpg', alt: 'Waseem Garbia', apply: (p, id) => founder(p, 'waseem-garbia', { headshot: id }) },
  { file: 'ra/founder-sarah-safa-2.jpg', alt: 'Sarah Safa', apply: (p, id) => founder(p, 'sarah-safa', { headshot: id }) },
  { file: 'twc/portrait-edwin-williams.jpg', alt: 'Dr. Edwin Williams', apply: (p, id) => founder(p, 'edwin-f-williams', { portrait: id }) },
  { file: 'twc/founder-edwin-williams-2.jpg', alt: 'Dr. Edwin Williams', apply: (p, id) => founder(p, 'edwin-f-williams', { headshot: id }) },
  { file: 'htb/founder-amanda-holden-2.jpg', alt: 'Dr. Amanda Holden', apply: (p, id) => founder(p, 'amanda-holden-md', { headshot: id }) },
  { file: 'ra/portrait-lynn-nieman.jpg', alt: 'Dr. Lynn Nieman', apply: (p, id) => founder(p, 'lynn-nieman', { portrait: id }) },
  { file: 'ra/founder-lynn-nieman.jpg', alt: 'Dr. Lynn Nieman', apply: (p, id) => founder(p, 'lynn-nieman', { headshot: id }) },
  { file: 'ec/portrait-reginald-rice.jpg', alt: 'Dr. Reginald Rice', apply: (p, id) => founder(p, 'reginald-rice-md-facs', { portrait: id }) },
  { file: 'ec/founder-reginald-rice.jpg', alt: 'Dr. Reginald Rice', apply: (p, id) => founder(p, 'reginald-rice-md-facs', { headshot: id }) },
  { file: 'prive/portrait-brandice-harrison-2.jpg', alt: 'Brandice Harrison', apply: (p, id) => founder(p, 'brandice-harrison', { portrait: id }) },
  { file: 'lexrx/portrait-alexa-nicholls-costa-2.jpg', alt: 'Alexa Nicholls Costa', apply: (p, id) => founder(p, 'alexa-nicholls-costa', { portrait: id }) },
  // Founder heroes as transparent cutouts (Dec 28 2026). Dr. Anne's and Michelle Paty's are Kevin's, with their new square headshots
  { file: 'atam/founder-anne-therese-stubbs-2.jpg', alt: 'Dr. Anne Therese Stubbs', apply: (p, id) => founder(p, 'anne-therese-stubbs', { headshot: id }) },
  { file: 'atam/portrait-anne-therese-stubbs-cut.webp', alt: 'Dr. Anne Therese Stubbs', apply: (p, id) => founder(p, 'anne-therese-stubbs', { portrait: id }) },
  { file: 'preva/founder-michelle-paty-2.jpg', alt: 'Michelle Paty', apply: (p, id) => founder(p, 'michelle-paty', { headshot: id }) },
  { file: 'preva/portrait-michelle-paty-cut.webp', alt: 'Michelle Paty', apply: (p, id) => founder(p, 'michelle-paty', { portrait: id }) },
  { file: 'twc/portrait-edwin-williams-cut.webp', alt: 'Dr. Edwin Williams', apply: (p, id) => founder(p, 'edwin-f-williams', { portrait: id }) },
  { file: 'htb/portrait-amanda-holden-cut.webp', alt: 'Dr. Amanda Holden', apply: (p, id) => founder(p, 'amanda-holden-md', { portrait: id }) },
  { file: 'ra/portrait-sarah-safa-cut.webp', alt: 'Sarah Safa', apply: (p, id) => founder(p, 'sarah-safa', { portrait: id }) },
  { file: 'dontage/portrait-waseem-garbia-cut.webp', alt: 'Waseem Garbia', apply: (p, id) => founder(p, 'waseem-garbia', { portrait: id }) },
  { file: 'ec/portrait-reginald-rice-cut.webp', alt: 'Dr. Reginald Rice', apply: (p, id) => founder(p, 'reginald-rice-md-facs', { portrait: id }) },
  { file: 'ra/portrait-lynn-nieman-cut.webp', alt: 'Dr. Lynn Nieman', apply: (p, id) => founder(p, 'lynn-nieman', { portrait: id }) },
  { file: 'prive/portrait-brandice-harrison-cut.webp', alt: 'Brandice Harrison', apply: (p, id) => founder(p, 'brandice-harrison', { portrait: id }) },
  { file: 'lexrx/portrait-alexa-nicholls-costa-cut.webp', alt: 'Alexa Nicholls Costa', apply: (p, id) => founder(p, 'alexa-nicholls-costa', { portrait: id }) },
  { file: 'htb/practice-chandelier.jpg', alt: 'Dr. Amanda Holden treating a patient under the chandelier', apply: (p, id) => brand(p, 'holden-timeless-beauty', (b) => ({ practice: { ...(b.practice as object), image: id } })) },
  { file: 'htb/why-front-desk.jpg', alt: 'The front desk at HTB Aesthetics', apply: (p, id) => brand(p, 'holden-timeless-beauty', (b) => ({ why: { ...(b.why as object), image: id } })) },
  { file: 'htb/location-san-diego.jpg', alt: 'A treatment room at HTB San Diego', apply: (p, id) => location(p, 'holden-timeless-beauty-san-diego-ca', { photo: id }) },
  { file: 'htb/inside-san-diego-opening.jpg', alt: 'The neon wall at the HTB San Diego opening', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Opening night / San Diego') },
  { file: 'htb/inside-amanda.jpg', alt: 'Dr. Amanda Holden with a patient', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Dr. Amanda Holden') },
  { file: 'htb/inside-mirror.jpg', alt: 'A provider handing a patient the mirror', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Consult') },
  { file: 'htb/inside-emsculpt.jpg', alt: 'An Emsculpt Neo treatment', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Emsculpt Neo') },
  { file: 'htb/inside-consult.jpg', alt: 'A consult at San Marcos', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Consult / San Marcos') },
  { file: 'htb/inside-facial.jpg', alt: 'A facial under blue light', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Facial') },
  { file: 'htb/inside-vanity.jpg', alt: 'An injectable treatment in the vanity mirror', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'Injectables / San Marcos') },
  { file: 'htb/inside-san-diego-bath.jpg', alt: 'The bathroom at HTB San Diego', apply: (p, id) => inside(p, 'holden-timeless-beauty', id, 'The bathroom / San Diego') },
  { file: 'htb/gal-san-diego-1.jpg', alt: 'The neon wall at HTB San Diego', apply: (p, id) => gallery(p, 'holden-timeless-beauty-san-diego-ca', id, 'arrival') },
  { file: 'htb/gal-san-diego-2.jpg', alt: 'A treatment room at HTB San Diego', apply: (p, id) => gallery(p, 'holden-timeless-beauty-san-diego-ca', id, 'treatment-room') },
  { file: 'htb/gal-san-diego-3.jpg', alt: 'A treatment room at HTB San Diego', apply: (p, id) => gallery(p, 'holden-timeless-beauty-san-diego-ca', id, 'treatment-room') },
  { file: 'htb/gal-san-diego-4.jpg', alt: 'The bathroom at HTB San Diego', apply: (p, id) => gallery(p, 'holden-timeless-beauty-san-diego-ca', id, 'detail') },
  { file: 'htb/gal-san-marcos-2.jpg', alt: 'A consult at HTB San Marcos', apply: (p, id) => gallery(p, 'holden-timeless-beauty-san-marcos-ca', id, 'consult') },
  { file: 'htb/gal-san-marcos-3.jpg', alt: 'A treatment at HTB San Marcos', apply: (p, id) => gallery(p, 'holden-timeless-beauty-san-marcos-ca', id, 'treatment-room') },
  { file: 'htb/cta-san-diego.jpg', alt: 'A treatment room at HTB San Diego', apply: (p, id) => cta(p, 'HTB / San Diego', 'holden-timeless-beauty-san-diego-ca', id) },
  // HTB Fallbrook (Kevin's picks, Nov 2026)
  { file: 'htb/location-fallbrook.jpg', alt: 'A patient checking his results in the mirror at HTB Fallbrook', apply: async (p, id) => { await location(p, 'holden-timeless-beauty-fallbrook-ca', { photo: id }); await gallery(p, 'holden-timeless-beauty-fallbrook-ca', id, 'consult') } },
  { file: 'htb/gal-fallbrook-lobby.jpg', alt: 'The boutique at HTB Fallbrook, looking through to the treatment room', apply: async (p, id) => { await gallery(p, 'holden-timeless-beauty-fallbrook-ca', id, 'arrival'); await inside(p, 'holden-timeless-beauty', id, 'The boutique / Fallbrook') } },
  { file: 'htb/cta-san-marcos.jpg', alt: 'A consult at HTB San Marcos', apply: (p, id) => cta(p, 'HTB / San Marcos', 'holden-timeless-beauty-san-marcos-ca', id) },
  { file: 'atam/cta-lewis-center.jpg', alt: 'Dr. Anne Therese Stubbs with a patient, Lewis Center', apply: (p, id) => cta(p, 'Anne Therese / Lewis Center', 'anne-therese-aesthetic-medicine-columbus-ohio', id) },
  { file: 'atam/cta-bonita-springs.jpg', alt: 'The fountain courtyard, Bonita Springs', apply: (p, id) => cta(p, 'Anne Therese / Bonita Springs', 'anne-therese-aesthetic-medicine-bonita-springs-fl', id) },
  { file: 'atam/inside-bonita-exam-room.jpg', alt: 'An exam room at Bonita Springs', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Exam room / Bonita Springs') },
  { file: 'atam/inside-bonita-retail.jpg', alt: 'The skincare wall at Bonita Springs', apply: (p, id) => inside(p, 'anne-therese-aesthetic-medicine', id, 'Skincare / Bonita Springs') },
  // Labs photo sets (Kevin, Dec 4 2026): the June 2026 Lab at RN Esthetics Salem, taught with LexRx
  { file: 'rne/lab-salem-lexrx-lips.jpg', alt: 'LexRx nurse practitioners teaching lip filler at RN Esthetics, Salem', apply: (p, id) => labPhoto(p, id, LAB_SALEM) },
  { file: 'rne/lab-salem-lexrx-visia.jpg', alt: 'A VISIA skin analysis at the Salem Lab', apply: (p, id) => labPhoto(p, id, LAB_SALEM) },
  // the October 2026 Lab at Dontage, Fairfax, taught with AMI
  { file: 'dontage/lab-fairfax-ami-team.jpg', alt: 'The Fairfax Lab team at Dontage', apply: (p, id) => labPhoto(p, id, LAB_FAIRFAX) },
  { file: 'dontage/lab-fairfax-ami-inject.jpg', alt: 'An AMI trainer demonstrating cheek filler at Dontage, Fairfax', apply: (p, id) => labPhoto(p, id, LAB_FAIRFAX) },
  { file: 'dontage/lab-fairfax-ami-consult.jpg', alt: 'A consult before treatment at the Fairfax Lab', apply: (p, id) => labPhoto(p, id, LAB_FAIRFAX) },
  { file: 'dontage/lab-fairfax-ami-slides.jpg', alt: 'Walking through cheek augmentation goals at the Fairfax Lab', apply: (p, id) => labPhoto(p, id, LAB_FAIRFAX) },
  // the September 2026 Lab at Laser Center of Marin, Corte Madera, with Esthetics Center
  { file: 'lcm/lab-corte-madera-ec-team.jpg', alt: 'Laser Center of Marin and Esthetics Center at the Corte Madera Lab', apply: (p, id) => labPhoto(p, id, LAB_CORTE_MADERA) },
  { file: 'lcm/lab-corte-madera-ec-group.jpg', alt: 'The Corte Madera Lab group', apply: (p, id) => labPhoto(p, id, LAB_CORTE_MADERA) },
  { file: 'lcm/lab-corte-madera-ec-selfie.jpg', alt: 'A selfie at the Corte Madera Lab', apply: (p, id) => labPhoto(p, id, LAB_CORTE_MADERA) },
  // the September 2026 skincare Lab at RN Esthetics Salem, taught by Kim of Anne Therese
  { file: 'rne/lab-salem-atam-skincare-selfie.jpg', alt: 'Kim of Anne Therese with an RN Esthetics provider at the Salem skincare Lab', apply: (p, id) => labPhoto(p, id, LAB_SALEM_SKINCARE) },
  { file: 'rne/lab-salem-atam-skincare-pair.jpg', alt: 'Kim of Anne Therese at the Salem skincare Lab', apply: (p, id) => labPhoto(p, id, LAB_SALEM_SKINCARE) },
  // the October 2026 injector Lab at Mint + Needle, Middletown, taught by Sarah Safa of Refined
  { file: 'mn/lab-middletown-refined-demo.jpg', alt: 'Sarah Safa of Refined Aesthetics demonstrating at the Middletown Lab', apply: (p, id) => labPhoto(p, id, LAB_MIDDLETOWN) },
  { file: 'mn/lab-middletown-refined-assess.jpg', alt: 'Assessing a patient at the Middletown Lab', apply: (p, id) => labPhoto(p, id, LAB_MIDDLETOWN) },
  { file: 'mn/lab-middletown-refined-team.jpg', alt: 'The Mint + Needle team at the Middletown Lab', apply: (p, id) => labPhoto(p, id, LAB_MIDDLETOWN) },
  // the August 2026 regional Lab at Preva, Encinitas: growing an injector's practice with MA support (four partners attended; names kept off the topic)
  { file: 'preva/lab-encinitas-ma-group.jpg', alt: 'The group at the Encinitas Lab', apply: (p, id) => labPhoto(p, id, LAB_ENCINITAS) },
  { file: 'preva/lab-encinitas-ma-talk.jpg', alt: 'Talking it through between sessions at the Encinitas Lab', apply: (p, id) => labPhoto(p, id, LAB_ENCINITAS) },
  { file: 'preva/lab-encinitas-ma-desk.jpg', alt: 'The front desk at Preva, Encinitas', apply: (p, id) => labPhoto(p, id, LAB_ENCINITAS) },
]

/** A Lab's photo set: finds the Lab (by host location and month) or logs it, then adds the photo. Up to five per Lab. */
const LAB_SALEM = {
  location: 'rn-esthetics-salem', month: '2026-06', topic: 'Lip filler and VISIA skin analysis, with LexRx',
  date: '2026-06-15', // PLACEHOLDER day: Kevin gave June 2026 only; Katie sets the real date in the CMS
}
const LAB_FAIRFAX = {
  location: 'dontage-fairfax-va', month: '2026-10', topic: 'Cheek augmentation, with AMI',
  date: '2026-10-15', // PLACEHOLDER day: Kevin gave October 2026 only; Katie sets the real date in the CMS
}
const LAB_CORTE_MADERA = {
  location: 'the-laser-center-of-marin-corte-matero-ca', month: '2026-09', topic: 'Training day, with Esthetics Center',
  date: '2026-09-15', // PLACEHOLDER day and topic: Kevin gave September 2026, with EC; Katie sets the real date and what it covered
}
const LAB_SALEM_SKINCARE = {
  location: 'rn-esthetics-salem', month: '2026-09', topic: 'Skincare, with Anne Therese', track: 'skincare', instructor: 'Kim, Anne Therese Aesthetic Medicine',
  date: '2026-09-15', // PLACEHOLDER day: Kevin gave September 2026 only. Kim's last name still needed for the instructor line
}
const LAB_MIDDLETOWN = {
  location: 'mint-needle-middletown-de', month: '2026-10', topic: 'Injector training, with Refined', instructor: 'Sarah Safa, Refined Aesthetics',
  // the training seed logged an October 3 Mint + Needle Lab at Lewes; Kevin says it was Middletown, so that one is reused and moved
  also: ['mint-needle-lewes-de'], date: '2026-10-15', // PLACEHOLDER day, only used if no October Lab exists yet
}
const LAB_ENCINITAS = {
  location: 'preva-encinitas-ca', month: '2026-08', topic: 'Growing an injector’s practice with MA support', track: 'regional',
  date: '2026-08-15', // PLACEHOLDER day: Kevin gave August 2026 only; instructor unknown
}
type Lab = { location: string; month: string; topic: string; date: string; track?: string; instructor?: string; also?: string[] }
async function labPhoto(p: Payload, id: number, lab: Lab) {
  const loc = (await p.find({ collection: 'locations', where: { slug: { equals: lab.location } }, limit: 1, depth: 0 })).docs[0]
  if (!loc) throw new Error(`no location ${lab.location}`)
  const [y, m] = lab.month.split('-').map(Number)
  const from = new Date(Date.UTC(y, m - 1, 1)).toISOString(), to = new Date(Date.UTC(y, m, 1)).toISOString()
  type Ev = { id: number; location?: number | { id: number }; instructor?: string; photos?: (number | { id: number })[] }
  const inMonth = (locId: number) => p.find({ collection: 'training-events', where: { and: [{ kind: { equals: 'lab' } }, { location: { equals: locId } }, { date: { greater_than_equal: from } }, { date: { less_than: to } }] }, limit: 1, depth: 0, overrideAccess: true }).then((r) => r.docs[0] as unknown as Ev | undefined)
  let ev = await inMonth(loc.id)
  for (const slug of lab.also || []) {
    if (ev) break
    const alt = (await p.find({ collection: 'locations', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
    const found = alt && (await inMonth(alt.id))
    if (found) ev = (await p.update({ collection: 'training-events', id: found.id, overrideAccess: true, data: { location: loc.id } as never })) as unknown as Ev
  }
  if (!ev) ev = (await p.create({ collection: 'training-events', overrideAccess: true, data: {
    kind: 'lab', status: 'held', date: lab.date, track: lab.track || 'injector', topic: lab.topic, location: loc.id, public: true,
    ...(lab.instructor ? { instructor: lab.instructor } : {}),
    note: 'Logged from Kevin’s photos (Dec 4 2026). The day is a placeholder: set the real date and check the instructor.',
  } as never })) as unknown as Ev
  const data: Record<string, unknown> = {}
  if (lab.instructor && !ev.instructor) data.instructor = lab.instructor
  const ids = (ev.photos || []).map((x) => (typeof x === 'object' ? x.id : x))
  if (!ids.includes(id) && ids.length < 5) data.photos = [...ids, id]
  if (Object.keys(data).length) await p.update({ collection: 'training-events', id: ev.id, overrideAccess: true, data: data as never })
}

async function teamByName(p: Payload, name: string, data: Record<string, unknown>) {
  const m = (await p.find({ collection: 'team', where: { name: { equals: name } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: data as never })
}

async function teamShot(p: Payload, slug: string, id: number) {
  const m = (await p.find({ collection: 'team', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (m) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { headshot: id } })
}

async function founder(p: Payload, slug: string, data: Record<string, unknown>) {
  const f = (await p.find({ collection: 'founders', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
  if (f) await p.update({ collection: 'founders', id: f.id, data: data as never })
}

async function cta(p: Payload, label: string, slug: string, id: number) {
  const l = (await p.find({ collection: 'locations', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
  if (l) await p.create({ collection: 'cta-images', data: { label, image: id, location: l.id, active: true } as never })
}

async function inside(p: Payload, slug: string, id: number, caption: string) {
  const b = (await p.find({ collection: 'brands', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as unknown as Doc | undefined
  if (b) await p.update({ collection: 'brands', id: b.id, data: { inside: [...((b.inside as object[]) || []), { image: id, caption }] } as never })
}

async function gallery(p: Payload, slug: string, id: number, kind: string, caption = '') {
  const l = (await p.find({ collection: 'locations', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as unknown as Doc | undefined
  if (l) await p.update({ collection: 'locations', id: l.id, data: { gallery: [...((l.gallery as object[]) || []), { image: id, kind, caption }] } as never })
}

/** Locations that exist but were never in the Webflow import. Created once, then the CMS owns them. */
async function ensureLocations(p: Payload) {
  const ra = (await p.find({ collection: 'brands', where: { slug: { equals: 'refined-aesthetics' } }, limit: 1, depth: 0 })).docs[0]
  const have = (await p.find({ collection: 'locations', where: { slug: { equals: 'refined-aesthetics-winchester' } }, limit: 1, depth: 0 })).docs[0]
  if (!ra || have) return
  const loc = await p.create({ collection: 'locations', data: {
    brand: ra.id, city: 'Winchester', state: 'VA', zip: '22601', address1: '8 W Fairfax Ln', lat: 39.1872, lng: -78.1648, phone: '(540) 323-7254',
    origin: 'tuck-in', formerName: 'Blossom Medical', slug: 'refined-aesthetics-winchester', live: true,
  } as never })
  await p.create({ collection: 'tuck-ins', data: { formerName: 'Blossom Medical', brand: ra.id, kind: 'location', location: loc.id, city: 'Winchester', state: 'VA', slug: 'blossom-medical', live: true } as never })
  p.logger.info('locations: created Refined at Blossom, Winchester')
}

/** HTB San Diego (Civita), opened Jul 2024 as a de novo. Created once, then the CMS owns it. */
async function htbSanDiego(p: Payload) {
  const b = (await p.find({ collection: 'brands', where: { slug: { equals: 'holden-timeless-beauty' } }, limit: 1, depth: 0 })).docs[0]
  const have = (await p.find({ collection: 'locations', where: { slug: { equals: 'holden-timeless-beauty-san-diego-ca' } }, limit: 1, depth: 0 })).docs[0]
  if (!b || have) return
  await p.create({ collection: 'locations', data: {
    brand: b.id, city: 'San Diego', state: 'CA', zip: '92108', address1: '7995 Civita Blvd', address2: 'Ste 9', lat: 32.7768684, lng: -117.1478188, phone: '(760) 507-2948',
    origin: 'de-novo', opened: '2024-07-01T00:00:00.000Z', googlePlaceId: 'ChIJ7Ze3GCNV2YARr7aSslsE614', slug: 'holden-timeless-beauty-san-diego-ca', live: true,
    hours: [{ days: 'Mon, Tue', time: '9am to 5:30pm' }, { days: 'Wed, Thu', time: '8:30am to 5:30pm' }, { days: 'Fri, Sat', time: '9am to 5:30pm' }, { days: 'Sun', time: 'Closed' }],
  } as never })
  p.logger.info('locations: created HTB San Diego')
}

async function location(p: Payload, slug: string, data: Record<string, unknown>) {
  const l = (await p.find({ collection: 'locations', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
  if (l) await p.update({ collection: 'locations', id: l.id, data: data as never })
}

async function brand(p: Payload, slug: string, patch: (b: Doc) => Record<string, unknown>) {
  const b = (await p.find({ collection: 'brands', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as unknown as Doc | undefined
  if (b) await p.update({ collection: 'brands', id: b.id, data: patch(b) as never })
}

const rich = (ps: string[]) => ({ root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children: ps.map((t) => ({ type: 'paragraph', direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0, children: [{ type: 'text', text: t, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }] })) } })

/** Refined at Blossom: name, visit details and the Joined chapter. Runs once (skips when the chapter has a headline), after the photo placements. */
async function blossom(p: Payload) {
  const slug = 'refined-aesthetics-winchester'
  const l = (await p.find({ collection: 'locations', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
  const tk = (await p.find({ collection: 'tuck-ins', where: { slug: { equals: 'blossom-medical' } }, limit: 1, depth: 0 })).docs[0]
  if (!l || !tk || tk.chapter?.headline) return
  const sarah = (await p.find({ collection: 'founders', where: { slug: { equals: 'sarah-safa' } }, limit: 1, depth: 0 })).docs[0]
  await p.update({ collection: 'locations', id: l.id, data: {
    name: 'Refined at Blossom', googlePlaceId: 'ChIJt5r4LWjvtYkRSpe-zSufxk4',
    hours: [{ days: 'Mon to Fri', time: '8am to 4:30pm' }, { days: 'Sat, Sun', time: 'Closed' }],
    arrivalNote: 'Free parking near the entrance, just off West Fairfax Lane. Ground floor, just inside the main entrance.',
    story: rich([
      'Blossom began in a single treatment room, offered by two physician friends who had one to spare. Dr. Lynn Nieman, a board-certified anesthesiologist, had come to aesthetics while a riding fall kept her out of the operating room for twelve weeks.',
      'She named the practice for the Apple Blossom Festival, the week each spring when Winchester closes its streets for parades and opens its yards to neighbors. Blossom still sponsors festival events, local teams and a local cancer charity. The practice sits in Old Town, a few steps off the walking mall, down the street from George Washington’s old office.',
    ]),
    milestones: [{ when: 'Jul 2026', line: 'Blossom Medical joins Refined Aesthetics as Refined at Blossom.' }, { when: 'Sep 2026', line: 'Launch celebration in Winchester.' }],
    quote: { text: 'We are only getting better. We are not changing.', source: 'Dr. Lynn Nieman, interview 00:18:33' },
  } as never })
  await p.update({ collection: 'tuck-ins', id: tk.id, data: {
    closed: '2026-07-01T00:00:00.000Z',
    chapter: {
      headline: 'First she trained here. Now it is one practice.',
      intro: 'Dr. Lynn Nieman opened Blossom Medical in Old Town Winchester in a single borrowed treatment room. Some of her first hands-on injectables training was with Sarah Safa of Refined Aesthetics, an hour away in Leesburg. Years later Sarah called with an idea, and in 2026 the two practices became one: Refined at Blossom.',
      pair: [
        { name: 'Dr. Lynn Nieman, MD', line: 'Founder / Blossom Medical', photo: (l as unknown as { lead?: { photo?: number } }).lead?.photo ?? null, quote: 'She is one of the first people that I heard say community over competition.', source: 'Interview 00:13:07 / on Sarah' },
        { name: 'Sarah Safa, MS, PA-C', line: 'Founder / Refined Aesthetics', photo: (sarah?.headshot as number | undefined) ?? null, quote: 'Our goal is to continue to inspire and motivate and elevate each other.', source: 'Interview 00:04:09 / on Blossom' },
      ],
      kept: [
        { label: 'The name', title: 'Blossom stays in it', line: 'Lynn named Blossom for Winchester’s Apple Blossom Festival. It is still on the door.', quote: 'I wanted the namesake to be a nod to the people and the place which are at the heart of what we do.', source: 'Dr. Lynn Nieman, 00:07:13' },
        { label: 'The physician', title: 'Dr. Nieman stays', line: 'Same physician, same team, now with Refined’s training and protocols behind them.', quote: 'I’m not leaving.', source: 'Dr. Lynn Nieman, 00:18:33' },
        { label: 'The patients', title: 'Same building, same number', line: '8 W Fairfax Ln and (540) 323-7254. Appointments booked before the change still stand.' },
      ],
    },
  } as never })
  p.logger.info('locations: Refined at Blossom content set')
}

/** Location order within a brand (opening order). Only fills locations that have no order yet, so admin edits stand. */
const ORDER: Record<string, string[]> = {
  'anne-therese-aesthetic-medicine': ['Lewis Center', 'Gahanna', 'Cape Coral', 'Bonita Springs'],
  'esthetics-center': ['El Dorado Hills', 'Rocklin', 'Sacramento', 'Fair Oaks'],
  'holden-timeless-beauty': ['San Marcos', 'San Diego', 'Carlsbad', 'Fallbrook'],
  'williams-center': ['Latham', 'Saratoga Springs'],
  'mint-needle': ['Middletown', 'Lewes', 'Greenville'],
  'flawless-medspa-wellness': ['East Albuquerque', 'West Albuquerque', 'Flawless at Bair'], // Menaul Blvd, Taylor Ranch, then the Bair tuck-in (8810 Holly Ave NE, Ste F), matched by location name
  'rn-esthetics': ['Salem', 'Lynnfield', 'Newburyport', 'Boston'],
  'preva': ['Encinitas', 'Denver'],
}
async function orderLocations(p: Payload) {
  for (const [slug, cities] of Object.entries(ORDER)) {
    const b = (await p.find({ collection: 'brands', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
    if (!b) continue
    const locs = (await p.find({ collection: 'locations', where: { brand: { equals: b.id } }, limit: 50, depth: 0 })).docs
    for (const l of locs) {
      const order = (cities.indexOf(l.city) + 1) || (cities.indexOf(l.name || '') + 1)
      if (order && l.order == null) await p.update({ collection: 'locations', id: l.id, data: { order } as never })
    }
  }
}

export async function placeMedia(p: Payload) {
  await ensureLocations(p)
  await ensureJulia(p)
  await ensureCotofana(p)
  await cotofanaProfile(p)
  await cotofanaFacts(p)
  await cotofanaLine(p)
  await cotofanaQuote(p)
  await htbSanDiego(p)
  for (const x of PLACEMENTS) {
    const name = 'placed-' + x.file.replace(/\//g, '-')
    const have = await p.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })
    if (have.docs.length) continue
    try {
      const data = fs.readFileSync(path.join(dir, x.file))
      const m = await p.create({ collection: 'media', data: { alt: x.alt }, file: { data, mimetype: x.file.endsWith('.webp') ? 'image/webp' : x.file.endsWith('.png') ? 'image/png' : 'image/jpeg', name, size: data.length } })
      await x.apply(p, m.id as number)
      p.logger.info(`media: placed ${x.file}`)
    } catch (e) { p.logger.warn(`media: ${x.file} skipped (${(e as Error).message})`) }
  }
  await blossom(p)
  await orderLocations(p)
  await lateTeamShots(p)
}

/**
 * Shoot photos for people whose team profile may not exist yet (it is made when they save their profile invite).
 * Each deploy, a profile with an empty headshot or portrait picks up its placed photo; anything already set is kept.
 */
const LATE_TEAM: [string, string][] = [['Eric Herrera', 'eric-herrera'], ['Juliet Rosales', 'juliet-rosales'], ['Alexandra FitzPatrick', 'alexandra-fitzpatrick']]
async function lateTeamShots(p: Payload) {
  for (const [name, f] of LATE_TEAM) {
    const m = (await p.find({ collection: 'team', where: { name: { equals: name } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; headshot?: unknown; portrait?: unknown } | undefined
    if (!m) continue
    const data: Record<string, number> = {}
    for (const [field, file] of [['headshot', `${f}.jpg`], ['portrait', `${f}-full-length.jpg`]] as const) {
      if (m[field]) continue
      const md = (await p.find({ collection: 'media', where: { filename: { equals: `placed-team-${file}` } }, limit: 1, depth: 0 })).docs[0]
      if (md) data[field] = md.id as number
    }
    if (Object.keys(data).length) { await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: data as never }); p.logger.info(`media: ${name} shoot photos attached`) }
  }
}

/**
 * Sebastian Cotofana joins Leadership as Chief Medical Officer (Kevin, Dec 18 2026). Added once; his full bio and
 * accolades come from his interview transcript later. The bio states only what Kevin has said about the role.
 */
async function ensureCotofana(p: Payload) {
  const have = await p.find({ collection: 'team', where: { name: { equals: 'Sebastian Cotofana' } }, limit: 1, depth: 0, overrideAccess: true })
  if (have.docs.length) return
  const dept = (await p.find({ collection: 'departments', where: { slug: { equals: 'leadership' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!dept) return
  const { htmlToLexical } = await import('./webflow')
  await p.create({ collection: 'team', overrideAccess: true, data: {
    name: 'Sebastian Cotofana', slug: 'sebastian-cotofana', title: 'Chief Medical Officer', department: dept.id, order: 2, leader: false, executive: true,
    bio: htmlToLexical('<p>Sebastian Cotofana is Alpha’s Chief Medical Officer. He oversees clinical expertise and education across Alpha, Alpha University and Practice, and is the founder of Cotofana Anatomy.</p>'),
    live: true,
  } as never })
  p.logger.info('team: added Sebastian Cotofana')
}

/**
 * Sebastian Cotofana's profile from his CMO interview and launch video (Kevin's shoot, Dec 18 2026; transcripts
 * MIXPRE-1162 and -1163). Bio, line and "what he owns" are drafted from what he said; his quote and John's line are
 * verbatim. Replaces the one-line placeholder bio only while it is still there, so CMS edits win.
 * Transcript spellings corrected: Pirogov (Moscow), UCIMED (Costa Rica), Comenius University (Bratislava).
 */
async function cotofanaProfile(p: Payload) {
  const m = (await p.find({ collection: 'team', where: { name: { equals: 'Sebastian Cotofana' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; bio?: unknown } | undefined
  if (!m || !JSON.stringify(m.bio || '').includes('He oversees clinical expertise and education across Alpha')) return
  const john = (await p.find({ collection: 'team', where: { name: { equals: 'John Wheeler' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  const { htmlToLexical } = await import('./webflow')
  const bio = [
    'Sebastian Cotofana, MD, PhD, PhD, is Alpha’s Chief Medical Officer and a professor of anatomy. His research groups study the face through dissection, MRI, CT, ultrasound, 3D surface scanning, electromyography and eye tracking, and every project comes back to one question: how does this benefit the patient?',
    'He finished medical school and his first PhD in Germany, did his postdoc in anatomy at Paracelsus Medical University in Salzburg, then trained in trauma surgery before returning to research to complete his second PhD and his habilitation. He taught anatomy in Dominica and at Albany Medical College, and joined Mayo Clinic in 2019, where he was made a full professor of anatomy in 2023.',
    'He is an adjunct clinical professor of plastic surgery at Vanderbilt University. He holds honorary professorships at Pirogov University in Moscow, UCIMED in Costa Rica, the Second Provincial Hospital in Guangzhou and Queen Mary University of London, and visiting professorships at Comenius University in Bratislava and the Faculty of Medicine in Belgrade. He founded Cotofana Anatomy.',
    'He came to aesthetics as the newest member of an anatomy department, handed a facial injection course no one else wanted to run. The dissections took him to congress stages and into research; one of his first papers mapped where the labial arteries run in the lips. His aim now is to move aesthetic medicine from opinion to evidence, and at Alpha he can put years of research to work, starting with levels of competency for injectors.',
  ].map((x) => `<p>${x}</p>`).join('')
  await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: {
    line: 'Evidence behind every treatment, not opinion.',
    bio: htmlToLexical(bio),
    ownsForYou: [
      { item: 'Evidence to rely on: an answer to your clinical questions, so you never have to turn to social media' },
      { item: 'Levels of competency for injectors, with milestones, assessment and a path to progress' },
      { item: 'The anatomy behind every course in Alpha University and Practice' },
    ],
    metrics: [
      { value: '4', label: 'Honorary professorships' },
      { value: '2', label: 'Visiting professorships' },
      { value: '3', label: 'Degrees: MD, PhD, PhD' },
    ],
    background: [
      { org: 'Cotofana Anatomy', role: 'Founder', years: '' },
      { org: 'Vanderbilt University', role: 'Adjunct clinical professor, plastic surgery', years: '' },
      { org: 'Mayo Clinic', role: 'Professor of anatomy', years: 'From 2019' },
      { org: 'Albany Medical College', role: 'Associate professor of anatomy', years: '3 years' },
      { org: 'Paracelsus Medical University, Salzburg', role: 'Postdoc in anatomy', years: '' },
    ],
    // MIXPRE-1162 00:19:42, verbatim
    quote: { text: 'We have to move away from eminence based to evidence based medicine.', source: 'Sebastian Cotofana, CMO interview (MIXPRE-1162) 00:19:42' },
    // MIXPRE-1163 00:10:06, John Wheeler; leading "And so" trimmed
    praise: [{ text: 'When it came time to choose our chief medical officer, we couldn’t think of anybody in the entire world better than the one and only Doctor Sebastian Cotofana.', ...(john ? { member: john.id } : {}), name: 'John Wheeler', role: 'CEO', source: 'CMO launch video (MIXPRE-1163) 00:10:06' }],
    linkedin: 'https://www.linkedin.com/in/professorsebastiancotofana/',
  } as never })
  p.logger.info('team: Sebastian Cotofana profile filled from his interview')
}

/**
 * Sebastian Cotofana, Dec 23: public facts layered onto the interview profile. Each part runs only while it still
 * matches what cotofanaProfile wrote, so CMS edits win.
 * Sources: cotofanaanatomy.com/meet-professor-cotofana (300+ publications, honorary/visiting list, Vanderbilt 2023,
 * 24 lip compartments, 2020 Line of Convergence); aestheticextendersymposium.com and swiftbeauty.com faculty bios
 * (Munich, Ross Dominica, Albany 2017, Mayo full professor 2023, Erasmus MC dermatology); medspaproevent.com (Erasmus);
 * oeofirenze.com, archidemia.com, elsevierhealth.com (books).
 */
async function cotofanaFacts(p: Payload) {
  const m = (await p.find({ collection: 'team', where: { name: { equals: 'Sebastian Cotofana' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as
    { id: number; bio?: unknown; metrics?: { label?: string }[]; background?: { org?: string }[] } | undefined
  if (!m) return
  const data: Record<string, unknown> = {}
  const bioText = JSON.stringify(m.bio || '')
  if (bioText.includes('every project comes back to one question') && !bioText.includes('compartments')) {
    const { htmlToLexical } = await import('./webflow')
    data.bio = htmlToLexical([
      'Sebastian Cotofana, MD, PhD, PhD, is Alpha’s Chief Medical Officer and a professor of anatomy. His research groups study the face through dissection, MRI, CT, ultrasound, 3D surface scanning, electromyography and eye tracking, and every project comes back to one question: how does this benefit the patient?',
      'He studied medicine and earned his first PhD, in medical sciences, in Munich. He did his postdoc in anatomy at Paracelsus Medical University in Salzburg, trained in trauma surgery, then returned to research to complete his second PhD, in anatomy, and his habilitation. He taught anatomy at Ross University School of Medicine in Dominica and at Albany Medical College, and joined Mayo Clinic in 2019, where he was made a full professor of anatomy in 2023.',
      'He is a clinical professor of plastic surgery at Vanderbilt University and a member of the Department of Dermatology at Erasmus University Medical Center in Rotterdam. He holds honorary professorships at Queen Mary University of London, Pirogov University in Moscow, Guangdong Second Provincial General Hospital in China and the University of Medical Sciences in San José, Costa Rica, and visiting professorships at Comenius University in Bratislava and the University of Belgrade. He founded Cotofana Anatomy.',
      'His work runs to more than 300 peer-reviewed publications, book chapters and educational resources. His cadaver research identified 24 compartments of the lips, and a 2020 study described the Line of Convergence, the horizontal line in the forehead where the forehead muscles’ movements meet. He wrote Facial Anatomy: Layer by Layer (2025) and The Anatomy of Beauty (2026), and was guest editor of the Facial and Nasal Anatomy issue of Facial Plastic Surgery Clinics of North America (2022).',
      'He came to aesthetics as the newest member of an anatomy department, handed a facial injection course no one else wanted to run. The dissections took him to congress stages and into research; one of his first papers mapped where the labial arteries run in the lips. His aim now is to move aesthetic medicine from opinion to evidence, and at Alpha he can put years of research to work, starting with levels of competency for injectors.',
    ].map((x) => `<p>${x}</p>`).join(''))
  }
  if ((m.metrics || []).some((x) => x.label === 'Degrees: MD, PhD, PhD')) data.metrics = [
    { value: '300+', label: 'Publications and book chapters' },
    { value: '4', label: 'Honorary professorships' },
    { value: '2', label: 'Books on facial anatomy' },
  ]
  if (!(m.background || []).some((x) => (x.org || '').includes('Ross'))) data.background = [
    { org: 'Cotofana Anatomy', role: 'Founder and CEO', years: '' },
    { org: 'Vanderbilt University', role: 'Clinical professor, plastic surgery', years: 'From 2023' },
    { org: 'Mayo Clinic', role: 'Professor of anatomy', years: 'From 2019' },
    { org: 'Albany Medical College', role: 'Associate professor of anatomy', years: 'From 2017' },
    { org: 'Ross University School of Medicine, Dominica', role: 'Associate professor of anatomy', years: '' },
    { org: 'Paracelsus Medical University, Salzburg', role: 'Postdoc in anatomy', years: '' },
  ]
  if (!Object.keys(data).length) return
  await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: data as never })
  p.logger.info('team: Sebastian Cotofana public facts added')
}

/**
 * Sebastian Cotofana's quote, tidied (Kevin, Dec 26 2026): "medicine" after "eminence-based", plus hyphens. As said, MIXPRE-1162
 * 00:19:42: "We have to move away from eminence based to evidence based medicine." Edited, so he signs off before launch.
 */
async function cotofanaQuote(p: Payload) {
  const m = (await p.find({ collection: 'team', where: { slug: { equals: 'sebastian-cotofana' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; quote?: { text?: string | null; source?: string | null } | null } | undefined
  if (m?.quote?.text !== 'We have to move away from eminence based to evidence based medicine.') return
  await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { quote: { ...m.quote, text: 'We have to move away from eminence-based medicine to evidence-based medicine.', source: (m.quote.source || '') + ' (edited)' } } as never })
}

/** Sebastian Cotofana's hero line says what the role is for a partner, like John's (Kevin, Dec 25 2026). Only while the first draft is still there. */
async function cotofanaLine(p: Payload) {
  const m = (await p.find({ collection: 'team', where: { name: { equals: 'Sebastian Cotofana' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; line?: string } | undefined
  if (!m || m.line !== 'Evidence behind every treatment, not opinion.') return
  await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { line: 'Setting the clinical standard for every partner.' } as never })
  p.logger.info('team: Sebastian Cotofana hero line updated')
}

/**
 * Julia Stiger is a draft in Webflow, so the Webflow import skipped her. Added once (Dec 2026) with her Webflow
 * title, department, order and bio + experience, verbatim; anything edited in the CMS afterwards is left alone.
 */
async function ensureJulia(p: Payload) {
  const have = await p.find({ collection: 'team', where: { name: { equals: 'Julia Stiger' } }, limit: 1, depth: 0, overrideAccess: true })
  if (have.docs.length) return
  const dept = (await p.find({ collection: 'departments', where: { slug: { equals: 'marketing' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!dept) return
  const { htmlToLexical } = await import('./webflow')
  const bio = '<p>Julia Stiger, Content &amp;&nbsp;Communications Specialist, manages Alpha’s social media platforms, leading content strategy and execution across each channel. She supports partner launches, is involved in the production of Alpha’s podcast network, and works to keep marketing efforts aligned across the partner portfolio. Julia also travels with Alpha’s leadership and M&amp;A teams to capture content in real time at industry events and conferences, helping tell the story of what’s happening across the business.</p><p>Through her role, Julia supports Alpha’s partners by amplifying their presence across social channels. She brings visibility to partner milestones, achievements, and day-to-day moments through engaging content that highlights what makes each practice unique. She also contributes to branded asset creation and website initiatives, helping ensure each partner is represented in a way that feels both elevated and authentic.</p>'
    + '<p>Prior to joining Alpha, Julia worked with the Port of San Diego and Children\'s Miracle Network. With two years of experience, she brings a thoughtful and growing skill set in content creation, communications, and graphic design.</p><p>Julia loves that her role allows her to be creative every day while using storytelling to grow Alpha’s presence and build awareness. She enjoys working behind the scenes to support how the brand shows up and takes pride in ensuring partners are represented thoughtfully across every touchpoint.</p>'
  await p.create({ collection: 'team', overrideAccess: true, data: {
    name: 'Julia Stiger', slug: 'julia-stiger', title: 'Content & Communications Specialist', department: dept.id, order: 25, leader: false,
    bio: htmlToLexical(bio), live: true,
  } as never })
  p.logger.info('team: added Julia Stiger')
}
