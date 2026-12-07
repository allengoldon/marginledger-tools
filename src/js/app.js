(function () {
  "use strict";

  var Core = window.CrossBorderCore;
  if (!Core) {
    return;
  }

  var LOCALE = window.TOOL_LOCALE || "en";

  var UI_TEXT = {
    en: {
      inputs: "Inputs & Market Parameters",
      results: "Live Cost & Margin Breakdown",
      marketPreset: "Destination Market Preset",
      unitCost: "Factory Unit Cost (Origin Currency)",
      fxRate: "FX Rate (Dest per 1 Origin)",
      quantity: "Order Quantity (Units)",
      shippingTotal: "International Freight Total (Dest)",
      insuranceTotal: "Cargo Insurance (Dest)",
      otherFees: "Origin Prep / Inspection (Dest)",
      brokerageFee: "Customs Brokerage / Entry Fee (Dest)",
      dutyRate: "Import Duty / Tariff Rate (%)",
      vatRate: "Import VAT / GST / JCT Rate (%)",
      valuationBasis: "Customs Valuation Basis",
      applyDeMinimis: "Apply De Minimis Threshold Check",
      deMinimisThreshold: "De Minimis Threshold (Dest)",
      bankSpread: "Traditional Bank FX Spread (%)",
      wiseSpread: "Low-Fee Multi-Currency FX Spread (%)",
      unitExVat: "Unit Landed Cost (Ex-Reclaimable VAT)",
      unitCashOut: "Unit Landed Cost (Cash-Out incl. VAT)",
      totalCashOut: "Total Batch Cash Outlay",
      fxSavings: "FX Savings vs Bank Wire",
      goodsVal: "Goods Value (Dest)",
      customsVal: "Customs Valuation Base",
      importDuty: "Import Duty",
      importVat: "Import VAT / JCT / IVA",
      shipIns: "Freight + Insurance",
      brokerOther: "Brokerage + Prep",
      effTaxBurden: "Effective Duty + VAT Burden (% of Goods)",
      deMinimisTriggered: "De Minimis exemption triggered on this batch configuration.",
      copyJson: "Copy JSON Breakdown",
      copied: "Copied!",
      carrierPreset: "Carrier Volumetric Preset",
      unitSystem: "Dimension & Weight Units",
      metricOpt: "Metric (cm / kg)",
      imperialOpt: "Imperial (in / lb)",
      divisor: "Carrier Dim Divisor",
      length: "Carton Length",
      width: "Carton Width",
      height: "Carton Height",
      actualWeight: "Actual Carton Gross Weight",
      cartonsCount: "Number of Cartons",
      unitsPerCarton: "Units per Carton",
      freightRate: "Freight Rate per Billable kg/lb",
      roundUpHalf: "Round Weight Up to 0.5 Step",
      billableWeight: "Billable Weight / Carton",
      volWeight: "Volumetric Weight / Carton",
      dimPenalty: "Dim Weight Surcharge Penalty",
      freightPerUnit: "Estimated Freight / Unit",
      totalCbm: "Total Shipment Volume (CBM)",
      trimSavings: "Savings if Carton Trimmed 1 cm / 0.5 in",
      containerCap: "Approx. Capacity (20ft GP / 40ft HQ)",
      dimTriggeredYes: "Volumetric weight exceeds actual weight — carrier bills volumetric!",
      dimTriggeredNo: "Actual weight governs — no dimensional surcharge.",
      channelPreset: "Marketplace / Channel Preset",
      retailPrice: "Retail Selling Price (Gross)",
      priceIncludesVat: "Selling Price Includes VAT / Consumption Tax",
      landedUnitCost: "Unit Landed Cost (Ex-VAT)",
      referralFee: "Marketplace Referral / Payment Fee (%)",
      fixedFee: "Fixed Transaction Fee (per order)",
      fulfillmentFee: "FBA / 3PL Fulfillment Fee",
      storageFee: "Storage & Packaging Buffer",
      returnRate: "Return / Refund Allowance (%)",
      adCost: "Ad Spend / CPA per Unit",
      targetMargin: "Target Net Margin (%) for Price Solver",
      netProfitUnit: "Net Profit / Unit",
      netMarginPct: "Net Margin (% of Ex-VAT Rev)",
      breakEvenRoas: "Break-Even ROAS",
      targetPrice: "Recommended Price for Target Margin",
      vatCollected: "Embedded VAT / Tax Extracted",
      netRevExVat: "Net Revenue (Ex-VAT)",
      channelFeesTotal: "Total Marketplace + Fulfillment + Returns",
      profitBeforeAds: "Contribution Profit Before Ads",
      roiLanded: "ROI on Landed Cost",
      maxCpa: "Max Allowable CPA (Break-Even)",
      addSku: "+ Add SKU Row",
      exportCsv: "Download UTF-8 CSV",
      resetSample: "Reset Sample Catalog",
      skuCol: "SKU",
      nameCol: "Product",
      mktCol: "Market",
      qtyCol: "Qty",
      costOriginCol: "Unit Cost",
      fxCol: "FX",
      shipUnitCol: "Ship/u",
      dutyCol: "Duty%",
      vatCol: "VAT%",
      retailCol: "Retail",
      vatInclCol: "Incl.VAT",
      refCol: "Fee%",
      fbaCol: "FBA/3PL",
      landedCol: "Landed/u",
      profitCol: "Profit/u",
      marginCol: "Margin%",
      roasCol: "BE ROAS",
      delCol: "Del",
      portfolioSkus: "SKUs Evaluated",
      blendedMargin: "Blended Portfolio Margin",
      portfolioProfit: "Total Batch Net Profit",
      portfolioFxSave: "Total Batch FX Savings"
    },
    jp: {
      inputs: "入力条件・仕向国パラメータ",
      results: "リアルタイム原価・利益内訳",
      marketPreset: "仕向国プリセット",
      unitCost: "工場仕入単価（仕入通貨）",
      fxRate: "為替レート（1仕入通貨あたり仕向通貨）",
      quantity: "発注数量（個）",
      shippingTotal: "国際送料合計（仕向通貨）",
      insuranceTotal: "貨物保険料（仕向通貨）",
      otherFees: "検品・ラベル貼付費（仕向通貨）",
      brokerageFee: "通関手数料（仕向通貨）",
      dutyRate: "輸入関税率 (%)",
      vatRate: "輸入消費税 / VAT率 (%)",
      valuationBasis: "課税価格基準 (CIF / FOB)",
      applyDeMinimis: "少額免税（De Minimis）判定を有効化",
      deMinimisThreshold: "少額免税しきい値（仕向通貨）",
      bankSpread: "一般銀行の外貨送金スプレッド (%)",
      wiseSpread: "低コスト多通貨口座スプレッド (%)",
      unitExVat: "1個あたり輸入原価（仕入VAT控除後）",
      unitCashOut: "1個あたり支払総額（輸入消費税・VAT込）",
      totalCashOut: "バッチ通関時キャッシュアウト総額",
      fxSavings: "銀行送金比のFXコスト削減額",
      goodsVal: "商品代金合計（仕向通貨）",
      customsVal: "関税課税標準額",
      importDuty: "輸入関税額",
      importVat: "輸入消費税 / VAT額",
      shipIns: "国際送料＋保険料",
      brokerOther: "通関費＋国内作業費",
      effTaxBurden: "実効関税・税負担率（商品代金比）",
      deMinimisTriggered: "このバッチ条件では少額免税ルールが適用されました。",
      copyJson: "内訳JSONをコピー",
      copied: "コピー完了",
      carrierPreset: "キャリア容積重量プリセット",
      unitSystem: "サイズ・重量単位",
      metricOpt: "メートル法 (cm / kg)",
      imperialOpt: "ヤード・ポンド法 (in / lb)",
      divisor: "キャリア容積除数",
      length: "外箱 長さ",
      width: "外箱 幅",
      height: "外箱 高さ",
      actualWeight: "1箱 実重量",
      cartonsCount: "カートン数（箱数）",
      unitsPerCarton: "1箱あたり入数",
      freightRate: "請求重量1kg/lbあたり運賃単価",
      roundUpHalf: "0.5単位で切り上げ計算",
      billableWeight: "1箱 請求重量",
      volWeight: "1箱 容積重量",
      dimPenalty: "容積重量ペナルティ増分",
      freightPerUnit: "1個あたり国際送料",
      totalCbm: "総容積 (CBM)",
      trimSavings: "各辺1cm(0.5in)縮小時の運賃削減額",
      containerCap: "コンテナ積載目安 (20ft / 40ft HQ)",
      dimTriggeredYes: "容積重量が実重量を超過しています（容積課金適用）。",
      dimTriggeredNo: "実重量が適用されます（容積ペナルティなし）。",
      channelPreset: "販売チャネル・モール設定",
      retailPrice: "販売価格（税込/総額）",
      priceIncludesVat: "販売価格に消費税・VATを含む",
      landedUnitCost: "1個あたり輸入総原価（税抜）",
      referralFee: "モール販売・決済手数料率 (%)",
      fixedFee: "1注文あたり固定決済費",
      fulfillmentFee: "FBA配送代行 / 3PL出荷費",
      storageFee: "在庫保管・梱包バッファ",
      returnRate: "返品・返金引当率 (%)",
      adCost: "1個あたり広告費 (CPA)",
      targetMargin: "目標純利益率 (%)（売価逆算用）",
      netProfitUnit: "1個あたり純利益",
      netMarginPct: "純利益率（税抜売上比）",
      breakEvenRoas: "損益分岐 ROAS",
      targetPrice: "目標利益率を達成する推奨売価",
      vatCollected: "預り消費税 / VAT分離額",
      netRevExVat: "税抜純売上",
      channelFeesTotal: "モール手数料＋FBA＋返品合計",
      profitBeforeAds: "広告費控除前 貢献利益",
      roiLanded: "輸入原価に対するROI",
      maxCpa: "許容上限CPA（損益分岐）",
      addSku: "+ SKU行を追加",
      exportCsv: "UTF-8 CSVをダウンロード",
      resetSample: "サンプルデータに戻す",
      skuCol: "SKU",
      nameCol: "商品名",
      mktCol: "市場",
      qtyCol: "数量",
      costOriginCol: "仕入単価",
      fxCol: "為替",
      shipUnitCol: "送料/個",
      dutyCol: "関税%",
      vatCol: "税率%",
      retailCol: "売価",
      vatInclCol: "税込",
      refCol: "手数料%",
      fbaCol: "FBA費",
      landedCol: "原価/個",
      profitCol: "純利益/個",
      marginCol: "利益率%",
      roasCol: "分岐ROAS",
      delCol: "削除",
      portfolioSkus: "評価SKU数",
      blendedMargin: "加重平均 純利益率",
      portfolioProfit: "バッチ合計 純利益",
      portfolioFxSave: "為替スプレッド削減合計"
    },
    de: {
      inputs: "Eingaben & Marktparameter",
      results: "Live-Kosten- & Margenanalyse",
      marketPreset: "Zielland-Preset",
      unitCost: "Einkaufspreis ab Werk (Einkaufswährung)",
      fxRate: "Wechselkurs (Ziel je 1 Einkaufswährung)",
      quantity: "Bestellmenge (Stück)",
      shippingTotal: "Internationale Fracht gesamt (Ziel)",
      insuranceTotal: "Transportversicherung (Ziel)",
      otherFees: "Inspektion & Etikettierung (Ziel)",
      brokerageFee: "Zollabfertigungsgebühr (Ziel)",
      dutyRate: "Zollsatz (%)",
      vatRate: "Einfuhrumsatzsteuer / EUSt (%)",
      valuationBasis: "Zollwert-Basis (CIF / FOB)",
      applyDeMinimis: "De-Minimis-Freigrenze prüfen",
      deMinimisThreshold: "Freigrenze (Zielwährung)",
      bankSpread: "Hausbank-FX-Aufschlag (%)",
      wiseSpread: "Multi-Währungs-FX-Spread (%)",
      unitExVat: "Stückkosten (ohne abzugsfähige EUSt)",
      unitCashOut: "Stückkosten (Cash-Out inkl. EUSt)",
      totalCashOut: "Gesamter Cash-Outlay am Zoll",
      fxSavings: "FX-Ersparnis ggü. Banküberweisung",
      goodsVal: "Warenwert (Zielwährung)",
      customsVal: "Zollwert-Bemessungsbasis",
      importDuty: "Zollbetrag",
      importVat: "Einfuhrumsatzsteuer (EUSt)",
      shipIns: "Fracht + Versicherung",
      brokerOther: "Zollagent + Prep",
      effTaxBurden: "Effektive Zoll- & Steuerlast (%)",
      deMinimisTriggered: "Freigrenze (De Minimis) wurde für diese Sendung angewendet.",
      copyJson: "JSON kopieren",
      copied: "Kopiert!",
      carrierPreset: "Paketdienst-Divisor-Preset",
      unitSystem: "Maß- & Gewichtssystem",
      metricOpt: "Metrisch (cm / kg)",
      imperialOpt: "Imperial (in / lb)",
      divisor: "Volumen-Divisor",
      length: "Karton Länge",
      width: "Karton Breite",
      height: "Karton Höhe",
      actualWeight: "Tatsächliches Bruttogewicht / Karton",
      cartonsCount: "Anzahl Kartons",
      unitsPerCarton: "Stück pro Karton",
      freightRate: "Frachtrate je abrechenbarem kg/lb",
      roundUpHalf: "Auf 0,5 Einheiten aufrunden",
      billableWeight: "Abrechnungsgewicht / Karton",
      volWeight: "Volumengewicht / Karton",
      dimPenalty: "Volumenzuschlag (%)",
      freightPerUnit: "Frachtkosten / Stück",
      totalCbm: "Gesamtvolumen (CBM)",
      trimSavings: "Ersparnis bei 1 cm kleinerem Karton",
      containerCap: "Container-Kapazität (20ft / 40ft HQ)",
      dimTriggeredYes: "Volumengewicht übersteigt Ist-Gewicht — Volumentarif greift!",
      dimTriggeredNo: "Ist-Gewicht maßgeblich — kein Volumenzuschlag.",
      channelPreset: "Marktplatz- / Kanal-Preset",
      retailPrice: "Verkaufspreis Brutto (inkl. MwSt)",
      priceIncludesVat: "Verkaufspreis enthält MwSt",
      landedUnitCost: "Landed Cost / Stück (Ex-EUSt)",
      referralFee: "Marktplatz-/Zahlungsgebühr (%)",
      fixedFee: "Fixe Transaktionsgebühr",
      fulfillmentFee: "FBA- / 3PL-Versandgebühr",
      storageFee: "Lager- & Verpackungspuffer",
      returnRate: "Retouren-Rückstellung (%)",
      adCost: "Werbekosten / CPA pro Stück",
      targetMargin: "Ziel-Nettomarge (%) für Preisrechner",
      netProfitUnit: "Nettogewinn / Stück",
      netMarginPct: "Nettomarge (% vom Netto-Umsatz)",
      breakEvenRoas: "Break-Even-ROAS",
      targetPrice: "Empfohlener Brutto-VK für Zielmarge",
      vatCollected: "Enthaltene MwSt",
      netRevExVat: "Netto-Umsatz (Ex-MwSt)",
      channelFeesTotal: "Marktplatz + FBA + Retouren",
      profitBeforeAds: "Deckungsbeitrag vor Ads",
      roiLanded: "ROI auf Landed Cost",
      maxCpa: "Max. zulässiger CPA",
      addSku: "+ SKU-Zeile hinzufügen",
      exportCsv: "UTF-8 CSV herunterladen",
      resetSample: "Beispielkatalog zurücksetzen",
      skuCol: "SKU",
      nameCol: "Produkt",
      mktCol: "Markt",
      qtyCol: "Menge",
      costOriginCol: "EK/St.",
      fxCol: "FX",
      shipUnitCol: "Fracht/St.",
      dutyCol: "Zoll%",
      vatCol: "MwSt%",
      retailCol: "VK Brutto",
      vatInclCol: "Inkl.MwSt",
      refCol: "Geb.%",
      fbaCol: "FBA/3PL",
      landedCol: "Landed/St.",
      profitCol: "Gewinn/St.",
      marginCol: "Marge%",
      roasCol: "BE ROAS",
      delCol: "Entf.",
      portfolioSkus: "Analysierte SKUs",
      blendedMargin: "Gewichtete Portfolio-Marge",
      portfolioProfit: "Gesamter Nettogewinn",
      portfolioFxSave: "Gesamte FX-Ersparnis"
    },
    es: {
      inputs: "Entradas y Parámetros de Mercado",
      results: "Desglose en Vivo de Costes y Margen",
      marketPreset: "Mercado de Destino",
      unitCost: "Coste Unitario Fábrica (Moneda Origen)",
      fxRate: "Tipo de Cambio (Destino por 1 Origen)",
      quantity: "Cantidad del Lote (Unidades)",
      shippingTotal: "Flete Internacional Total (Destino)",
      insuranceTotal: "Seguro de Carga (Destino)",
      otherFees: "Inspección y Etiquetado (Destino)",
      brokerageFee: "Despacho de Aduanas (Destino)",
      dutyRate: "Arancel de Importación (%)",
      vatRate: "IVA / Impuesto Importación (%)",
      valuationBasis: "Base de Valoración Aduanera",
      applyDeMinimis: "Aplicar Umbral De Minimis",
      deMinimisThreshold: "Umbral De Minimis (Destino)",
      bankSpread: "Margen FX Banco Tradicional (%)",
      wiseSpread: "Margen FX Cuenta Multidivisa (%)",
      unitExVat: "Coste Unitario (Sin IVA Deducible)",
      unitCashOut: "Coste Unitario (Desembolso con IVA)",
      totalCashOut: "Desembolso Total en Aduana",
      fxSavings: "Ahorro FX frente a Banco",
      goodsVal: "Valor Mercancía (Destino)",
      customsVal: "Base Imponible Aduana",
      importDuty: "Aranceles",
      importVat: "IVA de Importación",
      shipIns: "Flete + Seguro",
      brokerOther: "Aduanas + Preparación",
      effTaxBurden: "Carga Fiscal Efectiva (% s/ mercancía)",
      deMinimisTriggered: "Exención De Minimis aplicada en este envío.",
      copyJson: "Copiar Desglose JSON",
      copied: "¡Copiado!",
      carrierPreset: "Divisor de Transportista",
      unitSystem: "Sistema de Unidades",
      metricOpt: "Métrico (cm / kg)",
      imperialOpt: "Imperial (in / lb)",
      divisor: "Divisor Volumétrico",
      length: "Largo Caja",
      width: "Ancho Caja",
      height: "Alto Caja",
      actualWeight: "Peso Bruto Real / Caja",
      cartonsCount: "Número de Cajas",
      unitsPerCarton: "Unidades por Caja",
      freightRate: "Tarifa por kg/lb facturable",
      roundUpHalf: "Redondear peso al 0.5 superior",
      billableWeight: "Peso Facturable / Caja",
      volWeight: "Peso Volumétrico / Caja",
      dimPenalty: "Penalización Volumétrica (%)",
      freightPerUnit: "Flete Estimado / Unidad",
      totalCbm: "Volumen Total (CBM)",
      trimSavings: "Ahorro reduciendo 1 cm por lado",
      containerCap: "Capacidad Contenedor (20ft / 40ft HQ)",
      dimTriggeredYes: "¡El peso volumétrico supera al real — se factura volumen!",
      dimTriggeredNo: "Prevalece el peso real — sin recargo dimensional.",
      channelPreset: "Canal / Marketplace",
      retailPrice: "PVP Venta Público (Bruto)",
      priceIncludesVat: "El PVP incluye IVA / Impuestos",
      landedUnitCost: "Coste en Destino / Ud (Sin IVA)",
      referralFee: "Comisión Marketplace / Pasarela (%)",
      fixedFee: "Tarifa Fija por Transacción",
      fulfillmentFee: "Tarifa Logística FBA / 3PL",
      storageFee: "Almacenaje y Empaquetado",
      returnRate: "Provisión de Devoluciones (%)",
      adCost: "Gasto Publicitario / CPA por Ud",
      targetMargin: "Margen Neto Objetivo (%) para PVP",
      netProfitUnit: "Beneficio Neto / Unidad",
      netMarginPct: "Margen Neto (% s/ Ingreso Sin IVA)",
      breakEvenRoas: "ROAS de Equilibrio",
      targetPrice: "PVP Recomendado para Margen Objetivo",
      vatCollected: "IVA Repercutido Extraído",
      netRevExVat: "Ingreso Neto (Sin IVA)",
      channelFeesTotal: "Comisión + FBA + Devoluciones",
      profitBeforeAds: "Beneficio Antes de Ads",
      roiLanded: "ROI sobre Coste en Destino",
      maxCpa: "CPA Máximo Admisible",
      addSku: "+ Añadir SKU",
      exportCsv: "Descargar CSV UTF-8",
      resetSample: "Restablecer Catálogo Ejemplo",
      skuCol: "SKU",
      nameCol: "Producto",
      mktCol: "Mercado",
      qtyCol: "Cant.",
      costOriginCol: "Coste Ud",
      fxCol: "FX",
      shipUnitCol: "Flete/u",
      dutyCol: "Aranc.%",
      vatCol: "IVA%",
      retailCol: "PVP",
      vatInclCol: "Con IVA",
      refCol: "Com.%",
      fbaCol: "FBA/3PL",
      landedCol: "Destino/u",
      profitCol: "Benef./u",
      marginCol: "Margen%",
      roasCol: "ROAS Eq.",
      delCol: "Elim.",
      portfolioSkus: "SKUs Evaluados",
      blendedMargin: "Margen Ponderado",
      portfolioProfit: "Beneficio Neto Total",
      portfolioFxSave: "Ahorro Cambiario Total"
    }
  };

  function T(key) {
    var dict = UI_TEXT[LOCALE] || UI_TEXT.en;
    return dict[key] !== undefined ? dict[key] : (UI_TEXT.en[key] || key);
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") {
          node.className = attrs[k];
        } else if (k === "textContent") {
          node.textContent = attrs[k];
        } else if (k === "checked") {
          node.checked = Boolean(attrs[k]);
        } else if (k === "value") {
          node.value = attrs[k];
        } else if (k.indexOf("on") === 0 && typeof attrs[k] === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    if (children) {
      children.forEach(function (c) {
        if (c !== null && c !== undefined) {
          node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
        }
      });
    }
    return node;
  }

  function fmtMoney(num, symbol, decimals) {
    var d = decimals !== undefined ? decimals : 2;
    return (symbol || "$") + Number(num || 0).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fieldInput(labelText, id, type, val, step, onChange) {
    var inp = el("input", {
      id: id,
      type: type || "number",
      value: String(val),
      step: step || "any"
    });
    inp.addEventListener("input", onChange);
    return el("div", { className: "field" }, [
      el("label", { for: id, textContent: labelText }),
      inp
    ]);
  }

  function fieldSelect(labelText, id, options, selectedVal, onChange) {
    var sel = el("select", { id: id });
    options.forEach(function (opt) {
      var o = el("option", { value: opt.value, textContent: opt.label });
      if (opt.value === selectedVal) {
        o.selected = true;
      }
      sel.appendChild(o);
    });
    sel.addEventListener("change", onChange);
    return el("div", { className: "field" }, [
      el("label", { for: id, textContent: labelText }),
      sel
    ]);
  }

  function mountLandedCost(container) {
    var state = {
      market: "DE",
      symbol: "€",
      decimals: 2,
      unitCostOrigin: 8.5,
      fxRateToDest: 0.92,
      quantity: 300,
      shippingTotalDest: 420,
      insuranceTotalDest: 28,
      otherOriginFeesDest: 45,
      brokerageFeeDest: 25,
      dutyRatePct: 4.7,
      vatRatePct: 19,
      valuationBasis: "CIF",
      applyDeMinimis: false,
      deMinimisThresholdDest: 150,
      deMinimisMode: "duty_only",
      bankFxSpreadPct: 3.5,
      wiseFxSpreadPct: 0.45
    };

    var leftPanel = el("div", { className: "panel" });
    var rightPanel = el("div", { className: "panel" });
    container.innerHTML = "";
    container.appendChild(leftPanel);
    container.appendChild(rightPanel);

    function renderInputs() {
      leftPanel.innerHTML = "";
      leftPanel.appendChild(el("h2", { textContent: T("inputs") }));
      leftPanel.appendChild(el("div", { className: "field full" }, [
        el("label", { textContent: T("marketPreset") })
      ]));

      var presetRow = el("div", { className: "preset-row" });
      Object.keys(Core.MARKET_PRESETS).forEach(function (code) {
        var p = Core.MARKET_PRESETS[code];
        var btn = el("button", {
          type: "button",
          className: "preset-btn" + (state.market === code ? " active" : ""),
          textContent: code + " (" + p.currency + " · " + p.defaultVatRatePct + "% VAT)",
          onClick: function () {
            state.market = code;
            state.symbol = p.symbol;
            state.decimals = code === "JP" ? 0 : 2;
            state.valuationBasis = p.valuationBasis;
            state.vatRatePct = p.defaultVatRatePct;
            state.deMinimisThresholdDest = p.deMinimisThresholdDest;
            state.deMinimisMode = p.deMinimisMode;
            state.brokerageFeeDest = p.defaultBrokerageDest;
            if (code === "JP") {
              state.fxRateToDest = 152;
              state.shippingTotalDest = 62000;
              state.insuranceTotalDest = 3500;
              state.otherOriginFeesDest = 6500;
            } else if (code === "US") {
              state.fxRateToDest = 1.0;
              state.shippingTotalDest = 450;
              state.insuranceTotalDest = 30;
              state.otherOriginFeesDest = 50;
            } else {
              state.fxRateToDest = code === "UK" ? 0.79 : 0.92;
              state.shippingTotalDest = 420;
              state.insuranceTotalDest = 28;
              state.otherOriginFeesDest = 45;
            }
            renderInputs();
            renderResults();
          }
        });
        presetRow.appendChild(btn);
      });
      leftPanel.appendChild(presetRow);

      var grid = el("div", { className: "form-grid" });
      function bindNum(key, labelText, step) {
        return fieldInput(labelText, "lc_" + key, "number", state[key], step || "any", function (e) {
          state[key] = Number(e.target.value || 0);
          renderResults();
        });
      }

      grid.appendChild(bindNum("unitCostOrigin", T("unitCost"), "0.01"));
      grid.appendChild(bindNum("fxRateToDest", T("fxRate"), "0.0001"));
      grid.appendChild(bindNum("quantity", T("quantity"), "1"));
      grid.appendChild(bindNum("shippingTotalDest", T("shippingTotal"), "1"));
      grid.appendChild(bindNum("insuranceTotalDest", T("insuranceTotal"), "1"));
      grid.appendChild(bindNum("otherOriginFeesDest", T("otherFees"), "1"));
      grid.appendChild(bindNum("brokerageFeeDest", T("brokerageFee"), "1"));
      grid.appendChild(bindNum("dutyRatePct", T("dutyRate"), "0.1"));
      grid.appendChild(bindNum("vatRatePct", T("vatRate"), "0.1"));
      grid.appendChild(fieldSelect(T("valuationBasis"), "lc_val", [
        { value: "CIF", label: "CIF (Goods + Freight + Insurance)" },
        { value: "FOB", label: "FOB (Goods Value Only - US)" }
      ], state.valuationBasis, function (e) {
        state.valuationBasis = e.target.value;
        renderResults();
      }));
      grid.appendChild(bindNum("bankFxSpreadPct", T("bankSpread"), "0.05"));
      grid.appendChild(bindNum("wiseFxSpreadPct", T("wiseSpread"), "0.05"));
      grid.appendChild(bindNum("deMinimisThresholdDest", T("deMinimisThreshold"), "1"));

      var dmCheck = el("input", { type: "checkbox", id: "lc_dm", checked: state.applyDeMinimis });
      dmCheck.addEventListener("change", function (e) {
        state.applyDeMinimis = e.target.checked;
        renderResults();
      });
      grid.appendChild(el("div", { className: "field" }, [
        el("label", { textContent: "De Minimis" }),
        el("label", { className: "checkbox-row" }, [dmCheck, el("span", { textContent: T("applyDeMinimis") })])
      ]));

      leftPanel.appendChild(grid);
    }

    function renderResults() {
      rightPanel.innerHTML = "";
      rightPanel.appendChild(el("h2", { textContent: T("results") }));

      var res;
      try {
        res = Core.calculateLandedCost(state);
      } catch (err) {
        rightPanel.appendChild(el("div", { className: "note-banner", textContent: err.message }));
        return;
      }

      var sym = state.symbol;
      var dec = state.decimals;

      var kpis = el("div", { className: "kpi-grid" }, [
        el("div", { className: "kpi-box highlight" }, [
          el("div", { className: "kpi-label", textContent: T("unitExVat") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.unitLandedCostExVatDest, sym, dec) })
        ]),
        el("div", { className: "kpi-box" }, [
          el("div", { className: "kpi-label", textContent: T("unitCashOut") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.unitLandedCostCashOutDest, sym, dec) })
        ]),
        el("div", { className: "kpi-box" }, [
          el("div", { className: "kpi-label", textContent: T("totalCashOut") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.totalLandedCostCashOutDest, sym, dec) })
        ]),
        el("div", { className: "kpi-box highlight" }, [
          el("div", { className: "kpi-label", textContent: T("fxSavings") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.fxSavingsDest, sym, dec) })
        ])
      ]);
      rightPanel.appendChild(kpis);

      var total = Math.max(1, res.totalLandedCostCashOutDest);
      var bar = el("div", { className: "bar-track" }, [
        el("div", { className: "bar-seg-goods", style: "width:" + ((res.goodsValueDest / total) * 100).toFixed(1) + "%" }),
        el("div", { className: "bar-seg-ship", style: "width:" + ((res.shippingAndInsuranceDest / total) * 100).toFixed(1) + "%" }),
        el("div", { className: "bar-seg-duty", style: "width:" + ((res.importDutyDest / total) * 100).toFixed(1) + "%" }),
        el("div", { className: "bar-seg-vat", style: "width:" + ((res.importVatDest / total) * 100).toFixed(1) + "%" }),
        el("div", { className: "bar-seg-fee", style: "width:" + ((res.otherAndBrokerageDest / total) * 100).toFixed(1) + "%" })
      ]);
      rightPanel.appendChild(bar);

      var list = el("ul", { className: "breakdown-list" }, [
        el("li", null, [el("span", { textContent: T("goodsVal") }), el("span", { textContent: fmtMoney(res.goodsValueDest, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("customsVal") + " (" + res.valuationBasis + ")" }), el("span", { textContent: fmtMoney(res.customsValueDest, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("shipIns") }), el("span", { textContent: fmtMoney(res.shippingAndInsuranceDest, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("importDuty") }), el("span", { textContent: fmtMoney(res.importDutyDest, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("importVat") }), el("span", { textContent: fmtMoney(res.importVatDest, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("brokerOther") }), el("span", { textContent: fmtMoney(res.otherAndBrokerageDest, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("effTaxBurden") }), el("span", { textContent: res.effectiveTaxBurdenPct.toFixed(2) + "%" })])
      ]);
      rightPanel.appendChild(list);

      if (res.dutyExemptByDeMinimis || res.vatExemptByDeMinimis) {
        rightPanel.appendChild(el("div", { className: "note-banner", textContent: T("deMinimisTriggered") }));
      }

      var copyBtn = el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm",
        textContent: T("copyJson"),
        onClick: function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(JSON.stringify(res, null, 2));
            copyBtn.textContent = T("copied");
            setTimeout(function () { copyBtn.textContent = T("copyJson"); }, 1500);
          }
        }
      });
      rightPanel.appendChild(el("div", { className: "action-row" }, [copyBtn]));
    }

    renderInputs();
    renderResults();
  }

  function mountDimWeight(container) {
    var state = {
      preset: "AIR_EXPRESS_METRIC",
      unitSystem: "metric",
      divisor: 5000,
      length: 48,
      width: 36,
      height: 32,
      actualWeight: 7.4,
      cartonsCount: 25,
      unitsPerCarton: 20,
      ratePerBillableUnitWeight: 6.2,
      roundUpHalf: true
    };

    var leftPanel = el("div", { className: "panel" });
    var rightPanel = el("div", { className: "panel" });
    container.innerHTML = "";
    container.appendChild(leftPanel);
    container.appendChild(rightPanel);

    function renderInputs() {
      leftPanel.innerHTML = "";
      leftPanel.appendChild(el("h2", { textContent: T("inputs") }));
      leftPanel.appendChild(el("div", { className: "field full" }, [
        el("label", { textContent: T("carrierPreset") })
      ]));

      var presetRow = el("div", { className: "preset-row" });
      Object.keys(Core.CARRIER_DIVISOR_PRESETS).forEach(function (id) {
        var p = Core.CARRIER_DIVISOR_PRESETS[id];
        presetRow.appendChild(el("button", {
          type: "button",
          className: "preset-btn" + (state.preset === id ? " active" : ""),
          textContent: p.label,
          onClick: function () {
            state.preset = id;
            state.unitSystem = p.unitSystem;
            state.divisor = p.divisor;
            if (p.unitSystem === "imperial") {
              state.length = 18;
              state.width = 14;
              state.height = 12;
              state.actualWeight = 16;
              state.ratePerBillableUnitWeight = 2.8;
            } else {
              state.length = 48;
              state.width = 36;
              state.height = 32;
              state.actualWeight = 7.4;
              state.ratePerBillableUnitWeight = 6.2;
            }
            renderInputs();
            renderResults();
          }
        }));
      });
      leftPanel.appendChild(presetRow);

      var grid = el("div", { className: "form-grid" });
      var unitSuffix = state.unitSystem === "metric" ? " (cm)" : " (in)";
      var wtSuffix = state.unitSystem === "metric" ? " (kg)" : " (lb)";

      function bindNum(key, labelText, step) {
        return fieldInput(labelText, "dw_" + key, "number", state[key], step || "any", function (e) {
          state[key] = Number(e.target.value || 0);
          renderResults();
        });
      }

      grid.appendChild(bindNum("length", T("length") + unitSuffix, "0.1"));
      grid.appendChild(bindNum("width", T("width") + unitSuffix, "0.1"));
      grid.appendChild(bindNum("height", T("height") + unitSuffix, "0.1"));
      grid.appendChild(bindNum("actualWeight", T("actualWeight") + wtSuffix, "0.1"));
      grid.appendChild(bindNum("divisor", T("divisor"), "1"));
      grid.appendChild(bindNum("cartonsCount", T("cartonsCount"), "1"));
      grid.appendChild(bindNum("unitsPerCarton", T("unitsPerCarton"), "1"));
      grid.appendChild(bindNum("ratePerBillableUnitWeight", T("freightRate"), "0.1"));

      var roundCheck = el("input", { type: "checkbox", checked: state.roundUpHalf });
      roundCheck.addEventListener("change", function (e) {
        state.roundUpHalf = e.target.checked;
        renderResults();
      });
      grid.appendChild(el("div", { className: "field full" }, [
        el("label", { className: "checkbox-row" }, [roundCheck, el("span", { textContent: T("roundUpHalf") })])
      ]));

      leftPanel.appendChild(grid);
    }

    function renderResults() {
      rightPanel.innerHTML = "";
      rightPanel.appendChild(el("h2", { textContent: T("results") }));
      var res = Core.calculateDimensionalWeight(state);
      var wtUnit = res.unitSystem === "metric" ? " kg" : " lb";

      rightPanel.appendChild(el("div", { className: "kpi-grid" }, [
        el("div", { className: "kpi-box " + (res.isDimWeightTriggered ? "warn" : "highlight") }, [
          el("div", { className: "kpi-label", textContent: T("billableWeight") }),
          el("div", { className: "kpi-value", textContent: res.billableWeightPerCarton + wtUnit })
        ]),
        el("div", { className: "kpi-box" }, [
          el("div", { className: "kpi-label", textContent: T("volWeight") }),
          el("div", { className: "kpi-value", textContent: res.volumetricWeightPerCarton + wtUnit })
        ]),
        el("div", { className: "kpi-box" }, [
          el("div", { className: "kpi-label", textContent: T("freightPerUnit") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.freightPerUnit, "$", 2) })
        ]),
        el("div", { className: "kpi-box highlight" }, [
          el("div", { className: "kpi-label", textContent: T("trimSavings") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.freightSavingsIfTrimmed, "$", 2) })
        ])
      ]));

      rightPanel.appendChild(el("ul", { className: "breakdown-list" }, [
        el("li", null, [el("span", { textContent: T("dimPenalty") }), el("span", { textContent: res.dimPenaltyPct.toFixed(1) + "%" })]),
        el("li", null, [el("span", { textContent: T("totalCbm") }), el("span", { textContent: res.totalCbm.toFixed(4) + " CBM" })]),
        el("li", null, [el("span", { textContent: T("containerCap") }), el("span", { textContent: res.cartonsPer20ft + " / " + res.cartonsPer40ftHq + " ctns" })]),
        el("li", null, [el("span", { textContent: T("billableWeight") + " × " + state.cartonsCount }), el("span", { textContent: res.totalBillableWeight + wtUnit })])
      ]));

      rightPanel.appendChild(el("div", {
        className: "note-banner",
        textContent: res.isDimWeightTriggered ? T("dimTriggeredYes") : T("dimTriggeredNo")
      }));
    }

    renderInputs();
    renderResults();
  }

  function mountMarginRoas(container) {
    var state = {
      preset: "AMAZON_FBA_EU",
      symbol: "€",
      decimals: 2,
      retailPriceGross: 34.99,
      priceIncludesVat: true,
      vatRatePct: 19,
      landedCostExVat: 9.20,
      referralFeePct: 15,
      fixedPaymentFee: 0,
      fulfillmentFee: 3.95,
      storageAndOtherFee: 0.55,
      returnRatePct: 3.0,
      adCostPerUnit: 4.50,
      targetMarginPct: 25
    };

    var leftPanel = el("div", { className: "panel" });
    var rightPanel = el("div", { className: "panel" });
    container.innerHTML = "";
    container.appendChild(leftPanel);
    container.appendChild(rightPanel);

    function renderInputs() {
      leftPanel.innerHTML = "";
      leftPanel.appendChild(el("h2", { textContent: T("inputs") }));
      leftPanel.appendChild(el("div", { className: "field full" }, [
        el("label", { textContent: T("channelPreset") })
      ]));

      var presetRow = el("div", { className: "preset-row" });
      Object.keys(Core.CHANNEL_PRESETS).forEach(function (id) {
        var p = Core.CHANNEL_PRESETS[id];
        presetRow.appendChild(el("button", {
          type: "button",
          className: "preset-btn" + (state.preset === id ? " active" : ""),
          textContent: id.replace(/_/g, " "),
          onClick: function () {
            state.preset = id;
            state.referralFeePct = p.referralFeePct;
            state.fixedPaymentFee = p.fixedPaymentFee;
            state.fulfillmentFee = p.fulfillmentFee;
            state.storageAndOtherFee = p.storageAndOtherFee;
            state.priceIncludesVat = p.priceIncludesVat;
            if (id === "AMAZON_FBA_JP") {
              state.symbol = "¥";
              state.decimals = 0;
              state.vatRatePct = 10;
              state.retailPriceGross = 3980;
              state.landedCostExVat = 1280;
              state.adCostPerUnit = 450;
            } else if (id === "AMAZON_FBA_EU") {
              state.symbol = "€";
              state.decimals = 2;
              state.vatRatePct = 19;
              state.retailPriceGross = 34.99;
              state.landedCostExVat = 9.20;
              state.adCostPerUnit = 4.50;
            } else {
              state.symbol = "$";
              state.decimals = 2;
              state.vatRatePct = 0;
              state.retailPriceGross = 34.99;
              state.landedCostExVat = 9.50;
              state.adCostPerUnit = 5.00;
            }
            renderInputs();
            renderResults();
          }
        }));
      });
      leftPanel.appendChild(presetRow);

      var grid = el("div", { className: "form-grid" });
      function bindNum(key, labelText, step) {
        return fieldInput(labelText, "mg_" + key, "number", state[key], step || "any", function (e) {
          state[key] = Number(e.target.value || 0);
          renderResults();
        });
      }

      grid.appendChild(bindNum("retailPriceGross", T("retailPrice"), "0.01"));
      grid.appendChild(bindNum("vatRatePct", T("vatRate"), "0.1"));
      grid.appendChild(bindNum("landedCostExVat", T("landedUnitCost"), "0.01"));
      grid.appendChild(bindNum("referralFeePct", T("referralFee"), "0.1"));
      grid.appendChild(bindNum("fixedPaymentFee", T("fixedFee"), "0.05"));
      grid.appendChild(bindNum("fulfillmentFee", T("fulfillmentFee"), "0.05"));
      grid.appendChild(bindNum("storageAndOtherFee", T("storageFee"), "0.05"));
      grid.appendChild(bindNum("returnRatePct", T("returnRate"), "0.1"));
      grid.appendChild(bindNum("adCostPerUnit", T("adCost"), "0.1"));
      grid.appendChild(bindNum("targetMarginPct", T("targetMargin"), "0.5"));

      var vatChk = el("input", { type: "checkbox", checked: state.priceIncludesVat });
      vatChk.addEventListener("change", function (e) {
        state.priceIncludesVat = e.target.checked;
        renderResults();
      });
      grid.appendChild(el("div", { className: "field full" }, [
        el("label", { className: "checkbox-row" }, [vatChk, el("span", { textContent: T("priceIncludesVat") })])
      ]));

      leftPanel.appendChild(grid);
    }

    function renderResults() {
      rightPanel.innerHTML = "";
      rightPanel.appendChild(el("h2", { textContent: T("results") }));
      var res = Core.calculateMarketplaceMargin(state);
      var sym = state.symbol;
      var dec = state.decimals;
      var profitBoxClass = res.netProfit > 0 ? "highlight" : "danger";

      rightPanel.appendChild(el("div", { className: "kpi-grid" }, [
        el("div", { className: "kpi-box " + profitBoxClass }, [
          el("div", { className: "kpi-label", textContent: T("netProfitUnit") }),
          el("div", { className: "kpi-value", textContent: fmtMoney(res.netProfit, sym, dec) })
        ]),
        el("div", { className: "kpi-box " + profitBoxClass }, [
          el("div", { className: "kpi-label", textContent: T("netMarginPct") }),
          el("div", { className: "kpi-value", textContent: res.netMarginPct.toFixed(2) + "%" })
        ]),
        el("div", { className: "kpi-box" }, [
          el("div", { className: "kpi-label", textContent: T("breakEvenRoas") }),
          el("div", { className: "kpi-value", textContent: res.breakEvenRoas !== null ? res.breakEvenRoas.toFixed(2) + "x" : "N/A" })
        ]),
        el("div", { className: "kpi-box warn" }, [
          el("div", { className: "kpi-label", textContent: T("targetPrice") + " (" + state.targetMarginPct + "%)" }),
          el("div", { className: "kpi-value", textContent: res.recommendedPriceGross !== null ? fmtMoney(res.recommendedPriceGross, sym, dec) : "Unfeasible" })
        ])
      ]));

      rightPanel.appendChild(el("ul", { className: "breakdown-list" }, [
        el("li", null, [el("span", { textContent: T("vatCollected") }), el("span", { textContent: fmtMoney(res.vatCollected, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("netRevExVat") }), el("span", { textContent: fmtMoney(res.netRevenueExVat, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("channelFeesTotal") }), el("span", { textContent: fmtMoney(res.totalChannelFees, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("profitBeforeAds") }), el("span", { textContent: fmtMoney(res.profitBeforeAds, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("maxCpa") }), el("span", { textContent: fmtMoney(res.maxAllowableCpa, sym, dec) })]),
        el("li", null, [el("span", { textContent: T("roiLanded") }), el("span", { textContent: res.roiOnLandedCostPct.toFixed(1) + "%" })])
      ]));
    }

    renderInputs();
    renderResults();
  }

  function defaultMatrixRows() {
    return [
      {
        sku: "MUG-US-01",
        name: "Insulated Travel Mug 450ml",
        market: "US",
        currency: "USD",
        quantity: 400,
        unitCostOrigin: 4.8,
        fxRateToDest: 1.0,
        shippingPerUnitDest: 1.85,
        dutyRatePct: 7.5,
        vatRatePct: 0,
        valuationBasis: "FOB",
        retailPriceGross: 29.99,
        priceIncludesVat: false,
        referralFeePct: 15,
        fulfillmentFeeDest: 4.75,
        adCostPerUnit: 3.5,
        decimals: 2
      },
      {
        sku: "MUG-DE-01",
        name: "Thermobecher 450ml (DE FBA)",
        market: "DE",
        currency: "EUR",
        quantity: 300,
        unitCostOrigin: 4.8,
        fxRateToDest: 0.92,
        shippingPerUnitDest: 1.75,
        dutyRatePct: 6.5,
        vatRatePct: 19,
        valuationBasis: "CIF",
        retailPriceGross: 32.99,
        priceIncludesVat: true,
        referralFeePct: 15,
        fulfillmentFeeDest: 4.10,
        adCostPerUnit: 3.4,
        decimals: 2
      },
      {
        sku: "MUG-ES-01",
        name: "Taza Térmica 450ml (ES FBA)",
        market: "ES",
        currency: "EUR",
        quantity: 250,
        unitCostOrigin: 4.8,
        fxRateToDest: 0.92,
        shippingPerUnitDest: 1.90,
        dutyRatePct: 6.5,
        vatRatePct: 21,
        valuationBasis: "CIF",
        retailPriceGross: 33.99,
        priceIncludesVat: true,
        referralFeePct: 15,
        fulfillmentFeeDest: 4.25,
        adCostPerUnit: 3.2,
        decimals: 2
      },
      {
        sku: "MATCHA-JP-02",
        name: "Bamboo Matcha Whisk Set",
        market: "JP",
        currency: "JPY",
        quantity: 200,
        unitCostOrigin: 5.2,
        fxRateToDest: 152,
        shippingPerUnitDest: 240,
        dutyRatePct: 3.2,
        vatRatePct: 10,
        valuationBasis: "CIF",
        retailPriceGross: 3680,
        priceIncludesVat: true,
        referralFeePct: 10,
        fulfillmentFeeDest: 430,
        adCostPerUnit: 420,
        decimals: 0
      }
    ];
  }

  function mountSkuMatrix(container) {
    var rows = defaultMatrixRows();
    container.innerHTML = "";

    var kpiBar = el("div", { className: "kpi-grid" });
    var actions = el("div", { className: "action-row", style: "margin-bottom:14px" });
    var tableWrap = el("div", { className: "table-wrap" });

    container.appendChild(kpiBar);
    container.appendChild(actions);
    container.appendChild(tableWrap);

    function render() {
      var res = Core.calculateSkuMatrix(rows);

      kpiBar.innerHTML = "";
      kpiBar.appendChild(el("div", { className: "kpi-box" }, [
        el("div", { className: "kpi-label", textContent: T("portfolioSkus") }),
        el("div", { className: "kpi-value", textContent: String(res.summary.skuCount) + " (" + res.summary.totalUnits + " u)" })
      ]));
      kpiBar.appendChild(el("div", { className: "kpi-box " + (res.summary.blendedMarginPct >= 15 ? "highlight" : "warn") }, [
        el("div", { className: "kpi-label", textContent: T("blendedMargin") }),
        el("div", { className: "kpi-value", textContent: res.summary.blendedMarginPct.toFixed(2) + "%" })
      ]));

      actions.innerHTML = "";
      actions.appendChild(el("button", {
        type: "button",
        className: "btn btn-primary btn-sm",
        textContent: T("addSku"),
        onClick: function () {
          rows.push({
            sku: "SKU-NEW-" + (rows.length + 1),
            name: "New Cross-Border Item",
            market: "US",
            currency: "USD",
            quantity: 100,
            unitCostOrigin: 6.0,
            fxRateToDest: 1.0,
            shippingPerUnitDest: 2.0,
            dutyRatePct: 5.0,
            vatRatePct: 0,
            valuationBasis: "FOB",
            retailPriceGross: 29.99,
            priceIncludesVat: false,
            referralFeePct: 15,
            fulfillmentFeeDest: 4.5,
            adCostPerUnit: 3.0,
            decimals: 2
          });
          render();
        }
      }));
      actions.appendChild(el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm",
        textContent: T("exportCsv"),
        onClick: function () {
          var csv = Core.exportMatrixCsv(res);
          var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          var url = URL.createObjectURL(blob);
          var link = document.createElement("a");
          link.setAttribute("href", url);
          link.setAttribute("download", "cross-border-sku-matrix.csv");
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }));
      actions.appendChild(el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm",
        textContent: T("resetSample"),
        onClick: function () {
          rows = defaultMatrixRows();
          render();
        }
      }));

      tableWrap.innerHTML = "";
      var tbl = el("table");
      var thead = el("thead", null, [
        el("tr", null, [
          T("skuCol"), T("nameCol"), T("mktCol"), T("qtyCol"), T("costOriginCol"),
          T("fxCol"), T("shipUnitCol"), T("dutyCol"), T("vatCol"), T("retailCol"),
          T("vatInclCol"), T("refCol"), T("fbaCol"), T("landedCol"), T("profitCol"),
          T("marginCol"), T("roasCol"), T("delCol")
        ].map(function (h) { return el("th", { textContent: h }); }))
      ]);
      tbl.appendChild(thead);

      var tbody = el("tbody");
      rows.forEach(function (r, idx) {
        var ev = res.rows[idx];
        function numCell(key, step) {
          var inp = el("input", { className: "matrix-input", type: "number", step: step || "any", value: String(r[key]) });
          inp.addEventListener("change", function (e) {
            r[key] = Number(e.target.value || 0);
            render();
          });
          return el("td", null, [inp]);
        }
        function textCell(key, wide) {
          var inp = el("input", { className: "matrix-input" + (wide ? " matrix-input-wide" : ""), type: "text", value: String(r[key]) });
          inp.addEventListener("change", function (e) {
            r[key] = e.target.value;
            render();
          });
          return el("td", null, [inp]);
        }
        var chk = el("input", { type: "checkbox", checked: r.priceIncludesVat });
        chk.addEventListener("change", function (e) {
          r.priceIncludesVat = e.target.checked;
          render();
        });

        var tr = el("tr", null, [
          textCell("sku", false),
          textCell("name", true),
          textCell("market", false),
          numCell("quantity", "1"),
          numCell("unitCostOrigin", "0.1"),
          numCell("fxRateToDest", "0.01"),
          numCell("shippingPerUnitDest", "0.1"),
          numCell("dutyRatePct", "0.1"),
          numCell("vatRatePct", "0.1"),
          numCell("retailPriceGross", "0.1"),
          el("td", null, [chk]),
          numCell("referralFeePct", "0.5"),
          numCell("fulfillmentFeeDest", "0.1"),
          el("td", { textContent: ev.unitLandedExVat + " " + ev.currency }),
          el("td", { textContent: ev.netProfitPerUnit + " " + ev.currency }),
          el("td", { textContent: ev.netMarginPct.toFixed(1) + "%" }),
          el("td", { textContent: ev.breakEvenRoas !== null ? ev.breakEvenRoas.toFixed(2) + "x" : "N/A" }),
          el("td", null, [el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            textContent: "×",
            onClick: function () {
              rows.splice(idx, 1);
              render();
            }
          })])
        ]);
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      tableWrap.appendChild(tbl);
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("tool-app");
    if (!root) {
      return;
    }
    var suite = root.getAttribute("data-suite");
    if (suite === "landed") {
      mountLandedCost(root);
    } else if (suite === "dimweight") {
      mountDimWeight(root);
    } else if (suite === "margin") {
      mountMarginRoas(root);
    } else if (suite === "matrix") {
      mountSkuMatrix(root);
    }
  });
})();
