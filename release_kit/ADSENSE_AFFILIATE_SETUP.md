# AdSense & High-Intent E-Commerce Affiliate Setup

## 1. High-Intent Affiliate Programs (20%–30% Recurring / CPA)

Update partner URLs in `config/catalog.json` under `"affiliates"` once your partner tracking links are approved:

- **Wise Business** (`wise-business`): Targets sellers wiring USD/CNY/EUR/JPY supplier invoices.
- **Shopify Markets** (`shopify-commerce`): Targets Amazon/Etsy sellers expanding to DTC international storefronts.
- **Avalara Cross-Border** (`avalara-vat-tariff`): Targets EU IOSS (`€150`) and UK (`£135`) VAT compliance intent.
- **ShipBob 3PL** (`shipbob-fulfillment`): Targets sellers optimizing dimensional weight zones.
- **Payoneer** (`payoneer-global`): Targets multi-marketplace disbursement consolidation.

All outbound affiliate links automatically render with `rel="sponsored noopener noreferrer"` and a transparent commercial disclosure banner.

## 2. Google AdSense / Ezoic Activation

1. Keep `site.adsense_publisher_id` empty until the live domain achieves Google Search Console indexing and initial organic traffic.
2. Once approved by Google AdSense, set `"adsense_publisher_id": "ca-pub-XXXXXXXXXXXXXXXX"` in `config/catalog.json`, update the CSP in `scripts/build_site.py` only for the verified AdSense script/connect origins, and rebuild.
