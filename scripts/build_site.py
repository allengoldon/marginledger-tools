#!/usr/bin/env python3
"""Zero-dependency static site generator for MarginLedger Tools (EN/JP/DE/ES)."""

from __future__ import annotations

import hashlib
import html
import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]


def rel_prefix(depth: int) -> str:
    return "./" if depth == 0 else "../" * depth


def route_url(base_url: str, path_parts: list[str]) -> str:
    clean_base = base_url.rstrip("/")
    if not path_parts:
        return f"{clean_base}/"
    return f"{clean_base}/{'/'.join(path_parts)}/"


def rel_target(from_parts: list[str], to_parts: list[str]) -> str:
    """Compute a pure relative URL path from directory `from_parts` to directory `to_parts`."""
    from_dir = "/".join(from_parts) if from_parts else "."
    to_dir = "/".join(to_parts) if to_parts else "."
    rel = os.path.relpath(to_dir, from_dir)
    if rel == ".":
        return "./"
    return rel.rstrip("/") + "/"


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def render_hreflang_links(base_url: str, languages: list[dict[str, Any]], suffix_parts: list[str]) -> str:
    lines: list[str] = []
    for lang in languages:
        prefix = [lang["path_prefix"]] if lang["path_prefix"] else []
        href = route_url(base_url, prefix + suffix_parts)
        lines.append(f'  <link rel="alternate" hreflang="{html.escape(lang["hreflang"])}" href="{html.escape(href)}">')
    default_href = route_url(base_url, suffix_parts)
    lines.append(f'  <link rel="alternate" hreflang="x-default" href="{html.escape(default_href)}">')
    return "\n".join(lines)


def render_shell(
    *,
    site: dict[str, Any],
    languages: list[dict[str, Any]],
    lang: dict[str, Any],
    current_parts: list[str],
    lang_switch_suffix: list[str] | None,
    title: str,
    description: str,
    canonical_url: str,
    hreflang_block: str,
    json_ld_blocks: list[dict[str, Any]],
    body_html: str,
    include_tool_scripts: bool = False,
) -> str:
    depth = len(current_parts)
    root_rel = rel_prefix(depth)
    lang_prefix = [lang["path_prefix"]] if lang["path_prefix"] else []

    home_href = rel_target(current_parts, lang_prefix)
    privacy_href = rel_target(current_parts, ["privacy"])
    about_href = rel_target(current_parts, ["about"])
    contact_href = rel_target(current_parts, ["contact"])

    switcher_items: list[str] = []
    if lang_switch_suffix is not None:
        for l_item in languages:
            target_prefix = [l_item["path_prefix"]] if l_item["path_prefix"] else []
            href = rel_target(current_parts, target_prefix + lang_switch_suffix)
            active_cls = " active" if l_item["code"] == lang["code"] else ""
            switcher_items.append(
                f'<a class="lang-pill{active_cls}" href="{html.escape(href)}" hreflang="{html.escape(l_item["hreflang"])}">{html.escape(l_item["short_label"])}</a>'
            )
    else:
        for l_item in languages:
            target_prefix = [l_item["path_prefix"]] if l_item["path_prefix"] else []
            href = rel_target(current_parts, target_prefix)
            switcher_items.append(
                f'<a class="lang-pill" href="{html.escape(href)}" hreflang="{html.escape(l_item["hreflang"])}">{html.escape(l_item["short_label"])}</a>'
            )

    ld_tags = "\n".join(
        f'  <script type="application/ld+json">{json.dumps(block, ensure_ascii=False)}</script>'
        for block in json_ld_blocks
    )

    tool_scripts = ""
    if include_tool_scripts:
        tool_scripts = (
            f'  <script>window.TOOL_LOCALE = {json.dumps(lang["code"])};</script>\n'
            f'  <script src="{root_rel}assets/landed-cost-core.js" defer></script>\n'
            f'  <script src="{root_rel}assets/app.js" defer></script>\n'
        )

    return f"""<!DOCTYPE html>
<html lang="{html.escape(lang['hreflang'])}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(description)}">
  <link rel="canonical" href="{html.escape(canonical_url)}">
{hreflang_block}
  <link rel="manifest" href="{root_rel}manifest.webmanifest">
  <link rel="stylesheet" href="{root_rel}assets/styles.css">
{ld_tags}
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="{html.escape(home_href)}"><span class="brand-dot"></span><span>{html.escape(site['brand'])}</span></a>
      <nav class="nav-links" aria-label="Primary">
        <a href="{html.escape(home_href)}">{html.escape(lang['nav_home'])}</a>
        <a href="{html.escape(about_href)}">{html.escape(lang['nav_about'])}</a>
        <a href="{html.escape(privacy_href)}">{html.escape(lang['nav_privacy'])}</a>
        <a href="{html.escape(contact_href)}">{html.escape(lang['nav_contact'])}</a>
      </nav>
      <div class="lang-switcher" aria-label="Language">
        {"".join(switcher_items)}
      </div>
    </div>
  </header>
{body_html}
  <footer class="site-footer">
    <div class="container footer-row">
      <div><strong>{html.escape(site['brand'])}</strong> — {html.escape(lang['footer_note'])}</div>
      <div>
        <a href="{html.escape(about_href)}">{html.escape(lang['nav_about'])}</a> ·
        <a href="{html.escape(privacy_href)}">{html.escape(lang['nav_privacy'])}</a> ·
        <a href="{html.escape(contact_href)}">{html.escape(lang['nav_contact'])}</a>
      </div>
    </div>
  </footer>
{tool_scripts}</body>
</html>
"""


def render_affiliates_section(
    *,
    affiliates: list[dict[str, Any]],
    disclosure: str,
    heading: str,
    suite_id: str | None = None,
) -> str:
    filtered = [
        a for a in affiliates
        if suite_id is None or suite_id in a.get("suites", [])
    ]
    cards: list[str] = []
    for item in filtered:
        cards.append(
            f"""        <article class="affiliate-card">
          <div>
            <div class="affiliate-meta">{html.escape(item['category'])} · {html.escape(item['commission_note'])}</div>
            <h3>{html.escape(item['name'])}</h3>
            <p>{html.escape(item['pitch'])}</p>
          </div>
          <a class="btn btn-secondary btn-sm" href="{html.escape(item['url'])}" target="_blank" rel="sponsored noopener noreferrer">Open Tool →</a>
        </article>"""
        )
    return f"""    <section aria-label="{html.escape(heading)}">
      <h2 class="section-title">{html.escape(heading)}</h2>
      <div class="affiliate-grid">
{chr(10).join(cards)}
      </div>
      <div class="disclosure-note">{html.escape(disclosure)}</div>
    </section>"""


def render_ad_slot(site: dict[str, Any], slot_name: str) -> str:
    pub_id = str(site.get("adsense_publisher_id", "")).strip()
    label = f"Display Ad Container ({slot_name}) — Ready for Google AdSense ({pub_id})" if pub_id else f"Responsive Display Ad Placement ({slot_name}) — Zero Third-Party Scripts Loaded Until Activated"
    return f'    <div class="ad-slot" data-ad-slot="{html.escape(slot_name)}">{html.escape(label)}</div>'


def build_site(project_root: Path = PROJECT_ROOT) -> dict[str, Any]:
    catalog_path = project_root / "config" / "catalog.json"
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    site = catalog["site"]
    languages = catalog["languages"]
    affiliates = catalog["affiliates"]
    suites = catalog["suites"]
    base_url = str(site["base_url"]).rstrip("/")

    dist = project_root / "dist"
    if dist.exists():
        shutil.rmtree(dist)
    dist.mkdir(parents=True, exist_ok=True)

    # Copy static assets
    assets_dir = dist / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)
    for src_rel, dst_name in (
        ("src/css/styles.css", "styles.css"),
        ("src/js/landed-cost-core.js", "landed-cost-core.js"),
        ("src/js/app.js", "app.js"),
    ):
        shutil.copy2(project_root / src_rel, assets_dir / dst_name)

    sitemap_urls: list[str] = []
    page_count = 0

    # 1. Localized Homepages & Tool Pages
    for lang in languages:
        lang_code = lang["code"]
        lang_prefix = [lang["path_prefix"]] if lang["path_prefix"] else []

        # Homepage
        home_parts = list(lang_prefix)
        home_canonical = route_url(base_url, home_parts)
        home_hreflang = render_hreflang_links(base_url, languages, [])

        suite_cards: list[str] = []
        for suite in suites:
            loc = suite["i18n"][lang_code]
            tool_href = rel_target(home_parts, lang_prefix + ["tools", suite["slug"]])
            suite_cards.append(
                f"""        <article class="card">
          <div>
            <span class="card-badge">{html.escape(suite['badge'])}</span>
            <h3>{html.escape(loc['short_name'])}</h3>
            <p>{html.escape(loc['intro'])}</p>
          </div>
          <a class="btn btn-primary" href="{html.escape(tool_href)}">{html.escape(lang['open_tool_cta'])} →</a>
        </article>"""
            )

        home_body = f"""  <section class="hero">
    <div class="container">
      <span class="hero-kicker">{html.escape(lang['hero_kicker'])}</span>
      <h1>{html.escape(lang['hero_title'])}</h1>
      <p>{html.escape(lang['hero_subtitle'])}</p>
    </div>
  </section>
  <main class="container">
    <div class="privacy-bar">{html.escape(site['privacy_pledge'])}</div>
    <h2 class="section-title">{html.escape(lang['suites_heading'])}</h2>
    <div class="suite-grid">
{chr(10).join(suite_cards)}
    </div>
{render_ad_slot(site, f"home-mid-{lang_code}")}
{render_affiliates_section(affiliates=affiliates, disclosure=site['affiliate_disclosure'], heading=lang['partners_heading'])}
    <section class="dp-wl-banner" aria-label="White-Label Deliverable Preview and Upgrade">
      <span class="dp-wl-kicker">Offline Invoice &amp; Compliance Companions</span>
      <h2 class="dp-wl-title">Audit Cross-Border Invoices Offline (Chrome Extension &amp; EU/JP E-Invoice Kit)</h2>
      <p class="dp-wl-desc">Detect duplicate payout rows and invoice anomalies locally in Chrome, or preview a real white-label EU XRechnung &amp; Japan Qualified Invoice batch compliance audit ledger.</p>
      <div class="dp-wl-actions">
        <a class="dp-wl-btn dp-wl-btn-primary" href="https://allengoldon.github.io/previews/eu-xrechnung-jp-einvoice-audit.html" target="_blank" rel="sponsored noopener noreferrer">Preview Live E-Invoice Audit Ledger</a>
        <a class="dp-wl-btn" href="https://chromewebstore.google.com/detail/oihceabclgljfcekfmjddbachfbaefff" target="_blank" rel="sponsored noopener noreferrer">Free Chrome CSV &amp; Invoice Auditor</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/eu-xrechnung-japan-einvoice-compliance-pack" target="_blank" rel="sponsored noopener noreferrer">EU/JP E-Invoice Kit ($39 / $79)</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99 / $149)</a>
      </div>
    </section>
  </main>"""

        home_ld = [
            {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": site["brand"],
                "url": home_canonical,
                "inLanguage": lang["hreflang"],
                "description": lang["home_description"],
            }
        ]
        home_html = render_shell(
            site=site,
            languages=languages,
            lang=lang,
            current_parts=home_parts,
            lang_switch_suffix=[],
            title=lang["home_title"],
            description=lang["home_description"],
            canonical_url=home_canonical,
            hreflang_block=home_hreflang,
            json_ld_blocks=home_ld,
            body_html=home_body,
            include_tool_scripts=False,
        )
        out_home = dist / ("/".join(home_parts) if home_parts else ".") / "index.html"
        write_text(out_home, home_html)
        sitemap_urls.append(home_canonical)
        page_count += 1

        # Localized Tool Pages
        for suite in suites:
            loc = suite["i18n"][lang_code]
            tool_suffix = ["tools", suite["slug"]]
            tool_parts = lang_prefix + tool_suffix
            tool_canonical = route_url(base_url, tool_parts)
            tool_hreflang = render_hreflang_links(base_url, languages, tool_suffix)

            ref_rows_html = "\n".join(
                "            <tr>" + "".join(f"<td>{html.escape(cell)}</td>" for cell in row) + "</tr>"
                for row in loc["reference_rows"]
            )
            faq_html = "\n".join(
                f"""        <div class="faq-item">
          <h3>{html.escape(f['q'])}</h3>
          <p>{html.escape(f['a'])}</p>
        </div>"""
                for f in loc["faqs"]
            )

            matrix_or_grid_cls = "panel" if suite["id"] == "matrix" else "tool-workspace"
            tool_body = f"""  <section class="hero">
    <div class="container">
      <span class="hero-kicker">{html.escape(suite['badge'])} • {html.escape(lang['short_label'])}</span>
      <h1>{html.escape(loc['title'])}</h1>
      <p>{html.escape(loc['intro'])}</p>
    </div>
  </section>
  <main class="container">
    <div class="privacy-bar">{html.escape(site['privacy_pledge'])}</div>
    <div id="tool-app" class="{matrix_or_grid_cls}" data-suite="{html.escape(suite['id'])}">
      <noscript>Please enable JavaScript to run the client-side calculator.</noscript>
    </div>
{render_ad_slot(site, f"tool-{suite['id']}-{lang_code}")}
    <section aria-label="{html.escape(loc['reference_title'])}">
      <h2 class="section-title">{html.escape(loc['reference_title'])}</h2>
      <div class="table-wrap">
        <table>
          <tbody>
{ref_rows_html}
          </tbody>
        </table>
      </div>
    </section>
    <section aria-label="FAQ">
      <h2 class="section-title">FAQ</h2>
      <div class="faq-list">
{faq_html}
      </div>
    </section>
{render_affiliates_section(affiliates=affiliates, disclosure=site['affiliate_disclosure'], heading=lang['partners_heading'], suite_id=suite['id'])}
    <section class="dp-wl-banner" aria-label="White-Label Deliverable Preview and Upgrade">
      <span class="dp-wl-kicker">Offline Invoice &amp; Compliance Companions</span>
      <h2 class="dp-wl-title">Audit Cross-Border Invoices Offline (Chrome Extension &amp; EU/JP E-Invoice Kit)</h2>
      <p class="dp-wl-desc">Detect duplicate payout rows and invoice anomalies locally in Chrome, or preview a real white-label EU XRechnung &amp; Japan Qualified Invoice batch compliance audit ledger.</p>
      <div class="dp-wl-actions">
        <a class="dp-wl-btn dp-wl-btn-primary" href="https://allengoldon.github.io/previews/eu-xrechnung-jp-einvoice-audit.html" target="_blank" rel="sponsored noopener noreferrer">Preview Live E-Invoice Audit Ledger</a>
        <a class="dp-wl-btn" href="https://chromewebstore.google.com/detail/oihceabclgljfcekfmjddbachfbaefff" target="_blank" rel="sponsored noopener noreferrer">Free Chrome CSV &amp; Invoice Auditor</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/eu-xrechnung-japan-einvoice-compliance-pack" target="_blank" rel="sponsored noopener noreferrer">EU/JP E-Invoice Kit ($39 / $79)</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99 / $149)</a>
      </div>
    </section>
  </main>"""

            tool_ld = [
                {
                    "@context": "https://schema.org",
                    "@type": "WebApplication",
                    "name": loc["title"],
                    "url": tool_canonical,
                    "applicationCategory": "BusinessApplication",
                    "operatingSystem": "Any (Web Browser)",
                    "inLanguage": lang["hreflang"],
                    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                },
                {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": f["q"],
                            "acceptedAnswer": {"@type": "Answer", "text": f["a"]},
                        }
                        for f in loc["faqs"]
                    ],
                },
            ]

            tool_html = render_shell(
                site=site,
                languages=languages,
                lang=lang,
                current_parts=tool_parts,
                lang_switch_suffix=tool_suffix,
                title=f"{loc['title']} | {site['brand']}",
                description=loc["meta_description"],
                canonical_url=tool_canonical,
                hreflang_block=tool_hreflang,
                json_ld_blocks=tool_ld,
                body_html=tool_body,
                include_tool_scripts=True,
            )
            write_text(dist / "/".join(tool_parts) / "index.html", tool_html)
            sitemap_urls.append(tool_canonical)
            page_count += 1

    # 2. Trust & Policy Pages (EN primary)
    en_lang = languages[0]
    info_pages = [
        (
            "privacy",
            f"Privacy Policy & Zero-Upload Architecture | {site['brand']}",
            "Privacy policy for MarginLedger Tools: 100% browser-side execution with zero server uploads and strict Content Security Policy.",
            "Privacy & Zero-Upload Architecture",
            [
                "Every landed cost, customs duty, dimensional weight, and SKU margin calculation runs strictly inside your browser JavaScript engine.",
                "We enforce Content-Security-Policy connect-src 'none' in our static _headers configuration so supplier quotes and cost sheets are never transmitted to any backend.",
                "If display advertising (Google AdSense) is enabled in a future release, this page and consent settings will be updated before activating ad scripts.",
            ],
        ),
        (
            "about",
            f"Calculation Methodology & Customs Formulas | {site['brand']}",
            "Technical methodology behind MarginLedger Tools: CIF vs FOB customs valuation, cascading import VAT, dimensional weight divisors, and closed-form break-even ROAS.",
            "Calculation Methodology & Formulas",
            [
                "Customs Valuation: Supports both FOB (US customs valuation on goods value) and CIF (EU, UK, Japan valuation on Goods + International Freight + Insurance).",
                "Cascading Import VAT / JCT / MwSt / IVA: Computed on (Goods + Freight + Insurance + Import Duty) to mirror real border cash requirements, while separately reporting Ex-VAT Landed COGS for VAT-registered businesses.",
                "Marketplace Fee & Target Price Solver: Extracts embedded VAT via Gross / (1 + VAT) while applying marketplace referral percentages to gross buyer price, solving exact break-even ROAS and target-margin retail price.",
            ],
        ),
        (
            "contact",
            f"Tools, Commercial Disclosure & Contact | {site['brand']}",
            "Product disclosures, ecosystem links, and support contact information for MarginLedger Tools cross-border seller suite.",
            "Tools & Commercial Disclosure",
            [
                site["affiliate_disclosure"],
                "For product support, customs dataset corrections, or localization feedback (EN/JP/DE/ES), open an issue or pull request in the public GitHub repository.",
            ],
        ),
    ]

    for slug, page_title, page_desc, h1_text, paragraphs in info_pages:
        parts = [slug]
        canonical = route_url(base_url, parts)
        p_html = "\n".join(f"      <p>{html.escape(p)}</p>" for p in paragraphs)
        body = f"""  <section class="hero">
    <div class="container">
      <span class="hero-kicker">{html.escape(site['brand'])}</span>
      <h1>{html.escape(h1_text)}</h1>
    </div>
  </section>
  <main class="container">
    <article class="panel">
{p_html}
    </article>
    <section class="dp-wl-banner" aria-label="White-Label Deliverable Preview and Upgrade">
      <span class="dp-wl-kicker">Offline Invoice &amp; Compliance Companions</span>
      <h2 class="dp-wl-title">Audit Cross-Border Invoices Offline (Chrome Extension &amp; EU/JP E-Invoice Kit)</h2>
      <p class="dp-wl-desc">Detect duplicate payout rows and invoice anomalies locally in Chrome, or preview a real white-label EU XRechnung &amp; Japan Qualified Invoice batch compliance audit ledger.</p>
      <div class="dp-wl-actions">
        <a class="dp-wl-btn dp-wl-btn-primary" href="https://allengoldon.github.io/previews/eu-xrechnung-jp-einvoice-audit.html" target="_blank" rel="sponsored noopener noreferrer">Preview Live E-Invoice Audit Ledger</a>
        <a class="dp-wl-btn" href="https://chromewebstore.google.com/detail/oihceabclgljfcekfmjddbachfbaefff" target="_blank" rel="sponsored noopener noreferrer">Free Chrome CSV &amp; Invoice Auditor</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/eu-xrechnung-japan-einvoice-compliance-pack" target="_blank" rel="sponsored noopener noreferrer">EU/JP E-Invoice Kit ($39 / $79)</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99 / $149)</a>
      </div>
    </section>
  </main>"""
        page_html = render_shell(
            site=site,
            languages=languages,
            lang=en_lang,
            current_parts=parts,
            lang_switch_suffix=None,
            title=page_title,
            description=page_desc,
            canonical_url=canonical,
            hreflang_block="",
            json_ld_blocks=[
                {"@context": "https://schema.org", "@type": "WebPage", "name": h1_text, "url": canonical}
            ],
            body_html=body,
            include_tool_scripts=False,
        )
        write_text(dist / slug / "index.html", page_html)
        sitemap_urls.append(canonical)
        page_count += 1

    # 3. 404 Page
    not_found_body = """  <main class="container" style="padding:48px 20px;">
    <article class="panel">
      <h1>404 — Calculator Route Not Found</h1>
      <p>The page you requested does not exist. Return to the main calculator hub using the button below.</p>
      <a class="btn btn-primary" href="./">Return to Calculators</a>
    </article>
    <section class="dp-wl-banner" aria-label="White-Label Deliverable Preview and Upgrade">
      <span class="dp-wl-kicker">Offline Invoice &amp; Compliance Companions</span>
      <h2 class="dp-wl-title">Audit Cross-Border Invoices Offline (Chrome Extension &amp; EU/JP E-Invoice Kit)</h2>
      <p class="dp-wl-desc">Detect duplicate payout rows and invoice anomalies locally in Chrome, or preview a real white-label EU XRechnung &amp; Japan Qualified Invoice batch compliance audit ledger.</p>
      <div class="dp-wl-actions">
        <a class="dp-wl-btn dp-wl-btn-primary" href="https://allengoldon.github.io/previews/eu-xrechnung-jp-einvoice-audit.html" target="_blank" rel="sponsored noopener noreferrer">Preview Live E-Invoice Audit Ledger</a>
        <a class="dp-wl-btn" href="https://chromewebstore.google.com/detail/oihceabclgljfcekfmjddbachfbaefff" target="_blank" rel="sponsored noopener noreferrer">Free Chrome CSV &amp; Invoice Auditor</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/eu-xrechnung-japan-einvoice-compliance-pack" target="_blank" rel="sponsored noopener noreferrer">EU/JP E-Invoice Kit ($39 / $79)</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99 / $149)</a>
      </div>
    </section>
  </main>"""
    not_found_html = render_shell(
        site=site,
        languages=languages,
        lang=en_lang,
        current_parts=[],
        lang_switch_suffix=[],
        title=f"Page Not Found | {site['brand']}",
        description="Requested calculator page was not found on MarginLedger Tools.",
        canonical_url=f"{base_url}/404.html",
        hreflang_block="",
        json_ld_blocks=[],
        body_html=not_found_body,
        include_tool_scripts=False,
    )
    write_text(dist / "404.html", not_found_html)
    page_count += 1

    # 4. Sitemap, Robots, Headers, Manifest, Nojekyll, Build Manifest
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    sitemap_entries = "\n".join(
        f"  <url>\n    <loc>{html.escape(u)}</loc>\n    <lastmod>{today}</lastmod>\n  </url>"
        for u in sitemap_urls
    )
    write_text(
        dist / "sitemap.xml",
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{sitemap_entries}\n</urlset>\n',
    )
    write_text(
        dist / "robots.txt",
        f"# {site['brand']} — AI Search & Crawler Policy\n"
        f"# LLMs index: {base_url}/llms.txt\n\n"
        "User-agent: *\nAllow: /\n\n"
        "User-agent: OAI-SearchBot\nAllow: /\n\n"
        "User-agent: ChatGPT-User\nAllow: /\n\n"
        "User-agent: PerplexityBot\nAllow: /\n\n"
        "User-agent: Claude-SearchBot\nAllow: /\n\n"
        "User-agent: Claude-Web\nAllow: /\n\n"
        "User-agent: Google-Extended\nAllow: /\n\n"
        "User-agent: GPTBot\nAllow: /\n\n"
        "User-agent: ClaudeBot\nAllow: /\n\n"
        f"Sitemap: {base_url}/sitemap.xml\n",
    )
    llms_lines = [
        f"# {site['brand']}",
        "",
        f"> {site['tagline']} ({site['privacy_pledge']})",
        "",
        "## Localized Entry Points (100% Client-Side, connect-src 'none')",
        f"- [English Suite]({base_url}/): Cross-border landed cost, import VAT/duty, dimensional weight, FBA/Shopify net margin & break-even ROAS.",
        f"- [Japanese Suite]({base_url}/jp/): Japan import consumption tax (10%), CIF customs valuation & Amazon FBA margin calculators.",
        f"- [German Suite]({base_url}/de/): Germany 19% EUSt, IOSS EUR 150 threshold, dimensional weight & marketplace ROAS calculators.",
        f"- [Spanish Suite]({base_url}/es/): Spain 21% IVA importacion, CIF customs duty & FBA/Shopify margin calculators.",
        "",
        "## Core Calculators",
    ]
    for suite in suites:
        loc_en = suite["i18n"]["en"]
        llms_lines.append(f"- [{loc_en['title']}]({base_url}/tools/{suite['slug']}/): {loc_en['meta_description']}")
    llms_lines.extend([
        "",
        "## Companion DevPulse Labs Tools",
        "- [DevPulse Tools Portal](https://allengoldon.github.io/devpulse-tools/): Full hub of 24 MCPs, 18 Apify Actors, 13 Gumroad kits & 16 free web suites.",
        "- [Local CSV & Invoice Instant Auditor Pro ($29/$79)](https://havsoul.gumroad.com/l/local-csv-invoice-auditor-pro): Offline CSV & payout reconciliation auditor.",
        "- [OpsGuard Automation Pack ($29/$49/$79)](https://havsoul.gumroad.com/l/opsguard-automation-pack): Production n8n & Make.com operational guardrail blueprints.",
    ])
    write_text(dist / "llms.txt", "\n".join(llms_lines) + "\n")
    write_text(
        dist / "_headers",
        """/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'self'; form-action 'self'
""",
    )
    write_text(
        dist / "manifest.webmanifest",
        json.dumps(
            {
                "name": site["brand"],
                "short_name": "MarginLedger",
                "start_url": "./",
                "display": "standalone",
                "background_color": "#f6f8fb",
                "theme_color": "#0b1628",
                "description": site["tagline"],
            },
            indent=2,
        )
        + "\n",
    )
    write_text(dist / ".nojekyll", "")

    manifest_files: dict[str, str] = {}
    for p in sorted(dist.rglob("*")):
        if p.is_file() and p.name != "build-manifest.json":
            rel = str(p.relative_to(dist))
            manifest_files[rel] = hashlib.sha256(p.read_bytes()).hexdigest()

    build_info = {
        "brand": site["brand"],
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "page_count": page_count,
        "sitemap_url_count": len(sitemap_urls),
        "languages": [l["code"] for l in languages],
        "suites": [s["slug"] for s in suites],
        "files_sha256": manifest_files,
    }
    write_text(dist / "build-manifest.json", json.dumps(build_info, indent=2) + "\n")
    return build_info


def sync_dist_to_root(project_root: Path = PROJECT_ROOT) -> list[str]:
    """Mirror built static assets from dist/ to project_root for GitHub Pages main/ serving."""
    dist = project_root / "dist"
    synced: list[str] = []
    for item in sorted(dist.iterdir()):
        dst = project_root / item.name
        if item.is_dir():
            shutil.copytree(item, dst, dirs_exist_ok=True)
        else:
            shutil.copy2(item, dst)
        synced.append(item.name)
    return synced


if __name__ == "__main__":
    summary = build_site(PROJECT_ROOT)
    synced_entries = sync_dist_to_root(PROJECT_ROOT)
    print(
        json.dumps(
            {
                **{k: v for k, v in summary.items() if k != "files_sha256"},
                "root_synced": synced_entries,
            },
            indent=2,
        )
    )
