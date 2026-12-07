/*
 * Cross-Border E-Commerce Landed-Cost, Margin & VAT/Tariff Core Engine
 * Pure deterministic calculations with zero network or DOM dependencies.
 * Works identically in browser globals (window.CrossBorderCore) and CLI JS runtimes (jsc / Node).
 */
(function (root) {
  "use strict";

  var MARKET_PRESETS = {
    US: {
      code: "US",
      currency: "USD",
      symbol: "$",
      valuationBasis: "FOB",
      defaultVatRatePct: 0,
      deMinimisThresholdDest: 800,
      deMinimisMode: "duty_and_vat",
      defaultBrokerageDest: 18,
      noteKey: "us_note"
    },
    DE: {
      code: "DE",
      currency: "EUR",
      symbol: "€",
      valuationBasis: "CIF",
      defaultVatRatePct: 19,
      deMinimisThresholdDest: 150,
      deMinimisMode: "duty_only",
      defaultBrokerageDest: 25,
      noteKey: "de_note"
    },
    ES: {
      code: "ES",
      currency: "EUR",
      symbol: "€",
      valuationBasis: "CIF",
      defaultVatRatePct: 21,
      deMinimisThresholdDest: 150,
      deMinimisMode: "duty_only",
      defaultBrokerageDest: 25,
      noteKey: "es_note"
    },
    JP: {
      code: "JP",
      currency: "JPY",
      symbol: "¥",
      valuationBasis: "CIF",
      defaultVatRatePct: 10,
      deMinimisThresholdDest: 10000,
      deMinimisMode: "duty_and_vat",
      defaultBrokerageDest: 2200,
      noteKey: "jp_note"
    },
    UK: {
      code: "UK",
      currency: "GBP",
      symbol: "£",
      valuationBasis: "CIF",
      defaultVatRatePct: 20,
      deMinimisThresholdDest: 135,
      deMinimisMode: "duty_only",
      defaultBrokerageDest: 22,
      noteKey: "uk_note"
    },
    AU: {
      code: "AU",
      currency: "AUD",
      symbol: "A$",
      valuationBasis: "FOB",
      defaultVatRatePct: 10,
      deMinimisThresholdDest: 1000,
      deMinimisMode: "duty_only",
      defaultBrokerageDest: 45,
      noteKey: "au_note"
    }
  };

  var CARRIER_DIVISOR_PRESETS = {
    AIR_EXPRESS_METRIC: { id: "AIR_EXPRESS_METRIC", unitSystem: "metric", divisor: 5000, label: "DHL / FedEx / UPS Air Express (cm / 5000)" },
    AIR_CARGO_METRIC: { id: "AIR_CARGO_METRIC", unitSystem: "metric", divisor: 6000, label: "IATA Air Freight Cargo (cm / 6000)" },
    FBA_US_IMPERIAL: { id: "FBA_US_IMPERIAL", unitSystem: "imperial", divisor: 139, label: "Amazon FBA & UPS/FedEx US (in / 139)" },
    USPS_IMPERIAL: { id: "USPS_IMPERIAL", unitSystem: "imperial", divisor: 166, label: "USPS / Air Freight Imperial (in / 166)" }
  };

  var CHANNEL_PRESETS = {
    AMAZON_FBA_US: { id: "AMAZON_FBA_US", referralFeePct: 15, fixedPaymentFee: 0, fulfillmentFee: 4.75, storageAndOtherFee: 0.65, priceIncludesVat: false },
    AMAZON_FBA_EU: { id: "AMAZON_FBA_EU", referralFeePct: 15, fixedPaymentFee: 0, fulfillmentFee: 3.95, storageAndOtherFee: 0.55, priceIncludesVat: true },
    AMAZON_FBA_JP: { id: "AMAZON_FBA_JP", referralFeePct: 10, fixedPaymentFee: 0, fulfillmentFee: 430, storageAndOtherFee: 60, priceIncludesVat: true },
    SHOPIFY_DTC: { id: "SHOPIFY_DTC", referralFeePct: 2.9, fixedPaymentFee: 0.30, fulfillmentFee: 5.50, storageAndOtherFee: 0.50, priceIncludesVat: false },
    ETSY_STANDARD: { id: "ETSY_STANDARD", referralFeePct: 9.5, fixedPaymentFee: 0.45, fulfillmentFee: 4.50, storageAndOtherFee: 0.35, priceIncludesVat: false }
  };

  function toNumber(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : (fallback !== undefined ? fallback : 0);
  }

  function nonNegative(value, fallback) {
    var n = toNumber(value, fallback);
    return n < 0 ? 0 : n;
  }

  function positiveInt(value, fallback) {
    var n = Math.floor(toNumber(value, fallback !== undefined ? fallback : 1));
    return n >= 1 ? n : 1;
  }

  function roundTo(value, decimals) {
    var d = decimals === undefined ? 2 : decimals;
    var factor = Math.pow(10, d);
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  /**
   * Calculate cross-border landed cost, import duty, import VAT/GST/JCT, and FX savings.
   */
  function calculateLandedCost(input) {
    var cfg = input || {};
    var quantity = positiveInt(cfg.quantity, 100);
    var unitCostOrigin = nonNegative(cfg.unitCostOrigin, 0);
    var fxRateToDest = toNumber(cfg.fxRateToDest, 1);
    if (fxRateToDest <= 0) {
      throw new Error("fxRateToDest must be greater than zero");
    }

    var shippingTotalDest = nonNegative(cfg.shippingTotalDest, 0);
    var insuranceTotalDest = nonNegative(cfg.insuranceTotalDest, 0);
    var otherOriginFeesDest = nonNegative(cfg.otherOriginFeesDest, 0);
    var brokerageFeeDest = nonNegative(cfg.brokerageFeeDest, 0);
    var dutyRatePct = nonNegative(cfg.dutyRatePct, 0);
    var vatRatePct = nonNegative(cfg.vatRatePct, 0);
    var valuationBasis = String(cfg.valuationBasis || "CIF").toUpperCase() === "FOB" ? "FOB" : "CIF";
    var deMinimisThresholdDest = nonNegative(cfg.deMinimisThresholdDest, 0);
    var deMinimisMode = String(cfg.deMinimisMode || "none");
    var applyDeMinimis = Boolean(cfg.applyDeMinimis);
    var bankFxSpreadPct = nonNegative(cfg.bankFxSpreadPct, 3.5);
    var wiseFxSpreadPct = nonNegative(cfg.wiseFxSpreadPct, 0.45);
    var decimals = cfg.decimals !== undefined ? positiveInt(cfg.decimals, 2) : 2;
    if (cfg.decimals === 0) {
      decimals = 0;
    }

    var goodsValueOrigin = unitCostOrigin * quantity;
    var goodsValueDest = goodsValueOrigin * fxRateToDest;
    var customsValueDest = valuationBasis === "FOB"
      ? goodsValueDest
      : goodsValueDest + shippingTotalDest + insuranceTotalDest;

    var dutyExemptByDeMinimis = false;
    var vatExemptByDeMinimis = false;
    if (applyDeMinimis && deMinimisThresholdDest > 0) {
      var thresholdBase = valuationBasis === "FOB" ? goodsValueDest : customsValueDest;
      if (thresholdBase <= deMinimisThresholdDest) {
        if (deMinimisMode === "duty_only") {
          dutyExemptByDeMinimis = true;
        } else if (deMinimisMode === "duty_and_vat") {
          dutyExemptByDeMinimis = true;
          vatExemptByDeMinimis = true;
        }
      }
    }

    var importDutyDest = dutyExemptByDeMinimis ? 0 : customsValueDest * (dutyRatePct / 100);
    var vatBaseDest = goodsValueDest + shippingTotalDest + insuranceTotalDest + importDutyDest;
    var importVatDest = vatExemptByDeMinimis ? 0 : vatBaseDest * (vatRatePct / 100);

    var totalBeforeTaxesDest = goodsValueDest + shippingTotalDest + insuranceTotalDest + otherOriginFeesDest + brokerageFeeDest;
    var totalLandedCostExVatDest = totalBeforeTaxesDest + importDutyDest;
    var totalLandedCostCashOutDest = totalLandedCostExVatDest + importVatDest;

    var effectiveTaxBurdenPct = goodsValueDest > 0
      ? ((importDutyDest + importVatDest) / goodsValueDest) * 100
      : 0;

    var fxSpreadDeltaPct = Math.max(0, bankFxSpreadPct - wiseFxSpreadPct);
    var fxSavingsDest = goodsValueDest * (fxSpreadDeltaPct / 100);

    return {
      quantity: quantity,
      valuationBasis: valuationBasis,
      goodsValueOrigin: roundTo(goodsValueOrigin, decimals),
      goodsValueDest: roundTo(goodsValueDest, decimals),
      customsValueDest: roundTo(customsValueDest, decimals),
      importDutyDest: roundTo(importDutyDest, decimals),
      vatBaseDest: roundTo(vatBaseDest, decimals),
      importVatDest: roundTo(importVatDest, decimals),
      shippingAndInsuranceDest: roundTo(shippingTotalDest + insuranceTotalDest, decimals),
      otherAndBrokerageDest: roundTo(otherOriginFeesDest + brokerageFeeDest, decimals),
      totalLandedCostExVatDest: roundTo(totalLandedCostExVatDest, decimals),
      totalLandedCostCashOutDest: roundTo(totalLandedCostCashOutDest, decimals),
      unitLandedCostExVatDest: roundTo(totalLandedCostExVatDest / quantity, decimals),
      unitLandedCostCashOutDest: roundTo(totalLandedCostCashOutDest / quantity, decimals),
      effectiveTaxBurdenPct: roundTo(effectiveTaxBurdenPct, 2),
      dutyExemptByDeMinimis: dutyExemptByDeMinimis,
      vatExemptByDeMinimis: vatExemptByDeMinimis,
      fxSavingsDest: roundTo(fxSavingsDest, decimals)
    };
  }

  /**
   * Calculate dimensional/volumetric weight, CBM, and carton packing efficiency.
   */
  function calculateDimensionalWeight(input) {
    var cfg = input || {};
    var length = nonNegative(cfg.length, 0);
    var width = nonNegative(cfg.width, 0);
    var height = nonNegative(cfg.height, 0);
    var actualWeight = nonNegative(cfg.actualWeight, 0);
    var unitSystem = String(cfg.unitSystem || "metric").toLowerCase() === "imperial" ? "imperial" : "metric";
    var divisor = toNumber(cfg.divisor, unitSystem === "imperial" ? 139 : 5000);
    if (divisor <= 0) {
      throw new Error("divisor must be greater than zero");
    }

    var cartonsCount = positiveInt(cfg.cartonsCount, 1);
    var unitsPerCarton = positiveInt(cfg.unitsPerCarton, 1);
    var ratePerBillableUnitWeight = nonNegative(cfg.ratePerBillableUnitWeight, 0);
    var roundUpHalf = Boolean(cfg.roundUpHalf);

    var rawVolWeight = (length * width * height) / divisor;
    var volWeight = roundUpHalf ? Math.ceil(rawVolWeight * 2) / 2 : rawVolWeight;
    var effectiveActual = roundUpHalf ? Math.ceil(actualWeight * 2) / 2 : actualWeight;
    var billableWeight = Math.max(effectiveActual, volWeight);
    var isDimWeightTriggered = volWeight > effectiveActual;

    var dimPenaltyPct = effectiveActual > 0
      ? Math.max(0, ((billableWeight - effectiveActual) / effectiveActual) * 100)
      : (billableWeight > 0 ? 100 : 0);

    var cubicCm = unitSystem === "metric"
      ? length * width * height
      : length * width * height * 16.387064;
    var cbmPerCarton = cubicCm / 1000000;
    var totalCbm = cbmPerCarton * cartonsCount;

    var totalUnits = cartonsCount * unitsPerCarton;
    var totalBillableWeight = billableWeight * cartonsCount;
    var totalActualWeight = actualWeight * cartonsCount;
    var estimatedFreightTotal = totalBillableWeight * ratePerBillableUnitWeight;
    var freightPerUnit = totalUnits > 0 ? estimatedFreightTotal / totalUnits : 0;

    // Sensitivity: reducing each dimension by 1 cm (metric) or 0.5 in (imperial)
    var step = unitSystem === "metric" ? 1 : 0.5;
    var slimL = Math.max(0, length - step);
    var slimW = Math.max(0, width - step);
    var slimH = Math.max(0, height - step);
    var slimVolRaw = (slimL * slimW * slimH) / divisor;
    var slimVol = roundUpHalf ? Math.ceil(slimVolRaw * 2) / 2 : slimVolRaw;
    var slimBillable = Math.max(effectiveActual, slimVol);
    var freightSavingsIfTrimmed = Math.max(0, (billableWeight - slimBillable) * cartonsCount * ratePerBillableUnitWeight);

    // Rough 20ft GP usable CBM (28 CBM) & 40ft HQ usable CBM (68 CBM)
    var cartonsPer20ft = cbmPerCarton > 0 ? Math.floor(28 / cbmPerCarton) : 0;
    var cartonsPer40ftHq = cbmPerCarton > 0 ? Math.floor(68 / cbmPerCarton) : 0;

    return {
      unitSystem: unitSystem,
      divisor: divisor,
      actualWeightPerCarton: roundTo(actualWeight, 3),
      volumetricWeightPerCarton: roundTo(volWeight, 3),
      billableWeightPerCarton: roundTo(billableWeight, 3),
      isDimWeightTriggered: isDimWeightTriggered,
      dimPenaltyPct: roundTo(dimPenaltyPct, 2),
      cbmPerCarton: roundTo(cbmPerCarton, 4),
      totalCbm: roundTo(totalCbm, 4),
      totalUnits: totalUnits,
      totalActualWeight: roundTo(totalActualWeight, 2),
      totalBillableWeight: roundTo(totalBillableWeight, 2),
      estimatedFreightTotal: roundTo(estimatedFreightTotal, 2),
      freightPerUnit: roundTo(freightPerUnit, 2),
      freightSavingsIfTrimmed: roundTo(freightSavingsIfTrimmed, 2),
      cartonsPer20ft: cartonsPer20ft,
      cartonsPer40ftHq: cartonsPer40ftHq
    };
  }

  /**
   * Calculate marketplace unit economics, VAT extraction, net margin, ROI, break-even ROAS, and target price.
   */
  function calculateMarketplaceMargin(input) {
    var cfg = input || {};
    var retailPriceGross = nonNegative(cfg.retailPriceGross, 0);
    var priceIncludesVat = Boolean(cfg.priceIncludesVat);
    var vatRatePct = nonNegative(cfg.vatRatePct, 0);
    var landedCostExVat = nonNegative(cfg.landedCostExVat, 0);
    var referralFeePct = nonNegative(cfg.referralFeePct, 0);
    var fixedPaymentFee = nonNegative(cfg.fixedPaymentFee, 0);
    var fulfillmentFee = nonNegative(cfg.fulfillmentFee, 0);
    var storageAndOtherFee = nonNegative(cfg.storageAndOtherFee, 0);
    var returnRatePct = nonNegative(cfg.returnRatePct, 0);
    var adCostPerUnit = nonNegative(cfg.adCostPerUnit, 0);
    var targetMarginPct = toNumber(cfg.targetMarginPct, 25);
    var decimals = cfg.decimals !== undefined ? positiveInt(cfg.decimals, 2) : 2;
    if (cfg.decimals === 0) {
      decimals = 0;
    }

    var vFactor = priceIncludesVat ? (1 + vatRatePct / 100) : 1;
    var netRevenueExVat = vFactor > 0 ? retailPriceGross / vFactor : retailPriceGross;
    var vatCollected = retailPriceGross - netRevenueExVat;

    var refRate = referralFeePct / 100;
    var retRate = returnRatePct / 100;
    var referralFeeAmount = retailPriceGross * refRate;
    var returnAllowance = netRevenueExVat * retRate;
    var fixedAndFulfillment = fixedPaymentFee + fulfillmentFee + storageAndOtherFee;
    var totalChannelFees = referralFeeAmount + fixedAndFulfillment + returnAllowance;

    var profitBeforeAds = netRevenueExVat - landedCostExVat - totalChannelFees;
    var netProfit = profitBeforeAds - adCostPerUnit;

    var netMarginPct = netRevenueExVat > 0 ? (netProfit / netRevenueExVat) * 100 : 0;
    var preAdMarginPct = netRevenueExVat > 0 ? (profitBeforeAds / netRevenueExVat) * 100 : 0;
    var roiOnLandedCostPct = landedCostExVat > 0 ? (netProfit / landedCostExVat) * 100 : 0;

    var breakEvenRoas = profitBeforeAds > 0 ? retailPriceGross / profitBeforeAds : null;
    var actualRoas = adCostPerUnit > 0 ? retailPriceGross / adCostPerUnit : null;
    var maxAllowableCpa = Math.max(0, profitBeforeAds);

    // Closed-form target margin price solver
    var targetRate = targetMarginPct / 100;
    var solverDenominator = (1 - retRate - targetRate) / vFactor - refRate;
    var recommendedPriceGross = solverDenominator > 0
      ? (landedCostExVat + fixedAndFulfillment + adCostPerUnit) / solverDenominator
      : null;

    return {
      retailPriceGross: roundTo(retailPriceGross, decimals),
      vatCollected: roundTo(vatCollected, decimals),
      netRevenueExVat: roundTo(netRevenueExVat, decimals),
      landedCostExVat: roundTo(landedCostExVat, decimals),
      referralFeeAmount: roundTo(referralFeeAmount, decimals),
      fixedAndFulfillment: roundTo(fixedAndFulfillment, decimals),
      returnAllowance: roundTo(returnAllowance, decimals),
      totalChannelFees: roundTo(totalChannelFees, decimals),
      adCostPerUnit: roundTo(adCostPerUnit, decimals),
      profitBeforeAds: roundTo(profitBeforeAds, decimals),
      netProfit: roundTo(netProfit, decimals),
      preAdMarginPct: roundTo(preAdMarginPct, 2),
      netMarginPct: roundTo(netMarginPct, 2),
      roiOnLandedCostPct: roundTo(roiOnLandedCostPct, 2),
      breakEvenRoas: breakEvenRoas !== null ? roundTo(breakEvenRoas, 2) : null,
      actualRoas: actualRoas !== null ? roundTo(actualRoas, 2) : null,
      maxAllowableCpa: roundTo(maxAllowableCpa, decimals),
      recommendedPriceGross: recommendedPriceGross !== null ? roundTo(recommendedPriceGross, decimals) : null
    };
  }

  /**
   * Evaluate a batch of SKU items across currencies / markets.
   */
  function calculateSkuMatrix(rows) {
    if (!Array.isArray(rows)) {
      throw new Error("rows must be an array");
    }

    var evaluated = [];
    var totalUnits = 0;
    var totalRevenueExVat = 0;
    var totalLandedExVat = 0;
    var totalNetProfit = 0;
    var totalFxSavings = 0;

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || {};
      var qty = positiveInt(r.quantity, 100);
      var landed = calculateLandedCost({
        quantity: qty,
        unitCostOrigin: r.unitCostOrigin,
        fxRateToDest: r.fxRateToDest !== undefined ? r.fxRateToDest : 1,
        shippingTotalDest: nonNegative(r.shippingPerUnitDest, 0) * qty,
        insuranceTotalDest: 0,
        otherOriginFeesDest: 0,
        brokerageFeeDest: nonNegative(r.brokeragePerBatchDest, 0),
        dutyRatePct: r.dutyRatePct,
        vatRatePct: r.vatRatePct,
        valuationBasis: r.valuationBasis || "CIF",
        applyDeMinimis: Boolean(r.applyDeMinimis),
        deMinimisThresholdDest: r.deMinimisThresholdDest || 0,
        deMinimisMode: r.deMinimisMode || "none",
        bankFxSpreadPct: r.bankFxSpreadPct !== undefined ? r.bankFxSpreadPct : 3.5,
        wiseFxSpreadPct: r.wiseFxSpreadPct !== undefined ? r.wiseFxSpreadPct : 0.45,
        decimals: r.decimals !== undefined ? r.decimals : 2
      });

      var margin = calculateMarketplaceMargin({
        retailPriceGross: r.retailPriceGross,
        priceIncludesVat: Boolean(r.priceIncludesVat),
        vatRatePct: r.vatRatePct,
        landedCostExVat: landed.unitLandedCostExVatDest,
        referralFeePct: r.referralFeePct,
        fixedPaymentFee: r.fixedPaymentFee || 0,
        fulfillmentFee: r.fulfillmentFeeDest || 0,
        storageAndOtherFee: r.storageFeeDest || 0,
        returnRatePct: r.returnRatePct || 2,
        adCostPerUnit: r.adCostPerUnit || 0,
        targetMarginPct: r.targetMarginPct !== undefined ? r.targetMarginPct : 25,
        decimals: r.decimals !== undefined ? r.decimals : 2
      });

      var item = {
        sku: String(r.sku || ("SKU-" + (i + 1))),
        name: String(r.name || "Untitled SKU"),
        market: String(r.market || "US"),
        currency: String(r.currency || "USD"),
        quantity: qty,
        unitLandedExVat: landed.unitLandedCostExVatDest,
        unitLandedCashOut: landed.unitLandedCostCashOutDest,
        retailPriceGross: margin.retailPriceGross,
        netRevenueExVat: margin.netRevenueExVat,
        netProfitPerUnit: margin.netProfit,
        netMarginPct: margin.netMarginPct,
        breakEvenRoas: margin.breakEvenRoas,
        fxSavingsBatch: landed.fxSavingsDest
      };
      evaluated.push(item);

      totalUnits += qty;
      totalRevenueExVat += margin.netRevenueExVat * qty;
      totalLandedExVat += landed.unitLandedCostExVatDest * qty;
      totalNetProfit += margin.netProfit * qty;
      totalFxSavings += landed.fxSavingsDest;
    }

    var blendedMarginPct = totalRevenueExVat > 0 ? (totalNetProfit / totalRevenueExVat) * 100 : 0;

    return {
      rows: evaluated,
      summary: {
        skuCount: evaluated.length,
        totalUnits: totalUnits,
        totalRevenueExVat: roundTo(totalRevenueExVat, 2),
        totalLandedExVat: roundTo(totalLandedExVat, 2),
        totalNetProfit: roundTo(totalNetProfit, 2),
        blendedMarginPct: roundTo(blendedMarginPct, 2),
        totalFxSavings: roundTo(totalFxSavings, 2)
      }
    };
  }

  function escapeCsvCell(val) {
    var s = val === null || val === undefined ? "" : String(val);
    if (/^[=+\-@]/.test(s)) {
      s = "'" + s;
    }
    if (/[",\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  /**
   * Export SKU Matrix evaluation rows to RFC-4180 CSV with UTF-8 BOM.
   */
  function exportMatrixCsv(matrixResult) {
    var headers = [
      "SKU",
      "Product Name",
      "Market",
      "Currency",
      "Batch Qty",
      "Unit Landed (Ex-VAT)",
      "Unit Landed (Cash Out)",
      "Retail Price (Gross)",
      "Net Revenue (Ex-VAT)",
      "Net Profit / Unit",
      "Net Margin %",
      "Break-Even ROAS",
      "Batch FX Savings"
    ];
    var lines = [headers.map(escapeCsvCell).join(",")];
    var rows = (matrixResult && matrixResult.rows) ? matrixResult.rows : [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      lines.push([
        row.sku,
        row.name,
        row.market,
        row.currency,
        row.quantity,
        row.unitLandedExVat,
        row.unitLandedCashOut,
        row.retailPriceGross,
        row.netRevenueExVat,
        row.netProfitPerUnit,
        row.netMarginPct,
        row.breakEvenRoas !== null ? row.breakEvenRoas : "N/A",
        row.fxSavingsBatch
      ].map(escapeCsvCell).join(","));
    }
    return "\uFEFF" + lines.join("\r\n");
  }

  var api = {
    MARKET_PRESETS: MARKET_PRESETS,
    CARRIER_DIVISOR_PRESETS: CARRIER_DIVISOR_PRESETS,
    CHANNEL_PRESETS: CHANNEL_PRESETS,
    roundTo: roundTo,
    calculateLandedCost: calculateLandedCost,
    calculateDimensionalWeight: calculateDimensionalWeight,
    calculateMarketplaceMargin: calculateMarketplaceMargin,
    calculateSkuMatrix: calculateSkuMatrix,
    exportMatrixCsv: exportMatrixCsv
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.CrossBorderCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
