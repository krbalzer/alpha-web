/**
 * Copy passes: reviewed rewrites of partner-page copy (Alpha Site Copy Inventory, one tab per brand).
 * Each pass runs on deploy, but only while the brand still shows the copy it replaces, so a later CMS edit always wins.
 * Quotes are verbatim from the founder interview transcripts; the source sits next to each one.
 */
import type { Payload } from 'payload'
import { DEPT_EXTRA } from '../lib/content/departments'

type Node = Record<string, unknown>
const text = (t: string): Node => ({ type: 'text', text: t, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const para = (t: string): Node => ({ type: 'paragraph', children: [text(t)], direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0 })
const prose = (ps: string[]) => ({ root: { type: 'root', children: ps.map(para), direction: 'ltr', format: '', indent: 0, version: 1 } }) as never
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const plain = (rt: any): string => (rt?.root?.children || []).map((p: any) => (p.children || []).map((c: any) => c.text || '').join('')).join('\n')

type Pass = {
  ptr: number
  /** the pass applies only while this is still the practice headline */
  was: string
  brand: Record<string, unknown>
  founder?: { name: string; wasIncludes: string; bio: string[] }
}

const REFINED_WHY = [
  "Sarah went into partnership to keep running Refined her way, with more behind it. We took on “a lot of the extra admin and, you know, monetary things,” and she started telling us her plans before the deal even closed. The second floor came out of those conversations.",
  "Then came the part she had been teaching toward for years. Dr. Lynn Nieman, who founded Blossom Medical in Winchester, first learned to inject in Sarah's classes and never forgot what Sarah told her about collaboration over competition. Jackie Shank, one of Refined's own providers, lives in Winchester and drove an hour each way to Leesburg to work beside Sarah. Partnership let the two practices become one. Blossom became Refined at Blossom, Dr. Nieman and her team stayed, and Jackie now practices close to home.",
]

const PASSES: Pass[] = [
  {
    ptr: 3, // Refined Aesthetics, reviewed Nov 25 2026
    was: "Educate first. Say no when it's right.",
    brand: {
      intro: 'Refined Aesthetics in Leesburg, Virginia: a non-surgical practice in a restored building in the historic district, now with a second location in Winchester. Consultations are free.',
      established: 2014, // "ten years ago" in the 2024 interview (ra4 00:55)
      insideTitle: 'From Church Street to the Shenandoah Valley',
      practice: {
        headline: 'A practice that explains everything before it treats anything',
        body: prose([
          "At Refined Aesthetics the consultation is the main event. It's free, and patients leave knowing what's available, what each option does and whether they need it at all. Sarah Safa opened the practice more than ten years ago in a restored building in Leesburg's historic district. The building was preserved rather than remade, and that's how the team wants patients to feel walking out.",
          "It's non-surgical only, so nobody waits next to a surgery patient. Sarah says that's why more men come here than to most practices in Northern Virginia. Injectors are hired for bedside manner and trained in-house before they consult anyone, with a focus on serving, not selling. The team travels as far as Brazil and Canada to learn treatments before they reach the US. Patients come from young Arlington professionals to Middleburg horse country.",
        ]),
      },
      quote: {
        text: 'I knew that by joining a bigger and better team, we could make it happen together, and we could impact more people, more patients, more businesses, more educational platforms.',
        source: 'Sarah Safa, founder interview (ra3) 00:04:05',
      },
      why: {
        body: prose([
          // refined4 00:26; ra3 03:08, 05:15, 06:41
          REFINED_WHY[0],
          // MSM 081 04:57 to 06:21, 08:06
          REFINED_WHY[1],
        ]),
      },
      // Capacity / Demand / Depth. Google rating is added live from the location syncs. Botox units and treatment rooms wait on ops numbers.
      stats: [
        { kicker: 'Capacity', value: '150', label: 'Patients a week', rows: [{ k: 'Providers', v: '7' }, { k: 'Locations', v: '2' }] },
        { kicker: 'Demand', value: '6.5k', label: 'Social followers', rows: [{ k: 'Years in Leesburg', v: '10+' }] },
        { kicker: 'Depth', value: '37', label: 'Treatments', rows: [{ k: 'Skincare items a year', v: '1.5k' }, { k: 'Filler syringes a year', v: '2.1k' }] },
      ],
    },
    founder: {
      name: 'Sarah Safa',
      wasIncludes: 'Eighteen years later',
      bio: [
        'A Virginia native, born in Charlottesville and raised outside Richmond, Sarah planned on orthopedics until an elective rotation in plastic surgery out of PA school. More than eighteen years in, she still calls aesthetics happy medicine.',
        'She also teaches, training other providers inside practices across the country, and has written on why the specialty needs more education as it grows.',
      ],
    },
  },
  {
    ptr: 2, // Holden Timeless Beauty, now HTB Aesthetics; reviewed Nov 25 2026
    was: 'Built for San Diegans, by one.',
    brand: {
      name: 'HTB Aesthetics',
      short: 'HTB Aesthetics',
      intro: 'HTB Aesthetics, formerly Holden Timeless Beauty: Dr. Amanda Holden’s practice in Carlsbad, Fallbrook, San Diego and San Marcos, California.',
      insideTitle: 'North County to Mission Valley',
      practice: {
        headline: 'An ER doctor’s precision, in rooms built like a San Diego getaway',
        body: prose([
          // AmandaHTBExperience 06:50, 08:18 to 09:32; AmandaHTBExperince2 01:00 to 01:52, 02:32 to 03:04
          "HTB Aesthetics is built around the five senses. Walk into any of the four locations and there's Miami Beach chill on the speakers, a signature scent, bubble blue treatment rooms with chandeliers to look up at during a treatment, a Coronado Bridge painting and a bathroom styled like a nightclub. Dr. Amanda Holden designed it after the places San Diegans already love, from a trendy coffee shop to their favorite stylist, so it feels like their place at every address. She'll also tell you HTB stands for have the best, and hold time back.",
          // AmandaStory1 02:02; AmandaHTBExperience 09:32 to 10:18; Amanda Conclude 01:27, 01:50
          "Behind the fun is emergency medicine. Dr. Holden trained the emergency providers she'd worked beside into the HTB team, and consultations are custom: a menu of options, no pressure, whether a patient wants one thing or all of them. HTB is also a teaching practice, with a level one to three injector academy and a Sculptra Center of Excellence.",
        ]),
      },
      quote: {
        text: 'When you have partners that you can lean on when you have ups and downs, it makes it not feel so bad.',
        source: 'Dr. Amanda Holden, Great Friends E065 00:26:46',
      },
      why: {
        headline: "It's a love for aesthetics, a love for making the field absolutely phenomenal, and that's what I wanna be a part of.", // AmandaAlpha1 01:59
        body: prose([
          // AmandaAlpha1 01:45, 03:34, 04:59
          "Dr. Holden took her mentor's advice to explore every possibility and take every negotiation to the very end, and she took a lot of them there before choosing us. She met John when they both taught business at The Aesthetics Show, and her first question was about her team: whether they'd be allowed to grow the way she saw them growing. The team, the locations and the San Diego feel stayed. The rebrand to HTB Aesthetics came later, built with our in-house marketing team.",
          // AmandaAlpha1 06:33
          'What she wanted from the rest of the network, she explains with pie: “if you think of a business like a pie, we might be great at one piece of the pie but not great at the other. And now if we’re putting all of our slices together in one joint pie of business, that’s when you really see true acceleration to the moon.”',
        ]),
      },
      stats: [
        { kicker: 'Capacity', value: '220', label: 'Patients a week', rows: [{ k: 'Providers', v: '13' }, { k: 'Locations', v: '4' }, { k: 'Treatment rooms', v: '18' }] },
        { kicker: 'Demand', value: '103k', label: 'Social followers', rows: [{ k: 'In San Diego County since', v: '2017' }] },
        { kicker: 'Depth', value: '17', label: 'Treatments', rows: [{ k: 'Skincare items a year', v: '2.1k' }, { k: 'Botox units a year', v: '47.1k' }, { k: 'Filler syringes a year', v: '2.7k' }] },
      ],
    },
    founder: {
      name: 'Amanda Holden',
      wasIncludes: 'learned the business of aesthetics from a physician who ran fifteen clinics',
      bio: [
        // AmandaHTBExperience 00:02, 01:07; AmandaHTBExperince2 00:47; AmandaStory1 02:02
        'A board certified emergency physician who has lived in San Diego since she was nine, Dr. Holden was a single mom in medical school and chose emergency medicine over a surgical residency to stay close to her kids. She learned the business of aesthetics from a physician who ran fifteen clinics across Southern California, opened a single room in 2017 injecting friends and family, and trained with injectors across the country.',
        // AmandaHTBExperience 04:19, 05:18; Amanda Conclude 00:48; GF E065
        'She has studied every side of the business since, from people and finance to marketing, and leads HTB as its visionary alongside an integrator who runs clinical operations. Her goal is to reach 33 million people through the practice, the stage and the teams she trains. She also hosts Holding Time Back, one of the shows in the Alpha podcast network.',
      ],
    },
  },
  {
    ptr: 5, // the Laser Center of Marin; reviewed Nov 25 2026. No Kevin Jones anywhere (off the site); no medicine-first framing; nothing about who runs it now.
    was: 'The NorCal natural look, for twenty years.',
    brand: {
      intro: 'The Laser Center of Marin in Corte Madera, California: lasers, injectables and skin care at the same Tamalpais Drive address since 2003.',
      insideTitle: 'From Tamalpais Drive to the bay',
      practice: {
        headline: 'Tender loving care, at the same address since 2003',
        body: prose([
          // lasercenter-denise1 02:22, 04:17, 08:19
          'The Laser Center of Marin opened in Corte Madera in 2003 and has never moved. The Jones family built it by hand: family built the treatment rooms, ran the front desk, answered phones and stocked the shelves. Denise Jones, a Marin native and nurse practitioner, named it: The Laser Center, TLC, tender loving care.',
          // lasercenter-denise1 08:36, 09:26
          "Marin patients sail, hike and bike most of the year, and Denise says they're very aware of protecting their skin. The practice started with laser hair removal and IPL; injectables followed and are now the bigger part of the work. Some of the team have been here more than fifteen years, and some patients have seen the same provider for just as long.",
        ]),
      },
      quote: {
        text: "The people that live here in Marin are very well educated, and they're very aware of protecting their skin.",
        source: 'Denise Jones, founder interview (lasercenter-denise1) 00:09:26',
      },
      why: {
        headline: 'Before we ever met John, we listened to a lot of his podcast.', // lasercenter-denise1 12:32
        body: prose([
          // lasercenter-denise1 11:24
          "Over twenty years Denise watched a lot of places open in Marin. To stay competitive, she and her family wanted “a partner that would be able to provide us with the resources to continue to grow and support the culture and environment that we’ve created with our current staff.” The name, the team and the building stayed. In 2025 we rebuilt the brand around what was already there: patients who've been coming for years, and a practice a few minutes from the bay.",
        ]),
      },
      // weekly patients, treatment rooms and Botox volume wait on ops (the old 223k a week was broken)
      stats: [
        { kicker: 'Capacity', value: '6', label: 'Providers', rows: [{ k: 'Locations', v: '1' }] },
        { kicker: 'Demand', value: '652', label: 'Social followers', rows: [{ k: 'At the same address since', v: '2003' }] },
        { kicker: 'Depth', value: '1.3k', label: 'Filler syringes a year', rows: [{ k: 'Skincare items a year', v: '2.8k' }] },
      ],
    },
    founder: {
      name: 'Denise Jones',
      wasIncludes: 'while Kevin ran the business',
      bio: [
        // lasercenter-denise1 02:22, 08:19 to 08:36
        "A Marin native, Denise spent thirty years as a nurse practitioner at a large hospital before opening the practice with her family in 2003. She's never moved away: she grew up in Marin and still calls it the most beautiful place in all the world.",
      ],
    },
  },
  {
    ptr: 6, // Williams Center, reviewed Nov 25 2026. Three businesses in Latham (plastic surgery, Saratoga Hair, Rejuva Center), Rejuva also in Saratoga Springs. Surgeons unnamed (poaching).
    was: 'A destination practice, by design.',
    brand: {
      intro: "The Williams Center in Latham, NY: plastic surgery for face and body, Saratoga Hair and the Rejuva Center under one roof, plus a Rejuva Center in Saratoga Springs.",
      established: 1992, // "just about thirty one years ago" in the 2023 interview (MixPre-696 00:25); matches Webflow
      insideTitle: 'The Capital Region, from Latham to Saratoga Springs',
      practice: {
        headline: 'The practice people travel to Albany for',
        body: prose([
          // williams2 01:09 to 02:42; MixPre-696 02:36
          "The Williams Center is three practices in one building in Latham, New York. The plastic surgery practice covers the face and body, Saratoga Hair handles surgical hair restoration, and the Rejuva Center does non-surgical treatments, with a second Rejuva Center in Saratoga Springs. Surgery happens on site, in a surgery center approved and inspected by Medicare and New York State. Each practice is led by specialists who stay in their lane, the plan Dr. Edwin Williams built it around. The building sits beside the Albany airport so patients can fly in, and half or more of them come from out of town.",
          // williams2 04:53 to 05:41, 06:02 to 07:15, 09:07, 11:34 to 12:17; MixPre-696 33:24
          "Rejuva is a medical facility first, with physicians on site, a medical director involved in industry clinical trials, and facial plastic surgeons in the building to handle anything that comes up. At Saratoga Hair, a double board certified facial plastic surgeon is responsible for every graft, from the first to the last, where many centers hand that work to technicians. The reconstructive practice stays open, skin cancer and insurance cases included, because Dr. Williams calls it the practice's goodwill in the community. The doctors teach as well as operate: they speak at the major meetings, and the practice trains two facial plastic surgery fellows a year.",
        ]),
      },
      quote: {
        text: "I didn't work this hard to get where we're at to walk away from it.",
        source: 'Dr. Edwin Williams, founder interview (MixPre-696) 00:32:00',
      },
      why: {
        body: prose([
          // MixPre-696 15:36, 16:48 to 17:06, 19:30 to 20:26, 20:54 to 21:38, 31:23; williams2 09:44
          "Dr. Williams talked with plenty of partners before us. In his words, “I've probably kissed 20 toads.” One offered to take over all the management so he could just do surgery, which he didn't think was realistic. What he needed protected was his team, many of them family and some with him since the 1990s: “I wanna make sure we're taking care of our family as we grow with the Alpha family.” The name, the surgeons and the way each center runs stayed. With us he gets the time and capital for things he always knew were possible, from training more surgeons to do what he does to teaching what he's learned across the network.",
        ]),
      },
    },
    founder: {
      name: 'Edwin F. Williams',
      wasIncludes: 'Dr. Williams still does the facelift surgery he teaches',
      bio: [
        // MixPre-696 01:42, 03:54 to 04:31; williams2 01:36, 08:59 to 09:26
        "A facial plastic surgeon for three decades and past president of the American Academy of Facial Plastic and Reconstructive Surgery, Dr. Williams started out when cosmetic dermatology wasn't yet a phrase and facial plastics meant surgery. He spent a couple of years trying to build his specialist model with a local hospital, got bogged down in bureaucracy, and built it himself at 38, beside the airport. He still does the facelift surgery he teaches, and insists his surgeons speak at the meetings they attend.",
        // MixPre-696 33:24 to 34:56, 25:22, 31:23
        "His fellowship, approved when he was 38, is one of about sixty in the country and now takes two fellows a year from roughly fifty applicants. The Williams Center is a family business, too: his daughter and son-in-law work there, alongside staff who have been with him since the 1990s.",
      ],
    },
  },
  {
    ptr: 7, // Anne Therese Aesthetic Medicine, reviewed Nov 30 2026. Est. 2005 (left the ER in 2004, a year in a Columbus salon, then her own practice).
    was: 'A medical practice that feels like a spa.',
    brand: {
      intro: 'Anne Therese Aesthetic Medicine: physician-led aesthetics in Lewis Center and Gahanna, Ohio, and Cape Coral and Bonita Springs, Florida, since 2005.',
      established: 2005, // Kevin, Nov 28 2026; atam1 07:03 to 08:27
      insideTitle: 'Columbus, and Columbus South', // atam1 13:23 "I always call that area Columbus South"
      practice: {
        headline: 'An Ohio pioneer in aesthetic medicine', // atam1 03:25, 14:16 to 14:27
        body: prose([
          // atam1 13:39, 14:16 to 14:27; atam2 00:33 to 01:34
          "The practice had Ohio's first Fraxel and its first SmartLipo, and Columbus's first EMSculpt. It once ran Beauty Coach MD, a 38-foot motor coach with a nurse and an esthetician on board, which parked outside the Columbus headquarters of Victoria's Secret, Abercrombie & Fitch and other retail brands so employees could step out for a treatment and get back to work. Ohio patients who winter on the Gulf Coast followed it south, and the Florida side has grown by word of mouth.",
          // atam1 03:25 to 03:46, 07:46 to 08:07, 10:14, 11:16 to 11:31, 16:42 to 17:10
          "Anne Therese Aesthetic Medicine is a medical office first. The people who come here are patients, not clients, and the nurses who treat them train at Dr. Anne Therese Stubbs's side, over and over, until they know the anatomy cold. What it took from Columbus's big salons is the rest: how people are greeted at the front desk and how they feel while they're here. The look is Midwestern. Patients want to look great for their age, and they don't want anyone to know what they had done.",
        ]),
      },
      quote: {
        text: "I always think we've done a great job of training, but I think with all these experts nationwide, the sky's the limit.",
        source: 'Dr. Anne Therese Stubbs, founder interview (atam1) 00:21:48',
      },
      why: {
        body: prose([
          // atam2 03:20 to 04:22; Since Partnering Nov 2025
          "About eight private equity firms approached Dr. Anne in two years. She already knew John Wheeler from speaking for Galderma, and his energy was a big part of it. What settled it was that we were the only ones who looked ready to say, in her words, “You can have your clinical autonomy.” Her culture and her team stayed. What we added was training, HR and benefits, the things a small practice can't build on its own. Since then the practice has opened a fourth location, Bonita Springs, built from an empty suite.",
        ]),
      },
    },
    founder: {
      name: 'Anne Therese Stubbs',
      wasIncludes: 'Trained in emergency medicine and trauma',
      bio: [
        // atam1 04:18 to 05:13, 05:26, 07:03 to 08:27
        "Dr. Stubbs spent ten years as an ER doctor, trauma, nights and holidays included, and was medical director of a very large ER when a course in Canada on Botox and fillers changed her plans. On day two someone mentioned a wavelength that takes brown spots off the skin, and she was hooked. She left emergency medicine in 2004 with no business background, spent a year practicing inside a Columbus mega salon, which she calls her business school, and opened her own practice in 2005.",
      ],
    },
  },
  {
    ptr: 8, // RN Esthetics, reviewed Nov 30 2026. "Client", not "patient" (RN's own voice). Michelle leads Boston.
    was: 'Nurses should be doing aesthetic medicine.',
    brand: {
      intro: "RN Esthetics: nurse-founded aesthetics in Lynnfield, Salem and Newburyport on Boston's North Shore, and in Boston, since 2012.",
      insideTitle: 'The North Shore, and now Boston', // rne 22:05
      practice: {
        headline: "One of New England's first nurse-owned practices", // rne 07:08; founding (rne 04:19 to 09:40)
        body: prose([
          // rne 02:15, 12:06 to 12:27, 14:00
          "RN Esthetics runs the way nurses work. Consultations aren't rushed: Michelle's often run an hour, long enough to really know a client. The team works in scrubs and as a team, and nobody is on commission, so a recommendation is only ever about what the client needs. Michelle calls the team the practice's secret sauce, because they're all great with people.",
          // rne 04:19, 09:40, 10:43; Best of the North Shore every year since 2013 (Kevin, Nov 30 2026)
          "It started in 2012 as a side gig: two rooms in a historic space in Lynnfield, with Michelle's mom at the front desk. A year later it was named Best of the North Shore, and it has won every year since. Salem followed in 2017 and Newburyport in 2019, and since partnering, Boston.",
        ]),
      },
      quote: {
        text: 'But once I met John and the Alpha team, I knew it was the right decision for me.',
        source: 'Michelle Doran, founder interview (rne) 00:30:06',
      },
      why: {
        // rne 33:18, trimmed before "and I didn't wanna wait on that"
        headline: 'Partnership and collaboration is important to growth and to provide opportunity for our team members.',
        body: prose([
          // rne 30:06 to 33:18; rne2 00:55, 04:11
          "Michelle had been getting offers for years, and she wanted the business side, marketing, finance, HR and legal, off her plate so she could stay clinical. Her husband suggested waiting a few years, at least until the new Newburyport space was built out. She didn't want to wait: “Partnership and collaboration is important to growth and to provide opportunity for our team members, and I didn't wanna wait on that.” Before us she financed every new location herself, signing personal guarantees with small banks. Since partnering, Salem has grown inside its own building and Boston has become the fourth location.",
        ]),
      },
    },
    founder: {
      name: 'Michelle Doran',
      wasIncludes: 'practiced at day spas before there were medical spas',
      bio: [
        // rne (founder background)
        "A nurse practitioner for more than twenty years, Michelle was steered toward the profession by her father, a tax consultant who noticed his NP clients were the happiest people he saw. She was a surgical nurse, then an NP in primary and palliative care. She trained in Botox and fillers on the side, worked at day spas and then for a Boston-area physician doing lasers and injectables, and saw that nobody on the North Shore had an NP-led practice.",
        // rne 07:08, 20:00
        "She co-founded RN Esthetics in 2012 because, in her words, “We thought nurses should be doing aesthetic medicine.” What worries her now is how easy social media makes the work look, and she has built the practice on the opposite: ongoing training and treatments delivered as medicine.",
      ],
    },
  },
  {
    ptr: 9, // Dontage, reviewed Nov 30 2026. Founded 2018 (his words, dontage 06:11; Webflow said 2012). Garbia spelling confirmed by Kevin.
    was: "Don't age, with a little French accent.",
    brand: {
      intro: 'Dontage in Fairfax, Virginia: PA-led aesthetics since 2018, built on enhancing each face rather than changing it.',
      established: 2018,
      practice: {
        headline: 'Work nobody can spot, on every kind of face', // dontage 09:03, 12:41, 13:44
        body: prose([
          // dontage 09:03, 12:41, 13:44, 18:04
          "Dontage works in one of the most diverse and transient parts of the country, and every culture that walks through the door reads beauty a little differently. So the work starts with each patient's own anatomy, and the goal is to enhance what's there rather than change it: outcomes the team can be proud of and nobody else can spot. Waseem calls it an art form and medicine at once.",
          // dontage 06:11, 13:29, 20:50; Fairfax story
          "The name is don't and age, said with a little French accent, to keep some culture in it and say exactly what the practice does. Dontage opened in Fairfax in 2018 without a patient to its name, has since moved into a larger space nearby, and trains other injectors along the way.",
        ]),
      },
      quote: {
        text: 'Having a team of like minded individuals to help elevate our industry is extremely important to me.',
        source: 'Waseem Garbia, founder interview (dontage) 00:22:33',
      },
      why: {
        body: prose([
          // dontage 22:01 to 26:04; Since Partnering
          "Waseem joined for the same reason he trains other injectors: he thinks the industry gets better when good people work together, and he calls the network his Justice League. What made it us was that nobody tried to make Dontage something else: “They're not trying to fit me in a box, they're not trying to tell me to do something their way or the highway, they're not making this cookie cutter, and they're not making it a med spa chain.” Since partnering, the practice has added regenerative treatments, DiamondGlow, a new esthetician and a Sciton laser.",
        ]),
      },
    },
    founder: {
      name: 'Waseem Garbia',
      wasIncludes: 'learned it the hard way, on the job',
      bio: [
        // dontage 01:54, 02:30, 20:50
        "A PA since he was 22, Waseem spent years in outpatient surgery, critical cardiology and emergency medicine before his first Botox in 2012, working with a plastic surgeon. Training then was half a day on the job, before there were education centers, and he started teaching other injectors in 2016. In his words, “I'm not going to hide any of my knowledge.”",
        // dontage 06:11
        "He opened Dontage in 2018 after deciding it would be easier to build his own practice than to keep building someone else's, and moved from North Carolina to Northern Virginia to do it, near his parents and siblings.",
      ],
    },
  },
  {
    ptr: 11, // Inbloom, reviewed Nov 30 2026. Their own spelling "Inbloom"; opened 2015 (inbloomhealthnh.com bio; Kevin). Why Alpha from the brand film (edited).
    was: 'Inner and outer wellness, under one roof.',
    brand: {
      name: 'Inbloom Health + Medispa',
      short: 'Inbloom',
      intro: "Inbloom Health + Medispa in Londonderry, New Hampshire: Dr. Tanya Lawson's integrative practice, with wellness and aesthetics under one roof.",
      established: 2015,
      insideTitle: 'Londonderry, past the apple orchard', // MSM 047 17:11 to 17:28
      practice: {
        headline: 'Best of the 603, five years running', // inbloomhealthnh.com: Best of the 603, 2026 Gold Best Med-Spa, fifth year winning
        body: prose([
          // inbloom 01:57, 15:18, 15:58
          "Inbloom treats the inside and the outside together, with wellness on one side and aesthetics on the other. The aesthetics grew out of the wellness: once patients felt better, they wanted to look better, and Dr. Lawson says they'd tell her, “Now I can look as good as I feel.”",
          // inbloom 22:52, 23:26; MSM 047 05:47 to 06:07
          "The team is young, calm and close. Dr. Lawson wants everyone on it to feel supported and to grow, and she runs Inbloom as a place of community instead of competition, for patients and staff alike. Even the colors and decor were chosen to feel positive and hopeful.",
        ]),
      },
      quote: {
        text: 'I wanna grow things. I wanna help people. I wanna empower people.',
        source: 'Dr. Tanya Lawson, founder interview (inbloom) 00:11:37',
      },
      why: {
        // 011-inbloom_brand_film 01:18, trimmed after "We are stronger together and"
        headline: "I truly feel like this is gonna be the best thing that's ever happened to us.",
        body: prose([
          // 011-inbloom_brand_film 00:58 to 01:18; Since Partnering
          "“In order to provide the best outcomes for patients, I wanted to be part of a group that valued the same things I do,” Dr. Lawson says, and she names them: “Commitment to excellence, positivity, getting our patients the best results by putting the best minds in the country together.” Her team, her name on the door and her Londonderry office stayed. Since partnering, Inbloom has added regenerative treatments and medical weight loss, a new esthetician, an injector and a Sciton BBL.",
        ]),
      },
    },
    founder: {
      name: 'Dr. Tanya Lawson',
      wasIncludes: 'A naturopathic doctor who built her first practices in rural Canada',
      bio: [
        // inbloom 01:57 to 03:13, 21:29 to 21:48
        "Dr. Lawson graduated from the Canadian College of Naturopathic Medicine in 2006 and ran two integrative medical centers and a medical spa in rural Canada, where she bought her first device, an IPL, in 2007. In 2013 she moved to New Hampshire for a fresh start and spent her first year as a hospital consultant, which confirmed that private practice is where her heart is. The idea for Inbloom came to her then: people blossoming into the best version of themselves.",
        // inbloom 06:37 to 10:19, 12:19 to 13:16
        "Starting over meant starting from zero. Her credit score didn't follow her across the border, and the bank offered her a $500 credit card. She took locum work, rented a room in a group clinic, then opened Inbloom in one room with the restroom down the hall. Within three years, through COVID, it doubled to nearly 4,000 square feet. She built a community the same way, through the local moms' club and volunteer work.",
      ],
    },
  },
  {
    ptr: 12, // Flawless, reviewed Nov 30 2026. Est. 2012 (Kevin). Why Alpha from the brand film (012-flawless_film2). Bair stays out until the December tuck-in.
    was: 'A med spa of the people, for the people.',
    brand: {
      intro: "Flawless Med Spa + Wellness: Heather Badal's Albuquerque practice in Midtown and on the West Side, built on one motto: you are already flawless.",
      established: 2012,
      insideTitle: 'Albuquerque, red or green', // fl (green chile: red, green or Christmas)
      practice: {
        headline: "Albuquerque's med spa of the people", // fl 18:41 (Kevin's pick)
        body: prose([
          // fl 08:01, 25:34, 26:05
          "Flawless runs on the motto Heather wrote when she opened it: you are already flawless, and the team just helps you stay that way. Staff are bilingual, consents come in Spanish, and patients fly in on private jets and walk across the border. Everyone is welcome here.",
          // fl 08:19, 10:31, 11:15, 19:26
          "It sits in a strip mall and feels like a New York gallery, hung with abstract art so no one is told what beauty should look like. Heather calls aesthetics an art form and her nurse injectors true artists. The team was rebuilt after COVID and has stayed together since, and when you walk in, you'll hear people laughing.",
        ]),
      },
      quote: {
        text: "I feel like we're at the dawn of a new beginning.",
        source: 'Heather Badal, brand film (012-flawless_film2) 00:00:43',
      },
      why: {
        headline: "I've never met a group like Alpha.", // brand film 00:59
        body: prose([
          // brand film 00:46 to 01:14; Since Partnering
          "Heather built Flawless as a family business with her husband, and partnership gave her what she couldn't build alone: “All these brilliant minds and industry pioneers coming together. Anything is possible.” She doesn't see boundaries now, she says, just “an abundance of opportunity.” Since partnering, Flawless has added a provider, SkinVive, Ariessence PURE PDGF and a new laser.",
        ]),
      },
    },
    founder: {
      name: 'Heather Badal',
      wasIncludes: 'left for Boston University and the wider world',
      bio: [
        // fl 02:46 to 05:08
        "Born and raised in Albuquerque, Heather studied art history at Boston University, earned an MBA and spent about eleven years at Intel, where she built its first supplier diversity program. She and her husband ran a mobile lithotripsy company that took technology to rural hospitals across New Mexico and Colorado. When physicians started asking them about aesthetics, she was sure she could do it differently than anyone had, and opened Flawless at 42.",
        // fl 22:37, 24:03
        "She founded Flawless as a businesswoman, not a provider, and calls it her third child. One of the children she was raising when she opened it now helps run it. She used to think Flawless was her; now she says it's only a fraction of her.",
      ],
    },
  },
  {
    ptr: 13, // Mint + Needle, reviewed Nov 30 2026. Lewes opened 2024 (Kevin). Employee situation stays out of Why Alpha (Kevin).
    was: 'Look your best. Feel your best. Be your best.',
    brand: {
      intro: "Mint + Needle: Brandi Gregge's Delaware practice, opened in Middletown in 2019 and now also in Lewes, in a restored historic jail and firehouse.",
      established: 2019,
      insideTitle: 'Middletown, and the first jail in the first state', // mn1 21:38
      practice: {
        headline: "Delaware's finest needlework", // Kevin's direction; mn1 16:45 (most of what she does is with a needle)
        body: prose([
          // mn1 02:53, 15:12 to 15:54, 24:32, 25:37
          "Mint + Needle treats aesthetics as a specialty of medicine, not an industry. Brandi trained slowly and on purpose, grounding everything in evidence-based practice before she offered it, and the team works the same way. In her words, they treat every person in their chair the way they'd want a family member treated. The goal is a space where people feel heard, safe and supported.",
          // mn1 04:22, 16:45
          "The name is half craft, half California: needle for what she does, mint for calm, refresh and home by the water. Her mother's mantra still runs the place: look your best, feel your best, be your best.",
        ]),
      },
      quote: {
        text: 'The future of Mint and Needle now with Alpha is growth.',
        source: 'Brandi Gregge, founder interview (mn1) 00:36:42',
      },
      why: {
        body: prose([
          // mn1 29:46 to 35:06; Since Partnering
          "Brandi looked at every option: employee ownership, private equity, consolidation and partnerships. She talked with us for about eighteen months, and before she signed, we asked her to meet the other partners and the rest of our team, so she came to PartnerCon. That settled it: \u201cThey weren't just talking. I was witnessing it firsthand.\u201d Mint + Needle is still Mint + Needle. Since partnering, it has added regenerative treatments, a new injector shared between both locations and an esthetician promoted from the front desk.",
        ]),
      },
    },
    founder: {
      name: 'Brandi Gregge',
      wasIncludes: 'took her time coming into aesthetics',
      bio: [
        // mn1 background (nothing on her parents beyond the mantra)
        'Brandi grew up in California with very little, until her grandfather moved the family to Thousand Oaks. The University of Pennsylvania brought her east, and she stayed, working as a nurse practitioner in primary care in a Delaware hospital system. She began training in aesthetics in 2014, earned an MBA along the way, and opened Mint + Needle in Middletown in 2019.',
        // mn1 42:32, 43:50
        "She has always planned to outwork everyone, and says that now it's a collective: a whole team pushing in the same direction.",
      ],
    },
  },
  {
    ptr: 14, // Privé, reviewed Nov 30 2026. Headline is Kevin's pick. Why Alpha headline from the brand film (014-prive_brand_film 01:20, speaker taken as Brandice; confirm).
    was: 'Named for a time when nobody talked about it.',
    brand: {
      intro: 'Privé Med Spa in Lexington, Kentucky: opened in 2011 by PA Brandice Harrison and banker Becky McDonald, four months after they met.',
      established: 2011,
      insideTitle: 'Lexington, under the radar', // preva-brandice 07:48
      practice: {
        headline: 'Private since 2011', // Kevin's pick; preva-becky 18:10 to 18:31
        body: prose([
          // preva-becky 18:10 to 18:31; preva-brandice 00:39, 07:48, 13:00
          "Privé is French for private, named in 2011 because nobody talked about Botox. Fourteen years later everybody does, and the goal hasn't changed: results that fly under the radar, so people look rested, like they've had nothing done. The team says no when no is the right answer, and sits down with every patient instead of herding them in and out.",
          // preva-brandice 17:13; preva-becky 09:30
          "Brandice owns the medicine and the brand, Becky the business, and they decide everything together. Brandice trains injectors nationally for Allergan Aesthetics and brings each new technique home, from energy devices to regenerative treatments. Becky says the team they have now is the best they've had in years.",
        ]),
      },
      quote: {
        text: "This is my baby. This is my life's work, and I'm really, really protective about that.",
        source: 'Brandice Harrison, founder interview (preva-brandice) 00:24:23',
      },
      why: {
        headline: "We're still Privé. We're just a better version of Privé.", // 014-prive_brand_film 01:20 (machine transcript spells it "pre-day")
        body: prose([
          // preva-brandice 24:56; preva-becky 21:11, 21:58, 29:23; Since Partnering
          "Plenty of groups knocked on Privé's door. Brandice called friends already partnered with Alpha and asked for the good, the bad and the ugly, and after her first meeting with the team she felt a peace about it she can't quite explain. Becky wanted more for the team, from benefits to room to grow, and for herself, “a support system for my role, which I have not had in fourteen years.” What settled it for her: “it wasn't smoke and mirrors.” Since partnering, Privé has added a new esthetician and new injectors.",
        ]),
      },
    },
    founder: {
      name: 'Brandice Harrison',
      wasIncludes: 'prayed for direction',
      bio: [
        // preva-brandice 02:51 to 03:42
        'A PA since 2001, Brandice started in surgery and emergency medicine in a small Eastern Kentucky town where nobody knew what a PA was. Feeling called to something else, she took a job at a small Lexington med spa answering phones and scrubbing floors, because it made her happy, until the owner needed another injector and asked if she wanted to learn.',
        // preva-brandice 05:28, 13:00, 24:23; preva-becky 01:55
        "In 2011, when that practice changed hands, a mutual friend introduced her to Becky. It was now or never, so they jumped. She runs the clinical side with her husband, the practice's medical director, and calls Privé her life's work.",
      ],
    },
  },
  {
    ptr: 15, // LexRx, reviewed Nov 30 2026. Beacon Hill 2017, Charlestown 2019 (Kevin). Brand film (015-lexrx_brand_film) is cut from lexrx1/lexrx2; nothing new.
    was: 'Drybar meets SoulCycle, in your neighborhood.',
    brand: {
      intro: "LexRx: Alexa Nicholls Costa's Boston practice in Beacon Hill, Charlestown and South Boston, plus Nantucket, with its own injector training program.",
      established: 2015,
      insideTitle: 'Charles Street to Nantucket', // lexrx1 09:59, 13:17
      practice: {
        headline: "Boston's neighborhood injectors", // lexrx1 05:31, 13:17; lexrx2 06:02
        body: prose([
          // lexrx1 09:05 to 09:27, 13:17; lexrx2 02:38 to 03:34, 06:02
          "LexRx puts expert injectors where Boston lives, works and plays. Alexa pitched it as Drybar meets SoulCycle: a consistent menu done excellently every time, by injectors people wait to get in with. The team lives in the neighborhoods it treats, so the customers really are its neighbors, and you meet the same people on Instagram that you meet in the chair.",
          // lexrx1 10:30 to 11:53, 20:30 to 21:20, 27:26; lexrx2 00:19
          'Every LexRx injector is also an educator. Inject With Lex, the training program Alexa started in 2018, became the first injector training backed by a university when it partnered with Boston College, and LexRx supports the providers it trains with medical directorship and product purchasing: clinic, school and support under one roof. The first person Alexa hired is still on the team.',
        ]),
      },
      quote: {
        text: "I'm gonna do Botox the rest of my life.",
        source: 'Alexa Nicholls Costa, founder interview (lexrx1) 00:02:03',
      },
      why: {
        headline: "I don't wanna be the most exciting person in the room.", // lexrx1 27:26
        body: prose([
          // lexrx1 23:40 to 28:01; Since Partnering
          "Alexa took calls from private equity and potential partners for years, and knew a partner would have to be the perfect fit for a team of high achievers. What set Alpha apart: it wasn't interested in changing who LexRx was, and it understood her triple threat of clinic, education and support for the providers she trains. She wants to work alongside clinics across the country “that embody excellence and will make myself and my team that much stronger.” Since partnering, LexRx has added SkinVive, biostimulators and Ariessence PDGF at every location.",
        ]),
      },
    },
    founder: {
      name: 'Alexa Nicholls Costa',
      wasIncludes: 'A Bostonian from the North Shore',
      bio: [
        // lexrx1 01:04 to 03:06
        "A Bostonian born, raised and educated, Alexa grew up on the North Shore and studied pre-med health science at Boston University. A research job in plastic surgery at Mass General led her to nurse practitioner school, where she found she liked her patients awake, and told her mentor she'd do Botox the rest of her life. Her mentor said there was no way.",
        // lexrx1 06:29 to 09:59
        'She launched in 2015, straight out of school, treating friends and family house to house, then rented a room by the hour on Newbury Street for the address. The practice started as the Lex NPs until a Boston University alumni mentor told her the name kept getting misread, and LexRx, with its prescriptive authority, took its place just as she opened on Charles Street.',
      ],
    },
  },
  {
    ptr: 16, // Preva, reviewed Nov 30 2026. Headline is Kevin's wording. Encinitas opened 2024 (Kevin). Why Alpha headline from the brand film (016-preva_brand_film 00:41).
    was: 'Started in one room in Denver. Renamed for prevention. Built to go further.',
    brand: {
      intro: "Preva Aesthetics in Denver and Encinitas: Michelle Paty's practice for preventative aesthetics and natural results, opened in 2022.",
      established: 2022,
      insideTitle: 'From one room in Denver', // preva 03:23
      practice: {
        headline: 'Pilates studio energy with natural results', // preva 02:11 to 02:30 (Kevin's wording)
        body: prose([
          // preva 01:56 to 04:27, 05:16
          "Michelle couldn't find a med spa in Denver where people looked normal and walking in didn't feel intimidating, so she built one with Pilates studio energy: community, healthy and vibrant people, and natural results first. She hired for energy, many from the fitness world. Her first director, Ali, was teaching classes at a Colorado studio when Michelle met her. The name says what it's for: Preva, for preventative aesthetics.",
          // preva 01:03, 03:23, 07:08 to 08:05
          'Training is the other half. Michelle started with four days of training and no mentor in the state, so every new Preva injector trains for at least two to three months before their first basic treatments, then keeps training in phases. Every opening draws more than 300 applications. Today Preva runs in Denver, where it began in one 100-square-foot room, and in Encinitas.',
        ]),
      },
      why: {
        headline: 'I knew that Preva was meant for more.', // 016-preva_brand_film 00:41 (machine transcript)
        body: prose([
          // preva 12:43 to 14:29, 17:09, 21:07; Since Partnering
          "Michelle had a big vision for Preva and the demand to match: people are in her DMs every day asking it to expand. But she'd reached her limit as a solo entrepreneur. She looked for a partner led by a visionary, with standards as high as Preva's, and found it when she met John: “I was really captivated by his vision.” With the back office handled, her team can stay in what she calls their zones of genius. Since partnering, Preva has added a provider in Encinitas, a treatment room in Denver, SkinVive and Ariessence PURE PDGF.",
        ]),
      },
    },
    founder: {
      name: 'Michelle Paty',
      wasIncludes: 'is the founder and lead injector of Preva Aesthetics',
      bio: [
        // preva 00:25 to 01:27
        'Michelle spent years as a nurse and nurse practitioner in the cardiac ICU, and was a Botox and filler client long before she was an injector. When she knew it was time for a change, she took a job at a chain med spa in 2019 that trained her for four days, then had her doing cheek and jawline filler with no mentor in the state.',
        // preva 01:44, 04:35 to 06:38, 11:24
        "She filled the gaps herself, seeking out trainings with injectors she admired, and opened Skin Den in Denver on January 1, 2022. Five months later, driving thirteen hours home from a training through a snowstorm with a branding audiobook playing, she renamed it Preva. Mentoring her own injectors, she says, is the most fulfilling part of everything she's done.",
      ],
    },
  },
]

// lasercenter-denise1 02:22, 03:27, 08:19 to 08:36
const LCM_FOUNDERS_BIO = ["Kevin and Denise Jones opened the Laser Center of Marin in 2003. Kevin had spent twenty years in Silicon Valley tech and always wanted his own business; Denise, a Marin native, had spent thirty years as a nurse practitioner at a large hospital. He ran the business side and she ran the clinical side. Denise grew up in Marin and still calls it the most beautiful place in all the world."]

/** Refined, Nov 25 v3: Why Alpha tells the Blossom story instead of the takeover line. Applies only over the v2 text. */
async function refinedWhyV3(p: Payload) {
  const b = (await p.find({ collection: 'brands', where: { ptr: { equals: 3 } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!b || !plain(b.why?.body).startsWith('Sarah had heard plenty')) return
  await p.update({ collection: 'brands', id: b.id, overrideAccess: true, data: { why: { ...b.why, body: prose(REFINED_WHY) } } as never })
  p.logger.info('copy: PTR 3 Why Alpha v3')
}

/** LCM, Nov 25: one shared founder entry for Kevin and Denise Jones (both long exited), built from Denise's record so her quotes stay. */
async function lcmFounders(p: Payload) {
  const f = (await p.find({ collection: 'founders', where: { name: { equals: 'Denise Jones' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!f || !plain(f.bio).startsWith('A Marin native, Denise spent thirty years')) return
  await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: {
    name: 'Kevin and Denise Jones',
    slug: 'kevin-and-denise-jones',
    kind: 'business',
    status: 'former',
    credentials: null,
    headline: 'Co-founders',
    bio: prose(LCM_FOUNDERS_BIO),
    milestones: [{ year: 2003, line: 'Open the Laser Center of Marin.' }],
  } as never })
  p.logger.info('copy: PTR 5 founders joined')
}

/** Williams, Nov 25: place stories for both addresses (hair moved to Latham in Jan 2024; Saratoga Springs is the Rejuva Center). Each applies only over the old seeded text. */
const WILLIAMS_PLACES = [
  { slug: 'williams-center-latham-ny', was: 'Built by Dr. Williams at 38', not: 'all three practices', story: "Built by Dr. Williams at 38 beside Albany International Airport, the Latham building holds all three practices: plastic surgery with its own surgery center, Saratoga Hair since 2024, and the Rejuva Center. It's a family business in a family town: Albany, not Manhattan, where people put down roots and the same patients come back for decades." },
  { slug: 'williams-center-saratoga-springs', was: 'Saratoga Hair Transplant Center, part of', name: 'Rejuva Center', story: "The Rejuva Center's own location in Saratoga Springs: the old hair center, remodeled and reopened in September 2025, with Sciton lasers since June 2026." },
]
async function williamsPlaces(p: Payload) {
  for (const w of WILLIAMS_PLACES) {
    const l = (await p.find({ collection: 'locations', where: { slug: { equals: w.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
    const t = plain(l?.story)
    if (!l || !t.startsWith(w.was) || (w.not && t.includes(w.not))) continue
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: prose([w.story]), ...(w.name && !l.name ? { name: w.name } : {}) } as never })
    p.logger.info(`copy: ${w.slug} story`)
  }
}

/** ATAM, Nov 30: place stories for all four addresses (MSM 013 for the Ohio pair, ours, no quotes) and the 2004/2005 founder milestones. Each applies only over the old text or an empty story. */
const ATAM_PLACES = [
  { slug: 'anne-therese-aesthetic-medicine-cape-coral-fl', was: 'Columbus South.', story: "Dr. Stubbs started coming to this stretch of the Gulf Coast on vacation and kept running into Ohio friends. Her patients followed her here, then sent their friends, and Cape Coral grew from there. The office on Cape Coral Parkway is bright and airy, with sliding barn doors on the treatment rooms, and was rebuilt after a flood put its floors under water. Patients here tend to want it all that day, and more men come in than in Columbus. When the team gets together, Ohio included, it's on Dr. Stubbs's boat, Boatox." },
  { slug: 'anne-therese-aesthetic-medicine-bonita-springs-fl', was: '', story: 'Opened in November 2025, the fourth location and the first we built from an empty suite since partnering. It opened with an esthetician and two injectors, a short drive south of Cape Coral.' },
  { slug: 'anne-therese-aesthetic-medicine-columbus-ohio', was: '', story: 'Lewis Center sits in a business park on Cotter Street and is warmer inside than it looks from the road: natural wood against industrial metal, chandeliers in the lobby and ribbon wrapped around the exposed pipes. The treatment rooms open onto a central nurse station.' },
  { slug: 'anne-therese-aesthetic-medicine-gahanna-oh', was: '', story: 'Fifteen minutes from Lewis Center, the Gahanna office is in a house-like building on Beecher Road with trees all around it. Kim, who has worked with Dr. Stubbs since before the practice had its name, treats patients here.' },
]
async function atamPlaces(p: Payload) {
  for (const w of ATAM_PLACES) {
    const l = (await p.find({ collection: 'locations', where: { slug: { equals: w.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
    const t = plain(l?.story).trim()
    if (!l || (w.was ? !t.startsWith(w.was) : t !== '')) continue
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: prose([w.story]) } as never })
    p.logger.info(`copy: ${w.slug} story`)
  }
  const f = (await p.find({ collection: 'founders', where: { name: { equals: 'Anne Therese Stubbs' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  const ms = (f?.milestones || []) as { year?: number; line?: string }[]
  if (f && ms.some((m) => m.year === 2004 && m.line === 'Leaves emergency medicine and founds the practice.')) {
    await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { milestones: [
      { year: 2004, line: 'Leaves emergency medicine.' },
      { year: 2005, line: 'Opens the practice.' },
      ...ms.filter((m) => m.year !== 2004).map(({ year, line }) => ({ year, line })),
    ] } as never })
    p.logger.info('copy: PTR 7 founder milestones')
  }
}

/** RNE, Nov 30: Salem (our voice, real dates instead of the "[Year]" placeholder), Newburyport (2024 space), Boston (new story, if the location exists). */
/** Michelle Doran (Dec 11): her co-founder is not named on the site. Strips the name from the brand's why and practice copy, only while it is there. */
async function rneNoCoFounderName(p: Payload) {
  const b = (await p.find({ collection: 'brands', where: { ptr: { equals: 8 } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!b) return
  const swaps: [string, string][] = [
    ["Michelle had been getting offers for years. Her co-founder Linda was getting ready to retire, and Michelle wanted", "Michelle had been getting offers for years, and she wanted"],
    ['In 2012 she and fellow nurse Linda started RN Esthetics', 'In 2012 she co-founded RN Esthetics'],
  ]
  const data: Record<string, unknown> = {}
  for (const k of ['why', 'practice']) {
    let j = JSON.stringify(b[k] ?? null)
    const was = j
    for (const [a, c] of swaps) j = j.split(a).join(c)
    if (j !== was) data[k] = JSON.parse(j)
  }
  if (Object.keys(data).length) { await p.update({ collection: 'brands', id: b.id, overrideAccess: true, data: data as never }); p.logger.info('copy: RN Esthetics co-founder name removed') }
}

async function rnePlaces(p: Payload) {
  const brand = (await p.find({ collection: 'brands', where: { ptr: { equals: 8 } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!brand) return
  const locs = (await p.find({ collection: 'locations', where: { brand: { equals: brand.id } }, limit: 20, depth: 0, overrideAccess: true })).docs as unknown as Record<string, any>[]
  for (const l of locs) {
    const t = plain(l.story).trim()
    let data: Record<string, unknown> | null = null
    if (l.city === 'Salem' && t.startsWith('Opened in 2017. After partnering with Alpha')) data = {
      story: prose(["Opened in 2017. Since partnering, Salem has added three treatment rooms in the same building and taken in the providers and clients of Seaside Aesthetics in Marblehead."]),
      milestones: [{ when: '2017', line: 'Opens.' }, { when: 'Oct 2024', line: 'Three new treatment rooms.' }, { when: 'Nov 2024', line: 'Seaside Aesthetics joins.' }],
    }
    if (l.city === 'Newburyport' && t === 'A small satellite in 2019 that rounded out the North Shore, now in a larger space in town.') data = {
      story: prose(['A small satellite in 2019 that rounded out the North Shore, and since June 2024 in a larger space in town.']),
    }
    if ((l.city === 'Boston' || l.city === 'Brighton') && t === '') data = {
      story: prose(["RN Esthetics Boston, in Brighton, joined in August 2026 with two providers, and two more were hired the same month. It's the practice's first address off the North Shore, and Michelle leads it herself."]),
    }
    if (!data) continue
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: data as never })
    p.logger.info(`copy: RNE ${l.city} story`)
  }
}

/** Dontage, Nov 30: Fairfax story, smoothed. Applies only over the old seeded text. */
async function dontagePlaces(p: Payload) {
  const l = (await p.find({ collection: 'locations', where: { slug: { equals: 'dontage-fairfax-va' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!l || !plain(l.story).startsWith('Dontage opened in 2018 and has since moved')) return
  await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: prose(['Dontage opened in Fairfax in 2018 and has since moved to a larger space nearby. Waseem came to Northern Virginia for family and stays for the mix of cultures that walks through the door.']) } as never })
  p.logger.info('copy: Dontage Fairfax story')
}

/** Cami, Nov 30: no founder anywhere (legal), awards dropped. Replaces the Webflow boilerplate only while it's still there. */
async function camiPass(p: Payload) {
  const b = (await p.find({ collection: 'brands', where: { ptr: { equals: 10 } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (b && plain(b.practice?.body).startsWith('Cami Aesthetics provides state-of-the-art')) {
    await p.update({ collection: 'brands', id: b.id, overrideAccess: true, data: {
      short: 'Cami',
      intro: 'Cami Aesthetics, formerly Carolina Age Management Institute: aesthetics, skin and wellness in Greensboro and Huntersville, North Carolina, with surgery on site in Huntersville.',
      insideTitle: 'Greensboro to Lake Norman',
      practice: {
        ...(b.practice || {}),
        headline: 'Back to the skin you remember', // MSM 073 07:50 to 08:16 (restorative meets nostalgia); ours
        body: prose([
          // MSM 073 07:50 to 08:16; MSM 044 11:23 to 12:50; reviews
          "Cami is about restoring, not adding. Most people who come in aren't after something new. They want back what the years have layered on, so the work aims at the skin and shape they remember. Honesty comes first here: doing right by the patient matters more than the sale.",
          // MSM 044 04:01 to 05:53, 10:07 to 10:43; MSM 073 09:30 to 10:20; Since Partnering Sep 2026
          "It's a big team that feels like a family, much of it millennial and Gen Z: estheticians, injectors, a wellness side and, since 2026, surgery on site in Huntersville with Williams Center surgeons. Huntersville sits a mile from Lake Norman, which is where the brand was shot, with real Cami patients as the models.",
        ]),
      },
    } as never })
    p.logger.info('copy: PTR 10 updated')
  }
  const l = (await p.find({ collection: 'locations', where: { slug: { equals: 'cami-huntersville-nc' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (l && plain(l.story).trim() === '') {
    // MSM 044 06:04 to 09:38, 14:50; Since Partnering Sep 2026
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: prose(["Most of the building on Northcross Drive is Cami's, with a backlit waving wall at the entrance and a golf course behind it. Lake Norman is a mile down the road, and since 2026 Williams Center surgeons operate here."]) } as never })
    p.logger.info('copy: Cami Huntersville story')
  }
}

/** Inbloom, Nov 30: Londonderry story as a picture of the place (MSM 047, our voice), and the 2015 opening in the founder milestones. */
async function inbloomPlaces(p: Payload) {
  const l = (await p.find({ collection: 'locations', where: { city: { equals: 'Londonderry' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (l && plain(l.story).startsWith('InBloom began in one room')) {
    // MSM 047 05:22 to 05:47, 11:29 to 13:45, 17:11
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: prose(['Inbloom sits in a Londonderry business park of older buildings, with an apple orchard out back. Inside, a long hallway fills with window light, the lobby has chandeliers and pink couches, every treatment room has floral wallpaper, and the break room sits at the center of the building.']) } as never })
    p.logger.info('copy: Inbloom Londonderry story')
  }
  const f = (await p.find({ collection: 'founders', where: { name: { equals: 'Dr. Tanya Lawson' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  const ms = (f?.milestones || []) as { year?: number; line?: string }[]
  if (f && ms.length && !ms.some((m) => m.year === 2015)) {
    const next = [...ms.map(({ year, line }) => ({ year, line })), { year: 2015, line: 'Opens Inbloom in Londonderry.' }].sort((a, b) => (a.year || 0) - (b.year || 0))
    await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { milestones: next } as never })
    p.logger.info('copy: Inbloom founder milestones')
  }
}

/** Mint + Needle, Nov 30: Lewes story (opened 2024, Kevin) and the founder's 2024 milestone. */
async function mintPlaces(p: Payload) {
  const l = (await p.find({ collection: 'locations', where: { city: { equals: 'Lewes' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (l && plain(l.story).startsWith('A historic building in Lewes')) {
    // mn1 20:39 to 22:26
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: prose(['Opened in 2023 in a historic building that served as the first jail and firehouse in the first city in the first state, fully renovated with a modern Nantucket-meets-Lewes charm and the original jail bars kept in place. Unlike a lot of beach towns, most of Lewes lives here year-round.']) } as never })
    p.logger.info('copy: Mint + Needle Lewes story')
  }
  // Brandi Gregge (Dec 10): Lewes opened in 2023, not 2024
  if (l && plain(l.story).startsWith('Opened in 2024 in a historic building')) {
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: { story: JSON.parse(JSON.stringify(l.story).replace('Opened in 2024 in a historic building', 'Opened in 2023 in a historic building')) } as never })
    p.logger.info('copy: Mint + Needle Lewes year')
  }
  const f = (await p.find({ collection: 'founders', where: { name: { equals: 'Brandi Gregge' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  const ms = (f?.milestones || []) as { year?: number; line?: string }[]
  // only while her path has no Lewes line at all (her own path, Dec 10, puts Lewes in 2023)
  if (f && ms.length && !ms.some((m) => /Lewes/.test(m.line || ''))) {
    const next = [...ms.map(({ year, line }) => ({ year, line })), { year: 2024, line: 'Opens Mint + Needle in Lewes.' }].sort((a, b) => (a.year || 0) - (b.year || 0))
    await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { milestones: next } as never })
    p.logger.info('copy: Mint + Needle founder milestones')
  }
}

/** Privé, Nov 30: Becky's bio (the PASSES loop handles one founder per brand). */
async function privePlaces(p: Payload) {
  const f = (await p.find({ collection: 'founders', where: { name: { equals: 'Becky McDonald' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!f || !plain(f.bio).includes('restructuring operations at banks')) return
  await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { bio: prose([
    // preva-becky 01:55 and background
    'Becky was a senior vice president of operations at a bank, restructuring banks under government consent orders, when she decided she wanted something of her own to grow. She met Brandice in July 2011, resigned in August, and they opened Privé on November 1.',
    // preva-becky 05:35, 06:14, 13:39
    'She runs the business side and Brandice the brand, and in the beginning, she says, they just hoped they could make payroll. She calls Brandice the best of the best at what she does.',
  ]) } as never })
  p.logger.info('copy: Privé Becky bio')
}

/** LexRx, Nov 30: place stories (lexrx1; Beacon Hill 2017 and Charlestown 2019 from Kevin) and opening years. Each applies only over the old text. */
const LEXRX_PLACES = [
  { slug: 'lexrx-beacon-hill-ma', was: 'The first LexRx clinic, on Charles Street', year: '2017', story: 'The first LexRx clinic, opened in 2017 on Charles Street, quintessential Boston, after a stretch renting a room by the hour on Newbury Street. For a while it was the only practice like it in the neighborhood.' },
  { slug: 'lexrx-charlestown-ma', was: '', year: '2019', story: 'Opened in 2019 on Main Street, the same year as South Boston, as LexRx moved into more of the neighborhoods its clients live in.' },
  { slug: 'lexrx-nantucket-ma', was: 'Opened in 2020, the same year', year: '', story: 'Alexa found the Nantucket space on a family vacation in 2020, the same year COVID closed the Boston clinics for four months. Plenty of LexRx’s Boston clients summer on the island.' },
]
async function lexrxPlaces(p: Payload) {
  for (const w of LEXRX_PLACES) {
    const l = (await p.find({ collection: 'locations', where: { slug: { equals: w.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
    const t = plain(l?.story).trim()
    // Charlestown had only Webflow copy: replace it unless it already carries the year
    if (!l || (w.was ? !t.startsWith(w.was) : t.includes(w.year))) continue
    const ms = (l.milestones || []) as { when?: string; line?: string }[]
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: {
      story: prose([w.story]),
      ...(w.year && !ms.length ? { milestones: [{ when: w.year, line: 'Opened.' }] } : {}),
    } as never })
    p.logger.info(`copy: ${w.slug} story`)
  }
}

/** Preva, Nov 30: place stories (preva; Encinitas 2024 from Kevin) and opening years. Each replaces the Webflow copy once, unless the story already carries its year. */
const PREVA_PLACES = [
  { slug: 'preva-denver-co', year: '2022', story: 'Where Preva began on January 1, 2022, as Skin Den, in a 100-square-foot room. Much of the team has been here since the beginning, which is what lets Michelle run it from a distance.' },
  { slug: 'preva-encinitas-ca', year: '2024', story: "Opened in 2024, Preva's second location and its first outside Colorado. Michelle runs both from here." },
]
async function prevaPlaces(p: Payload) {
  for (const w of PREVA_PLACES) {
    const l = (await p.find({ collection: 'locations', where: { slug: { equals: w.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
    if (!l || plain(l.story).includes(w.year)) continue
    const ms = (l.milestones || []) as { when?: string; line?: string }[]
    await p.update({ collection: 'locations', id: l.id, overrideAccess: true, data: {
      story: prose([w.story]),
      ...(!ms.length ? { milestones: [{ when: w.year, line: 'Opened.' }] } : {}),
    } as never })
    p.logger.info(`copy: ${w.slug} story`)
  }
}

/** Refined, Nov 25 follow-up: "Years in Leesburg" under Demand, for a database that already took the pass above. Skips once a person edits the stats. */
async function refinedYears(p: Payload) {
  const b = (await p.find({ collection: 'brands', where: { ptr: { equals: 3 } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  const st = b?.stats as { kicker?: string; value?: string; label?: string; rows?: { k?: string; v?: string }[] }[] | undefined
  if (!b || !st || st.length !== 3 || st[0]?.label !== 'Patients a week' || (st[1]?.rows || []).length) return
  st[1].rows = [{ k: 'Years in Leesburg', v: '10+' }]
  await p.update({ collection: 'brands', id: b.id, overrideAccess: true, data: { stats: st } as never })
}

/**
 * Ops department pages (Operations, IT, Integrations), from the Dec 1 2026 call with Jeff Peel (COO).
 * Lines: Jeff's words, filler removed. Timeline in percent of the journey (LOI 33.3, Closed 43.75, Integrated 76.1, Ongoing 89).
 * Applies only while the department still shows its Webflow-era line, so a later CMS edit wins.
 */
const DEPT_PASSES = Object.entries(DEPT_EXTRA)
  .filter(([slug, x]) => slug !== 'leadership' && x.line && x.phases && x.span)
  .map(([slug, x]) => ({ slug, was: (l: string) => !l.trim() || (!!x.was && l.startsWith(x.was)) || (x.drafts || []).includes(l.trim()), line: x.line!, start: x.span![0], end: x.span![1], phases: x.phases! }))

async function deptPasses(p: Payload) {
  for (const x of DEPT_PASSES) {
    const d = (await p.find({ collection: 'departments', where: { slug: { equals: x.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (!d) continue
    // applies over the Webflow-era copy, and re-applies when these drafts change; any other CMS edit wins
    const cur = (d.timeline?.phases || []).map((ph: { line?: string | null }) => ph.line || '').join('|')
    if (!x.was(d.line || '') && !(d.line === x.line && cur !== x.phases.join('|'))) continue
    await p.update({ collection: 'departments', id: d.id, overrideAccess: true, data: { line: x.line, timeline: { start: x.start, end: x.end, phases: x.phases.map((line) => ({ line })) } } as never })
    p.logger.info(`copy: department ${x.slug} updated`)
  }
}

/**
 * Leadership row on the network timeline (Dec 1 2026, Kevin): the executive team shows from Signed LOI.
 * They're involved earlier, but the page shows them from the LOI. Flags the four executives once, if nobody is flagged yet.
 */
const EXECUTIVES = ['John Wheeler', 'Jeff Peel', 'Henry Neely', 'Karin Durham', 'Karin Bond Durham', 'Andrew Goldfein']
const LEAD_PHASES = DEPT_EXTRA.leadership.phases!
async function leadershipPass(p: Payload) {
  const flagged = await p.find({ collection: 'team', where: { executive: { equals: true } }, limit: 1, depth: 0, overrideAccess: true })
  if (!flagged.docs.length) {
    const ex = await p.find({ collection: 'team', where: { name: { in: EXECUTIVES } }, limit: 10, depth: 0, overrideAccess: true })
    for (const m of ex.docs) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { executive: true } as never })
    if (ex.docs.length) p.logger.info(`copy: ${ex.docs.length} executives flagged`)
  }
  const d = (await p.find({ collection: 'departments', where: { slug: { equals: 'leadership' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!d) return
  const cur = (d.timeline?.phases || []).map((ph: { line?: string | null }) => ph.line || '').join('|')
  const seeded = (d.timeline?.start ?? 0) === 0 && !cur
  const ours = d.timeline?.start === 33.3 && cur !== LEAD_PHASES.join('|') && (!cur || cur.startsWith('Not involved yet.|You meet the leadership team'))
  if (!seeded && !ours) return
  await p.update({ collection: 'departments', id: d.id, overrideAccess: true, data: { timeline: { start: 33.3, end: 101, phases: LEAD_PHASES.map((line) => ({ line })) } } as never })
  p.logger.info('copy: leadership timeline updated')
}

/** Team members moved between departments by Kevin. Applies only while they're still in the old one, so a CMS edit wins. */
const TEAM_MOVES = [{ slug: 'rachel-morin', from: 'finance', to: 'integrations' }] // Dec 2026
async function teamMoves(p: Payload) {
  for (const x of TEAM_MOVES) {
    const m = (await p.find({ collection: 'team', where: { slug: { equals: x.slug } }, limit: 1, depth: 1, overrideAccess: true })).docs[0] as unknown as { id: number; department?: { slug?: string } } | undefined
    const to = (await p.find({ collection: 'departments', where: { slug: { equals: x.to } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (!m || !to || m.department?.slug !== x.from) continue
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { department: to.id } as never })
    p.logger.info(`copy: ${x.slug} moved to ${x.to}`)
  }
}

/**
 * Rachel Morin is an IT Analyst on the IT team, like Alexandra (Kevin, Dec 14). Title, department, hero line and the
 * role half of her bio change together, only while she is still the Compensation Analyst, so CMS edits win. Her
 * background and her own closing paragraph are kept as they were.
 */
async function rachelToIT(p: Payload) {
  const m = (await p.find({ collection: 'team', where: { slug: { equals: 'rachel-morin' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; title?: string | null; line?: string | null; bio?: unknown } | undefined
  const it = (await p.find({ collection: 'departments', where: { slug: { equals: 'it' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!m || !it || m.title !== 'Compensation Analyst') return
  const { prose } = await import('@/lib/invite-review')
  const bio = JSON.stringify(m.bio || '').includes('Rachel Morin, Compensation Analyst, supports') ? prose([
    'Rachel Morin, IT Analyst, supports Alpha’s partners on Alpha’s IT team, working alongside Eric Herrera and Alexandra FitzPatrick.',
    "Prior to joining Alpha, Rachel worked with Azul Cosmetic Surgery under the Aesthetic Partners umbrella, and InBloom Health + Medispa, one of Alpha’s current partners. She holds certifications in multiple coding languages and a Master's degree in Clinical Data Analytics, bringing a strong analytical foundation to her role.",
    'She enjoys understanding the “why” behind problems and takes pride in not just identifying solutions, but building them.',
  ]) : undefined
  await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: {
    title: 'IT Analyst', department: it.id,
    ...(m.line === 'Provider pay and incentives, calculated accurately.' && { line: 'Keeps your practice’s technology running.' }),
    ...(bio && { bio }),
  } as never })
  p.logger.info('copy: Rachel Morin is an IT Analyst')
}

/** Loop member counts from Katie, Dec 2 2026 (Slack). Runs once: skipped as soon as Front desk has a number. */
async function loopCounts(p: Payload) {
  const u = (await p.findGlobal({ slug: 'university', depth: 0, overrideAccess: true })) as unknown as { members?: Record<string, number | null> }
  if (u.members?.frontDesk != null) return
  await p.updateGlobal({ slug: 'university', overrideAccess: true, data: { members: {
    injector: 136, frontDesk: 99, esthie: 61, marketing: 59, manager: 47, wellness: 35, surgery: 33, body: 13,
  } } as never })
  p.logger.info('copy: Loop member counts set')
}

/** Leadership is John, Jeff, Henry, Karin and Andrew (Kevin, Dec 2 2026). Andrew joins the original four once. */
async function andrewExecutive(p: Payload) {
  const flagged = (await p.find({ collection: 'team', where: { executive: { equals: true } }, limit: 20, depth: 0, overrideAccess: true })).docs
  if (flagged.length !== 4 || flagged.some((m) => m.name === 'Andrew Goldfein')) return
  const a = (await p.find({ collection: 'team', where: { name: { equals: 'Andrew Goldfein' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (a) { await p.update({ collection: 'team', id: a.id, overrideAccess: true, data: { executive: true } as never }); p.logger.info('copy: Andrew Goldfein flagged as an executive') }
}

/**
 * John's hero (one-liner, stats) and quote, from Kevin's interview with him (Dec 2026). His words, cleaned of filler:
 *   "they have a CEO that is their biggest champion from the sidelines"
 *   "We have over 70 providers that are Alpha shareholders, never having lost a single Alpha shareholder. Never one."
 *   "I became the manager of that family business 07/02/2018"
 *   "I love aesthetics. I've been here for a long time. I'm gonna continue to be here for a very long time. ... this is home."
 */
const JOHN_HERO = {
  line: 'Every partner’s biggest champion.',
  metrics: [{ value: '70+', label: 'Providers who are Alpha shareholders' }, { value: '0', label: 'Shareholders lost. Never one.' }, { value: '2018', label: 'In aesthetics since' }],
  quote: { text: 'I love aesthetics. I’ve been here for a long time, and I’m going to be here for a very long time. This is home.', source: 'John Wheeler / CEO' },
}
const JOHN_DRAFTS = ['', 'Partner obsession is his top priority, every day.']

/** Re-applies the hero while it still holds an earlier draft; any CMS edit wins. */
async function johnHero(p: Payload) {
  const j = (await p.find({ collection: 'team', where: { name: { equals: 'John Wheeler' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!j || !plain(j.bio).trim() || !JOHN_DRAFTS.includes((j.line || '').trim())) return
  await p.update({ collection: 'team', id: j.id, overrideAccess: true, data: { line: JOHN_HERO.line, metrics: JOHN_HERO.metrics, quote: JOHN_HERO.quote } as never })
  p.logger.info('copy: John Wheeler hero updated from his interview')
}

/** John Wheeler's profile, from his Team Members entry on the current Webflow site (Dec 2 2026). Once, while his bio is empty. */
async function johnProfile(p: Payload) {
  const j = (await p.find({ collection: 'team', where: { name: { equals: 'John Wheeler' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!j || plain(j.bio).trim()) return
  await p.update({ collection: 'team', id: j.id, overrideAccess: true, data: {
    line: JOHN_HERO.line,
    bio: prose([
      'John Wheeler, the Chief Executive Officer of Alpha, is dedicated to partner obsession, making it his top priority and motivation each day. He focuses on ensuring the business operates smoothly and that partners have the best experience possible. In his role, John meets with each partner monthly for a 360-degree check-in, working to build and maintain Alpha’s vibrant culture.',
      'John spent seven years as a pastor before co-founding Esthetics Center, Alpha’s first partner. There he helped build a great team, fostered an exceptional patient experience, and cultivated a positive culture.',
      'He considers leading the team at Alpha Aesthetics Partners one of the greatest honors of his life, and finds it humbling to be at the forefront of such a dedicated and passionate group of partners.',
    ]),
    ownsForYou: [{ item: 'A monthly 360-degree check-in with every partner' }, { item: 'The business running smoothly' }, { item: 'The best partner experience possible' }, { item: 'Alpha’s culture' }],
    metrics: JOHN_HERO.metrics,
    quote: JOHN_HERO.quote,
    background: [{ org: 'Esthetics Center', role: 'Co-founder', years: '' }],
    linkedin: j.linkedin || 'https://www.linkedin.com/in/wheelerjohn/',
    yearbook: { ...(j.yearbook || {}), quote: 'Don’t go where the path may lead, go instead where there is no path… and leave a trail. (Ralph Waldo Emerson)', hometown: 'Red Bluff, CA', coffee: 'Cold brew. The Vanilla Sweet Cream Nitro at Starbucks, if we’re talking Starbucks.', animal: 'Komodo dragon', hobbies: 'Trail running, skiing, the lake, Notre Dame football' },
  } as never })
  p.logger.info('copy: John Wheeler profile filled from the current site')
}

/** John's yearbook card. His profile pass ran before the card existed, so this fills it once, while the quote is empty. */
async function johnYearbook(p: Payload) {
  const j = (await p.find({ collection: 'team', where: { name: { equals: 'John Wheeler' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!j || (j.yearbook?.quote || '').trim()) return
  await p.update({ collection: 'team', id: j.id, overrideAccess: true, data: { yearbook: { ...(j.yearbook || {}), quote: 'Don’t go where the path may lead, go instead where there is no path… and leave a trail. (Ralph Waldo Emerson)', hometown: 'Red Bluff, CA', coffee: 'Cold brew. The Vanilla Sweet Cream Nitro at Starbucks, if we’re talking Starbucks.', animal: 'Komodo dragon', hobbies: 'Trail running, skiing, the lake, Notre Dame football' } } as never })
  p.logger.info('copy: John Wheeler yearbook card filled')
}

/** John's off the clock (Kevin, Dec 18): trail running first, then skiing. Only while the card still has the earlier line. */
async function johnHobbies(p: Payload) {
  const j = (await p.find({ collection: 'team', where: { name: { equals: 'John Wheeler' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
  if (!j || j.yearbook?.hobbies !== 'Skiing, the lake, Notre Dame football') return
  await p.update({ collection: 'team', id: j.id, overrideAccess: true, data: { yearbook: { ...j.yearbook, hobbies: 'Trail running, skiing, the lake, Notre Dame football' } } as never })
  p.logger.info('copy: John Wheeler off the clock updated')
}

/**
 * Lauren and Julia's bios, rewritten from Kevin's description of their roles (Dec 7 2026). Replaces the Webflow bio
 * only while it is empty or still the Webflow text (`was`: its opening words); any CMS edit wins. Prior-experience
 * paragraphs are kept verbatim from Webflow.
 */
const SSO_BIOS: { name: string; was: string[]; bio: string[]; line: string; lineWas?: string[] }[] = [
  { name: 'Lauren Larocca', was: ['Lauren Larocca, Brand Account Manager at Alpha, handles all design-related tasks'], line: 'Every partner’s go-to designer.', lineWas: ['Partner-branded ads, print and social, designed in house.'], bio: [
    'Lauren Larocca is the graphic designer behind Alpha’s partner marketing. Every creative asset a partner needs runs through her, from digital ads and landing pages to print collateral and swag. She handles a wide range of work without letting quality slip, and partners know her for how quickly she responds.',
    'She also carries a rebrand past launch day. Once a new brand goes live, Lauren updates everything it touches, from print collateral to the materials a practice uses every day, so the new identity shows up the same way everywhere.',
    'Lauren previously worked with notable companies such as the Sacramento Kings & Golden 1 Center and Esthetics Center, Alpha\'s first partner. Her experience at Esthetics Center has given her a strong background in supporting a med spa company, enhancing her ability to create targeted and effective designs for all of our partners.',
    'Lauren has several notable achievements in her career. One of her most significant accomplishments is drawing the life-size mural of Kobe and Gigi Bryant that was on display at the Golden 1 Center. This experience showcases her dedication to her craft, which she now brings to her role at Alpha.',
  ] },
  { name: 'Julia Stiger', was: ['Julia Stiger, Content &', 'Julia Stiger oversees Alpha’s social media accounts and manages and produces'], line: 'The editor behind every Alpha channel.', lineWas: ['Alpha’s voice, on every channel and every mic.'], bio: [
    'Julia Stiger curates and manages Alpha’s social media accounts and oversees production of the Alpha podcast network. She decides what goes out, when, and how it fits the story Alpha is telling.',
    'Across the network, she guides each partner’s social media strategy, so their milestones and everyday moments reach the people who matter to them.',
    'Prior to joining Alpha, Julia worked with the Port of San Diego and Children\'s Miracle Network.',
  ] },
]

async function ssoBios(p: Payload) {
  for (const x of SSO_BIOS) {
    const m = (await p.find({ collection: 'team', where: { name: { equals: x.name } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
    if (!m) continue
    const data: Record<string, unknown> = {}
    const now = plain(m.bio).trim()
    if (!now || x.was.some((w) => now.startsWith(w))) data.bio = prose(x.bio)
    const line = (m.line || '').trim()
    if (!line || (x.lineWas || []).includes(line)) data.line = x.line
    if (!Object.keys(data).length) continue
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: data as never })
    p.logger.info(`copy: ${x.name} profile updated`)
  }
}

/**
 * "What people say about them" (Dec 8 2026): kudos from #props and #yass, approved by Kevin. Verbatim, with only the
 * HeyTaco language, emoji and @handles taken out (handles become names; a cut mid-sentence shows as "…").
 * Each line ties to its author's team profile or founder page for the photo. Set once, while a profile has none.
 */
const PRAISE: Record<string, { text: string; member?: string; founder?: string; name?: string; role?: string; source: string }[]> = {
  'John Wheeler': [
    { member: 'Rebekah Brannon', source: '#props, Mar 4 2026', text: 'A partner asked me if I envisioned “this” back at the beginning. And I said - no. I thought we\'d become a corporate beast (in a good way) buttoned up nice and proper. But you have stayed true to yourself, to your vision, and the culture even when others challenged it. As a result we have the most talked about, respected, and LOVED platform.' },
    { member: 'Andrew Goldfein', source: '#props, Mar 4 2026', text: 'The culture and connection last week was so obvious, and it starts with how much you care.' },
    { member: 'Janelle Cordtz', source: '#yass, Jul 7 2026', text: 'Thanks for being an inspiring leader and continuing this culture throughout all of Alpha, John!!' },
    { name: 'Karenda Caron', role: 'Esthetics Center', source: '#yass, Oct 19 2024', text: 'Thank you John for carrying the vision and forging ahead. It’s lonely at the top, but I hope you feel the love, support and community from all of us!' },
    { member: 'Henry Neely', source: '#props, Mar 3 2026', text: 'Proud to work for a leader such as yourself and even prouder to call you a friend.' },
    { member: 'Sarah Kiser', source: '#props, Mar 4 2026', text: '…we are all part of this Alpha family because of YOU. Your leadership is the reason we all come together so seamlessly and the reason we all believe in the vision wholeheartedly.' },
    { member: 'Robyn Palazzolo', source: '#props, Mar 7 2026', text: 'Alpha would not, and could not, be Alpha without you.' },
    { member: 'Katie Gaffney', source: '#props, Mar 4 2026', text: 'I have you to thank for literally changing my LIFE' },
    { founder: 'amanda-holden-md', source: '#yass, Aug 23 2024', text: 'it was a dream night for our team, and our hearts are very full right now.' },
  ],
  // Dec 8 2026: the rest of the team, from #props and #yass (Kevin: publish)
  "Andrea Beck": [
    { member: "Rebekah Brannon", source: "#props, Jun 25 2026", text: "Andrea Beck is an incredibly talented, funny, and collaborative servant leader. She gets right in the thick of it with us and leads from the front supporting each of us along the way." },
    { member: "John Wheeler", source: "#props, Jul 20 2026", text: "Andrea, having you join us and lead our marketing function has been a game changer. THANK YOU for the care and the leadership you bring to our team -- and how much you've done to galvanize the team." },
    { member: "Robyn Palazzolo", source: "#props, Nov 24 2026", text: "Your ability to embrace their creative energy, bring it all together, and roll up your sleeves right alongside them when needed is a special kind of leadership and heart." },
  ],
  "Jeff Peel": [
    { member: "Lauren Larocca", source: "#props, Aug 18 2026", text: "So appreciate all you've done for Alpha since joining! Seriously, nothing gets past you!" },
    { member: "Jill Myrick", source: "#props, Aug 18 2026", text: "Thank you for your leadership and taking Alpha to the next level and beyond. What a difference a year has made!" },
    { member: "Kevin Balzer", source: "#props, Aug 18 2026", text: "Just 1 year? Feels like you have been here since the beginning. So grateful for your leadership!" },
  ],
  "Henry Neely": [
    { member: "Andrew Goldfein", source: "#props, Mar 24 2026", text: "You always find the time to support your team and jump on any fires that pop up. Appreciate you." },
    { member: "Katie Gaffney", source: "#props, Jun 3 2026", text: "Thank you for all that you do Henry! Appreciate you and everything you do for Alpha!" },
    { member: "Kevin Balzer", source: "#props, Jun 2 2026", text: "So grateful for your thoughtfulness and leadership!!!" },
  ],
  "Karin Durham": [
    { member: "Tyler Stewart", source: "#props, Sep 10 2026", text: "You are Alpha's steady hand, thank you for navigating some of the most difficult situations and conversations in this company day after day with foresight, empathy and wisdom." },
    { member: "Jeff Peel", source: "#props, Sep 8 2026", text: "I always appreciate how you take the hardest people problems, protect the people in them, and come back with a thoughtful plan every time." },
    { member: "Andrea Beck", source: "#props, Sep 5 2026", text: "I appreciate your wise counsel, your bright spirit, and your fun company!" },
  ],
  "Andrew Goldfein": [
    { member: "Preston Chakara", source: "#props, Oct 26 2026", text: "Truly appreciate the way you lead this team by example and empower us to achieve our goals on a daily basis. You are an inspiration to myself and the rest of Alpha man!" },
  ],
  "Tyler Stewart": [
    { member: "Jeff Peel", source: "#props, Nov 2 2026", text: "The energy, enthusiasm and connection you bring to partnership sets the tone across Alpha. You are a real one, partner." },
    { member: "Katie Gaffney", source: "#props, Nov 3 2025", text: "Your kindness, thoughtfulness, and steady leadership make such an impact every day. Thank you for all you do to grow and care for our partners and team." },
    { member: "Rachel Morin", source: "#props, Nov 2 2026", text: "Thank you so so much for all the positivity and energy you bring to everything you do!!" },
  ],
  "Eric Redd": [
    { member: "Henry Neely", source: "#props, Aug 30 2026", text: "Thanks for everything you bring to Alpha, our team, and selfishly me. You're a fantastic employee but even better person!" },
    { member: "Jeff Peel", source: "#props, Oct 11 2026", text: "Amazing partnership across IT and Finance. Thank you both for solving the hard/challenging/fun problems!" },
  ],
  "Jelicia Acevedo Alequin": [
    { member: "Kristina Williams", source: "#props, Sep 2 2026", text: "Thank you for always being SO QUICK to reply to my requests. I can't begin to tell you how helpful that is when I'm in the thick of something!!" },
  ],
  "Bear Beltz": [
    { member: "John Wheeler", source: "#props, Oct 10 2025", text: "You, sir, are a true gem! So absolutely blessed to have you on our team and the mystique — with the gravitas that you bring!" },
    { member: "Lydia Williams", source: "#props, Oct 14 2026", text: "thank you for your kindness and always making me laugh." },
  ],
  "Morgan Coffey": [
    { member: "Robyn Palazzolo", source: "#props, Oct 11 2026", text: "You are such a beautiful example of a strong, hardworking woman who leads with both kindness and grace!" },
    { member: "Karlee Fleury", source: "#props, Oct 1 2026", text: "You are so kind, thoughtful and always full of joy." },
    { member: "Rebekah Brannon", source: "#props, Oct 16 2026", text: "Thank you for your commitment to this team, and to our partners." },
  ],
  "Karlee Fleury": [
    { member: "Matthew Feldman", source: "#props, Nov 18 2026", text: "Karlee Fleury is amazing to work with, thankful to have her on the team" },
    { member: "Katie Gaffney", source: "#props, May 27 2026", text: "…one of the sweetest, nicest, hard-working people on the planet" },
  ],
  "Eric Dixit": [
    { member: "Jeff Peel", source: "#props, Oct 9 2026", text: "Always appreciate your insights, partnership and willingness to roll up your sleeves." },
    { member: "Tyler Stewart", source: "#props, Oct 27 2026", text: "You break the mold, appreciate the steadiness and expertise you bring to your role each and every day!" },
    { member: "Kristina Williams", source: "#props, Oct 9 2026", text: "Thank you for being our behind the scenes army Swiss knife Eric! Lucky to have you on the team!" },
  ],
  "Jessica York": [
    { member: "Jeff Peel", source: "#props, May 28 2026", text: "It was great to see the culture you have built centered around collaboration and team work, most notably with our Boston partners." },
    { member: "John Wheeler", source: "#props, Jul 16 2026", text: "Thank you for your commitment to our partners and our team— can't believe you've only been here a bit over a year— you have left a HUGE mark in that time!!" },
    { member: "Janelle Cordtz", source: "#props, Dec 7 2026", text: "Your relentless follow up was much appreciated" },
  ],
  "Rachel Morin": [
    { member: "Janelle Cordtz", source: "#props, Nov 17 2026", text: "I talked to Chelsea today and the team had so many positive things to say about you. Thank you for all of the support and the care you take with our partners." },
    { member: "Janelle Cordtz", source: "#props, Nov 19 2026", text: "I really appreciate the care, responsiveness, and teamwork that went into this week. Thank you for making the transition feel easy and for making sure our teams felt supported every step of the way!" },
  ],
  "Alexandra FitzPatrick": [
    { member: "Janelle Cordtz", source: "#props, Nov 19 2026", text: "I really appreciate the care, responsiveness, and teamwork that went into this week. Thank you for making the transition feel easy and for making sure our teams felt supported every step of the way!" },
    { member: "Janelle Cordtz", source: "#props, Nov 25 2026", text: "Alexandra FitzPatrick bringing that BDE (Big Decoda Energy)" },
  ],
  "Kristina Williams": [
    { member: "Robyn Palazzolo", source: "#props, Dec 6 2026", text: "I’m so grateful for your leadership, support, and guidance. Thank you for giving me the space to live in my highly detailed, deeply itemized, process-loving world and allowing me to flourish in the fertile soil of project management!" },
  ],
  "Janelle Cordtz": [
    { member: "Robyn Palazzolo", source: "#props, Dec 7 2026", text: "The way your team absolutely fawns over you speaks volumes about the leader you are and the culture you’ve continued to cultivate" },
    { member: "Rebekah Brannon", source: "#props, Dec 7 2026", text: "Thank you for stepping in when they needed it and for all you do to support and elevate that team!! It is clear you have earned their respect and it is all well deserved!!" },
  ],
  "Katie Gaffney": [
    { member: "Kristina Williams", source: "#props, Dec 2 2026", text: "Thank you thank you thank you to Katie Gaffney for her impeccable attention to detail and saving me (hopefully) some potential chaos!!!! Appreciate you!!" },
    { member: "Sarah Kiser", source: "#props, Nov 20 2026", text: "Thank you for your hard work, dedication, long hours, and unlimited positivity in spite of the 37 hours per day you work!" },
  ],
  "Robyn Palazzolo": [
    { member: "Rebekah Brannon", source: "#props, Nov 24 2026", text: "what would I do without you. I am grateful for you every day. Only thing that trumps my gratitude is my pride! Thank you for being my right bicep, my thinking cap, and my comedic relief just when I need it!" },
    { member: "Kristina Williams", source: "#props, Oct 22 2026", text: "For always finding a way to handle partner stressors with humor, patience, and a positive attitude!" },
  ],
  "Sarah Kiser": [
    { member: "Jeff Peel", source: "#props, Nov 9 2026", text: "I always appreciate how you support your teammates across all functions and lift everyone up. Beyond that you are also wicked sharp, quick to support and brilliant with the follow up game." },
    { member: "Jill Myrick", source: "#props, Nov 13 2026", text: "Seriously, every single day I think of how grateful I am to get to work with you. You are beyond a rock star and we would be lost without you." },
    { member: "Jamie Covey", source: "#props, Nov 30 2026", text: "You make MEC so much easier and what’s even more mind blowing is how seamless and effortless you make it look" },
  ],
  "Rebekah Brannon": [
    { member: "Riley Haydock", source: "#props, Dec 1 2026", text: "You inspire me to be better every day and you CHAMPION what it means to be a part of alpha." },
    { member: "Robyn Palazzolo", source: "#props, Dec 5 2026", text: "Thank you for continuously lifting us up, empowering us to be our best" },
    { member: "Riley Haydock", source: "#props, Nov 19 2026", text: "You have a way with words and navigating difficult conversations." },
  ],
  "Riley Haydock": [
    { member: "Andrea Beck", source: "#props, Nov 25 2026", text: "Way to hop back into leading monthly G&M calls with our partners!  There’s a lot of material to cover in those, and you’ve been steering those convos well." },
    { member: "Janelle Cordtz", source: "#props, Dec 1 2026", text: "You have been killing it since you've been back and I am super appreciative on the quick, detailed communication." },
  ],
  "Lydia Williams": [
    { member: "Riley Haydock", source: "#props, Dec 3 2026", text: "You are smart, kind, thoughtful, and always willing to give a helping hand." },
    { member: "Kristina Williams", source: "#props, Dec 3 2026", text: "We couldn’t function as an Alpha unit without everything you do behind the scenes!" },
    { member: "Eric Dixit", source: "#props, Dec 3 2026", text: "Thanks for always stepping up, running with whatever gets thrown your way, and being such an important part of our mighty FP&A team." },
  ],
  "Matthew Feldman": [
    { member: "Riley Haydock", source: "#props, Dec 4 2026", text: "Thank you for getting our lists pulled to help our clinics get a push this holiday season!" },
    { member: "Jessica York", source: "#props, Nov 20 2026", text: "Your attention to detail ensures our team is paid accurately and on time, and it is truly appreciated!" },
  ],
  "Michelle Ruffin": [
    { member: "Jessica York", source: "#props, Nov 20 2026", text: "Your attention to detail ensures our team is paid accurately and on time, and it is truly appreciated!" },
  ],
  "Mitchell Outka": [
    { member: "Andrea Beck", source: "#props, Nov 24 2026", text: "…thank you for the continued tremendous investment of time and effort into getting Decoda CRM to where it needs to be in order to confidently deploy this with our partners." },
    { member: "Kristina Williams", source: "#yass, Nov 26 2024", text: "Loved listening to Mitchell Outka and John Wheeler talk about digital marketing strategies on The Great Friends Podcast!" },
  ],
  "Lauren Larocca": [
    { member: "Rebekah Brannon", source: "#props, May 14 2026", text: "serious beast mode knocking out all the projects in queue - I want to be you when I grow up!" },
    { member: "Andrea Beck", source: "#props, Nov 24 2026", text: "Alpha is so lucky to have such a talented bench of creators who are also so fun to work with." },
  ],
  "Julia Stiger": [
    { member: "Rebekah Brannon", source: "#props, Nov 24 2026", text: "Thank you for tagging in after hours to help me get a project over the finish line! I appreciate you mucho mucho!" },
    { member: "Andrea Beck", source: "#props, Nov 24 2026", text: "Alpha is so lucky to have such a talented bench of creators who are also so fun to work with." },
  ],
  "Kevin Balzer": [
    { member: "Jill Myrick", source: "#props, Mar 2 2026", text: "It's mind-blowing the level of talent you possess and share with us all. I can't put it into words, but just know that we are so lucky to have you behind the scenes designing and delivering the beauty of Alpha in every way imaginable." },
    { member: "Tyler Stewart", source: "#props, Sep 24 2026", text: "Kevin, the Alpha Access video was SO GOOD!!! Thank you for going above and beyond per usual to create something so true to Alpha and our mission." },
    { member: "Jill Myrick", source: "#props, Mar 25 2026", text: "Your talents go so far beyond just creating a website, you bring the Alpha universe vision to life for everyone to see." },
  ],
}

/** People who have left Alpha: hidden from the site (live off), record kept. Kevin, Dec 8 2026; Andrea Dec 26. */
const DEPARTED = ['Katie Blaschak', 'Andrea Beck']
/** Titles as they are in Slack (Kevin, Dec 8 2026: Slack is right). Changed only while the site still shows the old one. */
const TITLES: Record<string, [string, string]> = {
  'Karin Durham': ['CHRO', 'Chief People Officer'],
  'Karlee Fleury': ['Senior HR Specialist', 'HR Integrations Specialist'],
  'Lydia Williams': ['FP&A Analyst', 'Financial Analyst'],
  'Lauren Larocca': ['Brand Account Manager', 'Graphic Designer & LinkedIn Manager'],
  'Andrea Beck': ['CMO', 'Fractional CMO'],
  'Kristina Williams': ['Senior Director of Integrations & Project Management', 'Sr. Director of Project Management & Integration'],
}
async function slackTitles(p: Payload) {
  const team = (await p.find({ collection: 'team', where: { name: { in: Object.keys(TITLES) } }, limit: 50, depth: 0, overrideAccess: true })).docs as unknown as { id: number; name: string; title?: string | null }[]
  for (const m of team) {
    const [was, now] = TITLES[m.name]
    if ((m.title || '').trim() === was) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { title: now } as never })
  }
}

async function departed(p: Payload) {
  await p.update({ collection: 'team', where: { and: [{ name: { in: DEPARTED } }, { live: { equals: true } }] }, overrideAccess: true, data: { live: false } as never })
}

async function teamPraise(p: Payload) {
  const team = (await p.find({ collection: 'team', limit: 500, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string; praise?: unknown[] | null }[]
  for (const [name, list] of Object.entries(PRAISE)) {
    const m = team.find((t) => t.name === name)
    if (!m || (m.praise || []).length) continue
    const praise = []
    for (const x of list) {
      const member = x.member ? team.find((t) => t.name === x.member)?.id : undefined
      const founder = x.founder ? (await p.find({ collection: 'founders', where: { slug: { equals: x.founder } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]?.id : undefined
      praise.push({ text: x.text, member, founder, name: member || founder ? undefined : x.name || x.member, role: x.role, source: x.source })
    }
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { praise } as never })
    p.logger.info(`copy: what people say about ${name} (${praise.length})`)
  }
}

/**
 * Tanya Lawson and Michelle Doran, Dec 29 2026: lines from the full interviews (the old Inbloom transcript stopped at 24 minutes).
 * Each swap runs only while the exact words it replaces are still there, so CMS edits win. Production only: a preview shares the live database.
 */
const INTERVIEW_SWAPS: { brand?: number; founder?: string; field: 'practice' | 'why' | 'bio'; was: string; now: string }[] = [
  // inbloom 21:29 (the name), 22:52, 39:35
  { brand: 11, field: 'practice',
    was: 'The team is young, calm and close. Dr. Lawson wants everyone on it to feel supported and to grow, and she runs Inbloom as a place of community instead of competition, for patients and staff alike. Even the colors and decor were chosen to feel positive and hopeful.',
    now: 'The name is about people becoming the best they can be, “almost like blossoming into that beautiful flower,” and Dr. Lawson means her team as much as her patients. The team is young, calm and close, and she runs Inbloom as a place of community instead of competition. Patients, she says, “can also sense that difference as soon as they walk through the door.”' },
  // inbloom 31:22
  { brand: 11, field: 'why',
    was: 'Her team, her name on the door and her Londonderry office stayed.',
    now: 'She told her team the opportunities would “far exceed anything that I can provide as an individual.” Her team, her name on the door and her Londonderry office stayed.' },
  // inbloom 24:19
  { founder: 'dr-tanya-lawson', field: 'bio',
    was: "She built a community the same way, through the local moms' club and volunteer work.",
    now: "She built a community the same way, through the local moms' club and volunteer work. Then she started New Hampshire's medical aesthetics association, where she serves as president. Her reason: “We want our patients to be safe.”" },
  // rne2 15:38
  { brand: 8, field: 'practice',
    was: "Michelle calls the team the practice's secret sauce, because they're all great with people.",
    now: 'In Michelle\'s words, “We know our patients by name. We celebrate with them. We cry with them.”' },
  // rne2 17:33 to 18:07; the cut line repeated the headline above it
  { brand: 8, field: 'why',
    was: "She didn't want to wait: “Partnership and collaboration is important to growth and to provide opportunity for our team members, and I didn't wanna wait on that.”",
    now: "She didn't want to wait. “I don't feel like I'm losing necessarily control over my practice,” she says. “I feel like I'm gaining a really elite team.”" },
]
const INTERVIEW_QUOTES = [
  { founder: 'dr-tanya-lawson', was: "I also didn't realize your credit score doesn't follow you when you move countries.",
    now: { text: 'We want them to have the best care, and we wanna set the standard in the state.', source: 'Dr. Tanya Lawson, founder interview (inbloom) 00:24:59' } },
]
const INTERVIEW_TRAITS = [
  // inbloom 11:17
  { founder: 'dr-tanya-lawson', was: 'Never giving up. Right? You have obstacles. Life is obstacles.', now: { line: "It's not it can't be done. It's how can it be done?" } },
  // rne2 18:07, the end of a longer sentence
  { founder: 'michelle-doran', was: "I think it's that we're down to earth.", now: { label: 'Raise the bar', line: 'I can really continue to raise the bar with our clinical team.' } },
]
export async function interviewSwaps(p: Payload) {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return
  let n = 0
  const one = async (collection: 'brands' | 'founders', where: Record<string, unknown>) =>
    (await p.find({ collection, where: where as never, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined // eslint-disable-line @typescript-eslint/no-explicit-any
  for (const x of INTERVIEW_SWAPS) {
    const collection = x.brand ? 'brands' : 'founders'
    const d = await one(collection, x.brand ? { ptr: { equals: x.brand } } : { slug: { equals: x.founder } })
    const old = d ? plain(x.field === 'bio' ? d.bio : d[x.field]?.body) : ''
    if (!d || !old.includes(x.was) || old.includes(x.now)) continue // some swaps keep the old line and add to it: never twice
    const body = prose(old.replace(x.was, () => x.now).split('\n'))
    await p.update({ collection, id: d.id, overrideAccess: true, data: (x.field === 'bio' ? { bio: body } : { [x.field]: { ...d[x.field], body } }) as never })
    n++
  }
  for (const x of INTERVIEW_QUOTES) {
    const d = await one('founders', { slug: { equals: x.founder } })
    if (!d?.quotes?.some((q: { text?: string }) => q.text === x.was)) continue
    await p.update({ collection: 'founders', id: d.id, overrideAccess: true, data: { quotes: d.quotes.map((q: { text?: string }) => (q.text === x.was ? { ...q, ...x.now } : q)) } as never })
    n++
  }
  for (const x of INTERVIEW_TRAITS) {
    const d = await one('founders', { slug: { equals: x.founder } })
    if (!d?.traits?.some((r: { line?: string }) => r.line === x.was)) continue
    await p.update({ collection: 'founders', id: d.id, overrideAccess: true, data: { traits: d.traits.map((r: { line?: string }) => (r.line === x.was ? { ...r, ...x.now } : r)) } as never })
    n++
  }
  if (n) p.logger.info(`copy: ${n} interview lines for Inbloom, RNE, Dr. Lawson and Michelle Doran`)
}

export async function applyCopyPasses(p: Payload) {
  await slackTitles(p).catch((e) => p.logger.warn(`copy: titles failed (${(e as Error).message})`))
  await departed(p).catch((e) => p.logger.warn(`copy: departed failed (${(e as Error).message})`))
  await teamPraise(p).catch((e) => p.logger.warn(`copy: team praise failed (${(e as Error).message})`))
  await ssoBios(p).catch((e) => p.logger.warn(`copy: SSO bios failed (${(e as Error).message})`))
  await andrewExecutive(p).catch((e) => p.logger.warn(`copy: Andrew executive failed (${(e as Error).message})`))
  await johnProfile(p).catch((e) => p.logger.warn(`copy: John profile failed (${(e as Error).message})`))
  await johnHero(p).catch((e) => p.logger.warn(`copy: John hero failed (${(e as Error).message})`))
  await johnYearbook(p).catch((e) => p.logger.warn(`copy: John yearbook failed (${(e as Error).message})`))

  await johnHobbies(p).catch((e) => p.logger.warn(`copy: John hobbies failed (${(e as Error).message})`))
  await loopCounts(p).catch((e) => p.logger.warn(`copy: Loop counts failed (${(e as Error).message})`))
  await deptPasses(p).catch((e) => p.logger.warn(`copy: department pass failed (${(e as Error).message})`))
  await teamMoves(p).catch((e) => p.logger.warn(`copy: team moves failed (${(e as Error).message})`))
  await rachelToIT(p).catch((e) => p.logger.warn(`copy: Rachel Morin to IT failed (${(e as Error).message})`))
  await leadershipPass(p).catch((e) => p.logger.warn(`copy: leadership pass failed (${(e as Error).message})`))
  await refinedYears(p)
  await refinedWhyV3(p)
  await lcmFounders(p)
  await williamsPlaces(p)
  await atamPlaces(p)
  await rnePlaces(p)
  await rneNoCoFounderName(p)
  await dontagePlaces(p)
  await camiPass(p)
  await inbloomPlaces(p)
  await mintPlaces(p)
  await privePlaces(p)
  await lexrxPlaces(p)
  await prevaPlaces(p)
  for (const pass of PASSES) {
    const b = (await p.find({ collection: 'brands', where: { ptr: { equals: pass.ptr } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as Record<string, any> | undefined
    if (!b || b.practice?.headline !== pass.was) continue
    const x = pass.brand as Record<string, any>
    await p.update({ collection: 'brands', id: b.id, overrideAccess: true, data: {
      ...x,
      practice: { ...(b.practice || {}), ...(x.practice || {}) },
      why: { ...(b.why || {}), ...(x.why || {}) },
    } as never })
    if (pass.founder) {
      const f = (await p.find({ collection: 'founders', where: { name: { equals: pass.founder.name } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
      if (f && plain(f.bio).includes(pass.founder.wasIncludes)) await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { bio: prose(pass.founder.bio) } })
    }
    p.logger.info(`copy: PTR ${pass.ptr} updated`)
  }
  await interviewSwaps(p).catch((e) => p.logger.warn(`copy: interview lines failed (${(e as Error).message})`))
}
