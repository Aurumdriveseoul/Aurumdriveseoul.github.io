#!/usr/bin/env python3
"""AURUM Journal generator.

Builds /journal/ (English) and /ko/journal/ (Korean): a list page plus one page per post,
each post shown as a swipeable card-news carousel with a short blog text next to it.
Posts live in tools/journal_posts.json (newest first is not required; pages sort by date).
Images live in assets/journal/<name>.webp (square). Run from the repo root:

    python3 tools/journal.py
"""
import json, re, html, os, datetime

SITE = "https://aurumdriveseoul.github.io"
LANGS = {
    "en": {"prefix": "", "lang": "en", "name": "Journal", "list_title": "AURUM Journal – Cybertruck airport transfers in Seoul",
           "list_desc": "Stories, photos and tips from AURUM: Cybertruck and premium van airport transfers between Incheon, Gimpo and Seoul.",
           "lead": "Real photos and short stories from our Cybertruck and vans, posted daily.",
           "home": "Home", "cards": "{n} cards", "read": "Read", "book": "Book a pickup", "ig": "See it on Instagram",
           "more": "More from the journal", "swipe": "Swipe", "prev": "Previous card", "next": "Next card",
           "date_fmt": lambda d: d.strftime("%B %-d, %Y"), "og_locale": "en_US"},
    "ko": {"prefix": "ko/", "lang": "ko", "name": "매거진", "list_title": "AURUM 매거진 – 서울 사이버트럭 공항 픽업 이야기",
           "list_desc": "AURUM 사이버트럭·프리미엄 밴 공항 픽업의 실제 사진과 이야기, 여행 팁을 매일 전합니다.",
           "lead": "AURUM 사이버트럭과 밴의 실제 사진과 이야기를 매일 올려요.",
           "home": "홈", "cards": "카드 {n}장", "read": "보기", "book": "예약하기", "ig": "인스타그램에서 보기",
           "more": "매거진 더 보기", "swipe": "옆으로 넘겨 보기", "prev": "이전 카드", "next": "다음 카드",
           "date_fmt": lambda d: f"{d.year}년 {d.month}월 {d.day}일", "og_locale": "ko_KR"},
}
IG = "https://www.instagram.com/aurumdrive.seoul/"
# Languages whose journal pages are not generated here; pages that exist on disk stay linked.
OTHER = [("ja", "ja"), ("zh", "zh-Hans"), ("tw", "zh-Hant"), ("hk", "zh-HK"), ("ar", "ar"), ("hi", "hi")]
esc = lambda s: html.escape(s, quote=True)
br = lambda s: esc(s).replace("\n", "<br>")


def other_path(d, slug=""):
    """Best journal URL for a non-generated language: the post, else its list page, else its home."""
    for path in ([f"{d}/journal/{slug}/"] if slug else []) + [f"{d}/journal/"]:
        if os.path.exists(path + "index.html"):
            return "/" + path
    return f"/{d}/"


def shell(code, slug=""):
    """Header and footer taken from the FAQ page of that language."""
    p = LANGS[code]["prefix"]
    s = open(f"{p}faq/index.html", encoding="utf8").read()
    head = s[:s.find("<title>")]
    css = re.search(r'<link rel="stylesheet" href="/assets/style\.css[^"]*">', s).group(0)
    icons = "\n".join(re.findall(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>', s))
    fonts = "\n".join(re.findall(r'<link rel="(?:preconnect|stylesheet)" href="https://fonts[^>]*>', s))
    verif = re.search(r'<meta name="google-site-verification"[^>]*>', s).group(0)
    top = s[s.find("<body"):s.find("<main")]
    bottom = s[s.find("</main>") + len("</main>"):]
    top = top.replace(' aria-current="page"', "")
    # language switchers: en/ko go to the journal list, others to their version of the page
    def relang(chunk):
        chunk = chunk.replace('href="/faq/" hreflang', 'href="/journal/" hreflang').replace('href="/ko/faq/" hreflang', 'href="/ko/journal/" hreflang')
        chunk = re.sub(r'href="/(ja|zh|tw|hk|ar|hi)/faq/" hreflang', lambda m: f'href="{other_path(m.group(1), slug)}" hreflang', chunk)
        return chunk
    top, bottom = relang(top), relang(bottom)
    # mark the journal link in the nav as current
    top = top.replace(f'<a href="/{p}journal/">', f'<a href="/{p}journal/" aria-current="page">', 1)
    return head, css, icons, fonts, verif, top, bottom


def add_nav_link(path, code):
    """Add the Journal link to the main nav of an existing page (idempotent)."""
    p = LANGS[code]["prefix"]
    s = open(path, encoding="utf8").read()
    if f'href="/{p}journal/"' in s.split("</nav>")[0]:
        return False
    link = f'<li><a href="/{p}journal/">{LANGS[code]["name"]}</a></li>'
    s2 = s.replace('</ul>\n    <a class="btn btn-gold btn-sm"', link + '</ul>\n    <a class="btn btn-gold btn-sm"', 1)
    if s2 != s:
        open(path, "w", encoding="utf8").write(s2)
        return True
    return False


def head_html(code, title, desc, url, image, alt_en, alt_ko, ld, slug=""):
    L = LANGS[code]
    tail = f"journal/{slug}/" if slug else "journal/"
    alts = "".join(f'<link rel="alternate" hreflang="{h}" href="{SITE}/{d}/{tail}">' for d, h in OTHER
                   if os.path.exists(f"{d}/{tail}index.html"))
    h, css, icons, fonts, verif, _, _ = shell(code)
    return f"""{h}<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{alt_en}"><link rel="alternate" hreflang="ko" href="{alt_ko}">{alts}<link rel="alternate" hreflang="x-default" href="{alt_en}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#0d0e11">
<meta property="og:type" content="article">
<meta property="og:site_name" content="AURUM Premium Mobility Service">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{image}">
<meta property="og:locale" content="{L['og_locale']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{image}">
{verif}
{icons}
{fonts}
{css}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
"""


def cardnews(code, post):
    L = LANGS[code]
    slides = post[code]["slides"]
    n = len(slides)
    out = []
    for i, sl in enumerate(slides, 1):
        num = f'<span class="cn-num">{i}/{n}</span>'
        brand = '<span class="cn-brand">AURUM</span>'
        if sl.get("cta"):
            out.append(f'''<div class="cn-slide cn-cta" role="group" aria-roledescription="slide" aria-label="{i}/{n}">{brand}{num}
<div class="cn-body"><span class="cn-kicker">{esc(sl["kicker"])}</span><p class="cn-head">{br(sl["head"])}</p><p class="cn-text">{esc(sl["text"])}</p>
<span class="cn-handle">@aurumdrive.seoul</span></div></div>''')
        else:
            cover = " cn-cover" if i == 1 else ""
            text = f'<p class="cn-text">{esc(sl["text"])}</p>' if sl.get("text") else ""
            loading = "eager" if i == 1 else "lazy"
            out.append(f'''<div class="cn-slide{cover}" role="group" aria-roledescription="slide" aria-label="{i}/{n}">
<img src="/assets/journal/{sl["img"]}.webp" alt="" width="1080" height="1080" loading="{loading}" decoding="async">{brand}{num}
<div class="cn-body"><span class="cn-kicker">{esc(sl["kicker"])}</span><p class="cn-head">{br(sl["head"])}</p>{text}</div></div>''')
    dots = "".join(f'<button type="button" class="cn-dot" aria-label="{i}/{n}"></button>' for i in range(1, n + 1))
    return f'''<div class="cn" data-cn aria-roledescription="carousel" aria-label="{esc(post[code]["title"])}">
<div class="cn-track" tabindex="0">{"".join(out)}</div>
<button type="button" class="cn-nav cn-prev" aria-label="{L["prev"]}">&#8249;</button><button type="button" class="cn-nav cn-next" aria-label="{L["next"]}">&#8250;</button>
<div class="cn-dots">{dots}</div></div>'''


CN_JS = """<script>
document.querySelectorAll('[data-cn]').forEach(function (cn) {
  var t = cn.querySelector('.cn-track'), s = t.children, d = cn.querySelectorAll('.cn-dot');
  var cur = function () { return Math.round(t.scrollLeft / t.clientWidth); };
  var go = function (i) { i = Math.max(0, Math.min(s.length - 1, i)); t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' }); };
  var mark = function () { var i = Math.abs(cur()); d.forEach(function (x, k) { x.classList.toggle('on', k === i); });
    cn.querySelector('.cn-prev').hidden = i === 0; cn.querySelector('.cn-next').hidden = i === s.length - 1; };
  cn.querySelector('.cn-prev').addEventListener('click', function () { go(Math.abs(cur()) - 1); });
  cn.querySelector('.cn-next').addEventListener('click', function () { go(Math.abs(cur()) + 1); });
  d.forEach(function (x, k) { x.addEventListener('click', function () { go(k); }); });
  t.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
  t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(Math.abs(cur()) + 1); if (e.key === 'ArrowLeft') go(Math.abs(cur()) - 1); });
  mark();
});
</script>
"""


def page(code, head, main, bottom_extra="", slug=""):
    _, _, _, _, _, top, bottom = shell(code, slug)
    lang = LANGS[code]["lang"]
    return head + top + f'<main id="main">\n{main}\n</main>' + bottom.replace("</body>", bottom_extra + "</body>", 1)


def build():
    posts = json.load(open("tools/journal_posts.json", encoding="utf8"))
    posts.sort(key=lambda p: p["date"], reverse=True)
    urls = []
    for code, L in LANGS.items():
        p = L["prefix"]
        base = f"/{p}journal/"
        cards = []
        for post in posts:
            P = post[code]
            d = datetime.date.fromisoformat(post["date"])
            url = f"{base}{post['slug']}/"
            img = post[code]["slides"][0]["img"]
            cards.append(f'''<a class="jr-card" href="{url}"><span class="jr-thumb"><img src="/assets/journal/{img}.webp" alt="" width="1080" height="1080" loading="lazy" decoding="async"><span class="jr-count">{L["cards"].format(n=len(P["slides"]))}</span></span>
<span class="jr-meta"><time datetime="{post["date"]}">{L["date_fmt"](d)}</time></span><span class="jr-title">{esc(P["title"])}</span><span class="jr-excerpt">{esc(P["excerpt"])}</span></a>''')

            # post page
            others = [o for o in posts if o["slug"] != post["slug"]][:3]
            more = "".join(f'<a class="jr-mini" href="{base}{o["slug"]}/"><img src="/assets/journal/{o[code]["slides"][0]["img"]}.webp" alt="" width="1080" height="1080" loading="lazy"><span>{esc(o[code]["title"])}</span></a>' for o in others)
            body = "".join(f"<p>{esc(x)}</p>" for x in P["body"])
            abs_url = SITE + url
            image = f"{SITE}/assets/journal/{img}.webp"
            ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": P["title"], "description": P["excerpt"],
                  "datePublished": post["date"], "dateModified": post["date"], "inLanguage": L["lang"], "mainEntityOfPage": abs_url,
                  "image": [f"{SITE}/assets/journal/{s['img']}.webp" for s in P["slides"] if s.get("img")],
                  "author": {"@type": "Organization", "name": "AURUM Premium Mobility Service", "url": SITE + "/"},
                  "publisher": {"@type": "Organization", "name": "AURUM Premium Mobility Service", "logo": {"@type": "ImageObject", "url": SITE + "/assets/icon-512.png"}}}
            head = head_html(code, f'{P["title"]} – AURUM', P["excerpt"], abs_url, image,
                             f"{SITE}/journal/{post['slug']}/", f"{SITE}/ko/journal/{post['slug']}/", ld, post["slug"])
            main = f'''<header class="page-head jr-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/{p}">{L["home"]}</a><span aria-hidden="true">/</span><a href="{base}">{L["name"]}</a></nav></div></header>
<section class="band jr-post"><div class="wrap jr-grid">
<div class="jr-cn">{cardnews(code, post)}<p class="cn-hint">{L["swipe"]} &#8594;</p></div>
<article class="jr-text"><time datetime="{post["date"]}">{L["date_fmt"](d)}</time><h1>{esc(P["title"])}</h1>{body}
<div class="jr-actions"><a class="btn btn-gold" href="/{p}book/">{L["book"]}</a><a class="btn btn-line" href="{post.get("instagram") or IG}" rel="noopener" target="_blank">{L["ig"]}</a></div></article>
</div></section>
<section class="band jr-more"><div class="wrap"><h2>{L["more"]}</h2><div class="jr-minis">{more}</div></div></section>'''
            os.makedirs(f"{p}journal/{post['slug']}", exist_ok=True)
            open(f"{p}journal/{post['slug']}/index.html", "w", encoding="utf8").write(page(code, head, main, CN_JS, post["slug"]))
            urls.append((abs_url, post["date"]))

        # list page
        abs_url = SITE + base
        ld = {"@context": "https://schema.org", "@type": "Blog", "name": L["list_title"], "url": abs_url, "inLanguage": L["lang"],
              "blogPost": [{"@type": "BlogPosting", "headline": o[code]["title"], "url": f"{SITE}{base}{o['slug']}/", "datePublished": o["date"]} for o in posts]}
        head = head_html(code, L["list_title"], L["list_desc"], abs_url, f"{SITE}/assets/brand/og-1200x630.jpg",
                         f"{SITE}/journal/", f"{SITE}/ko/journal/", ld)
        main = f'''<header class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/{p}">{L["home"]}</a><span aria-hidden="true">/</span><span aria-current="page">{L["name"]}</span></nav><h1>{L["name"]}</h1><p class="lead">{L["lead"]}</p></div></header>
<section class="band"><div class="wrap"><div class="jr-list">{"".join(cards)}</div></div></section>'''
        os.makedirs(f"{p}journal", exist_ok=True)
        open(f"{p}journal/index.html", "w", encoding="utf8").write(page(code, head, main))
        urls.append((abs_url, posts[0]["date"] if posts else ""))

    for code in LANGS:
        home_strip(code, posts)

    # nav link on every en/ko page
    added = 0
    for root, dirs, files in os.walk("."):
        if root.startswith("./.git"):
            continue
        for f in files:
            if f != "index.html":
                continue
            path = os.path.join(root, f)[2:]
            code = "ko" if path.startswith("ko/") else ("en" if not re.match(r"(ja|zh|tw|hk|ar|hi)/", path) else None)
            if code and add_nav_link(path, code):
                added += 1

    # sitemap: drop old en/ko journal entries, add the current ones (other languages stay)
    sm = open("sitemap.xml", encoding="utf8").read()
    sm = re.sub(r"<url><loc>" + re.escape(SITE) + r"/(?:ko/)?journal/[^<]*</loc>.*?</url>\n?", "", sm, flags=re.S)
    entries = "".join(f"<url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls)
    sm = sm.replace("</urlset>", entries + "</urlset>")
    open("sitemap.xml", "w", encoding="utf8").write(sm)
    print(f"posts: {len(posts)}, pages: {len(urls)}, nav links added: {added}")


STRIP_TXT = {"en": ("AURUM Journal", "See all"), "ko": ("AURUM 매거진", "전체 보기")}


def home_strip(code, posts):
    """Latest posts as a swipeable strip on the home page (mobile: right under the booking card;
    desktop: a band above the vehicle showroom). Re-generated on every run."""
    L = LANGS[code]; p = L["prefix"]; base = f"/{p}journal/"
    head, all_ = STRIP_TXT[code]
    items = "".join(f'''<a class="hj-item" href="{base}{o['slug']}/"><img src="/assets/journal/{o[code]['slides'][0]['img']}.webp" alt="" width="1080" height="1080" loading="lazy" decoding="async"><span class="hj-t">{esc(o[code]['title'])}</span></a>''' for o in posts[:8])
    inner = f'<div class="hj-head"><span class="hj-label"><span class="hj-dot" aria-hidden="true"></span>{head}</span><a class="hj-all" href="{base}">{all_} &#8250;</a></div><div class="hj-row">{items}</div>'
    path = f"{p}index.html"
    s = open(path, encoding="utf8").read()
    s = re.sub(r"<!--journal-strip-->.*?<!--/journal-strip-->\n?", "", s, flags=re.S)
    mob = f'<!--journal-strip--><div class="hero-journal hj-mobile">{inner}</div><!--/journal-strip-->\n    '
    desk = f'<!--journal-strip--><section class="hj-band"><div class="wrap hero-journal">{inner}</div></section><!--/journal-strip-->\n'
    s = s.replace('<p class="lead">', mob + '<p class="lead">', 1)
    s = s.replace('<section class="showroom"', desk + '<section class="showroom"', 1)
    open(path, "w", encoding="utf8").write(s)


if __name__ == "__main__":
    build()
