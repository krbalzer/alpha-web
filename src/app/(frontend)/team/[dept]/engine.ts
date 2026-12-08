// @ts-nocheck
/* Generated from design/boards/Dept.dc.html by tools/port/port_pages.py. */
import { DCLogic } from '@/lib/dc'

export class DeptEngine extends DCLogic {
  componentWillUnmount() { if (this.io) this.io.disconnect(); }
  st() { return this.state || {}; }

  /* CMS: Department item. The timeline module reads every Department. */
  data() { return this.props.data; }

  
  send(kind, answers, ids, done) {
    const v = {}; ids.forEach((id) => { const el = document.getElementById(id); v[id] = el ? el.value.trim() : ''; });
    const email = v['f-email'] || v['o-e'];
    if (!email || !/.+@.+\..+/.test(email)) { this.setState({ err: 'Add an email so we can reply.' }); return; }
    this.setState({ busy: true, err: '' });
    fetch('/talk/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, answers, fields: v, page: location.pathname }) })
      .then((r) => { if (!r.ok) throw new Error(); this.setState({ busy: false }); done(); })
      .catch(() => this.setState({ busy: false, err: 'That did not send. Please try again.' }));
  }
  renderVals() {
    const D = this.data(), s = this.st(), set = (o) => this.setState(o), d = D.d;
    const focus = s.focus || d.slug, fd = D.depts.find((x) => x.slug === focus);
    const ROW = 56, on = !!s.tlOn;
    const bars = D.depts.map((x, i) => ({ name: x.name, l: x.l, w: Math.min(x.r, 101) - x.l, top: i * ROW, delay: 120 + i * 120,
      cls: 'tlb' + (x.slug === 'leadership' ? ' lead' : '') + (x.r > 100 ? ' ongoing' : '') + (x.slug === d.slug ? ' home' : '') + (x.slug === focus ? ' is-on' : ''), on: x.slug === focus ? 'true' : 'false',
      faces: x.faces || [], go: () => set({ focus: x.slug }) }));
    const keys = ['Start → LOI', 'LOI → Closed', 'Closed → Integrated', 'Ongoing'];
    const sel = D.partners[s.sel == null ? 1 : s.sel] || ['', '', 'k'], after = s.ba !== 'before';
    const stat = { r: 'Relaunched', p: 'In production', k: 'Brand kept' };
    const qs = s.q ?? 0, ans = s.ans || {}, isDone = qs > D.Q.length, isContact = qs === D.Q.length, qq = D.Q[Math.min(qs, D.Q.length - 1)];
    const answered = isContact || !!String(ans[qq.key] || '').trim();
    const DIAL = ['Hands-on', 'Shared', 'Hands-off'], WHO = { you: 'You lead', both: 'Together', us: 'We lead' }, mode = s.mode ?? 1;
    return {
      hasPlate: d.plate.length > 0, hasScope: d.scope.length > 0 || !!d.dial, hasDial: !!d.dial, noDial: !d.dial, hasQuote: !!d.quote,
      dialBtns: DIAL.map((t, i) => ({ t, cls: 'dial_o' + (mode === i ? ' is-on' : ''), on: mode === i ? 'true' : 'false', go: () => set({ mode: i }) })),
      dialGroups: d.dial ? [{ h: 'Every partner gets', k: 'Always', rows: d.dial.fixed.map((x) => ({ a: x.a, d: x.d, who: '', cls: 'dg_w is-fix' })) }, { h: 'Shaped to you', k: DIAL[mode], rows: d.dial.shaped.map((x) => ({ a: x.a, d: x.d, who: WHO[x.who[mode]], cls: 'dg_w is-' + x.who[mode] })) }] : [], hasNinety: d.ninety.length > 0, hasGrid: D.partners.length > 0, hasFaq: D.faq.length > 0,
      focusHref: focus === 'leadership' ? '/team' : '/team/' + focus,
      heroSig: !!d.heroSig, hero: { name: d.name, proof: d.proof || null, faces: D.team.map((p) => ({ img: p.img || '', t: p.img ? '' : p.init, name: p.name })) },
      d: Object.assign({}, d, { scope: d.scope.map((x) => ({ a: x.a, d: x.d, you: 'dot ' + (x.you ? 'on' : 'off'), youLabel: x.you ? d.scopeYou : 'Handled for you' })) }), team: D.team.map((p) => Object.assign({}, p, { iOnly: p.img ? '' : p.init })), marks: D.marks, bars, tlH: D.depts.length * ROW - 10,
      setTl: (el) => { if (!el || this.io || typeof IntersectionObserver === 'undefined') return; this.io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { set({ tlOn: true }); this.io.disconnect(); } }, { threshold: .2 }); this.io.observe(el); },
      tlCls: 'tl' + (on ? ' is-on' : ''),
      phases: fd.ph.map((t, i) => ({ k: keys[i], t, cls: 'ph4' + (t.indexOf('Not involved') === 0 ? '' : ' live') })),
      focusName: fd.name, notHome: focus !== d.slug, resetFocus: () => set({ focus: null }),
      sel: { n: sel[0], name: sel[1], statusLong: stat[sel[2]] + (sel[2] === 'r' ? ', site rebuilt' : ''), tone: after ? '#3A352E' : '#8E887D',
        hasImg: after && !!sel[3], noImg: !(after && sel[3]), img: sel[3] || '', phLabel: (after ? 'After' : 'Before') + ' / ' + sel[1] + (after ? ' today' : ', brand and site before Alpha') },
      beforeCls: after ? '' : 'is-on', afterCls: after ? 'is-on' : '', showBefore: () => set({ ba: 'before' }), showAfter: () => set({ ba: 'after' }),
      cells: D.partners.map((p, i) => ({ n: p[0], tag: stat[p[2]], aria: 'PTR ' + p[0] + ', ' + p[1] + ', ' + stat[p[2]], cls: 'cell ' + ({ r: 'rel', p: 'prod', k: 'kept' })[p[2]] + ((s.sel == null ? 1 : s.sel) === i ? ' is-on' : ''), go: () => set({ sel: i, ba: 'after' }) })),
      faq: D.faq.slice(0, s.fqAll ? D.faq.length : 3).map((f) => { const k = f.hl ? f.a.indexOf(f.hl) : -1; return { q: f.q, who: f.by ? f.by.split(' ')[0] : d.name, hasHl: k >= 0, aPre: k >= 0 ? f.a.slice(0, k) : f.a, aHl: k >= 0 ? f.hl : '', aPost: k >= 0 ? f.a.slice(k + f.hl.length) : '' }; }),
      faqMore: !s.fqAll && D.faq.length > 3, faqN: D.faq.length, faqAll: () => set({ fqAll: true }),
      faqSrc: (() => { const by = Array.from(new Set(D.faq.map((f) => f.by).filter(Boolean))), rest = D.faq.some((f) => !f.by); return { by: by.join(', ') + (rest ? (by.length ? ' and the ' : 'The ') + d.name + ' team' : ''), when: d.faqWhen || '', hasWhen: !!d.faqWhen }; })(),
      others: D.depts.filter((x) => x.slug !== d.slug).map((x, i) => ({ k: String(i + 1).padStart(2, '0'), name: x.name, line: x.line, href: '/team/' + x.slug, faces: x.faces || [] })),
      notDone: !isDone, isDone, isChoice: !isContact && !isDone && !qq.text, isText: !isContact && !isDone && !!qq.text, isContact,
      q: { title: qq.title, hint: qq.hint, label: qq.label || '', ph: qq.ph || '', val: ans[qq.key] || '', type: (ev) => set({ ans: Object.assign({}, ans, { [qq.key]: ev.target.value }) }), opts: (qq.opts || []).map((o) => ({ label: o, on: ans[qq.key] === o ? 'true' : 'false', cls: ans[qq.key] === o ? 'opt is-on' : 'opt', pick: () => set({ ans: Object.assign({}, ans, { [qq.key]: o }) }) })) },
      qBars: Array.from({ length: D.Q.length + 1 }, (_, i) => i).map((i) => ({ cls: i <= qs ? 'is-on' : '' })), qLabel: isContact ? 'Contact' : 'Your practice', qCount: String(Math.min(qs + 1, D.Q.length + 1)).padStart(2, '0') + ' / ' + String(D.Q.length + 1).padStart(2, '0'),
      backVis: qs > 0 ? 'visible' : 'hidden', qBack: () => set({ q: Math.max(0, qs - 1) }),
      qNext: () => { if (!answered) return; if (isContact) return this.send('partner', ans, ['f-name', 'f-practice', 'f-email', 'f-phone'], () => set({ q: qs + 1 })); set({ q: qs + 1 }); }, nextDisabled: !answered || !!s.busy, nextOpacity: answered ? 1 : 0.4,
      nextLabel: isContact ? (s.busy ? 'Sending…' : 'Submit') : 'Next', contactHint: s.err || 'You’ll hear from Tyler within a day to set up a call.', qReset: () => set({ q: 0, ans: {} })
    };
  }
}
