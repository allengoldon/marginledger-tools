"""Automated unit, i18n SEO, and static build verification for MarginLedger Tools."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SCRIPTS_DIR = PROJECT_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import build_site  # noqa: E402

JSC_CANDIDATES = (
    Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"),
    Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"),
)


def _find_jsc() -> Path | None:
    for p in JSC_CANDIDATES:
        if p.is_file():
            return p
    return None


def _run_js(script_files: list[str], eval_code: str | None = None) -> subprocess.CompletedProcess[str]:
    jsc_bin = _find_jsc()
    if jsc_bin is not None:
        cmd = [str(jsc_bin), *script_files]
        if eval_code is not None:
            cmd.extend(["-e", eval_code])
        return subprocess.run(cmd, cwd=str(PROJECT_ROOT), capture_output=True, text=True, timeout=15, check=False)

    node_bin = subprocess.run(["which", "node"], capture_output=True, text=True, check=False).stdout.strip()
    if not node_bin:
        raise RuntimeError("Neither macOS jsc nor node is available to run JS core tests")

    loader = "globalThis.print = console.log;\n"
    for sf in script_files:
        loader += f"require({json.dumps(str((PROJECT_ROOT / sf).resolve()))});\n"
    if eval_code is not None:
        loader += eval_code + "\n"
    return subprocess.run([node_bin, "-e", loader], cwd=str(PROJECT_ROOT), capture_output=True, text=True, timeout=15, check=False)


class TestCrossBorderLandedCostSuite(unittest.TestCase):
    def test_js_core_calculations(self) -> None:
        proc = _run_js(["src/js/landed-cost-core.js", "tests/test_landed_cost_core.js"])
        self.assertEqual(proc.returncode, 0, msg=f"JS tests failed:\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}")
        self.assertIn("ALL_JS_TESTS_PASSED=5", proc.stdout)

    def test_app_js_syntax_valid(self) -> None:
        # Verify app.js parses cleanly without syntax errors in jsc/node
        proc = _run_js(
            [],
            eval_code=(
                "var window = { CrossBorderCore: null, TOOL_LOCALE: 'en' };"
                "var document = { addEventListener: function() {} };"
            ),
        )
        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        # Load app.js after stubbing minimal browser globals
        jsc_bin = _find_jsc()
        if jsc_bin is not None:
            check_proc = subprocess.run(
                [
                    str(jsc_bin),
                    "-e",
                    "var window = { CrossBorderCore: null, TOOL_LOCALE: 'en' }; var document = { addEventListener: function() {} };",
                    "src/js/landed-cost-core.js",
                    "src/js/app.js",
                ],
                cwd=str(PROJECT_ROOT),
                capture_output=True,
                text=True,
                timeout=15,
                check=False,
            )
            self.assertEqual(check_proc.returncode, 0, msg=f"app.js syntax/load error: {check_proc.stderr}")

    def test_static_multilingual_build_seo_and_links(self) -> None:
        info = build_site.build_site(PROJECT_ROOT)
        synced = build_site.sync_dist_to_root(PROJECT_ROOT)
        self.assertIn(".nojekyll", synced)
        self.assertIn("index.html", synced)
        # 4 homepages (EN/JP/DE/ES) + 16 tool pages (4*4) + 3 info pages + 404 = 24
        self.assertEqual(info["page_count"], 24)

        dist = PROJECT_ROOT / "dist"
        for required in (
            "index.html",
            "jp/index.html",
            "de/index.html",
            "es/index.html",
            "404.html",
            "sitemap.xml",
            "robots.txt",
            "llms.txt",
            "_headers",
            "manifest.webmanifest",
            "build-manifest.json",
            ".nojekyll",
            "assets/styles.css",
            "assets/landed-cost-core.js",
            "assets/app.js",
            "privacy/index.html",
            "about/index.html",
            "contact/index.html",
        ):
            self.assertTrue((dist / required).is_file(), msg=f"Missing built file: {required}")
            self.assertTrue((PROJECT_ROOT / required).is_file(), msg=f"Missing root-synced file: {required}")

        headers_txt = (dist / "_headers").read_text(encoding="utf-8")
        self.assertIn("connect-src 'none'", headers_txt)
        self.assertIn("X-Content-Type-Options: nosniff", headers_txt)
        self.assertIn("X-Frame-Options: DENY", headers_txt)

        manifest_data = json.loads((dist / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertFalse(str(manifest_data["start_url"]).startswith("/"))

        catalog_raw = (PROJECT_ROOT / "config" / "catalog.json").read_text(encoding="utf-8")
        for forbidden in (
            "YOUR_REF_CODE",
            "pages.dev",
            "wise.com/business",
            "shopify.com/markets",
            "avalara.com",
            "shipbob.com",
            "payoneer.com",
        ):
            self.assertNotIn(forbidden, catalog_raw, msg=f"Stale/placeholder token {forbidden} found in catalog.json")

        catalog = json.loads(catalog_raw)
        self.assertEqual(catalog["site"]["base_url"], "https://allengoldon.github.io/marginledger-tools")

        expected_monetization_urls = (
            "https://havsoul.gumroad.com/l/local-csv-invoice-auditor-pro",
            "https://havsoul.gumroad.com/l/opsguard-automation-pack",
            "https://apify.com/devpulse_labs/global-tender-radar-mcp",
            "https://apify.com/devpulse_labs/us-startup-funding-radar-mcp",
            "https://allengoldon.github.io/jp-de-freelance-tools/",
        )
        index_html = (dist / "index.html").read_text(encoding="utf-8")
        for url in expected_monetization_urls:
            self.assertIn(url, index_html, msg=f"Missing live monetization URL {url} in dist/index.html")
            self.assertIn(url, (PROJECT_ROOT / "index.html").read_text(encoding="utf-8"))

        html_files = sorted(dist.rglob("*.html"))
        self.assertEqual(len(html_files), 24)

        seen_titles: set[str] = set()
        seen_descriptions: set[str] = set()

        for html_path in html_files:
            content = html_path.read_text(encoding="utf-8")
            self.assertNotIn("YOUR_REF_CODE", content, msg=f"Placeholder found in {html_path}")
            self.assertNotIn("pages.dev", content, msg=f"Stale pages.dev URL found in {html_path}")

            title_m = re.search(r"<title>(.*?)</title>", content)
            self.assertIsNotNone(title_m, msg=f"Missing <title> in {html_path}")
            self.assertNotIn(title_m.group(1), seen_titles, msg=f"Duplicate title in {html_path}")
            seen_titles.add(title_m.group(1))

            desc_m = re.search(r'<meta name="description" content="([^"]{25,})">', content)
            self.assertIsNotNone(desc_m, msg=f"Missing/short meta description in {html_path}")
            self.assertNotIn(desc_m.group(1), seen_descriptions, msg=f"Duplicate meta description in {html_path}")
            seen_descriptions.add(desc_m.group(1))

            # Zero external CDN scripts or stylesheets
            self.assertEqual(re.findall(r'<script[^>]+src="https?://[^"]+"', content), [])
            self.assertEqual(re.findall(r'<link[^>]+rel="stylesheet"[^>]+href="https?://[^"]+"', content), [])

            # JSON-LD blocks must parse cleanly
            for ld_raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', content, flags=re.S):
                parsed = json.loads(ld_raw)
                self.assertIn("@context", parsed)

            # All local href/src paths must be relative and resolve on disk
            for ref in re.findall(r'(?:href|src)="([^"#?]+)"', content):
                if ref.startswith("http://") or ref.startswith("https://"):
                    continue
                self.assertFalse(ref.startswith("/"), msg=f"Non-relative root path {ref} in {html_path}")
                target = (html_path.parent / ref).resolve()
                self.assertTrue(target.exists(), msg=f"Broken relative link {ref} in {html_path}")

            # External partner links must carry rel="sponsored noopener noreferrer"
            for anchor in re.findall(r'<a\b[^>]*href="https?://[^"]+"[^>]*>', content):
                self.assertIn('rel="sponsored noopener noreferrer"', anchor, msg=f"Missing sponsored rel on {anchor}")

        # Verify hreflang completeness on localized pages
        for loc_prefix in ("", "jp/", "de/", "es/"):
            for suite in catalog["suites"]:
                tool_html = (dist / f"{loc_prefix}tools/{suite['slug']}/index.html").read_text(encoding="utf-8")
                for hl in ("en", "ja", "de", "es", "x-default"):
                    self.assertIn(f'hreflang="{hl}"', tool_html, msg=f"Missing hreflang={hl} in {loc_prefix}{suite['slug']}")

        sitemap_txt = (dist / "sitemap.xml").read_text(encoding="utf-8")
        for suite in catalog["suites"]:
            for loc_prefix in ("", "jp/", "de/", "es/"):
                self.assertIn(f"/{loc_prefix}tools/{suite['slug']}/", sitemap_txt)


if __name__ == "__main__":
    unittest.main()
