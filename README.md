# MarginLedger Tools — Cross-Border E-Commerce Landed Cost, VAT/Tariff & Margin Suite (EN / JP / DE / ES)

Zero-cost, 100% client-side static calculator suite designed for Shopify, Amazon FBA, and Etsy cross-border sellers shipping into the United States, Germany, Spain, the United Kingdom, Japan, and Australia.

## Why This Suite Exists

Cross-border sellers routinely understate landed costs and overstate net margins due to three recurring blind spots:
1. **Cascading Import VAT/JCT/MwSt/IVA**: In the EU, UK, and Japan, import VAT is levied on `Goods + Freight + Insurance + Import Duty` (CIF + Duty), not factory cost alone.
2. **VAT-Inclusive Gross Retail Traps**: Selling at `€34.99` in Germany (19% MwSt) yields `€29.40` net ex-VAT revenue, yet Amazon calculates its 15% referral fee on the gross `€34.99` buyer price.
3. **Dimensional Weight & FX Spreads**: Bulky cartons billed at `L × W × H ÷ 5000` (or `÷ 139`) plus hidden `3.5%` bank wire FX markups silently erase net margin.

## Included Calculators (All Localized in EN / JP / DE / ES)

1. **Landed Cost, Import Duty & VAT/GST Calculator** (`tools/landed-cost-vat-duty/`)
   - Supports `CIF` (EU/DE/ES/UK/JP) and `FOB` (US) customs valuation bases
   - De Minimis threshold logic (US `$800` Section 321 `duty_and_vat`, EU `€150` IOSS `duty_only`, JP `¥10,000`)
   - Separates **Ex-Reclaimable-VAT COGS** from **Border Cash-Outlay**
   - Compares traditional bank FX spread (`3.5%`) vs low-fee multi-currency transfers (`0.45%`)

2. **Dimensional Weight & CBM Carton Optimizer** (`tools/dimensional-weight-calculator/`)
   - Carrier presets: DHL/FedEx/UPS Air Express (`5000`), IATA Air Cargo (`6000`), Amazon FBA US (`139`), USPS/Imperial (`166`)
   - Computes volumetric vs actual weight, billable penalty %, total CBM, 20ft/40ft container fit, and savings from trimming `1 cm` / `0.5 in` per carton side

3. **Amazon FBA / Shopify / Etsy Net Margin & Break-Even ROAS** (`tools/marketplace-margin-roas/`)
   - Automatic VAT extraction (`Gross ÷ (1 + VAT)`) for EU/JP/UK consumer pricing
   - Exact Break-Even ROAS, Max Allowable CPA, ROI on Landed Cost, and closed-form **Target Margin Price Solver**

4. **Multi-Currency Batch SKU Matrix & CSV Exporter** (`tools/multi-currency-sku-matrix/`)
   - Side-by-side comparison across `USD`, `EUR`, `JPY`, and `GBP` SKUs
   - Blended portfolio margin + RFC-4180 UTF-8 BOM CSV export with formula-injection protection

## Local Build & Automated Verification

Zero external dependencies (`Python 3` stdlib + macOS `jsc` or `node`):

```bash
python3 -B scripts/build_site.py
python3 -B -m unittest discover -s tests -v
```

The static build outputs 24 SEO-ready localized HTML pages, `sitemap.xml`, `robots.txt`, `_headers` (`connect-src 'none'`), and `manifest.webmanifest` into `dist/`.

## Deployment & Monetization

- **Hosting (`$0/month`)**: See `release_kit/CLOUDFLARE_DEPLOY.md` for Cloudflare Pages Direct Upload or GitHub Pages.
- **Affiliate & AdSense Monetization**: See `release_kit/ADSENSE_AFFILIATE_SETUP.md`.
- **30s Product Demo Script**: See `release_kit/VIDEO_DEMO_SCRIPT.md`.
