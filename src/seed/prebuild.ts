/**
 * Runs once before `next build` (single process, so no race between build workers).
 *   SEED_ON_EMPTY=true   load stand-in content into an empty database
 *   SEED_ON_EMPTY=reset  wipe stand-in collections and reload (e.g. after swapping the Blob store)
 *   SEED_ON_EMPTY=webflow  wipe content and import the current Webflow CMS (src/seed/webflow/export.json), then the interview copy
 *   SEED_ON_EMPTY=content  apply the interview copy (src/seed/content/partners.json) without wiping
 * Always: scrubs records removed from the network (src/seed/removed.ts).
 * Unset: nothing else. Remove the variable once real content is in.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { seedStandIn } from './standin'

const mode = process.env.SEED_ON_EMPTY
const { checkBlob } = await import('./blob-check')
const blobOk = await checkBlob((m) => console.log(m))
{
  // always: pull new podcast episodes from each show's feed (never fails the build)
  if (process.env.IMPORT_EPISODES !== '0') {
    try {
      const p = await getPayload({ config: await config })
      const { importEpisodes } = await import('./episodes')
      await importEpisodes(p)
      // open roles from the Paylocity careers board
      const { syncJobs } = await import('./jobs')
      await syncJobs(p).catch((e) => console.warn('jobs: sync skipped', e))
      // topics, audience and YouTube links from the old Webflow site; fills empty fields only
      const { importTopics } = await import('./topics')
      await importTopics(p)
      // chapters drafted from the Drive transcripts (MSM, OMS, GF, DT, WCE); fills empty chapters only
      const { importChapters } = await import('./chapters')
      await importChapters(p)
      // new-episode fill from Drive: point each show at its transcripts folder (only where empty)
      const { seedDriveFolders } = await import('./enrich-episodes')
      await seedDriveFolders(p)
      // site review before launch: one reviewer per department head, plus John, Jeff and Kevin (once)
      const { ensureReviewers } = await import('./review')
      await ensureReviewers(p)
      // Google place IDs for live ratings and reviews; fills empty IDs only
      const { importPlaces } = await import('./places')
      await importPlaces(p)
      // rating, reviews and opening hours from Google into the CMS, at most once a day per location
      const { syncPlaces } = await import('./places-sync')
      await syncPlaces(p)
      // founder page copy the Webflow import never had (Michelle Paty from the Founder board); once per founder
      const { applyFounderExtras } = await import('./founder-extras')
      await applyFounderExtras(p)
      // podcast people from the old Webflow site; a no-op once they are in
      const { importSpeakers } = await import('./speakers')
      if (blobOk) await importSpeakers(p)
      else console.warn('speakers: skipped, Blob token cannot write (see blob: lines above)')
      // people on episodes newer than the Webflow export (current site's Podcast people refs)
      const { seedEpisodePeople } = await import('./episode-people')
      await seedEpisodePeople(p, { photos: blobOk }).catch((e) => console.warn('episode people: skipped', e))
      // guest headshots from Drive (Finalized > Headshots > SHOW_E###_Name.png), WebP, onto each episode's people
      const { seedEpisodeHeadshots } = await import('./episode-headshots')
      if (blobOk) await seedEpisodeHeadshots(p).catch((e) => console.warn('headshots: skipped', e))
    } catch (e) { console.warn('episodes: import skipped', e) }
  }
}
{
  // always: make sure removed people and partners are gone from the live database
  const p = await getPayload({ config: await config })
  const { scrubRemoved } = await import('./removed')
  await scrubRemoved(p)
  // hidden News drafts for announcements that are coming (created once each, live off)
  const { ensureNewsDrafts } = await import('./news-drafts')
  await ensureNewsDrafts(p).catch((e) => console.warn('news: drafts skipped', e))
  // releases the old site never had (LexRx, Blossom, Practice Aesthetics), as distributed; fills the drafts and puts them live
  const { importReleases } = await import('./news-imports')
  await importReleases(p).catch((e) => console.warn('news: release import skipped', e))
  // paste damage in the old releases (run-together words, stray share box, empty paragraphs); exact strings only
  const { cleanReleases } = await import('./news-cleanup')
  await cleanReleases(p).catch((e) => console.warn('news: cleanup skipped', e))
  // headlines, standfirsts, short stories and verbatim quotes with people; brand and category (once per story)
  const { applyNewsStories } = await import('./news-stories')
  await applyNewsStories(p).catch((e) => console.warn('news: story layer skipped', e))
  // PR Newswire links on News stories; old-site posts that never went on the wire lose the release badge
  const { linkReleases } = await import('./news-releases')
  await linkReleases(p).catch((e) => console.warn('news: release links skipped', e))
  // the network treatment list (src/seed/content/treatments.json); creates missing ones only
  const { seedTreatments } = await import('./treatments')
  await seedTreatments(p)
  // hand-placed photography shipped with the repo (applied once; CMS edits win after that)
  // Alpha University training log, loaded once; Katie owns it in the CMS after that
  const { seedTraining } = await import('./training')
  await seedTraining(p, { covers: blobOk }).catch((e) => console.warn('training: seed skipped', e))
  // the old site's Goodies, ported once each; files copied into our media
  const { importResources } = await import('./resources')
  await importResources(p, { files: blobOk }).catch((e) => console.warn('resources: port skipped', e))
  const { ensureInvites } = await import('./invites')
  await ensureInvites(p).catch((e) => console.warn('invites: skipped', e))
  // hand-written team profile copy (Karin Durham, Dec 2026), once each
  const { applyTeamCopy } = await import('./team-copy')
  await applyTeamCopy(p).catch((e) => console.warn('team copy: skipped', e))
  // site review notes Kevin approved in code: Done or Declined, with the response the reviewer sees
  const { applyReviewDone } = await import('./review-done')
  await applyReviewDone(p).catch((e) => console.warn('review done: skipped', e))
  const { placeMedia } = await import('./place-media')
  if (blobOk) await placeMedia(p)
  else console.warn('media: placements skipped, Blob token cannot write')
  // News covers from placed photos (Practice Aesthetics, LexRx, Blossom); after placements so the photos exist
  const { setNewsCovers } = await import('./news-stories')
  await setNewsCovers(p, { blob: blobOk }).catch((e) => console.warn('news: covers skipped', e))
  // tuck-in founders (Dr. Lynn Nieman): after place-media so her headshot is in
  const { ensureTuckInFounders } = await import('./founder-extras')
  await ensureTuckInFounders(p).catch((e) => console.warn('founders: tuck-in skipped', e))
  // reviewed partner-page copy (copy inventory); applies only over the copy it replaces
  const { applyCopyPasses } = await import('./copy-passes')
  await applyCopyPasses(p).catch((e) => console.warn('copy: pass skipped', e))
  // everyone's profile (bio, LinkedIn, yearbook card) from the current site, after the hand-written passes (John's); fills only what is empty
  const { fillTeamFromWebflow } = await import('./team-webflow')
  await fillTeamFromWebflow(p, { photos: blobOk }).catch((e) => console.warn('team: fill skipped', e))
  // partner portal test leads (made-up, never synced); TEST_LEADS=clear removes them
  const { seedTestLeads } = await import('./test-leads')
  await seedTestLeads(p, { files: blobOk }).catch((e) => console.warn('test leads: skipped', e))
}
if (mode === 'webflow') {
  const p = await getPayload({ config: await config })
  const { importWebflow } = await import('./webflow')
  await importWebflow(p)
  const { applyContent } = await import('./interviews')
  await applyContent(p)
} else if (mode === 'content') {
  // interview copy only, on top of what is already in the database
  const p = await getPayload({ config: await config })
  const { applyContent } = await import('./interviews')
  await applyContent(p)
} else if (mode === 'true' || mode === 'reset') {
  const p = await getPayload({ config: await config }) // applies pending migrations on Postgres
  const empty = !(await p.count({ collection: 'brands' })).totalDocs
  if (mode === 'reset' || empty) {
    await seedStandIn(p, { wipe: mode === 'reset' })
  } else p.logger.info('seed: brands exist, skipping (use SEED_ON_EMPTY=reset to reload)')
}
process.exit(0)
