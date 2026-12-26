// @ts-nocheck
/* Generated from design/boards/Profile.dc.html by tools/port/port_pages.py. */
import { DCLogic } from '@/lib/dc'
import { FIT } from '@/lib/content/fit'

export class ProfileEngine extends DCLogic {
  componentDidMount() { this.tall = typeof window !== 'undefined' && window.innerHeight > 1800; this.setState({ g: 0 }); }
  componentWillUnmount() { if (this.io) this.io.disconnect(); if (this.flRo) this.flRo.disconnect(); }
  st() { return this.state || {}; }

  /* CMS: Team Member items, filtered to one Department for the hero slider */
  data() { return this.props.data; }

  
  renderVals() {
    const D = this.data(), s = this.st(), set = (o) => this.setState(o);
    const N = D.team.length, i = s.i == null ? (D.start || 0) : s.i, p = D.team[i], dept = D.depts.find((x) => x.slug === p.dept);
    const go = (j, dir) => { j = (j + N) % N; if (j === i) return; set({ i: j, dx: dir * 60, g: (s.g || 0) + 1, focus: null, qi: 0, attr: null, fitOpen: null }); if (typeof history !== 'undefined' && D.team[j].href) history.replaceState(history.state, '', D.team[j].href); };
    const g = (s.g || 0) % 2 ? ' gA' : ' gB', anim = s.g ? g : '';
    const focus = s.focus || p.dept, fd = D.depts.find((x) => x.slug === focus), ROW = 56;
    const keys = ['Start → LOI', 'LOI → Closed', 'Closed → Integrated', 'Ongoing'];
    const qi = p.quotes.length ? (s.qi || 0) % p.quotes.length : 0, q = p.quotes[qi] || { q: '', who: '', role: '' };
    const flt = s.flt || 'all', dn = (k) => (D.depts.find((x) => x.slug === k) || { name: k === 'lead' ? 'Leadership' : k }).name;
    const ai = s.attr == null ? -1 : s.attr;
    if (!dept) return {};
    const ev = D.everyone.filter((o) => FIT.skip.indexOf(o.slug) < 0).map((o) => FIT.exec.indexOf(o.slug) >= 0 ? Object.assign({}, o, { dept: 'leadership' }) : o), byD = (d) => ev.filter((o) => o.dept === d);
    const myDept = FIT.exec.indexOf(p.slug) >= 0 ? 'leadership' : p.dept;
    const teamOf = (d) => { const l = ev.find((o) => o.slug === FIT.leads[d]); return l ? [l].concat(byD(d).filter((o) => o !== l)) : byD(d); };
    const me = ev.find((o) => o.slug === p.slug) || { first: p.first, last: p.last, img: p.head, init: p.init, slug: p.slug };
    const fo = s.fitOpen || {}, face = (o) => ({ img: o.img || '', iOnly: o.img ? '' : (o.init || '') });
    const lane = (l) => {
      if (l.end) return { end: true, cls: 'fl_lane is-end', big: '', bigInit: '', hasTag: false, tag: '', role: l.role, who: l.who || '', hasTeam: false, team: [], more: '', act: l.act };
      const on = l.d === myDept, ps = on ? [me].concat(teamOf(l.d).filter((o) => o.slug !== p.slug)) : teamOf(l.d), lead = ps[0] || {};
      return { end: false, cls: 'fl_lane' + (on ? ' is-on' : ''), big: lead.img || '', bigInit: lead.img ? '' : (lead.init || ''), hasTag: on, tag: p.first, role: l.role,
        who: on ? me.first + ' ' + me.last + (ps.length > 1 ? ' + ' + (ps.length - 1) : '') : lead.first ? (lead.slug === FIT.leads[l.d] ? 'Led by ' + lead.first + ' ' + lead.last : lead.first + ' ' + lead.last + (ps.length > 1 ? ' + ' + (ps.length - 1) : '')) : '',
        hasTeam: ps.length > 1, team: ps.slice(1, 6).map(face), more: ps.length > 6 ? '+' + (ps.length - 6) : '', act: on ? (p.fitLine || p.line || l.act) : l.act };
    };
    const stage = (k, lanes, base, rail, from) => {
      const mine = lanes.some((l) => l.d === myDept), open = fo[k] == null ? mine : fo[k], one = lanes.length === 1, end = one && !!lanes[0].end;
      const faces = end ? [] : one ? (lanes[0].d === myDept ? [me].concat(teamOf(lanes[0].d).filter((o) => o.slug !== p.slug)) : teamOf(lanes[0].d)).slice(0, 4).map(face) : lanes.map((l) => face(teamOf(l.d)[0] || {}));
      return { k: rail ? 'Always on · ' + from + ' → ' + FIT.steps[FIT.steps.length - 1].k : k + (base ? ' · ' + base : ''), ml: rail ? ((s.railX || {})[k] || 0) : 0, cls: (rail ? 'fl_st fl_rail' : 'fl_st') + (open ? ' is-open' : '') + (mine ? ' is-mine' : ''), open: open ? 'true' : 'false', sign: open ? '−' : '+',
        isEnd: end, faces, role: lanes.map((l) => l.role).join(' / '), hasTag: mine && !open, tag: p.first, lanes: lanes.map(lane), go: () => set({ fitOpen: Object.assign({}, fo, { [k]: !open }) }) };
    };
    const fitSteps = FIT.steps.map((st) => stage(st.k, st.lanes, st.label, false)), fitRails = FIT.rails.map((r) => stage('r-' + r.d, [r], '', true, r.from || FIT.steps[0].k));
    const fitAllOpen = fitSteps.every((x) => x.open === 'true');
    return {
      p: Object.assign({}, p, { noImg: !p.img }), deptName: dept ? dept.name : '', deptHref: D.deptHref,
      hasAttrs: p.attrs.length > 0, hasRecord: p.before.length > 0 || p.work.length > 0, hasWork: p.work.length > 0, hasQuotes: p.quotes.length > 0, hasYb: !!p.yb,
      heroH: this.tall ? '820px' : 'calc(100svh - 92px)',
      count: String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0'),
      roster: D.team.map((t, j) => ({ init: t.init || '+', head: t.head || '', name: t.first + ' ' + t.last, cls: 'rf' + (j === i ? ' is-on' : ''), cur: j === i ? 'true' : 'false', go: () => go(j, j > i ? 1 : -1) })),
      figCls: 'ph_fig' + anim, txtCls: 'ph_txt' + anim, dx: s.dx || 0,
      next: () => go(i + 1, 1), prev: () => go(i - 1, -1),
      askHref: '/talk?ask=' + encodeURIComponent(p.first + ' ' + p.last),
      nextName: D.team[(i + 1) % N].first + ' ' + D.team[(i + 1) % N].last, prevName: D.team[(i - 1 + N) % N].first,
      heroKey: (e) => { if (e.key === 'ArrowRight') go(i + 1, 1); if (e.key === 'ArrowLeft') go(i - 1, -1); },
      attrs: p.attrs.map((a, j) => ({ t: a.t, cls: 'attr' + (j === ai ? ' is-on' : ''), go: () => set({ attr: j === ai ? null : j }) })),
      attrLine: ai >= 0 ? p.attrs[ai].d : 'Tap a word to see who said it.',
      marks: D.marks, tlH: D.depts.length * ROW - 10, tlCls: 'tl' + (s.tlOn ? ' is-on' : ''),
      bars: D.depts.map((x, k) => ({ name: x.name, l: x.l, w: Math.min(x.r, 101) - x.l, top: k * ROW, delay: 120 + k * 120,
        cls: 'tlb' + (x.slug === 'leadership' ? ' lead' : '') + (x.r > 100 ? ' ongoing' : '') + (x.slug === p.dept ? ' home' : '') + (x.slug === focus ? ' is-on' : ''), on: x.slug === focus ? 'true' : 'false',
        faces: x.faces || [], go: () => set({ focus: x.slug }) })),
      setTl: (el) => { if (!el || this.io || typeof IntersectionObserver === 'undefined') return; this.io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { set({ tlOn: true }); this.io.disconnect(); } }, { threshold: .2 }); this.io.observe(el); },
      phases: fd.ph.map((t, k) => ({ k: keys[k], t, cls: 'ph4' + (t.indexOf('Not involved') === 0 ? '' : ' live') })),
      focusName: fd.name, notHome: focus !== p.dept, resetFocus: () => set({ focus: null }),
      q: Object.assign({ init: '' }, q), qCount: String(qi + 1).padStart(2, '0') + ' / ' + String(p.quotes.length).padStart(2, '0'), qNavCls: 'say_nav mono' + (p.quotes.length > 1 ? '' : ' is-one'),
      qNext: () => set({ qi: qi + 1 }), qPrev: () => set({ qi: qi - 1 + p.quotes.length }),
      hasPods: p.pods.length > 0,
      hasFit: FIT.steps.concat([{ lanes: FIT.rails }]).some((st) => st.lanes.some((l) => l.d === myDept)), fitH: FIT.h, fitSteps, fitRails,
      fitB: { people: ev.map((o) => ({ slug: o.slug, name: o.first + ' ' + o.last, img: o.img || '', init: o.init || '', dept: o.dept, href: o.href })), focus: p.slug, floors: FIT.floors, partners: D.partners || 0 },
      fitLede: FIT.rails.some((r) => r.d === myDept) ? 'Partners rarely see ' + p.first + '. ' + p.first + ' is under every step of it anyway.' : 'Partners rarely see this desk. They see what comes out of it.',
      // rails start under their first step: measure where that column sits (columns grow as stages open)
      setFlRow: (el) => { if (!el || this.flRow === el || typeof ResizeObserver === 'undefined') return; this.flRow = el; if (this.flRo) this.flRo.disconnect();
        const measure = () => { const r0 = el.getBoundingClientRect(), row = getComputedStyle(el).flexDirection === 'row', x = {}; FIT.rails.forEach((r) => { const i = FIT.steps.findIndex((st) => st.k === r.from), c = el.children[i]; x['r-' + r.d] = row && c && i > 0 ? Math.round(c.getBoundingClientRect().left - r0.left + el.scrollLeft) : 0; }); const old = this.st().railX || {}; if (Object.keys(x).some((k) => x[k] !== old[k])) this.setState({ railX: x }); };
        this.flRo = new ResizeObserver(measure); this.flRo.observe(el); Array.from(el.children).forEach((c) => this.flRo.observe(c)); measure(); },
      fitAllT: fitAllOpen ? 'Close all' : 'Open all', fitAll: () => { const o = {}; FIT.steps.forEach((st) => { o[st.k] = !fitAllOpen; }); set({ fitOpen: Object.assign({}, fo, o) }); },
      filters: ['all', p.dept].concat(D.depts.map((x) => x.slug)).filter((v, k, a) => a.indexOf(v) === k && (v === 'all' || D.everyone.some((o) => o.dept === v))).map((f) => ({ t: f === 'all' ? 'Everyone' : dn(f), cls: 'flt' + (flt === f ? ' is-on' : ''), go: () => set({ flt: f }) })),
      others: D.everyone.filter((o) => o.slug !== p.slug && (flt === 'all' || o.dept === flt)).map((o) => ({ name: o.first + ' ' + o.last, init: o.init, iOnly: o.img ? '' : o.init, img: o.img, href: o.href, title: o.title, dept: dn(o.dept),
        go: () => { const j = D.team.indexOf(o); if (j >= 0) { go(j, j > i ? 1 : -1); if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' }); } } }))
    };
  }
}
