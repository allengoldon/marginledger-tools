(function () {
  "use strict";

  var Core = typeof CrossBorderCore !== "undefined" ? CrossBorderCore : require("../src/js/landed-cost-core.js");

  function assert(cond, msg) {
    if (!cond) {
      throw new Error("Assertion failed: " + msg);
    }
  }

  function assertClose(actual, expected, tol, msg) {
    if (Math.abs(actual - expected) > (tol || 0.02)) {
      throw new Error(msg + " (expected " + expected + ", got " + actual + ")");
    }
  }

  var passed = 0;

  // Test 1: CIF cascading VAT & Bank vs Wise FX Savings
  (function () {
    var r = Core.calculateLandedCost({
      quantity: 100,
      unitCostOrigin: 10,
      fxRateToDest: 0.90,
      shippingTotalDest: 200,
      insuranceTotalDest: 20,
      otherOriginFeesDest: 30,
      brokerageFeeDest: 50,
      dutyRatePct: 5,
      vatRatePct: 19,
      valuationBasis: "CIF",
      applyDeMinimis: false,
      bankFxSpreadPct: 3.5,
      wiseFxSpreadPct: 0.45
    });
    // Goods = 900, CIF = 1120, Duty = 56, VAT base = 1176, VAT = 223.44
    assertClose(r.goodsValueDest, 900, 0.01, "DE goods value");
    assertClose(r.customsValueDest, 1120, 0.01, "DE CIF customs value");
    assertClose(r.importDutyDest, 56, 0.01, "DE import duty");
    assertClose(r.importVatDest, 223.44, 0.01, "DE cascading 19% VAT");
    assertClose(r.totalLandedCostExVatDest, 1256, 0.01, "DE total ex-VAT");
    assertClose(r.totalLandedCostCashOutDest, 1479.44, 0.01, "DE total cash-out");
    assertClose(r.fxSavingsDest, 27.45, 0.01, "DE FX savings");
    passed++;
  })();

  // Test 2: FOB & De Minimis (US Section 321 duty_and_vat vs EU IOSS duty_only)
  (function () {
    var usFob = Core.calculateLandedCost({
      quantity: 10,
      unitCostOrigin: 50,
      fxRateToDest: 1.0,
      shippingTotalDest: 120,
      insuranceTotalDest: 10,
      dutyRatePct: 12,
      vatRatePct: 0,
      valuationBasis: "FOB",
      applyDeMinimis: true,
      deMinimisThresholdDest: 800,
      deMinimisMode: "duty_and_vat"
    });
    assert(usFob.dutyExemptByDeMinimis === true, "US <= $800 should exempt duty");
    assertClose(usFob.importDutyDest, 0, 0.001, "US exempt duty is 0");

    var euIoss = Core.calculateLandedCost({
      quantity: 5,
      unitCostOrigin: 20,
      fxRateToDest: 1.0,
      shippingTotalDest: 20,
      insuranceTotalDest: 0,
      dutyRatePct: 10,
      vatRatePct: 21,
      valuationBasis: "CIF",
      applyDeMinimis: true,
      deMinimisThresholdDest: 150,
      deMinimisMode: "duty_only"
    });
    assert(euIoss.dutyExemptByDeMinimis === true, "EU <= 150 should exempt duty");
    assert(euIoss.vatExemptByDeMinimis === false, "EU <= 150 must still charge VAT");
    assertClose(euIoss.importDutyDest, 0, 0.001, "EU IOSS duty is 0");
    assertClose(euIoss.importVatDest, 25.2, 0.01, "ES 21% IVA on 120");
    passed++;
  })();

  // Test 3: Dimensional Weight & 1cm trim savings
  (function () {
    var dw = Core.calculateDimensionalWeight({
      unitSystem: "metric",
      divisor: 5000,
      length: 50,
      width: 40,
      height: 30,
      actualWeight: 8,
      cartonsCount: 10,
      unitsPerCarton: 20,
      ratePerBillableUnitWeight: 5,
      roundUpHalf: true
    });
    // Volumetric = 60000 / 5000 = 12 kg > 8 kg
    assert(dw.isDimWeightTriggered === true, "Dim weight triggered");
    assertClose(dw.volumetricWeightPerCarton, 12, 0.001, "Volumetric weight 12 kg");
    assertClose(dw.billableWeightPerCarton, 12, 0.001, "Billable weight 12 kg");
    assertClose(dw.dimPenaltyPct, 50, 0.01, "50% penalty");
    assertClose(dw.totalCbm, 0.6, 0.001, "0.6 CBM total");
    assert(dw.freightSavingsIfTrimmed > 0, "Trimming 1cm saves freight");
    passed++;
  })();

  // Test 4: Marketplace Margin, VAT extraction & Exact Target Price Solver
  (function () {
    var m = Core.calculateMarketplaceMargin({
      retailPriceGross: 34.99,
      priceIncludesVat: true,
      vatRatePct: 19,
      landedCostExVat: 9.20,
      referralFeePct: 15,
      fixedPaymentFee: 0,
      fulfillmentFee: 3.95,
      storageAndOtherFee: 0.55,
      returnRatePct: 3,
      adCostPerUnit: 4.50,
      targetMarginPct: 25
    });
    assertClose(m.netRevenueExVat, 29.40, 0.02, "Net ex-VAT rev");
    assertClose(m.referralFeeAmount, 5.25, 0.02, "15% referral on gross");
    assert(m.breakEvenRoas !== null && m.breakEvenRoas > 1, "Break-even ROAS valid");
    assert(m.recommendedPriceGross !== null && m.recommendedPriceGross > 34.99, "Target price higher than current margin price");

    // Verify closed-form solver round-trip accuracy
    var verify = Core.calculateMarketplaceMargin({
      retailPriceGross: m.recommendedPriceGross,
      priceIncludesVat: true,
      vatRatePct: 19,
      landedCostExVat: 9.20,
      referralFeePct: 15,
      fixedPaymentFee: 0,
      fulfillmentFee: 3.95,
      storageAndOtherFee: 0.55,
      returnRatePct: 3,
      adCostPerUnit: 4.50,
      targetMarginPct: 25
    });
    assertClose(verify.netMarginPct, 25.0, 0.1, "Target price solver hits exact 25% net margin");
    passed++;
  })();

  // Test 5: SKU Matrix Batch & RFC-4180 CSV with BOM & formula-injection guard
  (function () {
    var mat = Core.calculateSkuMatrix([
      {
        sku: "A-1",
        name: "=HYPERLINK(\"bad\")",
        market: "US",
        currency: "USD",
        quantity: 100,
        unitCostOrigin: 5,
        fxRateToDest: 1,
        shippingPerUnitDest: 1.5,
        dutyRatePct: 5,
        vatRatePct: 0,
        valuationBasis: "FOB",
        retailPriceGross: 25,
        priceIncludesVat: false,
        referralFeePct: 15,
        fulfillmentFeeDest: 4.5,
        adCostPerUnit: 2
      }
    ]);
    assert(mat.rows.length === 1, "Matrix evaluated 1 row");
    assert(mat.summary.totalUnits === 100, "Matrix total units 100");
    var csv = Core.exportMatrixCsv(mat);
    assert(csv.charCodeAt(0) === 0xFEFF, "CSV starts with UTF-8 BOM");
    assert(csv.indexOf("'=HYPERLINK") !== -1, "CSV neutralizes leading '=' formula injection");
    passed++;
  })();

  print("ALL_JS_TESTS_PASSED=" + passed);
})();
