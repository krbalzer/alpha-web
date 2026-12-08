"""Port design boards (design/boards/*.dc.html) into Next routes.

    python3 tools/port/port_pages.py            # every page in PAGES
    python3 tools/port/port_pages.py About Team  # just these

Each page becomes <dir>/<Name>View.tsx (client, markup from the board), engine.ts (the board's logic class)
and page.css (board CSS scoped under .pg-<slug>). Site chrome is stripped and replaced by the real thing:
nav -> <Nav>, menu/footer/player -> layout, CTA closer -> <Closer> in page.tsx.
Data: a board's data() method is swapped for `return this.props.data` when the page config says so, and the
page.tsx passes the same shape from src/lib/pages.ts. Edit the board or this file, not the generated files.
Brand is ported by port_brand.py.
"""
import json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
sys.path.insert(0, os.path.dirname(__file__))
from dc2jsx import convert, scope_css, strip_injected  # noqa: E402

APP = ROOT + '/src/app/(frontend)/'
ASSETS = json.load(open(os.path.join(os.path.dirname(__file__), 'assets.json')))

# board anchors -> routes
HREF = {
    '#home': '/', '#top': '#top', '#talk': '/talk', '#about': '/about', '#how': '/how-it-works', '#pathway': '/how-it-works',
    '#network': '/locations', '#locations': '/locations', '#map': '/locations', '#brands': '/locations#brands', '#founders': '/locations#founders',
    '#team': '/team', '#podcasts': '/podcasts', '#newswire': '/news', '#news': '/news', '#resources': '/resources',
    '#privacy': '/legal/privacy', '#terms': '/legal/terms', '#a11y': '/legal/accessibility', '#join': '/how-it-works#join',
    '#ig': 'https://www.instagram.com/', '#li': 'https://www.linkedin.com/',
    # template links that data wiring replaces with real slugs; until then they land on the index
    '#dept': '/team', '#profile': '/team', '#show': '/podcasts', '#episode': '/podcasts', '#speaker': '/podcasts',
    '#brand': '/locations#brands', '#founder': '/locations#founders', '#location': '/locations', '#article': '/news',
    '#signin': 'https://alphaaesthetics.university', '#careers': '/careers', '#session': '#aim', '#film': '#clinical',
    '#portal': '/talk', '#qualify': '/talk', '#apply': '/talk', '#contact': '/talk',
}

def sub(pat, rep, s, flags=re.S):
    r, k = re.subn(pat, rep, s, flags=flags)
    assert k >= 1, 'no match: ' + pat[:80]
    return r


def gate(b, marker, cond):
    """Wrap the section that starts at the board comment containing `marker` (up to the next section comment) in sc-if."""
    m = re.search(r'<!-- =+ [^>]*' + re.escape(marker) + r'[^>]*-->', b)
    assert m, 'no section ' + marker
    n = re.search(r'<!-- =+ ', b[m.end():])
    end = m.end() + n.start() if n else len(b)
    return b[:m.end()] + '<sc-if value="{{ ' + cond + ' }}">' + b[m.end():end] + '</sc-if>\n' + b[end:]


def rep(s, old, new):
    assert old in s, 'missing: ' + old[:80]
    return s.replace(old, new)


# ---------- per-page patches (markup runs on board markup before JSX conversion; engine on the logic class) ----------
def legal_markup(b):
    b = rep(b, 'Last updated [date]. One template serves Privacy, Terms and Accessibility.', 'Last updated {{ updated }}.')
    b = rep(b, '<button class="{{ t.cls }}" onClick="{{ t.go }}">{{ t.t }}</button>', '<a class="{{ t.cls }}" href="{{ t.href }}">{{ t.t }}</a>')
    b = rep(b, '<button class="{{ s.cls }}" onClick="{{ s.go }}">{{ s.n }} {{ s.t }}</button>', '<a class="{{ s.cls }}" href="{{ s.href }}">{{ s.n }} {{ s.t }}</a>')
    b = rep(b, '<h2>{{ s.n }} {{ s.t }}</h2><p>[Legal copy for this section, pasted from counsel. Rich text field in the CMS.]</p>',
            '<h2 id="{{ s.id }}">{{ s.n }} {{ s.t }}</h2><x-rich class="lg_sec" html="{{ s.html }}"></x-rich>')
    return b


def legal_engine(e):
    i, j = e.index('  renderVals() {'), e.rindex('}')
    return e[:i] + '''  renderVals() {
    const d = this.props.doc, docs = this.props.docs || [];
    return {
      doc: { t: d.title }, updated: d.updated,
      tabs: docs.map((x) => ({ t: x.title, href: '/legal/' + x.slug, cls: 'chipb' + (x.slug === d.slug ? ' is-on' : '') })),
      toc: d.sections.map((s, i) => ({ n: String(i + 1).padStart(2, '0'), t: s.t, id: 's' + (i + 1), href: '#s' + (i + 1), html: s.html, cls: '' }))
    };
  }
''' + e[j:]


def talk_markup(b):
    b = b.replace('Tyler or Andrew from New Partnerships calls. Thirty minutes, your questions first.', 'You’ll hear from Tyler within a day to set up a call. Thirty minutes, your questions first.')  # Andrew, Dec 2 2026
    b = rep(b, '<div class="form_nav"><span></span><button class="btn btn-fill">Send</button></div>',
            '<div class="form_nav"><span class="form_hint" style="margin: 0">{{ otherNote }}</span><button class="btn btn-fill" onClick="{{ sendOther }}" disabled="{{ otherBusy }}">{{ otherLabel }}</button></div>')
    return qualifier_markup(b)


SEND = """  send(kind, answers, ids, done) {
    const v = {}; ids.forEach((id) => { const el = document.getElementById(id); v[id] = el ? el.value.trim() : ''; });
    const email = v['f-email'] || v['o-e'];
    if (!email || !/.+@.+\\..+/.test(email)) { this.setState({ err: 'Add an email so we can reply.' }); return; }
    this.setState({ busy: true, err: '' });
    fetch('/talk/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, answers, fields: v, page: location.pathname }) })
      .then((r) => { if (!r.ok) throw new Error(); this.setState({ busy: false }); done(); })
      .catch(() => this.setState({ busy: false, err: 'That did not send. Please try again.' }));
  }
"""


def qualifier_engine(e):
    """The five-question qualifier (Talk, Dept, Home): the contact step posts to the Leads collection."""
    e = sub(r"qNext: \(\) => \{ if \(answered\) set\(\{ q: qs \+ 1 \}\); \},",
            "qNext: () => { if (!answered) return; if (isContact) return this.send('partner', ans, ['f-name', 'f-practice', 'f-email', 'f-phone'], () => set({ q: qs + 1 })); set({ q: qs + 1 }); },", e)
    e = sub(r"nextDisabled: !answered,", "nextDisabled: !answered || !!s.busy,", e)
    e = sub(r"nextLabel: isContact \? 'Submit' : 'Next',", "nextLabel: isContact ? (s.busy ? 'Sending…' : 'Submit') : 'Next', contactHint: s.err || 'You’ll hear from Tyler within a day to set up a call.',", e)
    e = e.replace('  renderVals() {', SEND + '  renderVals() {', 1) if 'send(kind' not in e else e
    return qualifier_v2_engine(e)


def qualifier_markup(b):
    b = b.replace('<p class="ph" style="color: #9B978E; margin-top: 28px">Routes to GHL / alphacrm.io<br>Thresholds below are placeholders</p>', '')  # internal note, never public
    return b.replace('<p class="form_hint">A real person replies within [one business day].</p>', '<p class="form_hint">{{ contactHint }}</p>')


def qualifier_v2_engine(e):
    """Qualifier v2 (Tyler, Dec 2 2026): questions from src/lib/qualifier.ts, any count, typed answers (location)."""
    e = re.sub(r"const Q = \[\n.*?\n    \];", "const Q = QUALIFIER;", e, count=1, flags=re.S)
    m = re.search(r"isDone = qs >= 5, isContact = qs === 4, qq = (D\.)?Q\[Math\.min\(qs, 3\)\]", e)
    if not m:
        return e
    Q = (m.group(1) or '') + 'Q'
    e = e.replace(m.group(0), f"isDone = qs > {Q}.length, isContact = qs === {Q}.length, qq = {Q}[Math.min(qs, {Q}.length - 1)]")
    e = e.replace("answered = isContact || !!ans[qq.key]", "answered = isContact || !!String(ans[qq.key] || '').trim()")
    e = e.replace("isChoice: !isContact && !isDone, isContact,", "isChoice: !isContact && !isDone && !qq.text, isText: !isContact && !isDone && !!qq.text, isContact,")
    e = e.replace("{ title: qq.title, hint: qq.hint, opts: qq.opts.map(",
                  "{ title: qq.title, hint: qq.hint, label: qq.label || '', ph: qq.ph || '', val: ans[qq.key] || '', type: (ev) => set({ ans: Object.assign({}, ans, { [qq.key]: ev.target.value }) }), opts: (qq.opts || []).map(")
    e = e.replace("qBars: [0, 1, 2, 3, 4].map(", f"qBars: Array.from({{ length: {Q}.length + 1 }}, (_, i) => i).map(")
    e = e.replace("qCount: String(Math.min(qs + 1, 5)).padStart(2, '0') + ' / 05'",
                  f"qCount: String(Math.min(qs + 1, {Q}.length + 1)).padStart(2, '0') + ' / ' + String({Q}.length + 1).padStart(2, '0')")
    return e


QUAL_TEXT_JSX = ('{v.isText ? (<><h3 className="form_q">{v.q.title}</h3><p className="form_hint">{v.q.hint}</p>'
                 '<div className="fields"><div className="field" style={{"gridColumn": "1 / -1"} as React.CSSProperties}><label htmlFor="f-where">{v.q.label}</label>'
                 '<input id="f-where" type="text" autoComplete="address-level2" placeholder={v.q.ph} value={v.q.val} onChange={v.q.type} onKeyDown={(ev: any) => { if (ev.key === \'Enter\') v.qNext() }} /></div></div></>) : null}\n')


def qualifier_jsx(j):
    """Adds the typed-answer step right after the options step."""
    if 'v.isText ?' in j:
        return j
    i = j.index('{v.isChoice ? (<>'); k = j.index(') : null}', i) + len(') : null}')
    k = k + 1 if j[k:k + 1] == '\n' else k
    return j[:k] + ('\n' if j[k - 1] != '\n' else '') + QUAL_TEXT_JSX + j[k:]


def talk_engine(e):
    e = qualifier_engine(e)
    e = rep(e, "isOwn: path === 'own', isOther: path === 'other',",
            "isOwn: path === 'own', isOther: path === 'other',\n      sendOther: () => this.send('other', {}, ['o-r', 'o-n', 'o-e', 'o-m'], () => set({ sent: true })), otherBusy: !!s.busy || !!s.sent,\n      otherLabel: s.sent ? 'Sent' : s.busy ? 'Sending…' : 'Send', otherNote: s.sent ? 'Thanks. We will reply by email.' : (s.err || ''),")
    return e


IMG_CSS = """
.ph_img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.tp_i,.tm_img,.o2_img,.face,.ph_cut{position:relative;overflow:hidden}
"""


def ph_img(field, cond_text):
    """Show a CMS image over an initials placeholder: <img> when set, the initials otherwise."""
    return '<sc-if value="{{ ' + field + ' }}"><img class="ph_img" src="{{ ' + field + ' }}" alt="" loading="lazy"></sc-if>' + cond_text


def team_markup(b):
    b = rep(b, '<a href="/team">Department page →</a>', '<a href="{{ d.href }}">Department page →</a>')
    b = rep(b, '<a class="{{ p.cls }}" href="/team"><span class="tp_i">{{ p.i }}<em>Ask about: {{ p.ask }}</em></span>',
            '<a class="{{ p.cls }}" href="{{ p.href }}"><span class="tp_i">' + ph_img('p.img', '{{ p.iOnly }}') + '<sc-if value="{{ p.ask }}"><em>Ask about: {{ p.ask }}</em></sc-if></span>')
    return b


def team_engine(e):
    e = rep(e, "people: T.filter((x) => x[0] === d.k).map((x) => ({ n: x[1], t: x[2], ask: x[3],",
            "href: d.href, people: T.filter((x) => x[0] === d.k).map((x) => ({ n: x[1], t: x[2], ask: x[3], href: x[4], img: x[5], iOnly: x[5] ? '' : x[1].split(' ').map((w) => w[0]).join(''),")
    return e


# network timeline faces: CMS headshots per department (lib/pages.ts facesOf), initials when there is no photo
TL_FACE = '<i>{{ f }}</i></sc-for></span><span class="tl_name mono">'
TL_FACE_NEW = '<i class="{{ f.cls }}"><sc-if value="{{ f.img }}"><img src="{{ f.img }}" alt="" loading="lazy"></sc-if>{{ f.t }}</i></sc-for></span><span class="tl_name mono">'
TL_FACE_CSS = '.tl_lab{display:contents}\n.tl_bar{display:none}\n.tlb.lead{border-style:dashed}\n.tl_faces i{position:relative;overflow:hidden}\n.tl_faces i img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n.tl_faces i.more{background:#0E0E0D;color:#E8E4DA;font-family:var(--mono);font-weight:400;font-size:9px}\n'


def dept_markup(b):
    b = rep(b, '<sc-for list="{{ team }}" as="p" hint-placeholder-count="4"><span class="face">{{ p.init }}</span></sc-for>',
            '<sc-for list="{{ team }}" as="p" hint-placeholder-count="4"><span class="face">' + ph_img('p.img', '{{ p.iOnly }}') + '</span></sc-for>')
    b = rep(b, '<div class="tm"><div class="tm_img ph">Portrait</div><b>{{ p.name }}</b><span class="mono">{{ p.role }}</span><span class="tm_ask">Ask about: {{ p.ask }}</span></div>',
            '<a class="tm" href="{{ p.href }}" style="text-decoration: none"><div class="tm_img">' + ph_img('p.img', '{{ p.iOnly }}') + '</div><b>{{ p.name }}</b><span class="mono">{{ p.role }}</span><sc-if value="{{ p.ask }}"><span class="tm_ask">Ask about: {{ p.ask }}</span></sc-if></a>')
    b = rep(b, '<a href="/team">Visit {{ focusName }} →</a>', '<a href="{{ focusHref }}">Visit {{ focusName }} →</a>')
    b = rep(b, '<a class="other" href="/team">', '<a class="other" href="{{ o.href }}">')
    b = rep(b, '<h1 class="dh_t">{{ d.h1a }}<br>{{ d.h1b }}<br>{{ d.h1c }}</h1>', '<h1 class="dh_t">{{ d.h1a }}<sc-if value="{{ d.h1b }}"><br>{{ d.h1b }}<br>{{ d.h1c }}</sc-if></h1>')
    for sec, cond in (('WHAT COMES OFF YOUR PLATE', 'hasPlate'), ('WHAT WE RUN', 'hasScope'), ('FIRST 90 DAYS', 'hasNinety'), ('EVERY BRAND', 'hasGrid'), ('FAQ', 'hasFaq')):
        b = gate(b, sec, cond)
    b = rep(b, '<a class="btn" href="#work">See the work</a>', '<sc-if value="{{ hasGrid }}"><a class="btn" href="#work">See the work</a></sc-if>')
    b = rep(b, TL_FACE, TL_FACE_NEW)
    # section framing per department (Marketing's lines are the defaults, lib/content/departments.ts)
    b = rep(b, 'What comes off<br>your plate</h2>', '{{ d.plateH1 }}<br>{{ d.plateH2 }}</h2><sc-if value="{{ d.plateP }}"><p class="body plate_p">{{ d.plateP }}</p></sc-if>')
    b = rep(b, '<div class="plate_h mono"><span>You stop</span><span>You get</span></div>', '<div class="plate_h mono"><span>{{ d.plateA }}</span><span>{{ d.plateB }}</span></div>')
    b = rep(b, 'Everything customer-facing. You keep the final say.', '{{ d.scopeH }}')
    b = rep(b, 'Every line below has an owner. We run it, you approve what goes out under your name.', '{{ d.scopeP }}')
    b = rep(b, '<span>You approve</span>', '<span>{{ d.scopeYou }}</span>')
    b = rep(b, 'From the week you close, for as long as you&#39;re a partner. ', '{{ d.tlLede }} ')
    # bespoke departments (Operations): what every partner gets, what's shaped to them, and a hands-on / hands-off dial
    i = b.index('<div class="scope">'); k = b.index('</sc-for>\n</div>', i) + len('</sc-for>\n</div>')
    b = b[:i] + ('<sc-if value="{{ hasDial }}">'
                 '<div class="dial"><span class="mono dial_k">How involved do you want to be?</span><div class="dial_b" role="group" aria-label="How involved do you want to be">'
                 '<sc-for list="{{ dialBtns }}" as="m" hint-placeholder-count="3"><button class="{{ m.cls }}" onClick="{{ m.go }}" aria-pressed="{{ m.on }}">{{ m.t }}</button></sc-for></div></div>'
                 '<sc-for list="{{ dialGroups }}" as="g" hint-placeholder-count="2"><div class="dg"><p class="mono dg_h"><span>{{ g.h }}</span><span>{{ g.k }}</span></p>'
                 '<sc-for list="{{ g.rows }}" as="r" hint-placeholder-count="5"><div class="dg_r"><b>{{ r.a }}</b><span>{{ r.d }}</span><em class="{{ r.cls }}">{{ r.who }}</em></div></sc-for></div></sc-for>'
                 '<sc-if value="{{ hasQuote }}"><figure class="dq"><blockquote>{{ d.quote.q }}</blockquote><figcaption class="mono">{{ d.quote.who }}</figcaption></figure></sc-if>'
                 '</sc-if><sc-if value="{{ noDial }}">' + b[i:k] + '</sc-if>') + b[k:]
    return qualifier_markup(b)


def dept_jsx(j):
    # signature module per department (Signature.tsx), right after the timeline
    m = '{/* ============ WHAT COMES OFF YOUR PLATE ============ */}'
    assert j.count(m) == 1
    j = j.replace(m, '<Signature slug={v.d.slug} />\n' + m)
    # a department quote also shows without the involvement dial (Marketing, Dec 2026)
    # department cards carry their team's faces (Dec 2026)
    jo = '<a className="other" href={o.href}><span className="mono other_n">{o.k}</span>'
    assert j.count(jo) == 1
    j = j.replace(jo, '<a className="other" href={o.href}><span className="other_top"><span className="other_avs" aria-hidden="true">{(o.faces || []).map((f: any, f_i: number) => (<i key={f_i} className={f.cls ? \'oav \' + f.cls : \'oav\'}>{f.img ? <img src={f.img} alt="" loading="lazy" /> : null}{f.t}</i>))}</span><span className="mono other_n">{o.k}</span></span>')
    q_old = '<i className={s.you} aria-label={s.youLabel}></i></div></React.Fragment>))}\n</div></>) : null}'
    assert j.count(q_old) == 1
    return j.replace(q_old, '<i className={s.you} aria-label={s.youLabel}></i></div></React.Fragment>))}\n</div>{v.hasQuote ? (<><figure className="dq"><blockquote>{v.d.quote.q}</blockquote><figcaption className="mono">{v.d.quote.who}</figcaption></figure></>) : null}</>) : null}')



# ---------- Department page flow (Dec 2026): what it's like → what comes off your plate → when → who → proof → FAQ ----------
SIG_LINE = '<Signature slug={v.d.slug} />\n'
DEPT_MARKS = ['HERO', 'RECURRING MODULE: ALPHA TIMELINE', 'WHAT COMES OFF YOUR PLATE', 'WHAT WE RUN', 'FIRST 90 DAYS', 'EVERY BRAND, WHERE IT STANDS', 'THE TEAM', 'FAQ', 'OTHER TEAMS', 'QUALIFIER (shared with home)']


DEPT_V2_CSS = '''
/* ===== Dept v2 (Dec 2026): dark nav, bigger H1, dark plate with mono rows, team padding, five across ===== */
.dh_t{font-size:clamp(56px,7vw,128px)}
.plate_sec{background:var(--map,#151513);color:var(--paper,#E8E4DA)}
.plate_sec .plate{border-top-color:var(--line-d,rgba(232,228,218,.14))}
.plate_sec .plate_h span{color:var(--muted-d,#9B978E)}
.plate_sec .plate_h span+span,.plate_sec .plate_r b{border-left-color:var(--line-d,rgba(232,228,218,.14))}
.plate_sec .plate_r{border-bottom-color:var(--line-d,rgba(232,228,218,.14))}
.plate_sec .plate_r s,.plate_sec .plate_r b{font-family:var(--mono);font-weight:400;font-size:13px;line-height:1.5;letter-spacing:.01em}
.plate_sec .plate_r s{color:var(--muted-d,#9B978E);text-decoration-color:rgba(232,228,218,.5)}
.plate_sec .plate_r b{color:var(--paper,#E8E4DA)}
.plate_sec .plate_p{color:var(--muted-d,#9B978E)}
#team{padding-top:clamp(90px,10vw,150px)}
.team4{grid-template-columns:repeat(5,minmax(0,1fr))}
@media (max-width:860px){.team4{grid-template-columns:1fr 1fr}.plate_sec .plate_r s,.plate_sec .plate_r b{font-size:12px}}
'''


DEPT_SCOPE_M_CSS = '''
/* What we run, on phones: the column labels stick to the top while you read, the dots sit close together,
   and each description wraps in the left column instead of running under the dots (Dec 2026) */
@media (max-width:980px){.pg-dept .scope_h{display:grid;grid-template-columns:minmax(0,1fr) 60px 60px;column-gap:2px;padding:10px 0 8px;position:sticky;top:0;z-index:5;background:var(--bone,#DFDCD4)}
.pg-dept .scope_h span:nth-child(2){display:none}
.pg-dept .scope_h span:nth-child(n+3){justify-self:center;text-align:center;white-space:nowrap;font-size:9px}
.pg-dept .scope_r{grid-template-columns:minmax(0,1fr) 60px 60px;column-gap:2px;align-items:start}
.pg-dept .scope_r b{grid-column:1;grid-row:1}
.pg-dept .scope_r span{grid-column:1;grid-row:2}
.pg-dept .scope_r .dot{justify-self:center;grid-row:1;margin-top:4px}
.pg-dept .scope_r .dot:nth-of-type(1){grid-column:2}
.pg-dept .scope_r .dot:nth-of-type(2){grid-column:3}}
/* The rest of the Alpha team, on phones: one column, shorter cards (Dec 2026) */
@media (max-width:720px){.pg-dept .others{grid-template-columns:1fr;gap:8px}
.pg-dept .other{min-height:0;padding:18px 18px 16px}
.pg-dept .other b{margin-top:14px;font-size:24px}}
/* The rest of the Alpha team: the team's faces at the top of each card, overlapping like the home page (Dec 2026) */
.pg-dept .other_top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.pg-dept .other_avs{display:flex}
.pg-dept .oav{position:relative;overflow:hidden;width:40px;height:40px;border-radius:50%;border:2px solid #E6E2D8;margin-left:-14px;background:#C9C3B8;display:grid;place-items:center;font-style:normal;font-family:var(--disp);font-weight:900;font-size:10px;color:rgba(14,14,13,.5);transition:margin .45s var(--ease),border-color .3s}
.pg-dept .oav:first-child{margin-left:0}
.pg-dept .oav img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pg-dept .oav.more{background:var(--ink);color:var(--bone);font-family:var(--mono);font-weight:700;font-size:11px}
.pg-dept .other:hover .oav{border-color:var(--ink);margin-left:-6px}
.pg-dept .other:hover .oav:first-child{margin-left:0}
.pg-dept .other:hover .oav.more{background:var(--bone);color:var(--ink)}
'''

PROFILE_V2_CSS = '''
/* yearbook card: the site's quote style, mono caps answers, no name over the photo (Dec 2026) */
.pg-profile .yb_q{font-family:var(--h3);font-weight:700;font-style:italic;font-size:clamp(24px,2.35vw,34px);line-height:1.2;letter-spacing:-.012em}
.pg-profile .yb_dl dd{font-family:var(--mono);font-weight:700;text-transform:uppercase;font-size:13px;letter-spacing:.04em;line-height:1.5}
/* no full-length photo yet (everyone but John, Dec 2026): the headshot, enlarged in an outlined circle */
.pg-profile .ph_fig:has(.ph_cut:not(.is-full)){align-items:center}
.pg-profile .ph_cut:not(.is-full){width:min(80%,440px);height:auto;aspect-ratio:1;border-radius:50%;outline:1px solid rgba(14,14,13,.5);outline-offset:12px}
.pg-profile .ph_cut:not(.is-full) .ph_img{object-position:50% 30%}
@media (max-width:860px){.pg-profile .ph_cut:not(.is-full){width:min(68vw,300px);outline-offset:8px}}
@media (min-width:821px){.pg-profile .ph_roster{margin-left:20px}}
.pg-profile .rf{overflow:hidden;padding:0}
.pg-profile .rf .rf_img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;filter:grayscale(.15)}
.pg-profile .rf.is-on .rf_img{filter:none}
.yb_photo{position:relative;overflow:hidden}
.yb_photo .yb_cap{position:relative;z-index:1}
/* Profile hero (Dec 2026): a full-length cutout stands on the hero, whole, with no arch; the nav matches the hero */
.b_top{background:#D3CFC5}
.ph_cut.is-full{width:100%;height:100%;border-radius:0;overflow:visible}
.ph_cut.is-full .ph_img{object-fit:contain;object-position:50% 100%}
/* Profile on phones (Dec 2026) */
@media (max-width:820px){
.pg-profile .ph_bar{gap:14px;padding-top:0}
.pg-profile .ph_dept{white-space:nowrap;flex:none}
.pg-profile .ph_roster{gap:3px;min-width:0}
.pg-profile .rf{width:30px;height:30px;flex:none}
.pg-profile .ph_grid:has(.is-full){display:block}
.pg-profile .ph_fig:has(.is-full){height:min(64svh,600px);min-height:0;margin-top:4px}
.pg-profile .ph_fig:has(.is-full) .ph_shadow{display:none}
.pg-profile .ph_fig:has(.is-full)+.ph_txt{position:relative;z-index:2;margin-top:-22svh;padding-top:0}
.pg-profile .ph_fig:has(.is-full)+.ph_txt .pill{display:none}
.pg-profile .ph_fig:has(.is-full)+.ph_txt .ph_name{font-size:clamp(52px,16.5vw,84px);margin-top:0}
.pg-profile .ph_line{margin:18px 0 22px}
.pg-profile .ph_stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line);padding-top:16px}
.pg-profile .ph_stat{padding:0 10px}
.pg-profile .ph_stat span{max-width:none}
.pg-profile .ph_nav{margin-top:26px}
.pg-profile .ph_txt{padding-bottom:44px}
.pg-profile .say_av:empty{display:none}
.pg-profile .note_lnk{display:inline-block;margin-top:clamp(22px,2.4vw,32px);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:2px}
.pg-profile .note_lnk:hover{color:var(--ink)}
.pg-profile .say_av{overflow:hidden}
.pg-profile .say_av img{width:100%;height:100%;object-fit:cover}
.pg-profile .own_q{margin:clamp(28px,3vw,40px) 0 0;padding-left:18px;border-left:2px solid var(--ink)}
.pg-profile .own_q blockquote{margin:0;font-family:var(--h3);font-weight:700;font-style:italic;font-size:clamp(20px,1.7vw,24px);line-height:1.25;letter-spacing:-.01em}
.pg-profile .own_q figcaption{margin-top:10px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.pg-profile .say_nav.is-one{display:none}
.pg-profile .split_head{display:block}
.pg-profile .filters{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:18px calc(-1 * clamp(16px,4.5vw,64px)) 0;padding:0 clamp(16px,4.5vw,64px)}
.pg-profile .filters::-webkit-scrollbar,.pg-profile .others2::-webkit-scrollbar{display:none}
.pg-profile .flt{flex:none}
.pg-profile .others2{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;gap:10px;margin:0 calc(-1 * clamp(16px,4.5vw,64px));padding:0 clamp(16px,4.5vw,64px) 6px;scroll-padding:0 clamp(16px,4.5vw,64px)}
.pg-profile .o2{flex:0 0 44vw;scroll-snap-align:start}
}
/* Profile on phones: the full-length photo fades into the hero at its feet and drifts slower than the page (Dec 2026) */
@media (max-width:820px){
.pg-profile .ph_fig:has(.is-full){overflow:hidden}
.pg-profile .ph_fig:has(.is-full)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:58%;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(211,207,197,0) 0%,rgba(211,207,197,.6) 40%,#D3CFC5 80%)}
@supports (animation-timeline:scroll()){
.pg-profile .ph_cut.is-full .ph_img{animation:phDrift linear both;animation-timeline:scroll(root);animation-range:0 100svh}
@keyframes phDrift{to{transform:translateY(22%)}}
}}
@media (max-width:820px) and (prefers-reduced-motion:reduce){.pg-profile .ph_cut.is-full .ph_img{animation:none}}
/* what people say, dark (Dec 2026): continues the network band above it, a hairline between */
.pg-profile .kudos{background:#0E0E0D;color:var(--paper)}
.pg-profile .tlx+.kudos{border-top:1px solid var(--line-d)}
.pg-profile .kudos .say figcaption .mono,.pg-profile .kudos .say_nav{color:var(--muted-d)}
.pg-profile .kudos .say_av{background:#2A2926;color:rgba(232,228,218,.5)}
/* where they fit (Dec 2026): the partner's first 90 days as stages that open on click (src/lib/content/fit.ts) */
.pg-profile .fit_head{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:32px;align-items:end;margin-bottom:clamp(28px,3vw,44px)}
.pg-profile .fit_head .lede{margin:0}
.pg-profile .fit_ctl{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.pg-profile .fit_ctl>.mono{font-size:10.5px;color:var(--muted)}
.pg-profile .fl_row{display:flex;overflow-x:auto;border-top:1px solid var(--line);border-bottom:1px solid var(--line);scrollbar-width:none}
.pg-profile .fl_row::-webkit-scrollbar{display:none}
.pg-profile .fl_st{flex:1 1 150px;min-width:150px;display:flex;flex-direction:column;border-left:1px solid var(--line);transition:flex-grow .45s var(--ease)}
.pg-profile .fl_st:first-child{border-left:0}
.pg-profile .fl_st.is-open{flex-grow:2.2;min-width:340px}
.pg-profile .fl_sh{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:10px;align-content:start;padding:18px 16px}
.pg-profile .fl_sh:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
.pg-profile .fl_k{display:flex;justify-content:space-between;font-size:10.5px;color:var(--muted)}
.pg-profile .fl_k i{font-style:normal}
.pg-profile .fl_st.is-mine .fl_k{color:var(--ink)}
.pg-profile .fl_role{font-size:11.5px;font-weight:700;letter-spacing:.06em}
.pg-profile .fl_mini{display:flex;align-items:center;min-height:32px}
.pg-profile .fl_av{width:30px;height:30px;margin-left:-9px;border-radius:50%;border:2px solid var(--bone);background:#C2BBAF;overflow:hidden;display:grid;place-items:center;font-family:var(--disp);font-weight:900;font-size:9px;color:rgba(14,14,13,.45);flex:none}
.pg-profile .fl_av:first-child{margin-left:0}
.pg-profile .fl_av img{width:100%;height:100%;object-fit:cover}
.pg-profile .fl_ptr{width:30px;height:30px;border-radius:50%;border:1px solid var(--ink);display:grid;place-items:center;font-size:8.5px}
.pg-profile .fl_tag{justify-self:start;background:var(--ink);color:var(--bone);font-size:9.5px;letter-spacing:.08em;padding:4px 7px;border-radius:2px}
.pg-profile .fl_sb{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--ease)}
.pg-profile .fl_st.is-open .fl_sb{grid-template-rows:1fr}
.pg-profile .fl_sb>div{overflow:hidden;min-height:0}
.pg-profile .fl_lane{display:flex;gap:14px;align-items:flex-start;padding:10px 16px 20px 22px}
.pg-profile .fl_big{flex:none;width:64px;height:64px;border-radius:50%;overflow:hidden;background:#C2BBAF;display:grid;place-items:center;font-family:var(--disp);font-weight:900;font-size:14px;color:rgba(14,14,13,.45)}
.pg-profile .fl_big img{width:100%;height:100%;object-fit:cover}
.pg-profile .fl_lane:not(.is-on) .fl_big{width:48px;height:48px;margin:8px;opacity:.6}
.pg-profile .fl_lane.is-on .fl_big{box-shadow:0 0 0 4px var(--bone),0 0 0 5px var(--ink)}
.pg-profile .fl_lane.is-end .fl_big{background:transparent;opacity:1;overflow:visible}
.pg-profile .fl_lane.is-end .fl_ptr{width:48px;height:48px}
.pg-profile .fl_txt{display:grid;gap:4px;min-width:0}
.pg-profile .fl_txt b{font-size:11.5px;letter-spacing:.06em}
.pg-profile .fl_txt small{font-size:10px;color:var(--muted);letter-spacing:.03em}
.pg-profile .fl_txt p{margin:4px 0 0;font-size:15px;line-height:1.45;color:var(--muted);max-width:300px}
.pg-profile .fl_lane.is-on p{color:var(--ink)}
.pg-profile .fl_mini.sm{min-height:24px;margin-top:2px}
.pg-profile .fl_mini.sm .fl_av{width:22px;height:22px;margin-left:-6px;border-width:1.5px;font-size:7px}
.pg-profile .fl_mini.sm .fl_av:first-child{margin-left:0}
.pg-profile .fl_mini.sm em{font:normal 10px var(--mono);color:var(--muted);margin-left:6px}
.pg-profile .fl_rails{display:grid;border-bottom:1px solid var(--line);position:relative;overflow:hidden}
/* each rail's start column keeps its divider running down to that rail's bottom line */
.pg-profile .fl_rail{position:relative}
.pg-profile .fl_rail::before{content:"";position:absolute;left:0;top:-2000px;bottom:0;width:1px;background:var(--line);pointer-events:none}
.pg-profile .fl_rail{border-left:0;border-top:0;min-width:0}
.pg-profile .fl_rail+.fl_rail{border-top:1px solid var(--line)}
.pg-profile .fl_rail .fl_sh{grid-template-columns:auto auto minmax(0,1fr);align-items:center;gap:6px 14px}
.pg-profile .fl_rail .fl_k{order:3;justify-content:flex-end;gap:14px}
@media (max-width:820px){
.pg-profile .fit_head{grid-template-columns:minmax(0,1fr);gap:14px}
.pg-profile .fl_row{flex-direction:column;overflow:visible}
.pg-profile .fl_st,.pg-profile .fl_st.is-open{flex:none;min-width:0;border-left:0;border-top:1px solid var(--line)}
.pg-profile .fl_st:first-child{border-top:0}
.pg-profile .fl_sh{grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px 12px}
.pg-profile .fl_sh .fl_k{grid-column:1/-1}
.pg-profile .fl_rail .fl_sh .fl_k{grid-column:auto}
.pg-profile .fl_rail{margin-left:0!important}
.pg-profile .fl_rail::before{display:none}
}
@media (prefers-reduced-motion:reduce){.pg-profile .fl_st,.pg-profile .fl_sb{transition:none}}
/* where they fit, the building (Dec 2026): a dark panel on the cream section; practices on the roof, a floor per team, this person's line to the roof, tied to scroll (FitBuilding.tsx) */
.pg-profile .fit_top{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.5fr);gap:32px;align-items:center;margin-bottom:clamp(20px,2.5vw,36px)}
.pg-profile .fit_top .fit_head{display:block;margin:0}
.pg-profile .fit_top .fit_head .lede{margin:18px 0 0}
.pg-profile .fb{position:relative;height:clamp(440px,48vw,640px);perspective:1700px;perspective-origin:50% 35%;overflow:hidden;background:#0E0E0D;color:var(--paper)}
.pg-profile .fb_world{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}
.pg-profile .fb_floor{position:absolute;transform-style:preserve-3d;border:1px solid rgba(232,228,218,.26)}
.pg-profile .fb_floor.is-roof{background:rgba(232,228,218,.045);border-color:rgba(232,228,218,.5)}
.pg-profile .fb_floor.is-hit{border-color:var(--paper)}
.pg-profile .fb_lab{position:absolute;left:12px;bottom:10px;font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted-d);white-space:nowrap}
.pg-profile .fb_floor.is-hit .fb_lab{color:var(--paper)}
.pg-profile .fb_bx{position:absolute;width:0;height:0;transform-style:preserve-3d}
.pg-profile .fb_bx i{position:absolute;display:block;border:1px solid rgba(232,228,218,.42);background:#121211;transition:background .5s,border-color .5s}
.pg-profile .fb_bx.is-lit i{border-color:rgba(14,14,13,.35)}
.pg-profile .fb_bx.is-lit .t{background:#E8E4DA}
.pg-profile .fb_bx.is-lit .s1{background:#A9A59C}
.pg-profile .fb_bx.is-lit .s2{background:#C4C0B7}
.pg-profile .fb_pin{position:absolute;width:0;height:0;transform-style:preserve-3d}
.pg-profile .fb_bb{position:absolute;left:-22px;bottom:0;width:44px;height:44px;transform-origin:50% 100%;display:block;border-radius:50%;text-decoration:none}
.pg-profile .fb_bb img,.pg-profile .fb_bb span{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;object-fit:cover;background:#C2BBAF;font-family:var(--disp);font-weight:900;font-size:12px;color:rgba(14,14,13,.5)}
.pg-profile .fb_bb.is-me img,.pg-profile .fb_bb.is-me span{box-shadow:0 0 0 3px #0E0E0D,0 0 0 4px var(--paper)}
.pg-profile .fb_bb:hover{opacity:1!important}
.pg-profile .fb_riser{position:absolute;left:-1px;top:0;width:2px;background:var(--paper);transform-origin:50% 0;display:block}
.pg-profile .fb_tip{position:absolute;z-index:3;pointer-events:none;background:var(--paper);color:var(--ink);font-family:var(--mono);font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;padding:5px 8px;border-radius:2px;white-space:nowrap;opacity:0;transition:opacity .15s}
.pg-profile .fb_tip.on{opacity:1}
@media (max-width:820px){
.pg-profile .fit_top{grid-template-columns:minmax(0,1fr);gap:8px}
.pg-profile .fb{height:clamp(340px,92vw,460px);margin:0 calc(-1 * clamp(16px,4.5vw,64px))}
}
/* where they fit, the 3D band is dark (Dec 2026): heading and building on ink, the stages back on cream below */
.pg-profile .fit_band{background:#0E0E0D;color:var(--paper);padding:clamp(80px,9vw,140px) 0 clamp(40px,5vw,72px);border-top:1px solid var(--line-d)}
.pg-profile .fit_band .fb{background:transparent}
.pg-profile .fit_band .fit_top{margin-bottom:0}
.pg-profile .fit_body{padding-top:clamp(40px,5vw,72px);padding-bottom:clamp(80px,9vw,140px)}
/* hero CTAs and side arrows (Dec 2026): LinkedIn + Ask {first}; previous/next sit on the hero's edges, centred */
.pg-profile .ph_cta{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:clamp(28px,3vw,44px)}
.pg-profile .btn.is-ink{background:var(--ink);color:var(--bone);border-color:var(--ink)}
.pg-profile .btn.is-icon{width:34px;padding:0;justify-content:center}
.pg-profile .ph_txt .pill{text-transform:uppercase;letter-spacing:.06em}
.pg-profile a.pill{transition:background .2s,color .2s}
.pg-profile a.pill:hover{opacity:1;background:var(--ink);color:var(--bone)!important}
.pg-profile .btn.is-ink:hover{background:transparent;color:var(--ink)}
.pg-profile .ph_arw{position:absolute;top:50%;z-index:4;width:54px;height:54px;margin-top:-27px;border-radius:50%;border:1px solid var(--ink);background:rgba(211,207,197,.6);color:var(--ink);display:grid;place-items:center;cursor:pointer;transition:background .2s,color .2s;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.pg-profile .ph_arw:hover{background:var(--ink);color:var(--bone)}
.pg-profile .ph_arw.is-prev{left:clamp(12px,2.2vw,36px)}
.pg-profile .ph_arw.is-next{right:clamp(12px,2.2vw,36px)}
@media (max-width:820px){
.pg-profile .ph_arw{width:42px;height:42px;margin-top:0;top:clamp(140px,38vw,220px)}
.pg-profile .ph_cta{margin-top:24px}
}
'''


def dept_flow_jsx(j):
    """Reorders the department page and folds "What we run" into the team. Signature heroes replace the text hero."""
    if 'v.heroSig ?' in j:
        return j
    j = j.replace(SIG_LINE, '', 1)
    pos = [j.index('{/* ============ ' + m + ' ============ */}') for m in DEPT_MARKS]
    head, tail = j[:pos[0]], j[pos[-1]:]
    blk = {m: j[pos[i]:pos[i + 1]] for i, m in enumerate(DEPT_MARKS[:-1])}
    hero = blk['HERO']
    # the scope module loses its own section and moves under the people, inside the team section
    scope = blk['WHAT WE RUN']
    a = scope.index('<div className="wrap">'); b = scope.rindex('</section>')
    scope_in = scope[a:b].strip()
    scope_in = scope_in.replace('<div className="wrap">', '<div className="wrap team_run" id="run">', 1)
    team = blk['THE TEAM']
    k = team.rindex('</section>')
    team = team[:k] + '{v.hasScope ? (<>' + scope_in + '</>) : null}\n' + team[k:]
    order = ('{v.heroSig ? (<><Signature slug={v.d.slug} hero={v.hero} /></>) : (<>' + hero + SIG_LINE + '</>)}\n'
             + blk['WHAT COMES OFF YOUR PLATE'] + blk['RECURRING MODULE: ALPHA TIMELINE'] + blk['FIRST 90 DAYS']
             + team + blk['EVERY BRAND, WHERE IT STANDS'] + blk['FAQ'] + blk['OTHER TEAMS'])
    head = head.replace('<Nav></Nav>', '<div className={v.heroSig ? "dh_dark" : ""}><Nav dark></Nav></div>', 1)
    plate = blk['WHAT COMES OFF YOUR PLATE']
    order = order.replace(plate, plate.replace('<section className="sec">', '<section className="sec plate_sec">', 1), 1)
    return head + order + tail


def dept_flow_engine(e):
    old = "focusHref: focus === 'leadership' ? '/team' : '/team/' + focus,"
    new = old + "\n      heroSig: !!d.heroSig, hero: { name: d.name, proof: d.proof || null, faces: D.team.map((p) => ({ img: p.img || '', t: p.img ? '' : p.init, name: p.name })) },"
    if 'heroSig:' in e:
        return e
    assert e.count(old) == 1, 'dept engine: no focusHref'
    return e.replace(old, new)


def tl_mobile_jsx(j):
    """Team timeline on phones (mobile.css): label row above a thin bar at its real position. The raw positions ride
    along as --l/--r/--x so the CSS can re-space the phases evenly."""
    for a, b in [('<button className={b.cls} style={{"left": `${b.l}%`, "width": `${b.w}%`, "top": `${b.top}px`, "transitionDelay": `${b.delay}ms`} as React.CSSProperties} onClick={b.go} aria-pressed={b.on}><span className="tl_faces">{(b.faces || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><i className={f.cls}>{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.t}</i></React.Fragment>))}</span><span className="tl_name mono">{b.name}</span></button>', '<button className={b.cls} style={{"left": `${b.l}%`, "width": `${b.w}%`, "top": `${b.top}px`, "transitionDelay": `${b.delay}ms`, "--l": `${b.l}`, "--r": `${b.l + b.w}`} as React.CSSProperties} onClick={b.go} aria-pressed={b.on}><span className="tl_lab"><span className="tl_faces">{(b.faces || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><i className={f.cls}>{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.t}</i></React.Fragment>))}</span><span className="tl_name mono">{b.name}</span></span><span className="tl_bar" aria-hidden="true"></span></button>'), ('<i className="tl_guide" style={{"left": `${m.x}%`} as React.CSSProperties}></i>', '<i className="tl_guide" style={{"left": `${m.x}%`, "--x": `${m.x}`} as React.CSSProperties}></i>'), ('<span className="mono" style={{"left": `${m.x}%`} as React.CSSProperties}>{m.t}</span>', '<span className="mono" style={{"left": `${m.x}%`, "--x": `${m.x}`} as React.CSSProperties}>{m.t}</span>')]:
        assert j.count(a) == 1, 'timeline jsx: ' + a[:40]
        j = j.replace(a, b)
    return j

def dept_engine(e):
    e = qualifier_engine(e)
    e = rep(e, "faces: ['', '', '', ''], go: () => set({ focus: x.slug }) }));", 'faces: x.faces || [], go: () => set({ focus: x.slug }) }));')
    e = rep(e, "cls: 'tlb' + (x.r > 100 ? ' ongoing' : '')", "cls: 'tlb' + (x.slug === 'leadership' ? ' lead' : '') + (x.r > 100 ? ' ongoing' : '')")
    e = rep(e, "const sel = D.partners[s.sel == null ? 1 : s.sel]", "const sel = D.partners[s.sel == null ? 1 : s.sel] || ['', '', 'k']")
    e = rep(e, "d: Object.assign({}, d, {", "hasPlate: d.plate.length > 0, hasScope: d.scope.length > 0, hasNinety: d.ninety.length > 0, hasGrid: D.partners.length > 0, hasFaq: D.faq.length > 0,\n      focusHref: focus === 'leadership' ? '/team' : '/team/' + focus,\n      d: Object.assign({}, d, {")
    e = rep(e, "youLabel: x.you ? 'You approve' : 'Handled for you'", "youLabel: x.you ? d.scopeYou : 'Handled for you'")
    e = rep(e, "hasScope: d.scope.length > 0,", "hasScope: d.scope.length > 0 || !!d.dial, hasDial: !!d.dial, noDial: !d.dial, hasQuote: !!d.quote,\n      dialBtns: DIAL.map((t, i) => ({ t, cls: 'dial_o' + (mode === i ? ' is-on' : ''), on: mode === i ? 'true' : 'false', go: () => set({ mode: i }) })),\n      dialGroups: d.dial ? [{ h: 'Every partner gets', k: 'Always', rows: d.dial.fixed.map((x) => ({ a: x.a, d: x.d, who: '', cls: 'dg_w is-fix' })) }, { h: 'Shaped to you', k: DIAL[mode], rows: d.dial.shaped.map((x) => ({ a: x.a, d: x.d, who: WHO[x.who[mode]], cls: 'dg_w is-' + x.who[mode] })) }] : [],")
    e = rep(e, "    return {\n      hasPlate:", "    const DIAL = ['Hands-on', 'Shared', 'Hands-off'], WHO = { you: 'You lead', both: 'Together', us: 'We lead' }, mode = s.mode ?? 1;\n    return {\n      hasPlate:")
    e = rep(e, "team: D.team,", "team: D.team.map((p) => Object.assign({}, p, { iOnly: p.img ? '' : p.init })),")
    e = rep(e, "others: D.depts.filter((x) => x.slug !== d.slug).map((x, i) => ({ k: String(i + 1).padStart(2, '0'), name: x.name, line: x.line })),",
            "others: D.depts.filter((x) => x.slug !== d.slug).map((x, i) => ({ k: String(i + 1).padStart(2, '0'), name: x.name, line: x.line, href: '/team/' + x.slug, faces: x.faces || [] })),")
    return dept_flow_engine(e)


def profile_markup(b):
    b = rep(b, TL_FACE, TL_FACE_NEW)
    b = rep(b, '<a class="mono ph_dept" href="/team">', '<a class="mono ph_dept" href="{{ deptHref }}">')
    b = rep(b, '<div class="ph_cut" style="background: {{ p.tone }}"><span class="ph_init">{{ p.init }}</span></div>',
            '<div class="ph_cut" style="background: {{ p.tone }}">' + ph_img('p.img', '<sc-if value="{{ p.noImg }}"><span class="ph_init">{{ p.init }}</span></sc-if>') + '</div>')
    b = sub(r'<span class="ph ph_note">.*?</span>\s*', '', b)
    b = rep(b, '<sc-if value="{{ p.line }}">', '<sc-if value="{{ p.line }}">') if '{{ p.line }}</p>' not in b else b.replace('<p class="ph_line mono">{{ p.line }}</p>', '<sc-if value="{{ p.line }}"><p class="ph_line mono">{{ p.line }}</p></sc-if>')
    b = rep(b, '<h2 class="lead">{{ p.owns }}</h2>', '<sc-if value="{{ p.owns }}"><h2 class="lead">{{ p.owns }}</h2></sc-if>')
    b = rep(b, '<div class="body cols"><sc-for list="{{ p.bio }}" as="b" hint-placeholder-count="2"><p>{{ b }}</p></sc-for></div>', '<x-rich class="body cols" html="{{ p.bioHtml }}"></x-rich><sc-if value="{{ p.own }}"><figure class="own_q"><blockquote>“{{ p.own }}”</blockquote><figcaption class="mono">In {{ p.first }}&#39;s words</figcaption></figure></sc-if><sc-if value="{{ p.noteHref }}"><a class="note_lnk mono" href="{{ p.noteHref }}">{{ p.noteT }} →</a></sc-if>')
    # what people say: the author's face when there is one
    b = rep(b, '<span class="say_av">{{ q.init }}</span>', '<span class="say_av"><sc-if value="{{ q.img }}"><img src="{{ q.img }}" alt="" loading="lazy"></sc-if>{{ q.init }}</span>')
    b = sub(r'(<div class="attrs">.*?</div>\s*<p class="attr_d">\{\{ attrLine \}\}</p>)', r'<sc-if value="{{ hasAttrs }}">\1</sc-if>', b)
    b = gate(b, 'TRACK RECORD', 'hasRecord')
    b = sub(r'(<div>\s*<h3 class="rec_h">At Alpha.*?</div>\s*</div>)', r'<sc-if value="{{ hasWork }}">\1</sc-if>', b)
    b = gate(b, 'WHAT PEOPLE SAY', 'hasQuotes')
    b = gate(b, 'OFF THE CLOCK', 'hasYb')
    b = rep(b, '<button class="o2" onClick="{{ o.go }}"><span class="o2_img">{{ o.init }}</span><b>{{ o.name }}</b><span class="mono">{{ o.title }}</span><span class="mono o2_d">{{ o.dept }}</span></button>',
            '<a class="o2" href="{{ o.href }}" style="text-decoration: none"><span class="o2_img">' + ph_img('o.img', '{{ o.iOnly }}') + '</span><b>{{ o.name }}</b><span class="mono">{{ o.title }}</span><span class="mono o2_d">{{ o.dept }}</span></a>')
    return b


def drop_profile_talk(j):
    """Profile: no "Want X on your first call?" block (Dec 2026)."""
    a, b = j.find('{/* ============ TALK ============ */}'), j.find('{/* ============ MEET THE OTHERS ============ */}')
    j = j[:a] + j[b:] if 0 <= a < b else j
    return j.replace('<div className="fit_bld"></div>', '<div className="fit_bld"><FitBuilding b={v.fitB} /></div>', 1)  # the building (Where they fit)


def profile_engine(e):
    e = rep(e, "faces: x.slug === p.dept ? D.team.map((t) => t.init) : ['', '', '', ''],", 'faces: x.faces || [],')
    e = rep(e, "cls: 'tlb' + (x.r > 100 ? ' ongoing' : '')", "cls: 'tlb' + (x.slug === 'leadership' ? ' lead' : '') + (x.r > 100 ? ' ongoing' : '')")
    e = rep(e, "this.setState({ i: 0, g: 0 });", "this.setState({ g: 0 });")
    # hero CTAs (Dec 2026): LinkedIn + "Ask {first}" (Let's Talk tags the lead "Asked {name}"); prev/next move to the hero's sides
    e = rep(e, "nextName: D.team[(i + 1) % N].first + ' ' +", "askHref: '/talk?ask=' + encodeURIComponent(p.first + ' ' + p.last),\n      nextName: D.team[(i + 1) % N].first + ' ' +")
    e = rep(e, "componentWillUnmount() { if (this.io) this.io.disconnect(); }", "componentWillUnmount() { if (this.io) this.io.disconnect(); if (this.flRo) this.flRo.disconnect(); }")
    e = rep(e, "const N = D.team.length, i = s.i || 0,", "const N = D.team.length, i = s.i == null ? (D.start || 0) : s.i,")
    e = rep(e, "set({ i: j, dx: dir * 60, g: (s.g || 0) + 1, focus: null, qi: 0, attr: null }); };",
            "set({ i: j, dx: dir * 60, g: (s.g || 0) + 1, focus: null, qi: 0, attr: null }); if (typeof history !== 'undefined' && D.team[j].href) history.replaceState(history.state, '', D.team[j].href); };")
    e = rep(e, "const qi = (s.qi || 0) % p.quotes.length, q = p.quotes[qi];", "const qi = p.quotes.length ? (s.qi || 0) % p.quotes.length : 0, q = p.quotes[qi] || { q: '', who: '', role: '' };")
    e = rep(e, "p: Object.assign({}, p, { first: p.first, partnerCount: p.partnerCount }), deptName: dept.name,",
            "p: Object.assign({}, p, { noImg: !p.img }), deptName: dept ? dept.name : '', deptHref: D.deptHref,\n      hasAttrs: p.attrs.length > 0, hasRecord: p.before.length > 0 || p.work.length > 0, hasWork: p.work.length > 0, hasQuotes: p.quotes.length > 0, hasYb: !!p.yb,")
    e = rep(e, "others: D.everyone.filter((o) => o !== p && (flt === 'all' || o.dept === flt)).map((o) => ({ name: o.first + ' ' + o.last, init: o.init, title: o.title, dept: dn(o.dept),",
            "others: D.everyone.filter((o) => o.slug !== p.slug && (flt === 'all' || o.dept === flt)).map((o) => ({ name: o.first + ' ' + o.last, init: o.init, iOnly: o.img ? '' : o.init, img: o.img, href: o.href, title: o.title, dept: dn(o.dept),")
    e = rep(e, "roster: D.team.map((t, j) => ({ init: t.init || '+', name:", "roster: D.team.map((t, j) => ({ init: t.init || '+', head: t.head || '', name:")
    e = rep(e, "const ai = s.attr == null ? -1 : s.attr;", "const ai = s.attr == null ? -1 : s.attr;\n    if (!dept) return {};")
    # where they fit (Dec 2026): src/lib/content/fit.ts; a stage opens on click, the person's own stage starts open
    e = rep(e, "qi: 0, attr: null }); if (typeof history", "qi: 0, attr: null, fitOpen: null }); if (typeof history")
    e = rep(e, "    if (!dept) return {};", """    if (!dept) return {};
    const ev = D.everyone.filter((o) => FIT.skip.indexOf(o.slug) < 0).map((o) => FIT.exec.indexOf(o.slug) >= 0 ? Object.assign({}, o, { dept: 'leadership' }) : o), byD = (d) => ev.filter((o) => o.dept === d);
    const myDept = FIT.exec.indexOf(p.slug) >= 0 ? 'leadership' : p.dept;
    const teamOf = (d) => { const l = ev.find((o) => o.slug === FIT.leads[d]); return l ? [l].concat(byD(d).filter((o) => o !== l)) : byD(d); };
    const me = ev.find((o) => o.slug === p.slug) || { first: p.first, last: p.last, img: p.head, init: p.init, slug: p.slug };
    const fo = s.fitOpen || {}, face = (o) => ({ img: o.img || '', iOnly: o.img ? '' : (o.init || '') });
    const lane = (l) => {
      if (l.end) return { end: true, cls: 'fl_lane is-end', big: '', bigInit: '', hasTag: false, tag: '', role: l.role, who: l.who || '', hasTeam: false, team: [], more: '', act: l.act };
      const on = l.d === myDept, ps = on ? [me].concat(teamOf(l.d).filter((o) => o.slug !== p.slug)) : teamOf(l.d), lead = ps[0] || {};
      return { end: false, cls: 'fl_lane' + (on ? ' is-on' : ''), big: lead.img || '', bigInit: lead.img ? '' : (lead.init || ''), hasTag: on, tag: p.first, role: l.role,
        who: on ? me.first + ' ' + me.last + (ps.length > 1 ? ' + ' + (ps.length - 1) : '') : lead.first ? 'Led by ' + lead.first + ' ' + lead.last : '',
        hasTeam: ps.length > 1, team: ps.slice(1, 6).map(face), more: ps.length > 6 ? '+' + (ps.length - 6) : '', act: on ? (p.fitLine || p.line || l.act) : l.act };
    };
    const stage = (k, lanes, base, rail, from) => {
      const mine = lanes.some((l) => l.d === myDept), open = fo[k] == null ? mine : fo[k], one = lanes.length === 1, end = one && !!lanes[0].end;
      const faces = end ? [] : one ? (lanes[0].d === myDept ? [me].concat(teamOf(lanes[0].d).filter((o) => o.slug !== p.slug)) : teamOf(lanes[0].d)).slice(0, 4).map(face) : lanes.map((l) => face(teamOf(l.d)[0] || {}));
      return { k: rail ? 'Always on · ' + from + ' → ' + FIT.steps[FIT.steps.length - 1].k : k + (base ? ' · ' + base : ''), ml: rail ? ((s.railX || {})[k] || 0) : 0, cls: (rail ? 'fl_st fl_rail' : 'fl_st') + (open ? ' is-open' : '') + (mine ? ' is-mine' : ''), open: open ? 'true' : 'false', sign: open ? '−' : '+',
        isEnd: end, faces, role: lanes.map((l) => l.role).join(' / '), hasTag: mine && !open, tag: p.first, lanes: lanes.map(lane), go: () => set({ fitOpen: Object.assign({}, fo, { [k]: !open }) }) };
    };
    const fitSteps = FIT.steps.map((st) => stage(st.k, st.lanes, st.label, false)), fitRails = FIT.rails.map((r) => stage('r-' + r.d, [r], '', true, r.from || FIT.steps[0].k));
    const fitAllOpen = fitSteps.every((x) => x.open === 'true');""")
    e = rep(e, "      hasPods: p.pods.length > 0,", """      hasPods: p.pods.length > 0,
      hasFit: FIT.steps.concat([{ lanes: FIT.rails }]).some((st) => st.lanes.some((l) => l.d === myDept)), fitH: FIT.h, fitSteps, fitRails,
      fitB: { people: ev.map((o) => ({ slug: o.slug, name: o.first + ' ' + o.last, img: o.img || '', init: o.init || '', dept: o.dept, href: o.href })), focus: p.slug, floors: FIT.floors, partners: D.partners || 0 },
      fitLede: FIT.rails.some((r) => r.d === myDept) ? 'Partners rarely see ' + p.first + '. ' + p.first + ' is under every step of it anyway.' : 'Partners rarely see this desk. They see what comes out of it.',
      // rails start under their first step: measure where that column sits (columns grow as stages open)
      setFlRow: (el) => { if (!el || this.flRow === el || typeof ResizeObserver === 'undefined') return; this.flRow = el; if (this.flRo) this.flRo.disconnect();
        const measure = () => { const r0 = el.getBoundingClientRect(), row = getComputedStyle(el).flexDirection === 'row', x = {}; FIT.rails.forEach((r) => { const i = FIT.steps.findIndex((st) => st.k === r.from), c = el.children[i]; x['r-' + r.d] = row && c && i > 0 ? Math.round(c.getBoundingClientRect().left - r0.left + el.scrollLeft) : 0; }); const old = this.st().railX || {}; if (Object.keys(x).some((k) => x[k] !== old[k])) this.setState({ railX: x }); };
        this.flRo = new ResizeObserver(measure); this.flRo.observe(el); Array.from(el.children).forEach((c) => this.flRo.observe(c)); measure(); },
      fitAllT: fitAllOpen ? 'Close all' : 'Open all', fitAll: () => { const o = {}; FIT.steps.forEach((st) => { o[st.k] = !fitAllOpen; }); set({ fitOpen: Object.assign({}, fo, o) }); },""")
    return e


def resources_engine(e):
    """Resources run from the CMS (the old site's Goodies, ported Dec 2026); the board list stays as the fallback."""
    e = rep(e, "  data() {\n    return [", "  data() {\n    if (this.props.items && this.props.items.length) return this.props.items;\n    return [")
    e = rep(e, "const R = this.data(), s = this.state || {}, f = s.f || 'All', set = (o) => this.setState(o);",
            "const all = this.data(), R = all.filter((r) => !r.feat), feat = all.find((r) => r.feat) || null, s = this.state || {}, f = s.f || 'All', set = (o) => this.setState(o);\n"
            "    if (s.ok == null && typeof window !== 'undefined') { try { if (localStorage.getItem('alpha_goods')) setTimeout(() => set({ ok: true })); } catch (e) {} } // one unlock per browser\n"
            "    const open = (h) => { if (h) window.open(h, '_blank', 'noopener'); };")
    e = rep(e, "cta: s.ok ? 'Download' : 'Get it', go: () => { if (!s.ok) set({ gate: r.t }); } })),",
            "cta: !r.href ? 'Ask us' : s.ok ? (r.fmt === 'PDF' ? 'Download' : 'Open') : 'Get it', go: () => { if (!r.href) { window.location.href = '/talk'; return; } if (!s.ok) set({ gate: r.t, next: r.href }); else open(r.href); } })),\n"
            "      feat: feat ? { kind: feat.type, t: feat.t, d: feat.d, img: feat.img || '', go: () => { if (!s.ok) set({ gate: feat.t, next: feat.href }); else open(feat.href); } } : null, hasFeat: !!feat,")
    e = rep(e, "unlock: () => set({ ok: true, gate: null })",
            "unlock: () => { try { localStorage.setItem('alpha_goods', '1'); } catch (e) {} open(s.next); set({ ok: true, gate: null, next: null }); }")
    return e


def resources_jsx(j):
    a, b = j.find('<div className="rs_feat">'), j.find('<div className="split_head"')
    if 0 <= a < b:
        j = j[:a] + ('{v.hasFeat ? (<div className="rs_feat">\n<div className="rs_feat_v ph" style={{"color": "rgba(232,228,218,.6)"} as React.CSSProperties}>{v.feat.img ? <img className="ph_img" src={v.feat.img} alt="" loading="lazy" /> : null}</div>\n<div>\n'
                     '<span className="k" style={{"color": "#9B978E"} as React.CSSProperties}>{v.feat.kind}</span>\n<h2>{v.feat.t}</h2>\n<p>{v.feat.d}</p>\n'
                     '<button className="btn" onClick={v.feat.go} style={{"color": "#E8E4DA"} as React.CSSProperties}>Start the course</button>\n</div>\n</div>) : null}\n') + j[b:]
    j = j.replace("<p>One form, every resource. We&#39;ll email the link too.</p>", "<p>One form unlocks every resource on this page.</p>", 1)
    j = j.replace('<p className="ph" style={{"color": "#5C5952", "margin": "18px 0 0"} as React.CSSProperties}>Routes to GHL / alphacrm.io · Owner-tagged leads alert New Partnerships</p>', '', 1)
    return j


def about_jsx(j):
    """About opens on the wide shot (Dec 2026): the network scene carries the H1 and the three pillars, so the text hero and pillar cards go."""
    j = j.replace("import { AboutEngine } from './engine'", "import { AboutEngine } from './engine'\nimport { Network } from './Network'", 1)
    j = j.replace('<Nav></Nav>', '<div className="dh_dark"><Nav dark></Nav></div>', 1)
    a, b = j.find('<section className="ab_h">'), j.find('<section className="who dark">')
    if 0 <= a < b:
        j = j[:a] + '{props.net ? <Network count={props.net.count} depts={props.net.depts} foot={props.net.foot} h1="Aesthetics is growing up." lede="Your practice keeps its name. We bring the capital, the back office and the training." /> : null}\n\n' + j[b:]
    return j


def about_markup(b):
    b = rep(b, '<a class="ex" href="/team"><span class="ex_i">{{ e.i }}</span>', '<a class="ex" href="{{ e.href }}"><span class="ex_i">' + ph_img('e.img', '{{ e.iOnly }}') + '</span>')
    return b


def about_engine(e):
    # leadership comes from the Team collection (leaders, CMS order); falls back to the board list
    e = rep(e, "execs: [['John Wheeler'", "execs: (this.props.execs && this.props.execs.length) ? this.props.execs : [['John Wheeler'")
    e = rep(e, ".map((e) => ({ n: e[0], t: e[1], i: e[0].split(' ').map((w) => w[0]).join('') }))",
            ".map((e) => ({ n: e[0], t: e[1], i: e[0].split(' ').map((w) => w[0]).join(''), iOnly: e[0].split(' ').map((w) => w[0]).join(''), href: '/team', img: '' }))")
    return e


def newswire_markup(b):
    b = rep(b, '<a class="feat" href="/newswire"><div class="feat_img ph" style="background: {{ top.tone }}">Release image / partner team photo</div>',
            '<a class="feat" href="{{ top.href }}"><div class="feat_img" style="background: {{ top.tone }}; position: relative; overflow: hidden"><sc-if value="{{ top.img }}"><img class="ph_img" src="{{ top.img }}" alt="" fetchpriority="high"></sc-if></div>')
    b = rep(b, '<a class="nw_r" href="/newswire">', '<a class="nw_r" href="{{ r.href }}">')
    return b


def newswire_engine(e):
    e = rep(e, "top: { date: this.fd(top.date) + ', ' + top.date.slice(0, 4), tag: top.tag, t: top.t, tone: '#8C7350', sum: '[One-line summary pulled from the release.]' },",
            "top: { date: this.fd(top.date) + ', ' + top.date.slice(0, 4), tag: top.tag, t: top.t, tone: '#8C7350', sum: top.sum, href: top.href, img: top.img },")
    e = rep(e, "items: res.filter((r) => r.date.slice(0, 4) === y).map((r) => ({ d: this.fd(r.date), t: r.t, tag: r.tag,", "items: res.filter((r) => r.date.slice(0, 4) === y).map((r) => ({ href: r.href, d: this.fd(r.date), t: r.t, tag: r.tag,")
    return e


def article_markup(b):
    i, j = b.index('<article>'), b.index('</article>') + len('</article>')
    art = '''<article>
<header class="ar_h"><div class="wrap">
<div class="ar_meta"><a class="lnk k" href="/newswire">← Newswire</a><span class="k">Released {{ a.date }}</span><span class="nw_tag">{{ a.tag }}</span><sc-if value="{{ a.ptr }}"><span class="k">{{ a.ptr }}</span></sc-if></div>
<h1 class="ar_t">{{ a.t }}</h1>
<sc-if value="{{ a.img }}"><div class="ar_img" style="position: relative; overflow: hidden"><img class="ph_img" src="{{ a.img }}" alt="" fetchpriority="high"></div></sc-if>
</div></header>
<div class="wrap ar_grid">
<aside class="ar_side"><div class="ar_share"><span class="k" style="margin-bottom: 6px">Share</span><a href="{{ share.li }}" target="_blank" rel="noopener">LinkedIn</a><a href="{{ share.x }}" target="_blank" rel="noopener">X</a><a href="{{ share.fb }}" target="_blank" rel="noopener">Facebook</a><button onClick="{{ copy }}">{{ copyLabel }}</button></div></aside>
<x-rich class="ar_body" html="{{ a.html }}"></x-rich>
<aside class="ar_side"><sc-if value="{{ brand }}"><span class="k">In this release</span><a class="pcard" href="{{ brand.href }}"><span class="pcard_img" style="background: #5A5A55; position: relative; overflow: hidden"><sc-if value="{{ brand.img }}"><img class="ph_img" src="{{ brand.img }}" alt="" loading="lazy"></sc-if></span><span class="pcard_t"><span class="mono">PTR {{ brand.n }} · {{ brand.where }}</span><b>{{ brand.name }}</b><span class="mono">View brand →</span></span></a><a class="lnk k" href="/locations">See it on the map →</a></sc-if></aside>
</div>
<section style="padding-bottom: clamp(90px, 10vw, 150px)"><div class="wrap"><h2 class="h3" style="margin-bottom: 18px">More releases</h2><div class="rel"><sc-for list="{{ more }}" as="m"><a href="{{ m.href }}"><span class="mono">{{ m.d }}</span><b>{{ m.t }}</b><span class="mono">→</span></a></sc-for></div></div></section>
</article>'''
    return b[:i] + art + b[j:]


def article_engine(e):
    return rep(e, "return { copy:", "const D = this.props.data;\n    return { a: D.a, brand: D.brand, more: D.more, share: D.share, copy:")


def locations_markup(b):
    b = rep(b, '<a class="lc_img ph" href="/locations" style="background: {{ c.tone }}"><sc-if value="{{ c.photo }}" hint-placeholder-val="{{ true }}">{{ c.city }}</sc-if>',
            '<a class="lc_img ph" href="{{ c.href }}" style="background: {{ c.tone }}; position: relative; overflow: hidden"><sc-if value="{{ c.img }}"><img class="ph_img" src="{{ c.img }}" alt="" loading="lazy"></sc-if><sc-if value="{{ c.noPhoto }}">{{ c.city }}</sc-if>')
    b = rep(b, '<a class="lc_b mono" href="/locations">{{ c.brand }}</a><a class="lc_go mono" href="/locations"', '<a class="lc_b mono" href="{{ c.brandHref }}">{{ c.brand }}</a><a class="lc_go mono" href="{{ c.href }}"')
    b = rep(b, '<div class="pan_img ph" style="background: {{ sel.tone }}">{{ sel.city }} photo</div>', '<div class="pan_img ph" style="background: {{ sel.tone }}; position: relative; overflow: hidden"><sc-if value="{{ sel.img }}"><img class="ph_img" src="{{ sel.img }}" alt=""></sc-if></div>')
    b = rep(b, '<div><dt class="mono">Google</dt><dd>{{ sel.rating }}</dd></div>', '<sc-if value="{{ sel.rating }}"><div><dt class="mono">Google</dt><dd>{{ sel.rating }}</dd></div></sc-if>')
    b = rep(b, '<div class="pan_ctas"><a class="btn" href="/locations">Location page</a><a class="btn" href="/locations#brands">Brand</a></div>',
            '<div class="pan_ctas"><a class="btn" href="{{ sel.href }}">Location page</a><a class="btn" href="{{ sel.brandHref }}">Brand</a></div>')
    b = rep(b, '<a class="{{ f.cls }}" href="/locations#founders">', '<a class="{{ f.cls }}" href="{{ f.href }}">')
    b = rep(b, '<a class="{{ b.cls }}" href="/locations#brands"', '<a class="{{ b.cls }}" href="{{ b.href }}"')
    b = sub(r'<span class="map_note ph">.*?</span>\s*', '', b)
    b = rep(b, '<select onChange="{{ onBrand }}" aria-label="Brand">', '<select onChange="{{ onBrand }}" value="{{ brandVal }}" aria-label="Brand">')
    b = rep(b, '<option value="{{ o.v }}" selected="{{ o.sel }}">', '<option value="{{ o.v }}">')
    # treatment filter (treatments collection), next to Brand
    b = sub(r'(<label class="sel mono"><span>Brand</span>.*?</label>)', r'\1<label class="sel mono"><span>Treatment</span><select onChange="{{ onTx }}" value="{{ txVal }}" aria-label="Treatment"><sc-for list="{{ txOpts }}" as="o"><option value="{{ o.v }}">{{ o.t }}</option></sc-for></select></label>', b)
    b = rep(b, '<a class="{{ b.cls }}" href="{{ b.href }}" style="background: {{ b.tone }}"><span class="mono bt_n">', '<a class="{{ b.cls }}" href="{{ b.href }}" style="background: {{ b.tone }}"><sc-if value="{{ b.img }}"><img class="bt_img" src="{{ b.img }}" srcset="{{ b.srcSet }}" sizes="(max-width: 820px) 50vw, 25vw" alt="" loading="lazy" decoding="async"></sc-if><span class="mono bt_n">')
    b = rep(b, 'Filter by state or brand. The map and the numbers above follow along.', 'Filter by state, brand or treatment. The map and the numbers above follow along.')
    return b


def locations_engine(e):
    # the US view is sized to the canvas: tick() can run before the first draw (canvas width unknown -> desktop zoom),
    # so whenever the canvas width changes and nothing is selected, re-fit the whole map (phones were stuck zoomed in)
    e = rep(e, "    this.cw = Wc; this.ch = Hc;\n", "    this.cw = Wc; this.ch = Hc;\n    if (this._fitW !== Wc) { this._fitW = Wc; if (this.cam && !this.selLoc && !this.F) { this.cam.x = 600; this.cam.y = 340; this.cam.z = this.zu(); } }\n")
    # real streets fade in under the canvas as it zooms to a location (FocusMap); the canvas keeps the US dot field and pins
    e = rep(e, "ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#151513'; ctx.fillRect(0, 0, Wc, Hc);", "ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, Wc, Hc);")
    e = rep(e, "    this._k = k;\n", "    this._k = k;\n    const real = !!this.rmap && this.rmap.dataset.ready === '1';\n    if (this.rmap) this.rmap.style.opacity = String(cityA);\n    ctx.fillStyle = 'rgba(21,21,19,' + (real ? 1 - cityA : 1).toFixed(3) + ')'; ctx.fillRect(0, 0, Wc, Hc);\n")
    e = rep(e, "    if (cityA > .01) {\n      ctx.globalAlpha = cityA; ctx.lineCap = 'butt';", "    if (cityA > .01 && !real) {\n      ctx.globalAlpha = cityA; ctx.lineCap = 'butt';")
    e = rep(e, "hasSel: !!sel,", "setRealMap: (el) => { this.rmap = el; }, realFocus: this.selLoc || (this.F && this.F.toLoc) || null, hasSel: !!sel,")
    e = rep(e, "const card = (l) => ({ cls:", "const card = (l) => ({ href: l.href, brandHref: l.brandHref, img: l.img, noPhoto: !l.noMedia && !l.img, cls:")
    e = rep(e, "rating: sel.rating.toFixed(1) + ' (' + sel.reviews.toLocaleString('en-US') + ')',", "rating: sel.rating ? sel.rating.toFixed(1) + ' (' + sel.reviews.toLocaleString('en-US') + ')' : '', href: sel.href, brandHref: sel.brandHref, img: sel.img,")
    e = rep(e, "{ k: 'Providers', v: hasF ? '[n]' : '145' }", "{ k: 'Providers', v: hasF ? '–' : '145' }")
    e = rep(e, "{ k: 'Annual practice visits', v: '[n]' }, ", "")
    e = rep(e, "l: '[Label: per year?]',", "l: '[Label]',")
    e = rep(e, "founders: D.F.map((f) => ({ name: f[0],", "founders: D.F.map((f) => ({ href: f[4], name: f[0],")
    e = rep(e, "onBrand: (e) => set({ brand: e.target.value }),", "onBrand: (e) => set({ brand: e.target.value }), brandVal: fb || '', onTx: (e) => set({ tx: e.target.value }), txVal: ft, txOpts: [{ v: '', t: 'All treatments' }].concat(D.T || []),")
    e = rep(e, "fb = s.brand || '', fs = s.states || [],", "fb = s.brand || '', ft = s.tx || '', fs = s.states || [],")
    e = rep(e, "const match = (l, skipState) => (!fb || l.n === fb) &&", "const match = (l, skipState) => (!fb || l.n === fb) && (!ft || (l.tx || []).indexOf(ft) >= 0) &&")
    e = rep(e, "const hasF = !!(q || fb || fs.length);", "const hasF = !!(q || fb || ft || fs.length);")
    e = rep(e, "clear: () => set({ q: '', brand: '', states: [] }),", "clear: () => set({ q: '', brand: '', tx: '', states: [] }),")
    e = rep(e, "if (fb) p.push('brand=' + fb);", "if (fb) p.push('brand=' + fb); if (ft) p.push('treatment=' + ft);")
    e = rep(e, "return { n, name: D.B[n].name, tone: D.B[n].tone,", "return { n, href: D.B[n].href, img: D.B[n].img || '', srcSet: D.B[n].srcSet || '', name: D.B[n].name, tone: D.B[n].tone,")
    return e


def founder_markup(b):
    b = rep(b, '<a href="/locations#brands" style="text-decoration: none">{{ b.name }}</a>', '<a href="{{ b.href }}" style="text-decoration: none">{{ b.name }}</a>')
    b = rep(b, '<span class="bmark b-016" aria-hidden="true"></span>', '<span class="bmark b-{{ b.n }}" aria-hidden="true"></span>')
    b = rep(b, '<p class="fmeta">Founder, {{ b.name }}<br>{{ f.markets }} · Practicing since {{ f.since }}</p>', '<p class="fmeta">{{ f.role }}, {{ b.name }}<br>{{ f.markets }}</p>')
    b = rep(b, '<a class="btn" href="{{ b.book }}" target="_blank" rel="noopener">', '<sc-if value="{{ b.book }}"><a class="btn" href="{{ b.book }}" target="_blank" rel="noopener">')
    b = rep(b, '<span class="ext" aria-hidden="true">↗</span></a>', '<span class="ext" aria-hidden="true">↗</span></a></sc-if>')
    b = rep(b, '<p class="eyebrow">01 / Who she is</p>', '<p class="eyebrow">01 / Who {{ f.first }} is</p>')
    b = sub(r'<h2 class="lead">She was trained for four days\. Her injectors train for months\.</h2>\s*<div class="body cols">.*?</div>',
            '<sc-if value="{{ f.headline }}"><h2 class="lead">{{ f.headline }}</h2></sc-if><x-rich class="body cols" html="{{ f.bioHtml }}"></x-rich>', b)
    b = sub(r'(<div class="figs">.*?</sc-for>\s*</div>)', r'<sc-if value="{{ hasFigs }}">\1</sc-if>', b)
    b = rep(b, '<h2 class="h3">From the ICU to PTR 016.</h2>', '<h2 class="h3">The road to {{ b.ptr }}.</h2>')
    b = gate(b, 'THE PATH', 'hasPath')
    b = rep(b, '<p class="eyebrow">03 / How she practices</p>', '<p class="eyebrow">03 / How {{ f.first }} practices</p>')
    b = gate(b, 'HOW SHE PRACTICES', 'hasRules')
    b = rep(b, '<a class="led" href="#record"><span class="led_y">{{ r.y }}</span><span class="led_k">{{ r.k }}</span><b>{{ r.t }}</b><span class="led_o">{{ r.o }}</span></a>', '<div class="led"><span class="led_y">{{ r.y }}</span><span class="led_k">{{ r.k }}</span><b>{{ r.t }}</b><span class="led_o">{{ r.o }}</span></div>')
    b = gate(b, 'ON THE RECORD', 'hasRecord')
    b = rep(b, '05 / Why she partnered', '{{ nQ }} / In {{ f.first }}&#39;s words')
    b = sub(r'<div class="film why_film">.*?</button></div>\s*', '', b)
    b = rep(b, '<figure class="why_q"><blockquote>“I felt like they had a firm direction. They had very high standards, and it matched ours.”</blockquote><figcaption class="mono">{{ f.name }} / Interview / 00:13:16</figcaption></figure>',
            '<sc-for list="{{ quotes }}" as="q"><figure class="why_q"><blockquote>“{{ q.text }}”</blockquote><figcaption class="mono">{{ f.name }} / {{ q.source }}</figcaption></figure></sc-for>')
    b, n = cut(b, r'<div class="ba">', 'div')
    assert n == 1
    b = gate(b, 'WHY SHE PARTNERED', 'hasQuotes')
    b = rep(b, "06 / The room she's in", '{{ nRoom }} / The room {{ f.first }} is in')
    b = rep(b, 'These are the people Michelle calls.', 'These are the people {{ f.first }} calls.')
    b = rep(b, '<a class="peer" href="/locations#founders">', '<a class="peer" href="{{ p.href }}">')
    b = rep(b, '07 / Her practice', '{{ nPrac }} / {{ f.first }}&#39;s practice')
    b = rep(b, '<a class="prac_brand" href="/locations#brands">', '<a class="prac_brand" href="{{ b.href }}">')
    b = rep(b, '<span class="mono" style="font-size: 10.5px; opacity: .75">{{ f.markets }} · Est {{ b.est }}</span>', '<span class="mono" style="font-size: 10.5px; opacity: .75">{{ f.markets }}<sc-if value="{{ b.est }}"> · Est {{ b.est }}</sc-if></span>')
    b = rep(b, '<a class="prac_loc" href="/locations">', '<a class="prac_loc" href="{{ l.href }}">')
    b = rep(b, '<b>{{ l.city }}, {{ l.st }}</b>', '<b>{{ l.label }}</b>')
    b = rep(b, '<sc-if value="{{ l.noImg }}" hint-placeholder-val="{{ true }}">{{ l.city }} photo</sc-if>', '<sc-if value="{{ l.noImg }}" hint-placeholder-val="{{ true }}">{{ l.city }}</sc-if>')
    return b


def founder_engine(e):
    i, j = e.index('  renderVals() {'), e.rindex('}')
    return e[:i] + '''  renderVals() {
    const { b, f, path, rules, quotes, peers, record = [] } = this.data(), on = !!(this.state || {}).pathOn || this.rm;
    const n0 = record.length ? 4 : 3, nn = (k) => String(k).padStart(2, '0');
    return {
      b, f, quotes,
      heroH: this.tall ? '820px' : 'calc(100svh - 126px)',
      figs: [], hasFigs: false, hasRecord: record.length > 0, record,
      nQ: nn(n0 + 1), nRoom: nn(n0 + (quotes.length ? 2 : 1)), nPrac: nn(n0 + (quotes.length ? 3 : 2)),
      hasPath: path.length > 1, hasRules: rules.length > 0, hasQuotes: quotes.length > 0,
      setPath: (el) => {
        if (!el || this.io || typeof IntersectionObserver === 'undefined') return;
        this.io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { this.setState({ pathOn: true }); this.io.disconnect(); } }, { threshold: .25 });
        this.io.observe(el);
      },
      tlCls: 'tl' + (on ? ' is-on' : ''),
      path: path.map((p, i) => ({ y: p.y, t: p.t, d: p.d, cls: 'step' + (p.alpha ? ' alpha' : (i === path.length - (path[path.length - 1].alpha ? 2 : 1) ? ' now' : '')), delay: 200 + i * 140 })),
      rules: rules.map((r, i) => ({ n: String(i + 1).padStart(2, '0'), t: r.t, d: r.d })),
      peers: peers.map((p) => Object.assign({}, p, { hasImg: !!p.img, noImg: !p.img, init: p.name.replace('Dr. ', '').split(' ').map((w) => w[0]).join('').slice(0, 2) }))
    };
  }
''' + e[j:]


HERO_VIDEO = ('<video class="hero_vid" ref="{{ vidRef }}" poster="{{ loc.heroPoster }}" autoplay muted loop playsinline preload="auto" aria-hidden="true">'
              '<sc-if value="{{ loc.heroAv1 }}"><source src="{{ loc.heroAv1 }}" type="video/mp4; codecs=av01.0.08M.08"></sc-if>'
              '<sc-if value="{{ loc.heroSmall }}"><source src="{{ loc.heroSmall }}" type="video/mp4" media="(max-width: 820px)"></sc-if>'
              '<source src="{{ loc.heroVideo }}" type="video/mp4"></video>')


JOINED = """<!-- ============ JOINED: tuck-in chapter (tuck-ins.chapter). Shows once the tuck-in has a headline. ============ -->
<section class="sec" style="padding-bottom: clamp(60px, 7vw, 110px)">
<div class="wrap">
<hr class="rule" style="margin-bottom: clamp(36px, 4vw, 60px)">
<div class="split" style="align-items: end">
<div><p class="eyebrow">{{ jn.eyebrow }}</p><h2 class="h3" style="max-width: 16ch; margin: 0">{{ jn.h }}</h2></div>
<div><sc-if value="{{ jn.intro }}"><p class="body" style="margin: 0">{{ jn.intro }}</p></sc-if></div>
</div>
<sc-if value="{{ jn.hasPair }}"><div class="tk_pair">
<figure class="tk_f">
<div class="tk_who"><span class="tk_av"><sc-if value="{{ jn.a.img }}"><img src="{{ jn.a.img }}" alt="{{ jn.a.name }}" loading="lazy"></sc-if><sc-if value="{{ jn.a.noImg }}">{{ jn.a.init }}</sc-if></span><div><span class="tk_n">{{ jn.a.name }}</span><span class="tk_o">{{ jn.a.line }}</span></div></div>
<sc-if value="{{ jn.a.q }}"><blockquote>&ldquo;{{ jn.a.q }}&rdquo;</blockquote><figcaption>{{ jn.a.s }}</figcaption></sc-if>
</figure>
<div class="tk_join" aria-hidden="true"><b>+</b><sc-if value="{{ jn.yr }}"><span>{{ jn.yr }}</span></sc-if></div>
<figure class="tk_f">
<div class="tk_who"><span class="tk_av"><sc-if value="{{ jn.b.img }}"><img src="{{ jn.b.img }}" alt="{{ jn.b.name }}" loading="lazy"></sc-if><sc-if value="{{ jn.b.noImg }}">{{ jn.b.init }}</sc-if></span><div><span class="tk_n">{{ jn.b.name }}</span><span class="tk_o">{{ jn.b.line }}</span></div></div>
<sc-if value="{{ jn.b.q }}"><blockquote>&ldquo;{{ jn.b.q }}&rdquo;</blockquote><figcaption>{{ jn.b.s }}</figcaption></sc-if>
</figure>
</div></sc-if>
<sc-if value="{{ jn.hasKept }}"><dl class="tk_kept"><sc-for list="{{ jn.kept }}" as="k"><div><dt>{{ k.k }}</dt><dd><b>{{ k.t }}</b>{{ k.line }}<sc-if value="{{ k.q }}"><q>&ldquo;{{ k.q }}&rdquo;</q><small>{{ k.s }}</small></sc-if></dd></div></sc-for></dl></sc-if>
<sc-if value="{{ jn.hasFilms }}"><div class="tk_films">
<div class="tk_films_h"><p class="eyebrow">{{ jn.filmsH }}</p></div>
<div class="tk_fr"><sc-for list="{{ jn.films }}" as="f"><figure class="tk_v"><div class="tk_vf"><video src="{{ f.src }}" poster="{{ f.poster }}" controls preload="none" playsinline></video></div><figcaption><b>{{ f.t }}</b>{{ f.line }}<sc-if value="{{ f.q }}"><q>&ldquo;{{ f.q }}&rdquo;</q></sc-if></figcaption></figure></sc-for></div>
</div></sc-if>
</div>
</section>
"""

JOINED_CSS = """.b_top,.crumb{background:var(--bone)}
.formerly{display:inline-flex;align-items:center;height:28px;padding:0 13px;border:1px dashed rgba(232,228,218,.55);border-radius:999px;font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;margin-left:8px}
.tk_pair{display:grid;grid-template-columns:minmax(0,1fr) 112px minmax(0,1fr);align-items:stretch;margin-top:clamp(28px,3vw,44px)}
.tk_f{margin:0;display:flex;flex-direction:column;gap:20px;min-width:0}
.tk_who{display:grid;grid-template-columns:64px minmax(0,1fr);gap:16px;align-items:center}
.tk_av{width:64px;height:64px;border-radius:50%;overflow:hidden;background:#C9C3B8;display:grid;place-items:center;font-family:var(--disp);font-weight:900;font-size:18px;color:rgba(14,14,13,.4)}
.tk_av img{width:100%;height:100%;object-fit:cover}
.tk_n{display:block;font-family:var(--h3);font-weight:700;font-size:18px;line-height:1.2}
.tk_o{display:block;font-family:var(--mono);font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-top:4px}
.tk_f blockquote{margin:0;font-family:var(--h3);font-weight:700;font-size:clamp(20px,1.8vw,26px);line-height:1.22;letter-spacing:-.01em}
.tk_f figcaption{font-family:var(--mono);font-size:10px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-top:auto}
.tk_join{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.tk_join::before{content:"";position:absolute;top:0;bottom:0;left:50%;width:1px;background:var(--line)}
.tk_join b{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--ink);color:var(--bone);font-family:var(--disp);font-weight:900;font-size:20px}
.tk_join span{position:relative;font-family:var(--mono);font-size:10.5px;letter-spacing:.08em;background:var(--bone);padding:4px 6px}
.tk_kept{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,2vw,28px);margin:clamp(40px,4vw,64px) 0 0}
.tk_kept div{border-top:1px solid var(--ink);padding-top:14px}
.tk_kept dt{font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.tk_kept dd{margin:10px 0 0;font-size:14.5px;line-height:1.5;color:#2E2C28}
.tk_kept dd b{display:block;font-family:var(--h3);font-size:19px;color:var(--ink);margin-bottom:4px}
.tk_kept dd q{display:block;quotes:none;font-family:var(--h3);font-weight:700;font-size:15px;color:var(--ink);margin-top:10px}
.tk_kept dd small{display:block;font-family:var(--mono);font-size:9.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-top:4px}
.tk_films{margin-top:clamp(48px,5vw,80px);border-top:1px solid var(--line);padding-top:clamp(28px,3vw,40px)}
.tk_films_h{display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap;margin-bottom:22px}
.tk_films_h .eyebrow{margin:0}
.tk_fr{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:clamp(12px,1.4vw,20px)}
.tk_v{margin:0}
.tk_vf{position:relative;aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:linear-gradient(170deg,#3A342C,#1B1916 70%)}
.tk_vf video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tk_v figcaption{margin-top:12px;font-size:13.5px;line-height:1.45;color:var(--muted)}
.tk_v figcaption b{display:block;font-family:var(--h3);font-size:16px;color:var(--ink);margin-bottom:2px}
.tk_v figcaption q{display:block;quotes:none;font-family:var(--h3);font-weight:700;color:var(--ink);margin-top:8px}
@media (max-width:820px){.tk_pair{grid-template-columns:1fr}.tk_join{flex-direction:row;padding:22px 0}.tk_join::before{top:50%;bottom:auto;left:0;right:0;width:auto;height:1px}.tk_kept{grid-template-columns:1fr}.tk_fr{grid-auto-columns:72vw;overflow-x:auto;scroll-snap-type:x mandatory}.tk_v{scroll-snap-align:start}}
"""


def location_markup(b):
    b = rep(b, '<a href="/locations#brands" style="text-decoration: none">{{ b.name }}</a>', '<a href="{{ b.href }}" style="text-decoration: none">{{ b.name }}</a>')
    b = rep(b, '<video class="hero_vid" ref="{{ vidRef }}" src="{{ loc.heroVideo }}" poster="{{ loc.heroPoster }}" autoplay muted loop playsinline aria-hidden="true"></video>', HERO_VIDEO)
    book = '<a class="btn" href="{{ b.book }}" target="_blank" rel="noopener">Book at {{ b.short }}<span class="ext" aria-hidden="true">↗</span></a>'
    assert book in b
    b = b.replace(book, '<sc-if value="{{ b.book }}">' + book + '</sc-if>')
    b = rep(b, '<sc-if value="{{ loc.noImg }}" hint-placeholder-val="{{ true }}">{{ loc.city }}<br>photo</sc-if>', '<sc-if value="{{ loc.noImg }}" hint-placeholder-val="{{ true }}">{{ loc.city }}</sc-if>')
    b = sub(r'<span class="ph map_hph">.*?</span>\s*', '', b)
    b = sub(r'<span class="map_note ph">.*?</span>\s*', '', b)
    b = rep(b, '<div class="v_col"><p class="eyebrow">Hours</p>', '<sc-if value="{{ visit.hasHours }}"><div class="v_col"><p class="eyebrow">Hours</p>')
    b = rep(b, '<div><span>{{ h.d }}</span><b>{{ h.t }}</b></div></sc-for></div></div>', '<div><span>{{ h.d }}</span><b>{{ h.t }}</b></div></sc-for></div></div></sc-if>')
    b = rep(b, '<div class="v_col"><p class="eyebrow">Phone</p><p class="v_t"><a href="{{ visit.tel }}">{{ visit.phone }}</a></p></div>', '<sc-if value="{{ visit.phone }}"><div class="v_col"><p class="eyebrow">Phone</p><p class="v_t"><a href="{{ visit.tel }}">{{ visit.phone }}</a></p></div></sc-if>')
    b = rep(b, '<div class="v_col"><p class="eyebrow">Arriving</p><p class="v_t">{{ visit.arrive }}</p></div>', '<sc-if value="{{ visit.arrive }}"><div class="v_col"><p class="eyebrow">Arriving</p><p class="v_t">{{ visit.arrive }}</p></div></sc-if>')
    b = rep(b, '<p class="sub">{{ loc.facts }}</p>', '<sc-if value="{{ loc.facts }}"><p class="sub">{{ loc.facts }}</p></sc-if>')
    b = rep(b, '<div class="body inside_story"><span class="draft">Draft copy</span><sc-for list="{{ story }}" as="p" hint-placeholder-count="2"><p>{{ p.t }}</p></sc-for></div>', '<x-rich class="body inside_story" html="{{ storyHtml }}"></x-rich>')
    b = rep(b, '<x-rich class="body inside_story" html="{{ storyHtml }}"></x-rich>', '<sc-if value="{{ hasStory }}"><x-rich class="body inside_story" html="{{ storyHtml }}"></x-rich></sc-if>')
    # gallery (locations.gallery): real photos, first two large, the rest in threes
    for k in ('gal2', 'gal3'):
        b = rep(b, '<sc-for list="{{ ' + k + ' }}" as="g" hint-placeholder-count="' + ('2' if k == 'gal2' else '3') + '"><figure><div class="img ph">{{ g.ph }}</div><figcaption class="cap"><b>{{ g.k }}</b>{{ g.t }}</figcaption></figure></sc-for>',
                '<sc-for list="{{ ' + k + ' }}" as="g"><figure><div class="img"><img class="ph_img" src="{{ g.src }}" alt="{{ g.alt }}" loading="lazy" decoding="async"></div><figcaption class="cap"><b>{{ g.k }}</b>{{ g.t }}</figcaption></figure></sc-for>')
    b = gate(b, 'INSIDE', 'hasInside')
    # location name (Refined at Blossom) and the tuck-in chapter
    pill = '<span class="pill">{{ b.ptr }} location</span>'
    assert b.count(pill) == 2
    b = b.replace(pill, pill + '<sc-if value="{{ former }}"><span class="formerly">Formerly {{ former }}</span></sc-if>')
    b = rep(b, '<h2 class="h3">Inside {{ b.name }} {{ loc.city }}</h2>', '<h2 class="h3">Inside {{ loc.insideT }}</h2>')
    b = rep(b, 'From patients of {{ b.short }} {{ loc.city }}, on Google.', 'From patients of {{ loc.label }}, on Google.')
    b = rep(b, 'Also {{ b.short }} {{ sib.city }}</h2>', 'Also {{ sib.label }}</h2>')
    ins = re.search(r'<!-- =+ INSIDE =+ -->', b)
    b = b[:ins.start()] + JOINED + b[ins.start():]
    b = gate(b, 'JOINED', 'hasJoined')
    b = rep(b, '<span class="card_txt"><b>{{ b.name }}</b>', '<span class="card_txt"><b>{{ loc.cardT }}</b>')
    b = rep(b, '<p class="sub">{{ provLine }}</p>', '<sc-if value="{{ provLine }}"><p class="sub">{{ provLine }}</p></sc-if>')
    b = gate(b, 'IN THEIR WORDS', 'hasReviews')
    # live Google reviews (src/lib/reviews.ts): aggregate, up to 6 cards, author linked to their Google profile
    b = sub(r'<div class="rv_agg">.*?</div>\n<div class="rv">.*?</div>\n<span class="rv_note">.*?</span>',
            '<div class="rv_agg"><span class="rv_n">{{ rv.rating }}</span><span class="rv_st" role="img" aria-label="{{ rv.rating }} out of 5 stars"><i style="width: {{ rv.pct }}%"></i></span><span class="rv_c">{{ rv.count }} Google reviews</span><a class="rv_all" href="{{ rv.uri }}" target="_blank" rel="noopener">Read all on Google<span class="ext" aria-hidden="true">↗</span></a></div>\n</div>\n'
            '<div class="rv"><sc-for list="{{ rv.items }}" as="r"><figure class="{{ r.cls }}"><sc-if value="{{ r.tag }}"><span class="rv_tag">{{ r.tag }}</span></sc-if><blockquote>{{ r.t }}</blockquote>'
            '<sc-if value="{{ r.long }}"><label class="rv_more"><input type="checkbox" class="rv_x"><span class="rv_m">Read more</span><span class="rv_l">Show less</span></label></sc-if>'
            '<figcaption class="rv_f"><span><a class="rv_who" href="{{ r.whoUri }}" target="_blank" rel="noopener nofollow"><b>{{ r.who }}</b></a> / {{ r.when }}</span><span>via Google</span></figcaption></figure></sc-for></div>', b)
    b = rep(b, '<p class="sub">Partner since {{ b.since }}</p><span class="draft">Draft copy</span>', '<p class="sub">Partner since {{ b.since }}</p>')
    b = gate(b, 'SINCE ALPHA', 'hasSince')
    b = gate(b, 'STATS', 'hasStats')
    b = gate(b, 'OPEN ROLES', 'hasRoles')
    b = rep(b, '<a href="#sibling" style="display: block; text-decoration: none"><div class="img ph" style="background: {{ sib.tone }}; color: rgba(232,228,218,.6)">{{ sib.city }} interior</div></a>',
            '<a href="{{ sib.href }}" style="display: block; text-decoration: none"><div class="img ph" style="background: {{ sib.tone }}; color: rgba(232,228,218,.6); position: relative; overflow: hidden"><sc-if value="{{ sib.img }}"><img class="ph_img" src="{{ sib.img }}" alt="" loading="lazy"></sc-if></div></a>')
    b = rep(b, '<a href="#sibling">View {{ b.short }} {{ sib.city }} →</a>', '<a href="{{ sib.href }}">View {{ sib.label }} →</a>')
    return b


def location_engine(e):
    e = sub(r'\n  brand\(\) \{.*?\n  \}\n', '\n  brand() { return this.props.data.b; }\n', e)
    e = rep(e, '  li() { return this.props.denver ? 1 : 0; }', '  li() { return this.props.data.li; }')
    e = rep(e, "sb = B.locations[1 - li];", "sb = B.locations[(li + 1) % B.locations.length];")
    e = rep(e, "galOn: !loc.noGallery,", "galOn: (loc.gal || []).length > 0, hasInside: !!loc.storyHtml || (loc.gal || []).length > 0, hasStory: !!loc.storyHtml, storyHtml: loc.storyHtml, hasReviews: !!(loc.rv && loc.rv.items.length >= 3), rv: loc.rv || { items: [] }, hasStats: false, hasRoles: false, hasSince: (loc.ms || []).length > 0 || !!(loc.quote && loc.quote.t),")
    e = rep(e, "sib: Object.assign({}, sb, { place: sb.city + ', ' + sb.st }),", "sib: Object.assign({}, sb, { place: sb.city + ', ' + sb.st }),")
    e = sub(r"visit: \{ hours: .*?arrive: loc\.arrive \|\| '\[Parking and entrance note\.\]' \},",
            "visit: { hours: (loc.hours || []).map((h) => ({ d: h[0], t: h[1] })), hasHours: (loc.hours || []).length > 0, phone: loc.phone || '', tel: 'tel:' + String(loc.phone || '').replace(/[^0-9+]/g, ''), arrive: loc.arrive || '' },", e)
    e = rep(e, "ms: (loc.ms || [['[Year]', '[Milestone at this address.]']]).map((m) => ({ y: m[0], t: m[1] })),", "ms: (loc.ms || []).map((m) => ({ y: m[0], t: m[1] })),")
    e = rep(e, "const n = m.reduce((a, x) => a + x[1], 0) || loc.providers; return n + ' providers'", "const n = m.reduce((a, x) => a + x[1], 0) || loc.providers; if (!n) return ''; return n + ' providers'")
    e = sub(r"leads: \[.*?\]\.map\(\(p\) => \(\{ \.\.\.p,", "leads: B.leads(loc).map((p) => ({ ...p,", e) if False else e
    e = sub(r"leads: \[\s*\{ name: B\.founder.*?\n      \]\.map",
            "leads: [...(B.founders || []), loc.lead && loc.lead.name ? Object.assign({ role: 'Lead provider, ' + loc.city }, loc.lead) : null].filter(Boolean).map", e)
    GK = "{ arrival: 'Arrival', 'front-desk': 'Front desk', 'treatment-room': 'Treatment room', consult: 'Consult', retail: 'Retail', detail: 'Detail' }"
    gal = "(loc.gal || []).map((g) => ({ src: g.src, alt: g.alt || '', k: " + GK + "[g.kind] || '', t: g.caption || '' }))"
    e = rep(e, "gal2: [{ k: 'Arrival', t: '[Caption about the arrival]', ph: 'Place image / exterior or entry' }, { k: 'Front desk', t: '[Caption]', ph: 'Place image / reception' }],", "gal2: " + gal + ".slice(0, 2),")
    e = rep(e, "gal3: [{ k: 'Treatment room', t: '[Caption]', ph: 'Place image' }, { k: 'Consult', t: '[Caption]', ph: 'Place image' }, { k: 'Retail', t: '[Caption]', ph: 'Place image' }],", "gal3: " + gal + ".slice(2),")
    e = rep(e, "mapAria: mapHero ? B.short + ' / ' + loc.place : 'Location',", "mapAria: mapHero ? (loc.name || B.short) + ' / ' + loc.place : 'Location',")
    e = rep(e, "b: B, loc, title: B.short + ' / ' + loc.place,", "b: B, loc: Object.assign(loc, { insideT: loc.name || B.name + ' ' + loc.city, cardT: loc.name || B.name }), title: (loc.name || B.short) + ' / ' + loc.place, former: this.props.data.former || '', hasJoined: !!this.props.data.joined, jn: this.joinedVals(),")
    e = rep(e, '  renderVals() {', '''  joinedVals() {
    const J = this.props.data.joined;
    if (!J) return { pair: [], kept: [], films: [], a: {}, b: {} };
    const who = (p) => Object.assign({}, p || {}, { noImg: !(p && p.img) });
    return Object.assign({}, J, { hasPair: J.pair.length === 2, a: who(J.pair[0]), b: who(J.pair[1]), hasKept: J.kept.length > 0, hasFilms: J.films.length > 0,
      filmsH: J.films.length === 1 ? 'The story on film' : 'The story in ' + ['', 'one', 'two', 'three', 'four'][J.films.length] + ' films' });
  }
  renderVals() {''')
    e = rep(e, 'this.tick(now, dt); this.draw(now);', 'this.tick(now, dt); // the real map (MapStage) renders the scene; draw() stays as the fallback reference')
    return e


MAP_CSS = ('.map_gl{position:absolute;inset:0}\n.map_gl .maplibregl-ctrl-attrib{background:rgba(14,14,13,.5);color:rgba(232,228,218,.5)}\n'
           '.map_gl .maplibregl-ctrl-attrib a{color:rgba(232,228,218,.6)}\n.map_gl .maplibregl-ctrl-attrib-button{filter:invert(1);opacity:.5}\n')
MAP_IMPORT = "import { MapStage } from '@/components/site/MapStage'\n"


def locations_jsx(j):
    i = j.index('<canvas className="map_cv"')
    return j[:i] + '<FocusMap loc={v.realFocus} setRef={v.setRealMap} />' + j[i:]


def location_jsx(j):
    cv = '<canvas className="map_cv" ref={v.setCanvas} aria-hidden="true"></canvas>'
    assert j.count(cv) == 1
    j = j.replace(cv, '<MapStage locs={[props.data.b.locations[props.data.li]]} idx={0} />' + cv)
    lead = '{/* ============ WHO LEADS HERE ============ */}'
    assert j.count(lead) == 1
    return j.replace(lead, '<Treatments groups={props.data.treatments} where={props.data.b.locations[props.data.li].label} />\n' + lead)


REEL_CSS = """
.reel_v{width:100%;height:min(56.25vw,92svh);background:#0E0E0D}
.reel_video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.reel_v .reel_unmute{z-index:2;opacity:.85;transition:opacity .3s}
.reel_v .reel_unmute:hover{opacity:1}
@media (max-width:720px){.reel_v{height:min(177.78vw,88svh)}}
"""


def main_markup(b):
    b, n = cut(b, r'<header class="wrap">', 'header', '<x-nav></x-nav>'); assert n == 1
    i = b.find('<!-- ============ PLAYER'); assert i > 0
    b = b[:i]  # board audio player: episodes play in the site player
    # theater: the real brand film (renditions from the CMS); no simulated timeline or captions
    b = sub(r'<div class="th_cap" style="opacity: \{\{ th.capOp \}\}">\{\{ th.cap \}\}</div>\s*', '', b)
    b = sub(r'<div class="th_ctrl">.*?<span class="th_time">.*?</span>\s*</div>\s*', '', b)
    b = rep(b, '<div class="th_screen">', '<div class="th_screen"><sc-if value="{{ th.src }}"><video class="th_vid" src="{{ th.src }}" poster="{{ th.poster }}" ref="{{ thVid }}" autoplay controls playsinline></video></sc-if>')
    b = rep(b, '<span>{{ th.founder }} · {{ th.role }}</span>', '<sc-if value="{{ th.founder }}"><span>{{ th.founder }} · {{ th.role }}</span></sc-if>')
    b = rep(b, '<span>Film {{ th.idx }} of 15</span>', '<span>Film {{ th.idx }} of {{ th.total }}</span>')
    b = rep(b, '<a class="btn btn-light" href="#partner" style="color: #F3F0E9">Open partner page</a>', '<a class="btn btn-light" href="{{ cur.href }}" onClick="{{ thClose }}" style="color: #F3F0E9">Open partner page</a>')
    # hero numbers from the CMS
    for k, lab in (('15', 'Brands'), ('36', 'Locations'), ('12', 'States')):
        b = rep(b, '<div class="stat_num">' + k + '<svg', '<div class="stat_num">{{ net.' + lab.lower() + ' }}<svg')
    b = rep(b, '<a class="ulink" href="#how">How partnership works</a>', '<a class="ulink" href="/how-it-works">How partnership works</a>')
    # reel: brand hero posters in join order until the network reel is cut
    b = sub(r'<div class="reel_spec ph">.*?</div>', '<sc-for list="{{ reel }}" as="r"><img class="{{ r.cls }}" src="{{ r.src }}" alt="" loading="lazy"></sc-for>', b)
    b = sub(r'<button class="btn btn-light reel_unmute".*?</button>', '', b)
    # reel is now the Alpha 2025 film: desktop and mobile cuts, muted loop, Sound on (src/components/site/HomeReel.tsx)
    b = sub(r'<section class="reel" aria-label="Network reel">.*?</section>', '<x-homereel desktop="{{ reelVid.d }}" mobile="{{ reelVid.m }}"></x-homereel>', b)
    # partners: rows and frame link to the brand page
    b = rep(b, '<button class="{{ p.cls }}" onMouseEnter="{{ p.hover }}" onFocus="{{ p.focus }}" onClick="{{ p.open }}" role="listitem"><span>{{ p.n }}</span><span class="nm">{{ p.name }}</span><span class="ct">{{ p.city }}</span><span class="yr">{{ p.yr }}</span></button>',
            '<a class="{{ p.cls }}" href="{{ p.href }}" onMouseEnter="{{ p.hover }}" onFocus="{{ p.focus }}" role="listitem" style="text-decoration: none"><span>{{ p.n }}</span><span class="nm">{{ p.name }}</span><span class="ct">{{ p.city }}</span><span class="yr">{{ p.yr }}</span></a>')
    b = rep(b, '<button class="{{ frameCls }}" onClick="{{ openCur }}" aria-label="Play {{ cur.name }} film">', '<button class="{{ frameCls }}" onClick="{{ openCur }}" aria-label="{{ cur.frameLabel }}">')
    b = sub(r'<span class="p_dur">1:30</span>\s*</button>', '</button>', b)
    # the cover is the brand page's film moment: its poster frame, the A mark, a rule, "The [Brand] Story", a Play label on the cursor
    b = sub(r'<span class="p_pv"><i></i>Preview</span>\s*<span class="p_play" aria-hidden="true">.*?</span>\s*',
            '<sc-if value="{{ cur.film }}"><div class="film_card" aria-hidden="true"><span class="film_mark"><span class="amark"></span></span><i class="film_rule"></i><span class="film_name">The {{ cur.story }} Story</span></div>'
            '<span class="film_cur" aria-hidden="true"><svg width="12" height="14" viewBox="0 0 12 14"><path d="M1 1l10 6-10 6z" fill="#0E0E0D"></path></svg><span>Play</span></span></sc-if>\n', b)
    b = rep(b, '<button class="{{ frameCls }}" onClick="{{ openCur }}" aria-label="{{ cur.frameLabel }}">', '<button class="{{ frameCls }}" onClick="{{ openCur }}" onMouseMove="{{ frameMove }}" aria-label="{{ cur.frameLabel }}">')
    b = rep(b, '<span>Partnered [Mo YYYY]</span>', '<span>{{ cur.since }}</span>')
    b = rep(b, '<a class="p_who" href="/locations#founders">', '<a class="p_who" href="{{ cur.founderHref }}">')
    b = rep(b, '<div class="p_pile" aria-label="Team"><i></i><i></i><i></i><i></i></div>', '')
    b = rep(b, '<a class="btn" href="#partner">Open partner page</a>', '<a class="btn" href="{{ cur.href }}">Open partner page</a>')
    # people: CMS departments with real faces
    # the whole card opens the department (stretched link on the button); every face opens that person's profile
    b = rep(b, '<a class="btn" href="/team" style="align-self: flex-start; height: 28px; padding: 0 12px; font-size: 10px">Meet department</a>', '<a class="btn dept_go" href="{{ d.href }}" style="align-self: flex-start; height: 28px; padding: 0 12px; font-size: 10px">Meet department</a>')
    b = rep(b, '<div class="dept_avs"><span class="av">··</span><span class="av">··</span><span class="av">··</span><span class="av">··</span></div> <span class="dept_count">[N] people</span>'.replace(' <', '\n<') if False else '<div class="dept_avs"><span class="av">··</span><span class="av">··</span><span class="av">··</span><span class="av">··</span></div>',
            '<div class="dept_avs"><sc-for list="{{ d.avs }}" as="a"><a class="av" href="{{ a.href }}" title="{{ a.name }}" aria-label="{{ a.name }}" style="overflow: hidden; position: relative">' + ph_img('a.img', '{{ a.iOnly }}') + '</a></sc-for></div>')
    b = rep(b, '<span class="dept_count">[N] people</span>', '')
    b = rep(b, '<a class="btn" href="#team-all">Meet the whole team</a>', '<a class="btn" href="/team">Meet the whole team</a>')
    # stories
    b = sub(r'<span class="story_ph ph">.*?</span>\s*', '', b)
    b = sub(r'<div style="display: flex; justify-content: flex-end; margin-top: 36px"><a class="btn" href="#stories-all">See more stories</a></div>', '', b)
    # practice
    b = sub(r'<span class="practice_ph ph">.*?</span>', '', b)
    b = sub(r'<a class="btn btn-light" href="#classes"[^>]*>See classes</a>', '', b)
    # podcasts: CMS shows and covers
    b = sub(r'<div class="stat"><div class="stat_num">7</div><div class="stat_label">Shows</div></div>\s*<div class="stat"><div class="stat_num">\[#\]</div><div class="stat_label">Episodes</div></div>\s*<div class="stat"><div class="stat_num">\[#\]</div><div class="stat_label">Listens</div></div>',
            '<div class="stat"><div class="stat_num">{{ nShows }}</div><div class="stat_label">Shows</div></div>', b)
    i = b.index('<div class="track" style="gap: 8px; transform: translateX({{ podShift }})">'); j = b.index('</div>\n</div>\n<p class="ph"', i) if '</div>\n</div>\n<p class="ph"' in b[i:] else None
    k = b.index('<p class="ph" style="margin: 18px 0 0; color: #5C5952">[Typographic stand-ins / swap for real cover art]</p>')
    seg = b[i:k]
    close = seg.rindex('</div>', 0, seg.rindex('</div>'))  # track closes before rail closes
    b = b[:i] + '<div class="track" style="gap: 8px; transform: translateX({{ podShift }})"><sc-for list="{{ shows }}" as="c"><a class="cover" href="{{ c.href }}" style="text-decoration: none"><div class="cover_art" style="background: {{ c.bg }}; padding: 0; overflow: hidden; position: relative"><sc-if value="{{ c.art }}"><img class="ph_img" src="{{ c.art }}" alt="{{ c.name }}" loading="lazy"></sc-if></div><div class="cover_meta"><span class="mono" style="font-size: 10px">{{ c.name }}</span></div></a></sc-for></div>\n</div>\n' + b[k:]
    b = sub(r'<p class="ph" style="margin: 18px 0 0; color: #5C5952">\[Typographic stand-ins / swap for real cover art\]</p>', '', b)
    b = rep(b, '<div id="how" class="start">', '<sc-if value="{{ hasEps }}"><div id="how" class="start">')
    b = rep(b, '<a class="btn" href="#episodes">All shows and episodes</a></div> </div> </div>'.replace(' <', '\n<') if False else '<a class="btn" href="#episodes">All shows and episodes</a></div>', '<a class="btn" href="/podcasts">All shows and episodes</a></div>')
    m = re.search(r'(<a class="btn" href="/podcasts">All shows and episodes</a></div>\s*</div>\s*</div>)', b); assert m
    b = b[:m.end()] + '</sc-if>' + b[m.end():]
    # qualifier
    b = sub(r'<p class="ph" style="color: #9B978E; margin-top: 28px">Routes to GHL.*?</p>', '', b)
    b = rep(b, '<span class="ep_len">{{ e.len }}</span>', '<span class="ep_end"><x-queue ep="{{ e.ep }}"></x-queue><span class="ep_len">{{ e.len }}</span></span>')
    return qualifier_markup(b)


def main_engine(e):
    e = qualifier_engine(e)
    D = "(this.props.data || {})"
    e = rep(e, "const P = [\n", "const P = " + D + ".P || [\n")
    e = rep(e, "const P = D.P;", "const P = D.P, X = " + D + ";")
    e = rep(e, "const partners = P.map((p, i) => ({ n: p.n, name: p.name, city: p.city, yr: '[yr]',", "const partners = P.map((p, i) => ({ href: p.href, n: p.n, name: p.name, city: p.city, yr: p.yr || '',")
    e = rep(e, "const cur = { n: c.n,", "const cur = { href: c.href, since: c.since ? 'Partnered ' + c.since : '', founderHref: c.founderHref || '/locations#founders', n: c.n,")
    e = rep(e, "  thLoad(i) { const S = this.S; const n = this.D.P.length; S.pi = (i + n) % n;",
            "  thLoad(i) { const S = this.S; const n = this.D.P.length, dir = i < S.pi ? -1 : 1; let j = S.pi; for (let k = 0; k < n; k++) { j = (j + dir + n) % n; if (this.D.P[j].film && this.D.P[j].film.src) break; } S.pi = j;")
    e = rep(e, "openCur: () => this.thOpen(this.S.pi),", "openCur: () => { const c = P[this.S.pi]; if (c.film && c.film.src) this.thOpen(this.S.pi); else if (typeof window !== 'undefined') window.location.assign(c.href); },")
    e = rep(e, "else if (e.key === ' ') { e.preventDefault(); this.S.thPlay = !this.S.thPlay; this.bump(); }",
            "else if (e.key === ' ' && e.target === e.currentTarget) { e.preventDefault(); const vd = this._th && this._th.querySelector('video'); if (vd) { if (vd.paused) vd.play(); else vd.pause(); } }")
    e = rep(e, "thClose: () => this.thClose(),", "thClose: () => this.thClose(), thVid: (el) => { if (el && el !== this._tv) { this._tv = el; const p = el.play(); if (p && p.catch) p.catch(() => {}); } },")
    e = rep(e, "const th = { idx: pi + 1,", "const FL = P.filter((p) => p.film && p.film.src), cf = c.film || {}, wide = typeof window === 'undefined' || window.innerWidth > 820;\n    const th = { total: FL.length, src: cf.src ? (wide ? cf.src : (cf.small || cf.src)) : '', poster: c.filmPoster || c.img || '', idx: Math.max(1, FL.indexOf(c) + 1),")
    e = rep(e, "const cur = { href: c.href,", "const cur = { film: !!(c.film && c.film.src), frameLabel: c.film && c.film.src ? 'Play the ' + c.name + ' film' : 'Open ' + c.name, href: c.href,")
    e = sub(r"const depts = \[.*?\n    \];", "const depts = X.depts || [];", e)
    e = rep(e, "const di = s.dept ?? 0, dMax = 2;", "const di = s.dept ?? 0, dMax = Math.max(0, depts.length - 3);")
    e = sub(r"(const stories = \[.*?\n    \])", r"\1.filter((x) => x.quote.indexOf('[') < 0).map((x) => Object.assign({}, x, { brand: x.brand.charAt(0) === '[' ? '' : x.brand }))", e)
    e = rep(e, "const si = s.story ?? 0, sMax = 3,", "const si = s.story ?? 0, sMax = Math.max(0, stories.length - 4),")
    e = sub(r"const EP = \[.*?\n    \];", "const EP = X.eps || [];", e)
    e = rep(e, "const eps = EP.map((e, i) => ({ ...e, btnCls: i === playing ? 'ep_play is-on' : 'ep_play', play: () => set({ playing: i }) }));",
            "const eps = EP.map((e, i) => ({ ...e, btnCls: i === playing ? 'ep_play is-on' : 'ep_play', play: () => { set({ playing: i }); if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('alpha:play', { detail: e.ep })); } }));")
    e = rep(e, "return {\n      openMenu:", "return {\n      reelVid: X.reel || { d: null, m: null },\n      net: X.net || { brands: '15', locations: '36', states: '12' }, shows: X.shows || [], nShows: String((X.shows || []).length), hasEps: EP.length > 0,\n      reel: P.map((p, i) => ({ src: p.poster || p.img, cls: 'reel_img' + (i === cut ? ' is-on' : '') })).filter((r) => r.src),\n      openMenu:")
    e = rep(e, "const posters = P.map((p, i) => ({ cls: 'p_poster' + (i === pi ? ' is-on' : ''), tone: p.tone, hasImg: !!p.img, noImg: !p.img, img: p.img || '',",
            "const posters = P.map((p, i) => { const im = (p.film && p.film.src && p.cover) || p.img || ''; return { cls: 'p_poster' + (i === pi ? ' is-on' : '') + (p.film && p.film.src ? ' is-film' : ''), tone: p.tone, hasImg: !!im, noImg: !im, img: im,")
    e = rep(e, "cityLong: p.city }));", "cityLong: p.city }; });")
    e = rep(e, "const cur = { film: !!(c.film && c.film.src),", "const cur = { story: c.story || c.name, film: !!(c.film && c.film.src),")
    e = rep(e, "partners, posters, cur, frameCls:", "frameMove: (ev) => { const r = ev.currentTarget.getBoundingClientRect(); ev.currentTarget.style.setProperty('--cx', (ev.clientX - r.left) + 'px'); ev.currentTarget.style.setProperty('--cy', (ev.clientY - r.top) + 'px'); },\n      partners, posters, cur, frameCls:")
    return e


MAIN_CSS = IMG_CSS + """
.b_top{background:var(--bone)}
.hero_grid{padding-top:clamp(32px,2.6vw,50px)}
.reel{position:relative;overflow:hidden}
.reel_img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s var(--ease)}
.reel_img.is-on{opacity:1}
.reel_hud{z-index:2}
a.p_row{display:grid;color:inherit}
.th_vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;z-index:2}
.ep_end{display:flex;align-items:center;gap:14px}
.p_poster.is-film img{transform:scale(1.04);filter:brightness(.62);transition:transform 2.6s cubic-bezier(.2,.7,.2,1),filter .8s ease}
.p_frame:hover .p_poster.is-film img{transform:scale(1.01);filter:brightness(.72)}
.p_frame:has(.film_card)::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(14,14,13,.1) 0%,rgba(14,14,13,.5) 100%)}
.p_frame .film_card{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#EDEAE2;pointer-events:none;text-align:center}
.p_frame .film_mark{display:flex;align-items:center;height:28px}
.p_frame .film_mark .amark{height:24px}
.p_frame .film_rule{display:block;width:40px;height:1px;background:currentColor;opacity:.6}
.p_frame .film_name{font-family:var(--mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.p_frame:has(.film_card){cursor:none}
.p_frame .film_cur{position:absolute;z-index:3;left:var(--cx,50%);top:var(--cy,72%);transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:9px;height:36px;padding:0 15px 0 12px;border-radius:999px;background:rgba(237,234,226,.94);color:#0E0E0D;font-family:var(--mono);font-size:10px;letter-spacing:.1em;text-transform:uppercase;opacity:0;transition:opacity .25s ease;pointer-events:none}
.p_frame:hover .film_cur,.p_frame:focus-visible .film_cur{opacity:1}
.p_frame .film_cur svg{width:9px;height:11px}
@media (hover:none){.p_frame .film_cur{opacity:1;left:50%;top:auto;bottom:18px;transform:translateX(-50%)}.p_frame:has(.film_card){cursor:pointer}}
@media (prefers-reduced-motion:reduce){.p_poster.is-film img{transition:none;transform:none}}
/* department cards: whole card is the link, faces sit on top and link to people; all faces, centered, four to a row */
/* carousels bleed to both viewport edges: cards that advance off the left stay visible instead of clipping at the column */
.rail{margin-left:calc(50% - 50vw);padding-left:calc(50vw - 50%)}
.rail:has(.dept){padding-top:10px;padding-bottom:34px;margin-top:30px!important}
.dept{padding:22px 16px 22px;margin-bottom:0;transition:transform .45s var(--ease),border-color .3s,background-color .3s,box-shadow .45s var(--ease)}
.dept_go::after{content:"";position:absolute;inset:0;z-index:1}
.dept:hover{transform:translateY(-6px);border-color:var(--ink);background-color:rgba(255,255,255,.28);box-shadow:0 22px 40px -26px rgba(14,14,13,.4)}
.dept .dept_go{transition:background-color .3s,color .3s,border-color .3s}
.dept:hover .dept_go{background:var(--ink);color:var(--bone);border-color:var(--ink)}
.dept_avs{position:relative;left:auto;bottom:auto;z-index:2;margin:auto auto 0;padding-top:22px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:226px}
.dept_avs .av{width:52px;height:52px;color:inherit;text-decoration:none;transition:transform .35s var(--ease),border-color .25s}
.dept_avs .av:hover{transform:translateY(-3px) scale(1.08);border-color:var(--ink);z-index:1}
@media (prefers-reduced-motion:reduce){.dept,.dept_avs .av{transition:none}.dept:hover{transform:none}}
"""


QUEUE_IMPORT = "import { QueueBtn } from '@/components/site/QueueBtn'\n"
QUEUE_ROW_CSS = """
.row{grid-template-columns:64px minmax(0,1fr) 84px minmax(0,190px) 132px}
.r_end{display:flex;align-items:center;justify-content:flex-end;gap:12px;min-width:0}
@media (max-width:1100px){.row{grid-template-columns:56px minmax(0,1fr) 70px 124px}}
@media (max-width:620px){.row{grid-template-columns:56px minmax(0,1fr) auto}}
"""


PLAY_EVENT = "if (typeof window !== 'undefined' && ep) window.dispatchEvent(new CustomEvent('alpha:play', { detail: ep }))"


def podcasts_markup(b):
    # hero photography behind the slide; title and shelf cards become show logos when a show has one
    b = rep(b, '<p class="mono tv_k">{{ hs.sched }}</p>\n<h1 class="tv_t">{{ hs.name }}</h1>', '<p class="mono tv_k">{{ hs.sched }}</p>\n<h1 class="tv_t"><sc-if value="{{ hs.logo }}"><span class="tv_logo" role="img" aria-label="{{ hs.name }}" style="--logo: url({{ hs.logo }}); --ar: {{ hs.ar }}"></span></sc-if><sc-if value="{{ hs.noLogo }}">{{ hs.name }}</sc-if></h1>')
    b = rep(b, '<span class="sh_t">{{ s.short }}</span>', '<sc-if value="{{ s.logo }}"><span class="sh_logo" role="img" aria-label="{{ s.short }}" style="--logo: url({{ s.logo }}); --ar: {{ s.ar }}"></span></sc-if><sc-if value="{{ s.noLogo }}"><span class="sh_t">{{ s.short }}</span></sc-if>')
    b = rep(b, '<span class="tv_art" style="color: {{ s.fg }}">{{ s.short }}</span>', '<sc-if value="{{ s.hero }}"><img class="tv_bg" src="{{ s.hero }}" alt=""></sc-if><sc-if value="{{ s.art }}"><img class="tv_img" src="{{ s.art }}" alt=""></sc-if><sc-if value="{{ s.noArt }}"><span class="tv_art" style="color: {{ s.fg }}">{{ s.short }}</span></sc-if>')
    b = sub(r'<span class="ph tv_ph">.*?</span>\s*', '', b)
    b = rep(b, '<p class="mono tv_latest"><span>Latest</span>EP {{ hs.ep.n }} / {{ hs.ep.title }}</p>', '<sc-if value="{{ hs.ep.title }}"><p class="mono tv_latest"><span>Latest</span>{{ hs.ep.label }}</p></sc-if>')
    b = rep(b, '<a class="btn" href="/podcasts">All episodes</a>', '<a class="btn" href="{{ hs.href }}">All episodes</a>')
    b = rep(b, '<div class="paths">', '<sc-if value="{{ hasPaths }}"><div class="paths">')
    b = rep(b, '<button class="{{ p.cls }}" onClick="{{ p.go }}">{{ p.t }}</button></sc-for></div>', '<button class="{{ p.cls }}" onClick="{{ p.go }}">{{ p.t }}</button></sc-for></div></sc-if>')
    b = rep(b, '<a class="r_main" href="/podcasts"><b>{{ e.title }}</b><span class="mono">{{ e.show }} · EP {{ e.n }} · {{ e.date }}</span></a>', '<a class="r_main" href="{{ e.href }}"><b>{{ e.title }}</b><span class="mono">{{ e.meta }}</span></a>')
    b = rep(b, '<span class="r_art">{{ e.short }}</span>', '<sc-if value="{{ e.art }}"><img class="ph_img" src="{{ e.art }}" alt="" loading="lazy"></sc-if><span class="r_art">{{ e.artText }}</span>')
    b = sub(r'<p class="ph" style="color: #9B978E; margin-top: 18px">Sample data\..*?</p>', '', b)
    b = sub(r'<!-- mini player.*?-->\s*<sc-if value="\{\{ hasNow \}\}".*?</sc-if>', '', b)
    # speaker faces: real headshots in the rows and the Speakers filter, initials when there is no photo
    b = rep(b, '<button class="face" onClick="{{ p.go }}" title="{{ p.name }}">{{ p.init }}</button>', '<button class="face" onClick="{{ p.go }}" title="{{ p.name }}"><sc-if value="{{ p.img }}"><img src="{{ p.img }}" alt="" loading="lazy"></sc-if>{{ p.init }}</button>')
    b = rep(b, '<span class="{{ o.faceCls }}">{{ o.init }}</span>', '<span class="{{ o.faceCls }}"><sc-if value="{{ o.img }}"><img src="{{ o.img }}" alt="" loading="lazy"></sc-if>{{ o.init }}</span>')
    # + Queue on every row (Player board)
    b = rep(b, '<span class="mono r_len">{{ e.len }}</span>', '<span class="r_end"><x-queue ep="{{ e.ep }}"></x-queue><span class="mono r_len">{{ e.len }}</span></span>')
    return b


def podcasts_engine(e):
    e = rep(e, "lat = D.E.filter((e) => e.show === hk)[0];", "lat = D.E.filter((e) => e.show === hk)[0] || { title: '', n: '', label: '' };")
    e = rep(e, "const play = (id) => { if (s.now === id) set({ playing: !s.playing }); else set({ now: id, t: 0, playing: true }); };",
            "const play = (id) => { const ep = (D.E.find((x) => x.id === id) || {}).ep; " + PLAY_EVENT + "; };")
    e = rep(e, "hs: Object.assign({}, hs, { ep: lat, play: () => play(lat.id) }),", "hs: Object.assign({}, hs, { ep: lat, play: () => play(lat.id) }), hasPaths: D.paths.length > 0,")
    e = rep(e, "slides: D.feat.map((k, i) => ({ cls: 'tv_slide' + (i === hi ? ' is-on' : ''), bg: D.S[k].bg, fg: D.S[k].fg, short: D.S[k].short,",
            "slides: D.feat.map((k, i) => ({ art: D.S[k].art, noArt: !D.S[k].art, cls: 'tv_slide' + (i === hi ? ' is-on' : ''), bg: D.S[k].bg, fg: D.S[k].fg, short: D.S[k].short,")
    e = rep(e, "epCount: '130+',", "epCount: String(D.E.length),")
    e = rep(e, "return { title: e.title, n: e.n, show: sh.name, short: sh.short, bg: sh.bg, fg: sh.fg, date: this.dfmt(e.date), len: e.len,",
            "return { href: e.href, art: sh.art, artText: sh.art ? '' : sh.short, meta: sh.name + (e.n ? ' · EP ' + e.n : '') + ' · ' + this.dfmt(e.date), title: e.title, n: e.n, show: sh.name, short: sh.short, bg: sh.bg, fg: sh.fg, date: this.dfmt(e.date), len: e.len,")
    e = rep(e, "hasNow: !!now,", "hasNow: false,")
    e = rep(e, "if (this.props.autoplay !== false && !s.paused && !this.rm) { const he = (s.he || 0) + 100; if (he >= 7000) { o.hi = ((s.hi || 0) + 1) % 4;",
            "if (this.props.autoplay !== false && !s.paused && !this.rm) { const he = (s.he || 0) + 100; if (he >= 7000) { o.hi = ((s.hi || 0) + 1) % this.data().feat.length;")
    e = rep(e, "if (s.playing && s.now != null) { const e = this.data().E[s.now]; o.t = Math.min(e.sec, (s.t || 0) + .1); dirty = true; }", "")
    e = rep(e, "slides: D.feat.map((k, i) => ({ art: D.S[k].art, noArt: !D.S[k].art, cls: 'tv_slide' + (i === hi ? ' is-on' : ''),", "slides: D.feat.map((k, i) => ({ hero: D.S[k].hero || '', art: D.S[k].art, noArt: !D.S[k].art, cls: 'tv_slide' + (D.S[k].hero ? ' has-hero' : '') + (i === hi ? ' is-on' : ''),")
    e = rep(e, "return { short: D.S[k].short, sched: D.S[k].sched,", "return { logo: D.S[k].logo || '', noLogo: !D.S[k].logo, ar: D.S[k].ar, short: D.S[k].short, sched: D.S[k].sched,")
    e = rep(e, "spk: e.spk.map((p) => ({ name: D.P[p], init: this.init(D.P[p]), go: () => setF('spk', p) })),",
            "spk: e.spk.slice(0, 3).map((p) => { const img = (D.PI || {})[p] || ''; return { name: D.P[p], img, init: img ? '' : this.init(D.P[p]), go: () => setF('spk', p) }; }),")
    # starter paths filter on each episode's own path tags (a fifth filter key), shown as an active "Path" chip
    e = e.replace("['show', 'topics', 'aud', 'spk']", "['show', 'topics', 'aud', 'spk', 'paths']").replace("['show','topics','aud','spk']", "['show','topics','aud','spk','paths']")
    e = rep(e, "    if (q) active.push({ k: 'Search',", "    (f.paths || []).forEach((v) => { const pp = D.paths.find((x) => x.f.paths[0] === v); active.push({ k: 'Path', t: pp ? pp.t : v, go: () => setF('paths', v) }); });\n    if (q) active.push({ k: 'Search',")
    e = rep(e, "faceCls: g.face ? 'of' : 'nf', init: g.face ? this.init(o.t) : '' };",
            "faceCls: g.face ? 'of' : 'nf', img: g.face ? (D.PI || {})[o.v] || '' : '', init: g.face && !(D.PI || {})[o.v] ? this.init(o.t) : '' };")
    e = rep(e, "return { href: e.href, art: sh.art,", "return { ep: e.ep, href: e.href, art: sh.art,")
    return e


PODCAST_CSS = IMG_CSS + """
.tv_img{position:absolute;right:clamp(16px,6vw,96px);top:50%;transform:translateY(-50%);height:min(70%,440px);aspect-ratio:1;object-fit:cover;box-shadow:0 30px 80px rgba(0,0,0,.35)}
.r_play{position:relative;overflow:hidden}
/* hover: a slight darkening over the whole artwork, play mark centered */
.r_play .r_pi{position:absolute;inset:0;z-index:1;display:grid;place-items:center;background:rgba(14,14,13,.32)}
@media (max-width:820px){.tv_img{opacity:.25;height:60%}}
.tv_bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:70% 30%}
.tv_slide.has-hero{background:#0E0E0D!important}
.tv_slide.has-hero .tv_img{top:auto;right:calc((100vw - min(100vw, var(--max, 1280px))) / 2 + var(--gut, 64px));bottom:clamp(150px,13vw,200px);transform:none;height:clamp(120px,11vw,176px);box-shadow:0 18px 40px rgba(0,0,0,.45);opacity:1}
.tv_logo{display:block;height:clamp(110px,11vw,190px);max-width:100%;aspect-ratio:var(--ar,2.2);background:currentColor;-webkit-mask:var(--logo) left bottom/contain no-repeat;mask:var(--logo) left bottom/contain no-repeat}
.sh_logo{display:block;width:78%;height:56%;background:currentColor;-webkit-mask:var(--logo) left top/contain no-repeat;mask:var(--logo) left top/contain no-repeat}
@media (max-width:820px){.tv_slide.has-hero .tv_img{display:none}}
.of{position:relative;overflow:hidden;flex:0 0 auto}
.face img,.of img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}
"""


def after_nav(b, content):
    i = b.index('</x-nav>') + len('</x-nav>')
    return b[:i] + '\n' + content + '\n'


SHOW_BODY = """
<section class="sh_h"><div class="wrap sh_grid">
<div class="sh_art" style="background: {{ show.bg }}; color: {{ show.fg }}; position: relative; overflow: hidden"><sc-if value="{{ show.art }}"><img class="ph_img" src="{{ show.art }}" alt="{{ show.name }}"></sc-if><sc-if value="{{ show.noArt }}"><span>{{ show.name }}</span><em>ALPHA®</em></sc-if></div>
<div>
<span class="mono sh_k">Alpha podcast network<sc-if value="{{ show.sched }}"> · {{ show.sched }}</sc-if></span>
<h1 class="sh_t">{{ show.name }}</h1>
<sc-if value="{{ show.tag }}"><p class="sh_d">{{ show.tag }}</p></sc-if>
<div class="sh_row"><sc-if value="{{ hasEps }}"><button class="tv_play" onClick="{{ playLatest }}"><svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M0 0l11 6.5L0 13z" fill="currentColor"></path></svg>Play latest</button></sc-if><sc-for list="{{ plats }}" as="p"><a class="plat light" href="{{ p.href }}" target="_blank" rel="noopener">{{ p.t }}<span aria-hidden="true">↗</span></a></sc-for></div>
<div class="sh_stats"><div><b>{{ count }}</b><span>Episodes</span></div><sc-if value="{{ since }}"><div><b>{{ since }}</b><span>Since</span></div></sc-if><sc-if value="{{ hasGuests }}"><div><b>{{ guests }}</b><span>Guests</span></div></sc-if></div>
</div></div></section>
<sc-if value="{{ hasEps }}">
<section class="sec"><div class="wrap"><div class="latest" style="grid-template-columns: 1fr">
<div><span class="k">Latest · {{ lat.label }} · {{ lat.date }}</span><h3>{{ lat.title }}</h3><sc-if value="{{ lat.sum }}"><p>{{ lat.sum }}</p></sc-if><div style="display: flex; gap: 8px"><button class="btn" onClick="{{ playLatest }}">Play</button><a class="btn" href="{{ lat.href }}">Episode page</a></div></div>
</div></div></section>
<sc-if value="{{ hasHosts }}"><section style="padding-bottom: clamp(70px, 8vw, 120px)"><div class="wrap">
<hr class="rule" style="margin-bottom: clamp(30px, 3vw, 44px)">
<p class="eyebrow">{{ hostsLabel }}</p>
<div class="hosts"><sc-for list="{{ hosts }}" as="p"><div class="hostc"><span class="person_av"><sc-if value="{{ p.img }}"><img src="{{ p.img }}" alt="" loading="lazy"></sc-if><sc-if value="{{ p.iOnly }}">{{ p.init }}</sc-if></span><div><h3 class="person_n" style="margin-top: 0">{{ p.name }}</h3><sc-if value="{{ p.role }}"><p class="person_t mono">{{ p.role }}</p></sc-if><sc-if value="{{ p.bio }}"><p class="person_b">{{ p.bio }}</p></sc-if><sc-if value="{{ p.hasHref }}"><a class="btn" href="{{ p.href }}">Profile</a></sc-if></div></div></sc-for></div>
</div></section></sc-if>
<section style="padding-bottom: clamp(90px, 10vw, 150px)"><div class="wrap">
<div class="split_head"><h2 class="display h2">Every episode</h2></div>
<div class="res_bar" style="padding-bottom: 10px"><p class="res_n"><b>{{ nRes }}</b> <span class="mono">episodes</span></p><a class="lnk k" href="/podcasts">Search the whole network →</a></div>
<div class="rows"><sc-for list="{{ rows }}" as="e"><div class="{{ e.cls }}">
<button class="r_play" onClick="{{ e.play }}" aria-label="Play {{ e.title }}" style="background: {{ e.bg }}; color: {{ e.fg }}; position: relative; overflow: hidden"><sc-if value="{{ e.art }}"><img class="ph_img" src="{{ e.art }}" alt="" loading="lazy"></sc-if><i class="r_pi" aria-hidden="true" style="position: relative">▶</i></button>
<a class="r_main" href="{{ e.href }}"><b>{{ e.title }}</b><span class="mono">{{ e.meta }}</span></a><span class="r_spk"><sc-for list="{{ e.spk }}" as="p"><span class="face" title="{{ p.name }}"><sc-if value="{{ p.img }}"><img src="{{ p.img }}" alt="" loading="lazy"></sc-if>{{ p.init }}</span></sc-for></span><span class="r_end"><x-queue ep="{{ e.ep }}"></x-queue><span class="mono r_len">{{ e.len }}</span></span>
</div></sc-for></div>
<sc-if value="{{ hasMore }}"><div class="more" style="display: flex; justify-content: center; margin-top: 28px"><button class="btn" onClick="{{ loadMore }}">Load more</button></div></sc-if>
</div></section>
</sc-if>
<section style="padding-bottom: clamp(90px, 10vw, 150px)"><div class="wrap">
<div class="nw_h"><h2 class="h3">More from the network</h2><a class="lnk mono" href="/podcasts" style="font-size: 10.5px; text-transform: uppercase; letter-spacing: .05em">All shows</a></div>
<hr class="rule" style="margin: 20px 0 24px">
<div class="nw"><sc-for list="{{ shows }}" as="s"><a class="nw_c" href="{{ s.href }}"><div class="nw_art" style="background: {{ s.bg }}; color: {{ s.fg }}; position: relative; overflow: hidden"><sc-if value="{{ s.hero }}"><img class="nw_hero" src="{{ s.hero }}" alt="" loading="lazy" style="object-position: {{ s.heroPos }}"></sc-if><sc-if value="{{ s.art }}"><img class="ph_img" src="{{ s.art }}" alt="{{ s.name }}" loading="lazy"></sc-if><sc-if value="{{ s.logo }}"><span class="nw_logo" role="img" aria-label="{{ s.name }}" style="--logo: {{ s.logo }}; --ar: {{ s.ar }}"></span></sc-if></div><div class="nw_cap"><span>{{ s.name }}</span><span>{{ s.count }}</span></div></a></sc-for></div>
</div></section>
"""


SHOW_CSS = """
.plat{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border:1px solid rgba(14,14,13,.55);border-radius:999px;font-family:var(--mono);font-size:11px;letter-spacing:.05em;text-transform:uppercase;text-decoration:none;color:inherit;transition:background .2s,color .2s,border-color .2s}
.plat:hover{opacity:1;background:var(--ink);color:var(--bone)}
.plat.light{border-color:rgba(232,228,218,.6);color:var(--paper)}
.plat.light:hover{background:var(--paper);border-color:var(--paper);color:var(--ink)}
.r_spk{display:flex;align-items:center}
.r_spk .face{cursor:default}
.r_spk .face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.rows .row{grid-template-columns:64px minmax(0,1fr) minmax(0,150px) 132px}
@media (max-width:1100px){.rows .row{grid-template-columns:56px minmax(0,1fr) auto 124px}}
@media (max-width:620px){.rows .row{grid-template-columns:56px minmax(0,1fr) auto}.rows .r_spk{display:none}}
"""


def show_markup(b):
    return after_nav(b, SHOW_BODY)


def show_engine(e):
    i, j = e.index('  st() {'), e.rindex('}')
    return e[:i] + """  st() { return this.state || {}; }
  renderVals() {
    const D = this.props.data, s = this.st(), E = D.eps, shown = s.shown || 20;
    const play = (ep) => { """ + PLAY_EVENT + """; };
    return {
      show: D.show, plats: D.plats, count: String(E.length), since: D.since, hasEps: E.length > 0,
      hosts: D.hosts || [], hasHosts: (D.hosts || []).length > 0, hostsLabel: (D.hosts || []).length > 1 ? 'Your hosts' : 'Your host', guests: D.guests, hasGuests: Number(D.guests) > 0,
      lat: E[0] || {}, playLatest: () => E[0] && play(E[0].ep),
      nRes: E.length, rows: E.slice(0, shown).map((x) => Object.assign({}, x, { cls: 'row', play: () => play(x.ep), bg: D.show.bg, fg: D.show.fg, art: D.show.art,
        spk: ((x.ep && x.ep.speakers) || []).slice(0, 4).map((p) => ({ name: p.name, img: p.img || '', init: p.img ? '' : p.initials })) })),
      hasMore: E.length > shown, loadMore: () => this.setState({ shown: shown + 20 }),
      shows: D.shows
    };
  }
""" + e[j:]


EPISODE_BODY = """
<section class="eh"><div class="wrap eh_grid">
<div class="art eh_art" style="background: {{ show.bg }}; position: relative; overflow: hidden" aria-label="{{ show.name }} cover"><sc-if value="{{ show.art }}"><img class="ph_img" src="{{ show.art }}" alt=""></sc-if></div>
<div class="eh_info">
<h1 class="eh_t">{{ ep.title }}</h1>
<p class="eh_m mono"><a href="{{ show.href }}" style="color: inherit">{{ show.name }}</a><sc-if value="{{ ep.n }}"> // EP {{ ep.n }}</sc-if> <span>{{ ep.date }}<sc-if value="{{ ep.len }}"> · {{ ep.len }}</sc-if></span></p>
<sc-if value="{{ hasPeople }}"><div class="eh_spk" style="margin-top: 18px"><sc-for list="{{ people }}" as="p"><span class="spk" title="{{ p.name }}"><sc-if value="{{ p.img }}"><img src="{{ p.img }}" alt="" loading="lazy"></sc-if><sc-if value="{{ p.iOnly }}">{{ p.init }}</sc-if></span></sc-for></div></sc-if>
<div class="plats" style="margin-top: 18px"><button class="tv_play" onClick="{{ play }}"><svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M0 0l11 6.5L0 13z" fill="currentColor"></path></svg>Play episode</button><x-queue ep="{{ ep.player }}" class="btn qb_lg"></x-queue><sc-for list="{{ plats }}" as="p"><a class="plat" href="{{ p.href }}" target="_blank" rel="noopener">{{ p.t }}<span aria-hidden="true">↗</span></a></sc-for></div>
</div>
</div></section>
<x-epbar ep="{{ ep.player }}"></x-epbar>
<sc-if value="{{ ep.video }}"><section class="{{ vidCls }}" aria-label="Episode video"><sc-if value="{{ vidOn }}"><iframe class="vid_ifr" src="{{ vidSrc }}" title="{{ ep.title }}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></sc-if><sc-if value="{{ vidOff }}"><sc-if value="{{ ep.poster }}"><img class="vid_poster" src="{{ ep.poster }}" alt="" loading="lazy"></sc-if><button class="vid_btn" onClick="{{ watch }}"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1l10 6-10 6z" fill="#0E0E0D"></path></svg><span>Watch the episode</span></button></sc-if></section></sc-if>
<section class="sec"><div class="wrap about">
<div class="about_l">
<sc-if value="{{ noPq }}"><h2 class="about_h">About this episode</h2></sc-if>
<sc-if value="{{ pq.text }}"><p class="eyebrow">About this episode</p><h2 class="pq">“{{ pq.text }}”</h2><sc-if value="{{ pq.at }}"><button class="pq_play mono" onClick="{{ playQuote }}"><span aria-hidden="true">▶</span> Hear it at {{ pq.at }}</button></sc-if></sc-if>
<div class="share mono"><span>Share</span><a href="{{ share.x }}" target="_blank" rel="noopener">X</a><a href="{{ share.li }}" target="_blank" rel="noopener">LinkedIn</a><a href="{{ share.fb }}" target="_blank" rel="noopener">Facebook</a><button onClick="{{ copy }}">{{ copyLabel }}</button></div>
</div>
<div class="about_r">
<div class="body ep_body"><p>{{ ep.sum }}</p></div>
<sc-if value="{{ hasChapters }}"><h2 class="list_h">In this episode</h2><ol class="chap"><sc-for list="{{ chapters }}" as="c"><li><button onClick="{{ c.go }}"><span class="mono">{{ c.at }}</span><span>{{ c.t }}</span><span class="chap_go" aria-hidden="true">▶</span></button></li></sc-for></ol></sc-if>
<sc-if value="{{ trHtml }}"><button class="tr_btn mono" onClick="{{ toggleTr }}" aria-expanded="{{ trOpenS }}">{{ trLabel }}</button><x-rich class="{{ trCls }}" html="{{ trHtml }}"></x-rich></sc-if>
</div>
</div></section>
<sc-if value="{{ hasPeople }}"><section style="padding-bottom: clamp(70px, 8vw, 120px)"><div class="wrap">
<hr class="rule" style="margin-bottom: clamp(36px, 4vw, 60px)">
<p class="eyebrow">In the room</p>
<div class="room2"><sc-for list="{{ people }}" as="p"><div class="person">
<span class="person_av"><sc-if value="{{ p.img }}"><img src="{{ p.img }}" alt="" loading="lazy"></sc-if><sc-if value="{{ p.iOnly }}">{{ p.init }}</sc-if></span>
<div><span class="person_k mono">{{ p.label }}</span><h3 class="person_n">{{ p.name }}</h3><sc-if value="{{ p.role }}"><p class="person_t mono">{{ p.role }}</p></sc-if><sc-if value="{{ p.bio }}"><p class="person_b">{{ p.bio }}</p></sc-if><sc-if value="{{ p.hasHref }}"><a class="btn" href="{{ p.href }}">Profile</a></sc-if></div>
</div></sc-for></div>
</div></section></sc-if>
<section class="show"><div class="wrap show_grid">
<div class="art" style="background: {{ show.bg }}; position: relative; overflow: hidden" aria-label="{{ show.name }} cover"><sc-if value="{{ show.art }}"><img class="ph_img" src="{{ show.art }}" alt="" loading="lazy"></sc-if></div>
<div><p class="eyebrow">About the show</p><h2 class="show_n">{{ show.name }}</h2></div>
<div><p class="body" style="margin-top: 0">{{ show.tag }}</p><p class="mono" style="font-size: 10.5px; color: #5C5952; margin: 18px 0 22px">{{ show.count }}<sc-if value="{{ show.sched }}"> · {{ show.sched }}</sc-if></p><a class="btn" href="{{ show.href }}">All episodes</a></div>
</div></section>
<sc-if value="{{ hasMore }}"><section class="sec"><div class="wrap">
<h2 class="h3" style="margin-bottom: clamp(24px, 2.4vw, 36px)">More from {{ show.name }}</h2>
<div class="eps"><sc-for list="{{ more }}" as="e"><div class="ep">
<div class="art art_sm" style="background: {{ show.bg }}; position: relative; overflow: hidden"><sc-if value="{{ show.art }}"><img class="ph_img" src="{{ show.art }}" alt="" loading="lazy"></sc-if></div>
<div class="ep_d"><b class="mono">{{ e.title }}</b><span class="mono">{{ show.name }}</span><span class="mono ep_date">{{ e.date }}<sc-if value="{{ e.len }}"> · {{ e.len }}</sc-if></span></div>
<span class="mono ep_no">{{ e.n }}</span><span></span><span></span>
<span class="ep_links"><a class="btn" href="{{ e.href }}">View episode</a><button class="btn" onClick="{{ e.play }}">Play</button><x-queue ep="{{ e.ep }}" class="btn"></x-queue></span>
</div></sc-for></div>
<div style="display: flex; justify-content: center; margin-top: clamp(28px, 3vw, 44px)"><a class="btn" href="{{ show.href }}">See show</a></div>
</div></section></sc-if>
<section style="padding-bottom: clamp(90px, 10vw, 150px)"><div class="wrap">
<h2 class="h3">Explore other shows</h2><hr class="rule" style="margin: clamp(20px, 2vw, 30px) 0 clamp(24px, 2.4vw, 36px)">
<div class="shows"><sc-for list="{{ shows }}" as="s"><a class="tile" href="{{ s.href }}" style="background: {{ s.bg }}; color: {{ s.fg }}; position: relative; overflow: hidden"><sc-if value="{{ s.art }}"><img class="ph_img" src="{{ s.art }}" alt="{{ s.name }}" loading="lazy"></sc-if><sc-if value="{{ s.noArt }}"><span class="tile_t">{{ s.name }}</span></sc-if></a></sc-for></div>
</div></section>
"""


EPBAR_CSS = """
.eh .plats{align-items:center;gap:8px}
.eh .plat{height:44px;padding:0 18px}
.eh .qb.is-now{display:none}
.about .pq{max-width:24ch;text-wrap:balance}
.about_h{font-family:var(--h3);font-weight:700;font-size:clamp(22px,1.9vw,28px);line-height:1.1;letter-spacing:-.012em;margin:0 0 clamp(18px,1.8vw,26px)}
.player .pl_grid{grid-template-columns:auto minmax(0,220px) auto minmax(0,1fr) auto auto}
.pl_ctl{display:flex;align-items:center;gap:6px}
.pl_sk{width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0;transition:background .2s}
.pl_sk:hover{background:rgba(14,14,13,.08)}
.pl_now b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl_tick{cursor:pointer}
.player{z-index:30}
.pl_ch{position:relative}
.pl_chb{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border:1px solid rgba(14,14,13,.4);border-radius:999px;background:transparent;font-size:10px;cursor:pointer;white-space:nowrap}
.pl_chb[aria-expanded="true"],.pl_chb:hover{background:var(--ink);border-color:var(--ink);color:var(--bone)}
.pl_menu{position:absolute;right:0;top:calc(100% + 12px);width:min(420px,calc(100vw - 32px));max-height:min(60vh,520px);overflow:auto;background:var(--bone);border:1px solid var(--line);box-shadow:0 18px 50px rgba(14,14,13,.18);padding:6px 0;z-index:40}
.pl_menu button{width:100%;display:grid;grid-template-columns:62px minmax(0,1fr);gap:12px;align-items:baseline;padding:11px 16px;border:0;background:transparent;text-align:left;font-size:14px;cursor:pointer}
.pl_menu button .mono{font-size:10.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.pl_menu button:hover{background:rgba(14,14,13,.05)}
.pl_menu button.is-on{font-weight:600}
.pl_menu button.is-on .mono{color:var(--ink)}
.player .pl_grid{grid-template-columns:auto minmax(0,220px) auto minmax(0,1fr) auto auto auto}
@media (max-width: 760px){.player .pl_grid{grid-template-columns:auto auto minmax(0,1fr) auto auto}.pl_ch .lbl{display:none}}
"""


def episode_markup(b):
    return after_nav(b, EPISODE_BODY)


def episode_engine(e):
    i, j = e.index('  componentDidMount() {'), e.rindex('}')
    return e[:i] + """  st() { return this.state || {}; }
  sec(a) { return String(a || '0').split(':').reduce((v, n) => v * 60 + +n, 0); }
  renderVals() {
    const D = this.props.data, s = this.st(), ep = D.ep.player;
    const playAt = (at) => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('alpha:play', { detail: Object.assign({}, ep, at ? { at } : {}) })); };
    return {
      show: D.show, ep: D.ep, plats: D.plats, pq: D.pq, noPq: !D.pq.text, share: D.share, people: D.people || [], hasPeople: (D.people || []).length > 0,
      play: () => playAt(0), playQuote: () => playAt(this.sec(D.pq.at)),
      hasChapters: D.chapters.length > 0, chapters: D.chapters.map((c) => ({ at: c.at, t: c.t, go: () => playAt(this.sec(c.at)) })),
      trHtml: D.trHtml, trOpen: !!s.tr, trCls: 'tr' + (s.tr ? '' : ' is-closed'), trOpenS: s.tr ? 'true' : 'false', trLabel: s.tr ? 'Hide transcript' : 'Read the full transcript', toggleTr: () => this.setState({ tr: !s.tr }),
      copy: () => { try { navigator.clipboard.writeText(location.href); } catch (err) {} this.setState({ copied: true }); setTimeout(() => this.setState({ copied: false }), 1600); },
      copyLabel: s.copied ? 'Copied' : 'Copy link',
      hasMore: D.more.length > 0, more: D.more.map((m) => Object.assign({}, m, { play: () => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('alpha:play', { detail: m.ep })); } })),
      shows: D.shows,
      vidOn: !!s.vid, vidOff: !s.vid, vidCls: 'vid' + (s.vid ? ' is-on' : ''),
      vidSrc: D.ep.yt ? 'https://www.youtube-nocookie.com/embed/' + D.ep.yt + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' : '',
      watch: () => { if (typeof window === 'undefined') return; if (D.ep.yt) { window.dispatchEvent(new CustomEvent('alpha:pause')); this.setState({ vid: true }); } else window.open(D.ep.video, '_blank', 'noopener'); }
    };
  }
""" + e[j:]


UNI_CSS = '''
/* map: partner clinics as quiet dots under the Lab pins; arcs drawn in viewBox units (the box keeps the viewBox ratio) */
.campus .pin.net i{background:#EDE3C8;opacity:.6;box-shadow:none}
.campus .pin.net i::after{display:none}
.campus .arc{vector-effect:none;stroke-width:.16}
.k_net{width:5px;height:5px;border-radius:50%;background:#EDE3C8;opacity:.5}
/* Labs photo sets: real photos when the Lab record has them */
.tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.tile.has-img span{color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.4);z-index:1}
'''


# ---------- University (/training): numbers and lineup come from src/lib/training.ts (Liz's training log) ----------
def university_markup(b):
    i = b.index('<div class="band_t">'); j = b.index('</div>', i) + 6
    one = ('<span>AIM sessions <b>{{ d.aimN }}</b></span><i>★</i><span>Labs since 2024 <b>{{ d.labsN }}</b></span><i>★</i>'
           '<span>Injector Loop <b>{{ d.members.injector }}</b></span><i>★</i><span>First reply <b>{{ d.support.reply }}</b></span><i>★</i>'
           '<span>AIM Season <b>{{ d.seasonN }}</b></span><i>★</i><span>Podcast episodes <b>{{ d.eps }}</b></span><i>★</i>'
           '<span>Masters <b>{{ d.masters }}</b></span><i>★</i><span>Est. <b>2023</b></span><i>★</i><span>Simul fortes</span><i>★</i>')
    b = b[:i] + '<div class="band_t">' + one + one + '</div>' + b[j:]
    b = rep(b, '<span class="lrn_t">Season 3, next: <span class="ph">[Speaker]</span> on <span class="ph">[topic]</span></span>',
            '<span class="lrn_t">{{ d.learnNow }}</span>')
    b = rep(b, '<span class="lrn_s">Season 2: Dr. Steve Yoelin, Dr. Kian Karimi, Dr. Rami Batniji, Lori Robertson</span>',
            '<span class="lrn_s">{{ d.learnPrev }}</span>')
    b = rep(b, '<span class="pod"><b>MSM</b>[Show name]</span>', '<span class="pod"><b>MSM</b>Med Spa Marketing Group Chat</span>')
    b = rep(b, '<span class="pod"><b>HTB</b>[Show name]</span>', '<span class="pod"><b>HTB</b>Holding Time Back</span>')
    b = rep(b, 'Mock: pins at partner cities, lines illustrative. Live version: Lab log plus Slack activity counts per channel, mapped to the poster\'s clinic. No message content.',
            'Pins: every Lab since 2024, sized by how many it has hosted. Lines: how Loop questions travel.')
    i = b.index('<div class="term">'); j = b.index('</div>', i) + 6
    b = b[:i] + ('<div class="term">'
                 '<a href="#aim"><span class="term_k"><i class="live" aria-hidden="true"></i>Vendor education</span><span class="term_t">{{ d.vendorN }} Alpha-exclusive sessions</span><span class="term_s">AMI x Alpha, launches, Train the Trainer</span></a>'
                 '<a href="{{ d.lastLab.href }}"><span class="term_k">{{ d.labLabel }}</span><span class="term_t">{{ d.lastLab.t }}</span><span class="term_s">{{ d.lastLab.s }}</span></a>'
                 '<a href="#aim"><span class="term_k">{{ d.aimLabel }}</span><span class="term_t">{{ d.lastAim.t }}</span><span class="term_s">{{ d.lastAim.s }}</span></a>'
                 '</div>') + b[j:]
    b = rep(b, '<div class="rp_stat"><span class="rp_l">Next Lab</span><span class="rp_l2"><span class="ph">[City, ST / Date]</span></span></div>',
            '<div class="rp_stat"><span class="rp_l">{{ d.labLabel }}</span><span class="rp_l2">{{ d.lastLab.s }}</span></div>')
    b = rep(b, '2 seasons, 8 masters so far.', '{{ d.seasonN }} seasons, {{ d.masters }} masters so far.')
    b = rep(b, '<div class="rp_stat"><span class="rp_l">Next session</span><span class="rp_l2"><span class="ph">[Speaker / Date]</span></span></div>',
            '<div class="rp_stat"><span class="rp_l">{{ d.aimLabel }}</span><span class="rp_l2">{{ d.lastAim.t }} / {{ d.lastAim.d }}</span></div>')
    b = rep(b, '<p class="aim_note">Dates and topics from the session covers. Years and the Weiner, Karimi, Robertson and Batniji topics: to confirm.</p>', '')
    b = rep(b, '<sc-for list="{{ lab.tiles }}" as="t" hint-placeholder-count="5"><div class="{{ t.cls }}"><span>{{ t.l }}</span></div></sc-for>',
            '<sc-for list="{{ lab.tiles }}" as="t"><div class="{{ t.cls }}"><sc-if value="{{ t.src }}"><img src="{{ t.src }}" alt="" loading="lazy" decoding="async"></sc-if><span>{{ t.l }}</span></div></sc-for>')
    b = rep(b, '<div class="rp_stat"><span class="rp_l">Practice faculty from Alpha</span><span class="rp_l2"><span class="ph">[N]</span></span></div>',
            '<div class="rp_stat"><sc-if value="{{ d.practiceFaculty }}"><span class="rp_n">{{ d.practiceFaculty }}</span><span class="rp_l">Practice faculty from Alpha</span></sc-if></div>')
    b = rep(b, '<section class="pracx neutral">', '<section class="pracx neutral" id="practice">')
    b = gate(b, 'CLINICAL DIRECTOR', 'd.showCD')
    # Loops: Slack support standard + member counts we have (the rest stay hidden until we do)
    b = rep(b, '<span class="t">9:19 AM</span>', '<span class="t">9:12 AM</span>')
    b = rep(b, '<span>Answered in 7 min by 2 clinics, 2 states</span>', '<span>First reply in under a minute / 2 clinics, 2 states</span>')
    b = rep(b, '<div class="rp_stat"><span class="rp_n"><span class="ph">[N]</span></span><span class="rp_l">members / live from Slack</span></div>',
            '<div class="rp_stat"><sc-if value="{{ role.members }}"><span class="rp_n">{{ role.members }}</span><span class="rp_l">members</span></sc-if><sc-if value="{{ role.noMembers }}"><span class="rp_l">First reply</span><span class="rp_l2">{{ d.support.reply }}</span></sc-if></div>')
    b = rep(b, '<p class="body">Member counts update nightly from Slack.</p>',
            '<p class="body">Every support question in Slack gets a first reply in under a minute, and is solved in {{ d.support.solved }} or less.</p>')
    b = rep(b, '<span class="loop_n"><span class="ph">[N]</span></span><span class="loop_l">Members</span>',
            '<sc-if value="{{ l.n }}"><span class="loop_n">{{ l.n }}</span><span class="loop_l">Members</span></sc-if>')
    i = b.index('<path class="arc a1"'); j = b.index('</svg>', i)
    b = b[:i] + '<sc-for list="{{ d.arcs }}" as="a"><path class="{{ a.cls }}" d="{{ a.d }}" pathLength="100"></path></sc-for>\n' + b[j:]
    i = b.index('<span class="tk">'); j = b.index('</div>', i)
    b = b[:i] + '<sc-for list="{{ d.ticks }}" as="t"><span class="tk">{{ t.loop }} <b>/ {{ t.route }}</b></span></sc-for>\n' + b[j:]
    b = rep(b, '<div class="map_key"><span><i class="k_dot"></i>Lab</span>', '<div class="map_key"><span><i class="k_net"></i>Partner clinic</span><span><i class="k_dot"></i>Lab</span>')
    b = rep(b, 'autoplay="" muted="" loop="" playsinline=""', 'autoplay muted loop playsinline')
    b = rep(b, '<h2 class="h3">Six Loops,<br>one network.</h2>', '<h2 class="h3">{{ d.loopWord }} Loops,<br>one network.</h2>')
    return b


def university_engine(e):
    e = sub(r'const season = s\.season \|\| 2;', 'const D = this.props.data;\n    const season = s.season || D.season;', e)
    e = sub(r'const S = \{.*?\n    \};', 'const S = D.aim;', e)
    e = sub(r'const RANGE = \{[^}]*\};', 'const RANGE = D.range;', e)
    e = rep(e, "s: season === 3 ? 'Upcoming' : 'Recap'", "s: 'Closed door'")
    e = sub(r'const C = \[.*?\];\n    const pins = C\.map\(.*?\);', 'const pins = D.pins;', e)
    e = sub(r"(labs: \{[^\n]*?stats: )\[.*?\] \}", r'\1D.labStats }', e)
    e = sub(r"(learn: \{[^\n]*?stats: )\[.*?\] \}", r'\1D.learnStats }', e)
    e = sub(r'const LABS = \[.*?\n    \];', 'const LABS = D.labs;', e)
    e = rep(e, "{ s: 'HTB', t: '[Show name]' }", "{ s: 'HTB', t: 'Holding Time Back' }")
    e = rep(e, "{ s: 'MSM', t: '[Show name]' }", "{ s: 'MSM', t: 'Med Spa Marketing Group Chat' }")
    e = rep(e, "{ s: '[Show]', t: '[Episodes tagged Esthetician]' }", "{ s: 'BF', t: 'The Beauty Filter' }")
    e = sub(r"const loops = \[.*?\]\.map\(.*?\}\)\);", 'const loops = D.loops; // every Loop with a count, biggest first (src/lib/training.ts)', e)
    e = sub(r"(loops: \{[^\n]*?stats: )\[.*?\] \}", r'\1D.loopStats }', e)
    e = rep(e, 'role: R[rk],', "role: Object.assign({}, R[rk], { members: (D.members || {})[rk] || '', noMembers: !(D.members || {})[rk] }),")
    e = rep(e, "tiles: L0.tiles.map((l, i) => ({ l: '[Photo] ' + l, cls: 'tile ' + (L0.layout[i] || '') }))", "tiles: L0.tiles.map((t, i) => ({ l: t.l, src: t.src, cls: 'tile ' + (L0.layout[i] || '') + (t.src ? ' has-img' : '') }))")
    e = rep(e, 'const sessions = S[season].map(', 'const sessions = (S[season] || []).map(')
    e = rep(e, 'const li = s.lab || 0, L0 = LABS[li];', "const li = s.lab || 0, L0 = LABS[li] || { track: 'Lab', city: '', date: '', layout: [], tiles: [] };")
    e = rep(e, 'return { seasons, sessions,', 'return { d: D, seasons, sessions,')
    return e



# ---------- Partner portal (design/boards/Portal.dc.html), wired to the lead behind /portal/[token] ----------
def _sub1(b, pat, new, flags=re.S):
    out, n = re.subn(pat, lambda m: m.expand(new) if '\\1' in new else new, b, count=1, flags=flags)
    assert n == 1, 'portal: missing ' + pat[:70]
    return out


def portal_markup(b):
    # demo bar -> test-lead strip; sign-in view goes (the private link is the key for now)
    b = _sub1(b, r'<!-- ============ DEMO BAR.*?(?=<sc-if value="\{\{ vApp \}\}")',
              '<sc-if value="{{ isTest }}"><div class="pdemo"><div class="wrap"><span class="k" style="color: #9B978E">Test lead / made-up practice</span>'
              '<span class="pdemo_r"><i class="pdraft">Uploads here never reach Smartsheet, Dropbox or notifications</i></span></div></div></sc-if>\n')
    b = _sub1(b, r'<span class="pnav_av">HS</span><span><b>Harbor Skin Co\.</b><em>Jordan Ellis</em></span>',
              '<span class="pnav_av">{{ who.ini }}</span><span><b>{{ who.practice }}</b><em>{{ who.name }}</em></span>')
    b = _sub1(b, r'<div class="guide_ctas">.*?</div>',
              '<div class="guide_ctas"><sc-if value="{{ g.book }}"><a class="btn" href="{{ g.book }}">Book 30 minutes</a></sc-if>'
              '<sc-if value="{{ g.email }}"><a class="btn" href="{{ g.mail }}">Message {{ g.first }}</a></sc-if></div>')
    b = _sub1(b, r'<a class="btn" href="[^"]*">Open the data room ↗</a>', '')
    # profile card + preview: the lead's own names; nothing is filled in yet
    b = b.replace('<span class="pmini_pill">PTR 0[17]</span><b>Harbor Skin Co.</b>', '<span class="pmini_pill">Draft</span><b>{{ who.practice }}</b>')
    b = _sub1(b, r'<span class="pmini_meta">\[Address\] / Jordan Ellis, NP-C / Injectables Lasers Skincare</span>', '<span class="pmini_meta">{{ who.name }} / {{ svcLine }}</span>')
    b = _sub1(b, r'<span class="pmini_meta">\[Address\] / Jordan Ellis, MSN, NP-C / \{\{ svcLine \}\}</span>', '<span class="pmini_meta">{{ who.name }} / {{ svcLine }}</span>')
    b = _sub1(b, r'<div class="pmini_rows">.*?</div>',
              '<div class="pmini_rows"><sc-for list="{{ profRows }}" as="r" hint-placeholder-count="5"><span>{{ r.t }}</span><em class="{{ r.cls }}">{{ r.s }}</em></sc-for></div>')
    b = _sub1(b, r'<div class="pmini_body"><span class="pmini_k">The practice</span><p>\[Started\. Two sentences in\.\]</p></div>',
              '<div class="pmini_body"><span class="pmini_k">The practice</span><p>Your story goes here, in your words.</p></div>')
    b = _sub1(b, r'value="Harbor Skin Co\."', 'value="{{ who.practice }}"')
    b = _sub1(b, r'value="2017"', 'value=""')
    b = _sub1(b, r'value="Jordan Ellis"', 'value="{{ who.name }}"')
    b = _sub1(b, r'value="MSN, NP-C"', 'value=""')
    b = _sub1(b, r'<textarea id="p5">\[Started\. Two sentences in\.\]</textarea>', '<textarea id="p5"></textarea>')
    b = _sub1(b, r'<div class="pf_locs">.*?<button class="pf_add">', '<div class="pf_locs"><button class="pf_add">')
    b = _sub1(b, r'Saved as you type\. Last saved \[just now\]\.', 'A preview for now. Profile editing saves once your guide opens it up.')
    # checklist: upload errors, honest hand-off line
    b = _sub1(b, r'(<sc-if value="\{\{ it\.note \}\}"[^>]*><p class="cl_note"><em>Tyler</em>\{\{ it\.note \}\}</p></sc-if>)',
              '<sc-if value="{{ it.note }}" hint-placeholder-val="{{ false }}"><p class="cl_note"><em>{{ g.first }}</em>{{ it.note }}</p></sc-if>'
              '<sc-if value="{{ it.err }}" hint-placeholder-val="{{ false }}"><p class="cl_note"><em>Upload</em>{{ it.err }}</p></sc-if>')
    b = b.replace('Send financials to Tyler', 'Send financials to {{ g.first }}')
    b = _sub1(b, r"<p class=\"st_done\"><b>Sent to Tyler\.</b>.*?</p>",
              '<p class="st_done"><b>Sent to {{ g.first }}.</b> Each file gets a look from a person. When all six are approved, Preston starts your pro forma.</p>')
    b = b.replace('<span class="ph">Financials walkthrough / Tyler, 2 min / Cloudflare Stream</span>', '<span class="ph">Financials walkthrough / 2 min</span>')
    b = b.replace('<span class="ph">Founder interview clip / Cloudflare Stream, loads on play</span>', '<span class="ph">Founder interview clip</span>')
    # footer: confidentiality with their name, no sign-out (no session yet)
    b = _sub1(b, r'<footer class="pfoot">.*?</footer>',
              '<footer class="pfoot"><div class="wrap pfoot_in"><span>Confidential. Shared under NDA between {{ who.practice }} and Alpha Aesthetics Partners.</span>'
              '<span><a href="/legal/privacy">Privacy</a> · <a href="/portal/forget" data-native="">Forget this device</a></span></div></footer>')
    return '<div class="pt">' + b + '</div>'  # the board's dark root sits on the motion wrapper the porter strips


def portal_jsx(j):
    # the profile form is a real component (controlled fields, live preview, autosave): ProfileEditor.tsx
    i = j.index('<section className="dsec flush"><div className="wrap pf_grid">')
    k = j.index('</div></section>', j.index('<p className="st_note">', i)) + len('</div></section>')
    return j[:i] + '<ProfileEditor token={props.d.token} profile={props.d.profile} fallback={props.d} />' + j[k:]


def _portal_jsx_old(j):
    return j.replace('<input id="p1" type="text" value=', '<input id="p1" type="text" defaultValue=').replace(
        '<input id="p2" type="text" value=', '<input id="p2" type="text" defaultValue=').replace(
        '<input id="p3" type="text" value=', '<input id="p3" type="text" defaultValue=').replace(
        '<input id="p4" type="text" value=', '<input id="p4" type="text" defaultValue=')


PORTAL_RV = r'''  renderVals() {
    const s = this.state || {}, set = (o) => this.setState(o), d = this.props.d;
    const view = s.view || 'dash';
    const ST = PORTAL_STAGES, CUR = d.stageIx, fin = 2;
    const ginfo = d.guide || { name: 'Tyler', role: 'New Partnerships' };
    const first = ginfo.name;
    /* financials: one row per report, status from the latest upload */
    const MAP = { review: 'rev', ok: 'ok', fix: 'fix', todo: 'todo' };
    const items = PORTAL_REPORTS.map((r, i) => {
      const x = d.reports.find((y) => y.key === r.key) || { status: 'todo' };
      const st = (s.up || {})[r.key] ? 'up' : MAP[x.status] || 'todo';
      return { r, i, st, note: st === 'fix' ? x.feedback || 'This one needs another pass.' : '', file: x.file || '', err: (s.err || {})[r.key] || '' };
    });
    const upload = (it) => {
      if (typeof document === 'undefined') return;
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = it.r.pdf ? '.xlsx,.xls,.csv,.pdf' : '.xlsx,.xls,.csv';
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        const st0 = this.state || {};
        this.setState({ up: Object.assign({}, st0.up, { [it.r.key]: 1 }), err: Object.assign({}, st0.err, { [it.r.key]: '' }) });
        const fd = new FormData(); fd.append('report', it.r.key); fd.append('file', f);
        fetch('/portal/' + d.token + '/upload', { method: 'POST', body: fd })
          .then((res) => res.json().catch(() => ({})).then((j) => { if (!res.ok || !j.ok) throw new Error(j.error || 'That upload did not go through. Try again.'); window.location.reload(); }))
          .catch((e) => { const st1 = this.state || {}; this.setState({ up: Object.assign({}, st1.up, { [it.r.key]: 0 }), err: Object.assign({}, st1.err, { [it.r.key]: e.message || 'That upload did not go through. Try again.' }) }); });
      };
      inp.click();
    };
    const n = (k) => items.filter((x) => x.st === k).length;
    const nOk = n('ok'), nRev = n('rev') + n('up'), nFix = n('fix'), nTodo = n('todo'), total = items.length, recv = total - nTodo - nFix;
    const ready = nTodo === 0 && nFix === 0 && n('up') === 0;
    const submitted = (d.sent || !!s.sent) && ready, canSubmit = !submitted && ready;
    const submit = () => {
      set({ sending: true });
      fetch('/portal/' + d.token + '/submit', { method: 'POST' }).then((r) => { if (!r.ok) throw new Error(); set({ sent: true, sending: false }); }).catch(() => set({ sending: false }));
    };
    const LAB = { ok: 'Approved', rev: 'In review', fix: 'Needs changes', todo: 'To do', up: 'Uploading' };
    const ACT = { todo: 'Upload', fix: 'Replace file', rev: 'Replace', ok: '', up: '' };
    const groups = [];
    items.forEach((it) => {
      let g = groups.find((x) => x.t === it.r.g);
      if (!g) { g = { t: it.r.g, items: [] }; groups.push(g); }
      g.items.push({ t: it.r.t, sub: it.r.sub, note: it.note, err: it.err, fmt: (it.r.pdf ? 'Excel or PDF' : 'Excel') + (it.file ? ' / ' + it.file : ''), chk: '', tips: it.r.tips, tipOn: s.tip === it.i, tipL: s.tip === it.i ? 'Hide steps' : 'How do I pull this?', tipGo: () => set({ tip: s.tip === it.i ? null : it.i }), up: it.st === 'up', cls: 'cl_i is-' + it.st, dot: 'dot' + ({ ok: ' is-ok', rev: ' is-rev', fix: ' is-fix', up: ' is-up' }[it.st] || ''), label: LAB[it.st], act: ACT[it.st], go: () => { if (it.st !== 'up' && it.st !== 'ok') upload(it); } });
    });
    groups.forEach((g) => { const done = g.items.filter((x) => x.cls.indexOf('is-ok') > -1).length; g.c = done + ' / ' + g.items.length + ' approved'; });
    const pct = Math.round(recv / total * 100);
    const attnFin = items.filter((x) => x.st === 'fix' || x.st === 'todo').slice(0, 4).map((x) => ({ t: x.r.t, n: x.st === 'fix' ? 'Needs changes: ' + x.note : 'To do / ' + x.r.sub, dot: x.st === 'fix' ? 'dot is-fix' : 'dot' }));
    const SVC = ['Injectables', 'Lasers', 'Facials', 'Skincare', 'Wellness', 'Weight loss', 'Hormone therapy', 'Body'];
    const svcOn = s.svc || [];
    const go = (v) => () => { set({ view: v }); if (typeof window !== 'undefined') window.scrollTo && window.scrollTo(0, 0); };
    const noop = () => {};
    /* per-stage dashboard card (everything but financials) */
    const R = (t, v, k) => ({ t, s: v, cls: k ? 'is-' + k : '', dot: 'dot' + (k === 'ok' ? ' is-ok' : k === 'on' ? ' is-rev' : '') });
    const CARDS = {
      0: { k: 'Next', h: 'Your intro call', s: 'Thirty minutes with ' + first + ' about what you have built and what you want next.', rows: [R('Intro call', 'Next', 'on'), R('NDA', 'After the call', ''), R('Financials', 'After the NDA', '')] },
      1: { k: 'NDA', h: 'Sign the mutual NDA', s: 'It comes by email to sign electronically. Your financials checklist opens here the moment it is signed.', rows: [R('Intro call', 'Done', 'ok'), R('NDA', 'To sign', 'on'), R('Financials', 'Next', '')] },
      3: { k: 'Next', h: 'Pro forma call with Preston', s: 'About an hour on Zoom. Bring whoever knows your books. We will send a time.', rows: [R('Financials', 'Approved', 'ok'), R('Pro forma', 'In progress', 'on'), R('Walkthrough call', 'Next', '')] },
      4: { k: 'With Alpha leadership', h: 'Your valuation is in review', s: 'Nothing to do on your side. We will call you as soon as there is news.', rows: [R('Pro forma call', 'Done', 'ok'), R('Leadership review', 'In progress', 'on'), R('Offer call', 'Next', '')] },
      5: { k: 'Offer', h: 'Your offer call', s: 'With ' + first + ' and Preston. We walk through the offer together, on the call.', rows: [R('Valuation', 'Done', 'ok'), R('Offer call', 'Next', 'on'), R('Letter of intent', 'After the call', '')] },
      6: { k: 'Diligence', h: 'Three workstreams, one tracker', s: 'Quality of earnings first, then legal, then insurance. Details below.', rows: [R('Letter of intent', 'Signed', 'ok'), R('Diligence', 'In progress', 'on'), R('Close', 'Next', '')] },
      7: { k: 'Close', h: 'Signing day', s: 'Closing documents come to sign electronically. Your integration plan starts the week after.', rows: [R('Diligence', 'Complete', 'ok'), R('Closing documents', 'To sign', 'on'), R('Integration kickoff', 'Week after', '')] }
    };
    const card = CARDS[CUR] || null;
    const ATTN = {
      0: [{ t: 'Intro call', n: first + ' will reach out to set a time.', dot: 'dot' }],
      1: [{ t: 'Sign the NDA', n: 'Check your email', dot: 'dot is-rev' }],
      3: [{ t: 'Pro forma call', n: 'Preston / about an hour / time to come', dot: 'dot' }],
      4: [{ t: 'Nothing needs you right now', n: 'We will reach out when leadership is done.', dot: 'dot is-ok' }],
      5: [{ t: 'Offer call', n: 'With ' + first + ' and Preston', dot: 'dot' }],
      6: [{ t: 'Diligence requests', n: 'They show up here as they come in.', dot: 'dot' }],
      7: [{ t: 'Closing documents', n: 'To sign electronically', dot: 'dot is-rev' }]
    };
    const attnL = CUR === fin ? attnFin : ATTN[CUR] || [];
    const NOTES = {
      0: 'Looking forward to the call. Come with questions; there is no prep needed.',
      1: 'Once the NDA is signed, your financials checklist opens right here.',
      2: 'Most practices take two passes on financials, and that is normal. Start with the P&L. It unlocks everything else.',
      3: 'A pro forma is your P&L as it would look inside Alpha. Nothing on the call is final, and changes happen live.',
      4: 'Leadership reviews every model closely. A quiet week is normal.',
      5: 'The offer is a starting point. Tell us how it really lands.',
      6: 'Diligence is the longest stretch. Your attorney and accountant can work alongside our advisors.',
      7: 'Almost there. We will walk you through signing day before it happens.'
    };
    const PRESTON = CUR === 3;
    const gName = PRESTON ? 'Preston' : first, gRole = PRESTON ? 'Finance' : ginfo.role || 'New Partnerships';
    const DIL = [
      ['3A', 'Quality of earnings', 'Cherry Bekaert / your accountant', 'Trailing earnings, add-backs, working capital', CUR > 6 ? 100 : 30, CUR > 6 ? 'Complete' : 'In progress', 'Milestone 3a'],
      ['3B', 'Legal', 'Alston & Bird / your attorney', 'Entity, contracts, leases, licensure', CUR > 6 ? 100 : 0, CUR > 6 ? 'Complete' : 'Next', 'Milestone 3b'],
      ['03', 'Insurance', 'Gallagher', 'Coverage, malpractice, tail', CUR > 6 ? 100 : 0, CUR > 6 ? 'Complete' : 'Starts after legal', 'Before close']
    ];
    /* milestone moment: once per milestone, per browser */
    const MS = {
      m1: { n: '01', k: 'Milestone 1', t: 'Your financials are in.', s: 'All six approved. Preston starts your pro forma next.' },
      m2: { n: '02', k: 'Milestone 2', t: 'Letter of intent signed.', s: 'Diligence starts now.' },
      m4: { n: '04', k: 'Closed', t: 'Welcome to Alpha.', s: 'Signed. Your integration plan starts next week.' }
    };
    const MSO = ['m1', 'm2', 'm3a', 'm3b', 'm4'];
    const msAt = CUR >= 7 ? 'm4' : CUR >= 6 ? 'm2' : CUR >= 3 ? 'm1' : null;
    const msKey = 'alpha-portal-ms-' + d.token;
    /* remember this device so the site menu can link back here */
    if (!this._remembered && typeof window !== 'undefined') { this._remembered = true; fetch('/portal/' + d.token + '/remember', { method: 'POST' }).catch(() => {}); }
    if (msAt && !this._msChecked && typeof window !== 'undefined') {
      this._msChecked = true;
      setTimeout(() => { let seen = ''; try { seen = localStorage.getItem(msKey) || ''; } catch (e) { seen = msAt; } if (seen !== msAt) this.setState({ ms: msAt }); }, 400);
    }
    const msK = s.ms && MS[s.ms] ? s.ms : null;
    const onFin = CUR === fin;
    const words = (d.name || '').trim().split(/\s+/).filter(Boolean);
    const PF = d.profile || {}, pfSvc = PF.services || [];
    const ini = (((PF.practice || '').trim() || d.practice || '').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('') || 'A').toUpperCase();
    const navT = [['dash', 'Overview']].concat(CUR >= fin ? [['stage', 'Financials']] : []).concat([['profile', 'Profile']]);
    return {
      isTest: !!d.test, vApp: true,
      who: { ini, practice: (PF.practice || '').trim() || d.practice, name: (PF.founder || '').trim() || d.name || words.join(' ') },
      msOn: !!msK, ms: msK ? MS[msK] : MS.m1, msClose: () => { try { localStorage.setItem(msKey, msK || ''); } catch (e) { /* private mode */ } set({ ms: null }); },
      msRays: Array.from({ length: 24 }, (_, i) => ({ r: (i * 15) + 'deg', d: ((i % 6) * 45) + 'ms' })),
      msPips: MSO.map((k, i) => ({ cls: msK && i <= MSO.indexOf(msK) ? 'is-on' : '' })),
      vRing: onFin, vList: !onFin && !!card, vDil: CUR >= 6,
      cardRows: card ? card.rows : [], vCardCta: false, cardCta: '', cardGo: noop,
      vResp: false, respQ: '', respBtns: [],
      dil: DIL.map((x) => ({ n: x[0], t: x[1], who: x[2], what: x[3], pct: x[4] + '%', s: x[5], ms: x[6], cls: 'dil_r' + (x[4] === 100 ? ' is-ok' : x[4] > 0 ? ' is-on' : '') })),
      g: { ini: gName.slice(0, 2).toUpperCase(), name: gName, role: gRole, first, msg: d.note || NOTES[CUR] || '', book: PRESTON ? '' : ginfo.book || '', email: PRESTON ? '' : ginfo.email || '', mail: ginfo.email ? 'mailto:' + ginfo.email : '' },
      fin: { num: fin + 1, t: ST[fin].t, d: ST[fin].d },
      vDash: view === 'dash', vStage: view === 'stage', vProfile: view === 'profile',
      goDash: go('dash'), goStage: go('stage'), goProfile: go('profile'),
      navItems: navT.map((t) => ({ label: t[1], cls: view === t[0] ? 'is-on' : '', go: go(t[0]) })),
      stages: ST.map((x, i) => ({ n: String(i + 1).padStart(3, '0'), t: x.t, x: (i / (ST.length - 1) * 100).toFixed(3) + '%', cls: 'trk_st' + (i < CUR ? ' is-done' : i === CUR ? ' is-cur' : ''), cur: i === CUR ? 'step' : 'false' })),
      fillW: ((CUR + (onFin ? (submitted ? .9 : pct / 100 * .9) : .5)) / (ST.length - 1) * 100).toFixed(2) + '%',
      etaLine: 'Stage ' + (CUR + 1) + ' of ' + ST.length,
      cur: { num: CUR + 1, t: ST[CUR].t, d: ST[CUR].d },
      ctaLabel: onFin ? (submitted ? 'View financials' : nTodo + nFix > 0 ? 'Continue financials' : 'Review and send') : CUR > fin ? 'View financials' : 'Your Alpha profile',
      ctaGo: onFin || CUR > fin ? go('stage') : go('profile'),
      pct, pct100: pct + '%', recv, total, nOk, nRev, nFix, nTodo,
      cardK: onFin ? (submitted ? 'With ' + first : 'Financials') : card ? card.k : '',
      cardH: onFin ? (submitted ? 'Sent for review' : nFix ? nFix + (nFix === 1 ? ' file needs' : ' files need') + ' changes' : nTodo ? nTodo + ' to go' : 'Ready to send') : card ? card.h : '',
      cardS: onFin ? 'Stage 4, your pro forma call with Preston, unlocks when all six are approved.' : card ? card.s : '',
      attn: attnL, attnCount: attnL.filter((a) => a.dot !== 'dot is-ok').length + ' open',
      feed: d.feed || [],
      profPct: (d.profPct || 0) + '%',
      profRows: (d.profChecks || []).map((c) => ({ t: c.t, s: c.ok ? 'Done' : 'To do', cls: c.ok ? '' : 'is-miss' })),
      groups, canSubmit: canSubmit && !s.sending, cantSubmit: !canSubmit && !submitted || !!s.sending, submitted, submit,
      submitHint: s.sending ? 'Sending...' : nFix ? 'Fix ' + nFix + (nFix === 1 ? ' file' : ' files') + ' first.' : nTodo ? nTodo + ' still to upload.' : 'Finishing uploads.',
      svc: SVC.map((c) => ({ t: c, cls: svcOn.indexOf(c) > -1 ? 'is-on' : '', go: () => set({ svc: svcOn.indexOf(c) > -1 ? svcOn.filter((x) => x !== c) : svcOn.concat([c]) }) })),
      svcLine: pfSvc.length ? pfSvc.join(' ') : 'Services',
      locs: []
    };
  }
'''


def portal_engine(e):
    i, j = e.index('  renderVals() {'), e.rindex('}')
    return e[:i] + PORTAL_RV + e[j:]


PORTAL_CSS = ('.pfoot_in a{color:inherit}\n'
              '.pf_loc{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) auto}\n'
              '.pf_loc input{width:100%;height:40px;background:transparent;border:0;border-bottom:1px solid rgba(232,228,218,.25);color:var(--paper);font:14px var(--sf);padding:0}\n'
              '.pf_loc input:focus{outline:none;border-bottom-color:var(--gold)}\n'
              '.pf_rm{background:none;border:0;color:var(--muted-d);font-family:var(--mono);font-size:10px;text-transform:uppercase;letter-spacing:.05em;cursor:pointer}\n'
              '.pf_rm:hover{color:var(--paper)}\n'
              '.drop.is-soon{cursor:default}\n.drop.is-soon:hover{border-color:rgba(232,228,218,.3);background:#141412}\n'
              '.pf_story{white-space:pre-line;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}\n'
              '.pmini_rows em:not(.is-miss){color:var(--gold)}\n')



# ---------- Partnerships admin (design/boards/PortalAdmin.dc.html) at /partnerships, behind the CMS login ----------
FX = ('<sc-if value="{{ X.editing }}" hint-placeholder-val="{{ false }}"><div class="fx"><label class="k" for="{{ X.fxId }}">Sent to {{ X.first }} in their portal</label>'
      '<textarea id="{{ X.fxId }}" placeholder="What needs to change?"></textarea>'
      '<div class="fx_b"><button class="btn btn-ink" onClick="{{ X.send }}">Request changes</button><button class="btn" onClick="{{ X.cancel }}">Cancel</button></div></div></sc-if>')



# ---------- /partnerships: Web leads (screening). Applied to the generated engine and JSX, so it survives re-ports ----------
WEB_ENGINE = [
    ("const ownerF = s.owner || 'all', focus = s.focus || '';",
     "const showWeb = !!s.showWeb, nWeb = L.filter((x) => x.stageIx < 0).length;  /* Web leads: hidden unless switched on */\n    const ownerF = s.owner || 'all', focus = s.focus || '';"),
    ("['', L.length, 'Active leads', '']", "['', L.filter((x) => x.stageIx >= 0).length, 'Active leads', '']"),
    (".map((o) => ({ l: o[1], cls: ownerF === o[0] ? 'is-on' : '', go: () => set({ owner: o[0] }) })),",
     ".map((o) => ({ l: o[1], cls: ownerF === o[0] ? 'is-on' : '', go: () => set({ owner: o[0] }) }))\n        .concat([{ l: (showWeb ? 'Hide' : 'Show') + ' web leads' + (nWeb ? ' (' + nWeb + ')' : ''), cls: showWeb ? 'is-on' : '', go: () => set({ showWeb: !showWeb }) }]),"),
    ("cols: ST.map((c, ci) => {\n        const ds = L.filter((x) => x.stageIx === ci);\n        return { n: String(ci + 1).padStart(3, '0'), t: c.t,",
     "cols: (showWeb ? [{ t: 'Web leads' }] : []).concat(ST).map((c, k) => {\n        const ci = showWeb ? k - 1 : k;\n        const ds = L.filter((x) => x.stageIx === ci);\n        return { n: ci < 0 ? 'WEB' : String(ci + 1).padStart(3, '0'), t: c.t,"),
    ("const onFin = cur === fin, allOk = nOk === total, last = cur >= ST.length - 1;",
     "const onFin = cur === fin, allOk = nOk === total, last = cur >= ST.length - 1, isWeb = !!lead && cur < 0;"),
    ("const gateT = !lead ? '' :", "const gateT = !lead ? '' : isWeb ? 'Web lead' :"),
    ("const gateS = !lead ? '' :", "const gateS = !lead ? '' : isWeb ? 'No one has reached out yet. Intro call moves them to stage 1 with ' + (lead.guide || 'Tyler') + '. Pass sends a kind note from Tyler in 10 minutes.' :"),
    ("advance: () => lead && act({ op: 'stage', lead: lead.id, stage: ST[cur + 1].key }),",
     "advance: () => lead && (isWeb ? act({ op: 'screen', lead: lead.id, to: 'intro' }) : act({ op: 'stage', lead: lead.id, stage: ST[cur + 1].key })),\n"
     "      advLabel: isWeb ? 'Intro call with ' + (lead.guide || 'Tyler') : 'Approve stage ' + (cur + 1) + ' and unlock ' + (cur + 2),\n"
     "      canPass: isWeb && !s.busy, pass: () => lead && act({ op: 'screen', lead: lead.id, to: 'pass' }),"),
    ("fillW: ((cur + (", "fillW: (Math.max(0, cur + ("),
]
WEB_JSX = [
    (">Approve stage {v.curNum} and unlock {v.nextNum}</button></>) : null}",
     ">{v.advLabel}</button></>) : null}{v.canPass ? (<><button className=\"btn ld_adv\" onClick={v.pass}>Pass</button></>) : null}"),
]


def _apply(s, pairs, name):
    for a, b in pairs:
        if b in s:
            continue
        assert s.count(a) == 1, name + ': missing ' + a[:70]
        s = s.replace(a, b)
    return s


def padmin_web_engine(e):
    return _apply(e, WEB_ENGINE, 'padmin engine')


def padmin_web_jsx(j):
    return _apply(j, WEB_JSX, 'padmin jsx')

def padmin_markup(b):
    b = _sub1(b, r'<!-- ============ DEMO BAR.*?(?=<!-- ============ ADMIN NAV)', '')
    b = _sub1(b, r'<span class="av">TR</span><span><b>Tyler \[Last name\]</b><em>Signed in with Microsoft</em></span>',
              '<span class="av">{{ me.ini }}</span><span><b>{{ me.name }}</b><em><a href="/admin/collections/leads" style="color: inherit">Open the CMS</a></em></span>')
    b = _sub1(b, r'<span class="cd_city">\{\{ d\.city \}\} / \{\{ d\.locs \}\}</span>', '<span class="cd_city">{{ d.sub }}</span>')
    # queue
    b = _sub1(b, r'<span>First pass</span>', '<span>File</span>')
    b = _sub1(b, r'<a href="[^"]*">Open in Dropbox ↗</a>', '<sc-if value="{{ q.href }}" hint-placeholder-val="{{ true }}"><a href="{{ q.href }}" target="_blank" rel="noopener">Open file ↗</a></sc-if>')
    b = _sub1(b, r'<span class="q_lead"><b>\{\{ q\.lead \}\}</b>', '<span class="q_lead"><button class="q_go" onClick="{{ q.goLead }}"><b>{{ q.lead }}</b></button>')
    b = _sub1(b, r'(<em class="q_done">\{\{ q\.doneLabel \}\}</em></sc-if></span>)', r'\1' + FX.replace('X.', 'q.'))
    # lead detail
    b = _sub1(b, r'<h1 class="display a_t">Harbor Skin Co\.</h1><p class="a_sub">.*?</p>', '<h1 class="display a_t">{{ ld.practice }}</h1><p class="a_sub">{{ ld.sub }}</p>')
    b = _sub1(b, r'<div class="ld_links">.*?</div>',
              '<div class="ld_links"><a class="btn" href="{{ ld.portal }}" target="_blank" rel="noopener">View as lead ↗</a><a class="btn" href="{{ ld.edit }}">Edit lead</a></div>')
    b = _sub1(b, r'(<sc-if value="\{\{ it\.note \}\}"[^>]*><p class="cl_note"><em>Sent to lead</em>\{\{ it\.note \}\}</p></sc-if>)',
              r'\1<sc-if value="{{ it.href }}" hint-placeholder-val="{{ false }}"><a class="cl_file" href="{{ it.href }}" target="_blank" rel="noopener">{{ it.file }} ↗</a></sc-if>' + FX.replace('X.', 'it.'))
    b = _sub1(b, r'<sc-if value="\{\{ it\.canNudge \}\}".*?</sc-if>(</span>)', r'\1')
    b = _sub1(b, r'<div class="thr">.*?(?=<div class="ld_act">)', '')
    b = _sub1(b, r'<button class="btn ld_adv is-off" disabled="">', '<button class="btn ld_adv is-off" disabled>')
    return '<div class="ad">' + b + '</div>'


PADMIN_RV = r'''  renderVals() {
    const s = this.state || {}, set = (o) => this.setState(o), d = this.props.d;
    const ST = PORTAL_STAGES, R = PORTAL_REPORTS, fin = 2;
    const view = s.view || d.start.view || 'pipe';
    const leads = d.leads, files = d.files;
    const selId = s.lead != null ? s.lead : d.start.lead != null ? d.start.lead : leads[0] && leads[0].id;
    const sync = (v, id) => { try { const u = new URL(window.location.href); u.searchParams.set('view', v); if (id != null) u.searchParams.set('lead', String(id)); else u.searchParams.delete('lead'); window.history.replaceState(null, '', u.toString()); } catch (e) { /* no-op */ } };
    const go = (v, id) => () => { const o = { view: v }; if (id != null) o.lead = id; set(o); sync(v, id != null ? id : v === 'lead' ? selId : null); if (typeof window !== 'undefined') window.scrollTo(0, 0); };
    const act = (body) => { set({ busy: true }); return fetch('/partnerships/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then((r) => { if (!r.ok) throw new Error(); window.location.reload(); }).catch(() => set({ busy: false, err: 'That did not save. Try again.' })); };
    const latest = (leadId) => R.map((r) => files.find((f) => f.lead === leadId && f.report === r.key) || null);
    const MAP = { review: 'rev', ok: 'ok', fix: 'fix' };
    const first = (n) => (n || '').trim().split(/\s+/)[0] || 'the lead';
    const ini = (n) => (n || '').replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    const fx = (key, fileId, lead) => ({
      editing: s.fx === key, fxId: 'fx-' + key, first: first(lead.name),
      cancel: () => set({ fx: null }),
      send: () => { const el = document.getElementById('fx-' + key); const t = el ? el.value.trim() : ''; if (!t) { el && el.focus(); return; } act({ op: 'file', id: fileId, status: 'fix', feedback: t }); }
    });
    /* pipeline */
    const L = leads.map((l) => {
      const fs = latest(l.id).map((f) => (f ? MAP[f.status] || 'rev' : 'todo'));
      const ok = fs.filter((x) => x === 'ok').length, rev = fs.filter((x) => x === 'rev').length, fix = fs.filter((x) => x === 'fix').length;
      const flag = rev ? 'rev' : fix ? 'fix' : l.days >= 30 ? 'stall' : '';  /* waiting on us beats waiting on them */
      return Object.assign({}, l, { ok, rev, fix, flag });
    });
    const ownerF = s.owner || 'all', focus = s.focus || '';
    const match = (x) => (ownerF === 'all' || x.guide === ownerF) && (!focus || (focus === 'rev' && x.flag === 'rev') || (focus === 'stall' && x.flag === 'stall') || (focus === 'late' && x.stageIx >= 5) || (focus === 'lead' && !x.flag && x.stageIx >= fin));
    const FL = { rev: ['Ready for review', 'flag is-rev'], stall: ['Stalled', 'flag is-stall'], fix: ['Changes requested', 'flag is-fix'] };
    const guides = Array.from(new Set(L.map((x) => x.guide).filter(Boolean)));
    /* review queue: every file waiting on a person, oldest first */
    const Q = files.filter((f) => f.status === 'review').slice().reverse();
    const queue = Q.map((f) => {
      const l = leads.find((x) => x.id === f.lead) || {}, r = R.find((x) => x.key === f.report) || { t: f.report };
      return Object.assign({ lead: l.practice + (l.test ? ' (test)' : ''), owner: l.guide || '', stage: (ST[l.stageIx] || {}).t || '', item: r.t, when: f.when, ai: f.filename, aiCls: 'ai', href: f.url,
        cls: 'q_r', open: true, done: false, okLabel: 'Approve', doneLabel: '', goLead: go('lead', l.id),
        ok: () => act({ op: 'file', id: f.id, status: 'ok' }), fix: () => set({ fx: 'q' + f.id }) }, fx('q' + f.id, f.id, l));
    });
    /* lead detail */
    const lead = L.find((x) => x.id === selId) || null;
    const cur = lead ? lead.stageIx : 0;
    const lf = lead ? latest(lead.id) : [];
    const st = lf.map((f) => (f ? MAP[f.status] || 'rev' : 'todo'));
    const cnt = (k) => st.filter((x) => x === k).length;
    const nOk = cnt('ok'), nRev = cnt('rev'), nFix = cnt('fix'), nTodo = cnt('todo'), total = R.length, recv = total - nTodo - nFix;
    const LAB = { ok: 'Approved', rev: 'In review', fix: 'Changes requested', todo: 'Waiting on lead' };
    const groups = [];
    if (lead && cur >= fin) R.forEach((r, i) => {
      let g = groups.find((y) => y.t === r.g); if (!g) { g = { t: r.g, items: [], ok: 0 }; groups.push(g); }
      const v = st[i], f = lf[i]; if (v === 'ok') g.ok++;
      g.items.push(Object.assign({
        t: r.t, sub: r.sub, label: LAB[v], cls: 'cl_i is-' + v, dot: 'dot' + ({ ok: ' is-ok', rev: ' is-rev', fix: ' is-fix' }[v] || ''),
        ai: '', aiCls: 'cl_ai', note: v === 'fix' ? f.feedback || '' : '', href: f ? f.url : '', file: f ? f.filename : '',
        canReview: v === 'rev', canNudge: false,
        ok: () => act({ op: 'file', id: f.id, status: 'ok' }), fix: () => set({ fx: 'l' + f.id })
      }, f ? fx('l' + f.id, f.id, lead) : { editing: false }));
    });
    groups.forEach((g) => { g.c = g.ok + ' / ' + g.items.length + ' approved'; });
    const onFin = cur === fin, allOk = nOk === total, last = cur >= ST.length - 1;
    const canAdvance = !!lead && !last && (!onFin || allOk);
    const approveAllShow = !!lead && onFin && nTodo + nFix === 0 && nRev > 0;
    const who = lead ? lead.practice : '';
    const gateT = !lead ? '' : last ? 'Closed' : onFin ? (allOk ? 'Everything approved' : nTodo + nFix ? 'Waiting on ' + who : 'Ready for your review') : 'Stage ' + (cur + 1) + ' in progress';
    const gateS = !lead ? '' : onFin
      ? (allOk ? 'Approving moves ' + first(lead.name) + ' to the pro forma call and shows Milestone 1 in their portal.' : nTodo + nFix ? nTodo + ' to upload, ' + nFix + ' with changes requested, ' + nRev + ' waiting on you.' : nRev + ' waiting on you.')
      : last ? 'Signed. Their portal shows the welcome milestone.' : 'Moving them on updates their tracker the next time they open the portal.';
    const feed = lead ? lead.feed : [];
    return {
      me: { ini: ini(d.me.name), name: d.me.name },
      panels: lead && lead.prof ? [lead.prof] : [],
      navItems: [['pipe', 'Pipeline', ''], ['queue', 'Review', queue.length ? String(queue.length) : ''], ['lead', 'Lead', '']].map((t) => ({ label: t[1], badge: t[2], cls: view === t[0] ? 'is-on' : '', go: go(t[0]) })),
      vPipe: view === 'pipe', vQueue: view === 'queue', vLead: view === 'lead' && !!lead, goPipe: go('pipe'),
      sums: [['', L.length, 'Active leads', ''], ['rev', L.filter((x) => x.flag === 'rev').length, 'Ready for review', ' is-gold'], ['lead', L.filter((x) => !x.flag && x.stageIx >= fin).length, 'Waiting on lead', ''], ['stall', L.filter((x) => x.flag === 'stall').length, 'Stalled 30+ days', ' is-warn'], ['late', L.filter((x) => x.stageIx >= 5).length, 'Offer and beyond', '']]
        .map((x) => ({ n: x[1], l: x[2], cls: 'sumb' + x[3] + (focus === x[0] && x[0] ? ' is-on' : ''), go: () => set({ focus: focus === x[0] ? '' : x[0] }) })),
      owners: [['all', 'All']].concat(guides.map((g) => [g, g])).map((o) => ({ l: o[1], cls: ownerF === o[0] ? 'is-on' : '', go: () => set({ owner: o[0] }) })),
      cols: ST.map((c, ci) => {
        const ds = L.filter((x) => x.stageIx === ci);
        return { n: String(ci + 1).padStart(3, '0'), t: c.t, count: ds.length, cards: ds.map((x) => ({
          name: x.practice, sub: (x.name || x.email) + (x.test ? ' / test' : ''), owner: ini(x.guide),
          pct: ci === fin ? Math.round(x.ok / total * 100) + '%' : ci > fin ? '100%' : '0%', prog: ci === fin ? x.ok + ' / ' + total + ' approved' : '', days: x.daysL,
          flag: x.flag ? (x.flag === 'stall' ? 'Stalled ' + x.days + 'd' : FL[x.flag][0]) : '', flagCls: x.flag ? FL[x.flag][1] : '',
          cls: 'cd' + (match(x) ? '' : ' is-dim') + (lead && x.id === lead.id && view === 'lead' ? ' is-sel' : ''), go: go('lead', x.id)
        })) };
      }),
      queue, queueSub: queue.length ? queue.length + ' waiting on New Partnerships. A person approves every file.' : 'Nothing waiting. New uploads land here.',
      ld: lead ? { practice: lead.practice + (lead.test ? ' (test)' : ''), sub: [lead.name, lead.email, lead.phone, 'Guide: ' + (lead.guide || 'unassigned')].filter(Boolean).join(' / '), portal: '/portal/' + lead.token, edit: '/admin/collections/leads/' + lead.id } : { practice: '', sub: '', portal: '#', edit: '#' },
      stages: ST.map((x, i) => ({ n: String(i + 1).padStart(3, '0'), t: x.t, x: (i / (ST.length - 1) * 100).toFixed(3) + '%', cls: 'trk_st' + (i < cur ? ' is-done' : i === cur ? ' is-cur' : '') })),
      fillW: ((cur + (onFin ? recv / total * .9 : last ? 0 : .5)) / (ST.length - 1) * 100).toFixed(2) + '%',
      curNum: cur + 1, curName: (ST[cur] || {}).t, nextNum: cur + 2, gateT, gateS,
      canAdvance: canAdvance && !s.busy, cantAdvance: !canAdvance && !approveAllShow && !last,
      approveAllShow, nRevTxt: String(nRev),
      advance: () => lead && act({ op: 'stage', lead: lead.id, stage: ST[cur + 1].key }),
      approveAll: () => lead && act({ op: 'approveAll', lead: lead.id }),
      groups, msgs: [], feed, inputHint: '', tabAll: '', tabInt: '', showAll: () => {}, showInt: () => {}
    };
  }
'''


def padmin_engine(e):
    i, j = e.index('  renderVals() {'), e.rindex('}')
    return e[:i] + PADMIN_RV + e[j:]


PADMIN_CSS = ('.ar.ar_pf{grid-template-columns:minmax(0,1fr) 150px 0}\n.ar_pf .ar_d{white-space:pre-line;color:var(--ink);font-size:13px;margin-top:4px}\n.ar_pf .ar_s.is-miss{color:var(--fix)}\n'
              '.fx{grid-column:1/-1;display:grid;gap:8px;margin-top:10px;max-width:560px}\n'
              '.fx textarea{min-height:76px;font:inherit;font-size:13px;line-height:1.45;padding:10px 12px;border:1px solid var(--hair);border-radius:2px;background:#F6F4EF;color:var(--ink);resize:vertical}\n'
              '.fx_b{display:flex;gap:6px}\n'
              '.cl_file{display:inline-block;margin-top:8px;font-family:var(--mono);font-size:10px;letter-spacing:.04em;color:var(--ink)}\n'
              '.q_go{display:block;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer}\n.q_go:hover b{text-decoration:underline}\n')


PAGES = {
    # name: route dir, board, options
    'About': dict(dir='about', board='About', markup=about_markup, engine=about_engine, jsx=about_jsx, css=IMG_CSS + '.ex_i{position:relative;overflow:hidden}'),
    # hand-built since Nov 2026 (path to partnership); do not re-port
    # 'Pathway': dict(dir='how-it-works', board='Pathway'),
    'Talk': dict(dir='talk', board='Talk', markup=talk_markup, engine=talk_engine, engine_imports="import { QUALIFIER } from '@/lib/qualifier'\n", jsx=qualifier_jsx),
    # 'Resources' is hand-built since Dec 2026 (the gate is real: signed cookie, leads, tiers); don't port it again.
    # 'Landing': campaign template, ported when the first campaign exists
    'Legal': dict(dir='legal/[slug]', board='Legal', markup=legal_markup, engine=legal_engine),
    'NotFound': dict(dir='_notfound', board='NotFound'),
    'Team': dict(dir='team', board='Team', data=True, markup=team_markup, engine=team_engine, css=IMG_CSS),
    'Dept': dict(dir='team/[dept]', board='Dept', data=True, markup=dept_markup, engine=dept_engine, jsx=lambda j: tl_mobile_jsx(dept_flow_jsx(qualifier_jsx(dept_jsx(j)))), imports="import { Signature } from './Signature'\n", css=DEPT_SCOPE_M_CSS + IMG_CSS + TL_FACE_CSS + '.plate_p{margin:-12px 0 32px;max-width:34rem;color:var(--muted)}\n' + DEPT_V2_CSS
              + '.dial{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:0 0 18px}\n'
              '.dial_k{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}\n'
              '.dial_b{display:inline-flex;border:1px solid var(--ink);border-radius:999px;padding:3px}\n'
              '.dial_o{height:32px;padding:0 16px;border:0;border-radius:999px;background:none;font-family:var(--mono);font-size:10px;letter-spacing:.05em;text-transform:uppercase;cursor:pointer;color:var(--ink);transition:background .3s var(--ease),color .3s var(--ease)}\n'
              '.dial_o.is-on{background:var(--ink);color:#fff}\n'
              '.dg{border-top:1px solid var(--ink);margin-bottom:36px}\n'
              '.dg_h{display:flex;justify-content:space-between;font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:14px 0 10px;border-bottom:1px solid var(--line);margin:0}\n'
              '.dg_r{display:grid;grid-template-columns:220px minmax(0,1fr) 110px;gap:20px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}\n'
              '.dg_r b{font-family:var(--h3);font-weight:700;font-size:16px}\n.dg_r span{font-size:14px;color:#2E2C28;line-height:1.45}\n'
              '.dg_w{justify-self:end;font-style:normal;font-family:var(--mono);font-size:10px;letter-spacing:.05em;text-transform:uppercase;transition:color .3s var(--ease)}\n'
              '.dg_w.is-fix{color:var(--muted)}\n.dg_w.is-you{color:var(--ink)}\n.dg_w.is-both{color:#8A6A2E}\n.dg_w.is-us{color:var(--ink);text-decoration:underline;text-underline-offset:4px}\n'
              '.dq{margin:56px 0 0;max-width:44rem}\n.dq blockquote{margin:0;font-family:var(--h3);font-weight:700;font-size:clamp(22px,2.4vw,32px);line-height:1.2}\n'
              '.dq figcaption{margin-top:14px;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}\n'
              '@media (max-width:760px){.dg_r{grid-template-columns:1fr;gap:6px}.dg_w{justify-self:start}}\n'),
    'Profile': dict(dir='team/[dept]/[person]', board='Profile', data=True, markup=profile_markup, engine=profile_engine, engine_imports="import { FIT } from '@/lib/content/fit'\n", imports="import { FitBuilding } from '@/components/site/FitBuilding'\n", jsx=lambda j: tl_mobile_jsx(drop_profile_talk(j).replace('<button className={r.cls} onClick={r.go} aria-label={r.name} aria-current={r.cur}>{r.init}</button>', '<button className={r.cls} onClick={r.go} aria-label={r.name} aria-current={r.cur}>{r.head ? (<img className="rf_img" src={r.head} alt="" loading="lazy" />) : r.init}</button>').replace('<div className="yb_photo"><span className="ph">Yearbook photo</span><span className="yb_cap mono">{v.p.first}, class of {v.p.yb.year}</span></div>', '<div className="yb_photo">{v.p.yb.photo ? (<><img className="ph_img" src={v.p.yb.photo} alt="" loading="lazy" /></>) : (<><span className="ph">Yearbook photo</span></>)}</div>').replace('<div className="ph_cut" style={{"background": `${v.p.tone}`} as React.CSSProperties}>', '<div className={v.p.full ? "ph_cut is-full" : "ph_cut"} style={{"background": v.p.full ? "transparent" : `${v.p.tone}`} as React.CSSProperties}>')), css=IMG_CSS + TL_FACE_CSS + PROFILE_V2_CSS),
    # Newswire and Article retired Dec 2026: /news is hand-written (src/app/(frontend)/news)
    # 'Newswire': dict(dir='newswire', board='Newswire', data=True, markup=newswire_markup, engine=newswire_engine, css=IMG_CSS),
    # 'Article': dict(dir='newswire/[slug]', board='Article', markup=article_markup, engine=article_engine, css=IMG_CSS + '.ar_body img{max-width:100%;height:auto}'),
    'Founder': dict(dir='founders/[slug]', board='Founder', data=True, markup=founder_markup, engine=founder_engine),
    'Locations': dict(dir='locations', board='Locations', data=True, markup=locations_markup, engine=locations_engine, jsx=locations_jsx, imports="import { FocusMap } from '@/components/site/MapStage'\n",
                      css=IMG_CSS + MAP_CSS + '.fav{position:relative}.fav img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n.bt_img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s var(--ease)}\n.bt::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,14,13,.15),rgba(14,14,13,.7))}\n.bt>span:not(.bt_go){position:relative;z-index:1}\n.bt .bt_go{z-index:1}\n.bt:hover .bt_img{transform:scale(1.04)}\n.dbar{grid-template-columns:minmax(0,1fr) auto auto auto}\n.sel select{max-width:220px}\n@media (max-width:820px){.dbar{grid-template-columns:1fr}}\n.map_focus{opacity:0;pointer-events:none}\n.map_focus .maplibregl-canvas-container{transition:opacity .7s}\n.map_focus:not([data-ready="1"]) .maplibregl-canvas-container{opacity:0;transition:opacity .2s}\n'),
    'Location': dict(dir='locations/[slug]', board='Location', markup=location_markup, engine=location_engine, jsx=location_jsx, imports=MAP_IMPORT + "import { Treatments } from '@/components/site/Treatments'\n", css=IMG_CSS + MAP_CSS + JOINED_CSS + '.rv_who{color:inherit;text-decoration:none}\n.rv_who:hover b{text-decoration:underline}\n.gal .img{position:relative;overflow:hidden;background:#D3CFC5}\n'),
    'Podcasts': dict(dir='podcasts', board='Podcasts', data=True, markup=podcasts_markup, engine=podcasts_engine, css=PODCAST_CSS + QUEUE_ROW_CSS, imports=QUEUE_IMPORT),
    'Show': dict(dir='podcasts/[show]', board='Show', markup=show_markup, engine=show_engine, imports=QUEUE_IMPORT, css=SHOW_CSS + QUEUE_ROW_CSS + IMG_CSS + '.spk,.person_av{position:relative;overflow:hidden}\n.spk img,.person_av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}\n'),
    'Episode': dict(dir='podcasts/[show]/[episode]', board='Episode', markup=episode_markup, engine=episode_engine, imports=QUEUE_IMPORT + "import { EpisodeBar } from '@/components/site/EpisodeBar'\n", css=EPBAR_CSS + '.qb_lg{height:44px;padding:0 18px}\n.btn.qb.is-q{background:var(--ink);border-color:var(--ink);color:var(--bone)}\n.btn.qb.is-now{opacity:.55;cursor:default}\n' + IMG_CSS + '.vid_poster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.82)}\n.vid .vid_btn{position:relative;z-index:1;border:0;cursor:pointer}\n.vid.is-on{aspect-ratio:16/9;background:#000}\n.vid_ifr{position:absolute;inset:0;width:100%;height:100%;border:0}\n' + '.tv_play{display:inline-flex;align-items:center;gap:10px;height:44px;padding:0 22px 0 18px;border-radius:999px;border:0;background:var(--ink);color:#fff;font-family:var(--mono);font-size:11px;letter-spacing:.05em;text-transform:uppercase;cursor:pointer;transition:transform .3s var(--ease)}\n.tv_play:hover{transform:scale(1.04)}\n' + '.tr.is-closed{max-height:220px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 40%,transparent);mask-image:linear-gradient(#000 40%,transparent)}\n' + '.spk,.person_av{position:relative;overflow:hidden}\n.spk img,.person_av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}\n'),
    # 'Speaker': ported when the Speakers collection has people in it
    'University': dict(dir='training', board='University', data=False, markup=university_markup, engine=university_engine, css=IMG_CSS + UNI_CSS),
    'Portal': dict(dir='portal/[token]', board='Portal', markup=portal_markup, engine=portal_engine, engine_imports="import { REPORTS as PORTAL_REPORTS, STAGES as PORTAL_STAGES } from '@/lib/portal'\n", jsx=portal_jsx, imports="import { ProfileEditor } from './ProfileEditor'\n", css=PORTAL_CSS),
    'PortalAdmin': dict(dir='partnerships', board='PortalAdmin', markup=padmin_markup, engine=lambda e: padmin_web_engine(padmin_engine(e)), jsx=padmin_web_jsx, engine_imports="import { REPORTS as PORTAL_REPORTS, STAGES as PORTAL_STAGES } from '@/lib/portal'\n", css=PADMIN_CSS),
    'Main': dict(dir='_home', board='Main', markup=main_markup, engine=main_engine, engine_imports="import { QUALIFIER } from '@/lib/qualifier'\n", jsx=qualifier_jsx, css=MAIN_CSS + REEL_CSS, imports=QUEUE_IMPORT + "import { HomeReel } from '@/components/site/HomeReel'\n"),
}


def find_block(s, start, tag):
    """Index just past the element that opens at `start` (balanced on `tag`)."""
    depth, i = 0, start
    pat = re.compile(r'<(/?)' + tag + r'\b[^>]*?(/?)>', re.S)
    for m in pat.finditer(s, start):
        if m.group(2):
            continue
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return m.end()
    raise ValueError('unbalanced ' + tag)


def cut(s, pattern, tag, repl=''):
    """Remove (or replace) every element whose opening tag matches `pattern`."""
    out = 0
    while True:
        m = re.search(pattern, s, re.S)
        if not m:
            return s, out
        end = find_block(s, m.start(), tag)
        r = repl(s[m.start():end]) if callable(repl) else repl
        s = s[:m.start()] + r + s[end:]
        out += 1


def markup(name, body):
    b = body
    # outer motion wrapper
    m = re.match(r'\s*<div ref="\{\{ moRoot \}\}"[^>]*>', b)
    assert m, name + ': no moRoot wrapper'
    b = b[m.end():]
    i = b.find('<!-- ============ SITE MENU')
    b = b[:i] if i >= 0 else b
    b = b[:b.rindex('</div>')]
    # nav -> <x-nav>, keeping anything under the nav row (crumbs)
    def nav(h):
        dark = ' dark' if 'dark_top' in h[:80] else ''
        inner = re.sub(r'^<header[^>]*>', '', h)[:-len('</header>')]
        inner = re.sub(r'\s*<div class="wrap"><nav class="nav".*?</nav></div>', '', inner, count=1, flags=re.S)
        return '<x-nav' + dark + '>' + inner.strip() + '</x-nav>'
    b, n = cut(b, r'<header class="b_top', 'header', nav)
    has_nav = n > 0
    b, _ = cut(b, r'<footer class="foot', 'footer')
    b, _ = cut(b, r'<footer class="closer', 'footer')
    b, closer = cut(b, r'<section class="closer', 'section')
    b, _ = cut(b, r'<section[^>]*aria-label="Let', 'section') if False else (b, 0)
    # links
    ids = set(re.findall(r'\bid="([\w-]+)"', b))
    def href(m):
        h = m.group(1)
        return 'href="' + (h if h[1:] in ids else HREF.get(h, h)) + '"'
    b = re.sub(r'href="(#[\w-]+)"', href, b)
    # board assets -> public files
    def blob(m):
        k = m.group(1)
        assert k in ASSETS, name + ': unmapped asset ' + k
        return ASSETS[k]
    b = re.sub(r'/_blob/([0-9a-f]{32})', blob, b)
    return b, has_nav, closer > 0


def css_for(name, css, cls):
    c = re.sub(r'@font-face\{[^}]*\}', '', css)
    c = re.sub(r'/\* motion \(shared.*?/\* /motion \*/\n?', '', c, flags=re.S)
    if '/* site menu (shared' in c:
        i = c.index('/* site menu (shared')
        m = re.search(r'/\* (overlay|motion|closer background|touch)', c[i + 10:])
        j = i + 10 + m.start() if m else len(c)
        c = c[:i] + c[j:]
    c = re.sub(r'/\* closer background waits.*?(?=/\*|$)', '', c, flags=re.S)
    c = re.sub(r'/_blob/([0-9a-f]{32})', lambda m: ASSETS.get(m.group(1), m.group(0)), c)
    return scope_css(c, cls)


def engine_for(name, js, cfg):
    e = strip_injected(js)
    e = e.replace('renderVals() { return Object.assign(this._rv(), this.mnVals(), this.moVals()); }', '')
    e = e.replace('renderVals() { return Object.assign(this._rv(), this.moVals()); }', '')
    for fn in ('moVals', 'mnVals', 'ctaVals'):
        m = re.search(r'\n  ' + fn + r'\(\) \{', e)
        if m:
            k, depth = e.index('{', m.start()) + 1, 1
            while depth:
                depth += {'{': 1, '}': -1}.get(e[k], 0); k += 1
            e = e[:m.start()] + e[k:]
    if '_rv() {' in e:
        e = e.replace('  _rv() {', '  renderVals() {', 1)
    if cfg.get('data'):
        m = re.search(r'\n  data\(\) \{', e)
        assert m, name + ': no data() to swap'
        k, depth = e.index('{', m.start()) + 1, 1
        while depth:
            depth += {'{': 1, '}': -1}.get(e[k], 0); k += 1
        e = e[:m.start()] + '\n  data() { return this.props.data; }' + e[k:]
    e = re.sub(r'/_blob/([0-9a-f]{32})', lambda m: ASSETS.get(m.group(1), m.group(0)), e)
    e = re.sub(r"(['\"])(#[\w-]+)\1", lambda m: m.group(1) + HREF.get(m.group(2), m.group(2)) + m.group(1), e)
    if cfg.get('engine'):
        e = cfg['engine'](e)
    cname = name + 'Engine'
    assert 'class Component extends DCLogic {' in e, name
    e = e.replace('class Component extends DCLogic {', 'export class ' + cname + ' extends DCLogic {', 1)
    for bad in ('mnVals', 'ctaVals', 'moVals', 'moRoot'):
        assert bad not in e, name + ': leftover ' + bad
    return "// @ts-nocheck\n/* Generated from design/boards/" + cfg['board'] + ".dc.html by tools/port/port_pages.py. */\nimport { DCLogic } from '@/lib/dc'\n" + cfg.get('engine_imports', '') + "\n" + e.strip() + '\n', cname


def port(name):
    cfg = PAGES[name]
    t = open(f"{ROOT}/design/boards/{cfg['board']}.dc.html").read()
    css = re.search(r'<style>(.*?)</style>', t, re.S).group(1)
    body = t[t.index('</helmet>') + 9:t.rindex('</x-dc>')]
    js = re.search(r'data-dc-script[^>]*>(.*?)</script>', t, re.S).group(1)
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower())
    cls = 'pg-' + slug
    b, has_nav, closer = markup(name, body)
    hook = cfg.get('markup')  # noqa
    if hook:
        b = hook(b)
    jsx = convert(b)
    if cfg.get('jsx'):
        jsx = cfg['jsx'](jsx)
    assert 'moRoot' not in jsx and 'mnOpen' not in jsx, name + ': chrome left in markup'
    scss = css_for(name, css + cfg.get('css', ''), cls)
    eng, cname = engine_for(name, js, cfg)
    d = APP + cfg['dir'] + ('/' if cfg['dir'] else '')
    os.makedirs(d, exist_ok=True)
    view = f"""'use client'
/* Generated from design/boards/{cfg['board']}.dc.html by tools/port/port_pages.py. Edit the board or the porter, not this file. */
import React from 'react'
import {{ Nav }} from '@/components/site/Nav'
import {{ useDC }} from '@/lib/dc'
import {{ {cname} }} from './engine'
{cfg.get('imports', '')}import './page.css'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function {name}View(props: any) {{
  const v = useDC({cname}, props)
  return (
    <div className="{cls}">
{jsx}
    </div>
  )
}}
"""
    open(d + name + 'View.tsx', 'w').write(view)
    if name not in CSS_BY_HAND:
        open(d + 'page.css', 'w').write(scss)
    open(d + 'engine.ts', 'w').write(eng)
    return dict(name=name, dir=d, closer=closer, nav=has_nav, view=len(view), css=len(scss), engine=len(eng))


# Pages whose live files are edited directly and have drifted from their board: the porter leaves them alone.
# About: view, engine and CSS edited by hand since Dec 2026 (re-sync before porting it again). Pass --force to port anyway.
BY_HAND = {'About'}
# Pages whose page.css is kept by hand (the generated CSS has drifted); the view and engine still come from the porter.
CSS_BY_HAND = {'Profile', 'Founder'}

if __name__ == '__main__':
    force = '--force' in sys.argv
    names = [a for a in sys.argv[1:] if a != '--force'] or list(PAGES)
    for n in names:
        if n in BY_HAND and not force:
            print(f"{n:10} skipped: edited by hand (see BY_HAND); --force to port it anyway")
            continue
        r = port(n)
        print(f"{n:10} closer={r['closer']!s:5} nav={r['nav']!s:5} view={r['view']:>6} css={r['css']:>6} engine={r['engine']:>6}")
