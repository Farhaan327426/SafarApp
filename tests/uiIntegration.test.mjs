/**
 * SAFAR — React UI, Contact Directory, Reference Slip & Fare Protection Tests
 * Validates OfflineStatusBanner, fail-closed fare state, non-accusatory dispute comparisons,
 * source-verified contact classifications, and non-ticket QR reference slip metadata.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { OfflineStatusBanner } from '../src/components/OfflineStatusBanner.js';
import { buildReferenceSlipPayload, SLIP_TITLE } from '../src/services/referenceSlip.js';
import { calculateFareQuote } from '../src/hooks/useFareCalculator.js';
import { VEHICLE_REGISTRY } from '../src/data/vehicleRegistry.js';
import { VERIFIED_CONTACTS } from '../src/data/contacts.js';
import {
  evaluateFareComparison,
  buildExternalGrievanceDraft,
  SAFE_COMPARISON_DISCLAIMER,
  DRAFT_HANDOFF_NOTICE
} from '../src/services/disputeChecker.js';

test('UI Integration — OfflineStatusBanner Component', async (t) => {
  await t.test('ONLINE + CACHE_FRESH renders nothing (clean state)', () => {
    const html = renderToString(
      React.createElement(OfflineStatusBanner, {
        networkCondition: 'ONLINE',
        dataFreshness: 'CACHE_FRESH'
      })
    );
    assert.equal(html, '', 'Online fresh state should not render a disruptive banner');
  });

  await t.test('OFFLINE + CACHE_FRESH renders offline status with schedule reference', () => {
    const html = renderToString(
      React.createElement(OfflineStatusBanner, {
        networkCondition: 'OFFLINE',
        dataFreshness: 'CACHE_FRESH',
        activeScheduleId: 'SO-126-2026'
      })
    );
    assert.ok(html.includes('Offline Mode'), 'Must display Offline Mode');
    assert.ok(html.includes('SO-126-2026'), 'Must display active schedule ID');
    assert.ok(html.includes('role="status"'), 'Must have accessible role="status"');
  });

  await t.test('CACHE_STALE renders stale warning', () => {
    const html = renderToString(
      React.createElement(OfflineStatusBanner, {
        networkCondition: 'ONLINE',
        dataFreshness: 'CACHE_STALE',
        activeScheduleId: 'SO-126-2026',
        onRetry: () => {}
      })
    );
    assert.ok(html.includes('Cached Schedule Stale'));
    assert.ok(html.includes('Retry'));
  });

  await t.test('UNREACHABLE + CACHE_FRESH renders sync warning with retry CTA', () => {
    const html = renderToString(
      React.createElement(OfflineStatusBanner, {
        networkCondition: 'UNREACHABLE',
        dataFreshness: 'CACHE_FRESH',
        activeScheduleId: 'SO-126-2026',
        onRetry: () => {}
      })
    );
    assert.ok(html.includes('Sync Unavailable'), 'Must display Sync Unavailable alert');
    assert.ok(html.includes('Retry'), 'Must render Retry button');
    assert.ok(html.includes('role="alert"'), 'Must have role="alert"');
  });

  await t.test('NO_DATA renders critical warning blocking fare calculation', () => {
    const html = renderToString(
      React.createElement(OfflineStatusBanner, {
        networkCondition: 'UNREACHABLE',
        dataFreshness: 'NO_DATA',
        onRetry: () => {}
      })
    );
    assert.ok(html.includes('No Tariff Data'), 'Must display No Tariff Data');
    assert.ok(html.includes('Fares cannot be calculated until connected'), 'Must display safety warning');
  });
});

test('UI Integration — Fare Calculation State Engine', async (t) => {
  const eAutoOption = VEHICLE_REGISTRY['e-auto'];
  const verifiedEAutoTariff = {
    calculationType: 'FIRST_KM_PLUS_SUBSEQUENT',
    currency: 'INR',
    firstKm: 25,
    subsequentKm: 20,
    verificationStatus: 'verified',
    serviceModel: 'contract_carriage',
    chargeBasis: 'first_km_plus_subsequent',
    applicableCategoryLabel: 'E-Auto Rickshaw',
    applicableGeography: ['Kashmir', 'Jammu'],
    notificationNumber: 'S.O. 126',
    notificationDate: '2026-04-29',
    officialSourceUrl: 'https://law.jk.gov.in/LnJNotSRO_SO.php',
    scheduleReference: 'Schedule I, Item 2',
    effectiveFrom: '2026-05-01T00:00:00Z',
    effectiveTo: null,
    verifiedBy: 'qa-reviewer',
    verifiedAt: '2026-05-02T10:00:00Z',
    sourceFileHash: 'sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    provenance: {
      calculationBasis: 'STATUTORY_FIXED_IN_SO_126',
      sourceReference: 'S.O. 126',
      absoluteFareSource: 'S.O. 126'
    }
  };

  await t.test('NO_DATA / Disabled state: fare is hidden (displayFare === null)', () => {
    const result = calculateFareQuote({
      vehicle: eAutoOption,
      distance: 10,
      enabled: false,
      tariffEntry: verifiedEAutoTariff
    });

    assert.equal(result.displayFare, null);
    assert.equal(result.fareParts.isViable, false);
  });

  await t.test('FARE_AVAILABLE: calculated fare is computed when tariffEntry is source-verified', () => {
    const result = calculateFareQuote({
      vehicle: eAutoOption,
      distance: 10,
      enabled: true,
      tariffEntry: verifiedEAutoTariff,
      from: 'Lal Chowk',
      to: 'Hazratbal',
      asOfDate: new Date('2026-06-01T00:00:00Z')
    });

    assert.equal(result.fareState, 'FARE_AVAILABLE');
    assert.equal(result.displayFare, 205);
    assert.equal(result.fareParts.isViable, true);
    assert.equal(result.fareParts.isVerifiedTariff, true);
  });

  await t.test('Selected vehicle not eligible: fare hidden, reason displayed', () => {
    const eRickshawOption = VEHICLE_REGISTRY['e-rickshaw'];
    const result = calculateFareQuote({
      vehicle: eRickshawOption,
      distance: 54,
      from: 'Srinagar',
      to: 'Baramulla',
      enabled: true
    });

    assert.equal(result.displayFare, null);
    assert.equal(result.fareParts.isViable, false);
    assert.ok(result.fareParts.formulaDesc.includes('No Fare Available'));
  });
});

test('P0 Compliance — Contacts, Dispute Comparison, and Reference Slip', async (t) => {
  await t.test('Contacts directory classifies 1033 as NHAI and 9149473175 as JKRTC enquiry with provenance', () => {
    for (const contact of VERIFIED_CONTACTS) {
      assert.ok(contact.organisation.length > 0);
      assert.ok(contact.purpose.length > 0);
      assert.ok(contact.sourceUrl.startsWith('https://'));
      assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(contact.lastVerifiedAt));
    }

    const nhai = VERIFIED_CONTACTS.find((c) => c.phone === '1033');
    assert.ok(nhai);
    assert.equal(nhai.category, 'national_highways');
    assert.ok(nhai.purpose.includes('NHAI'));

    const jkrtc = VERIFIED_CONTACTS.find((c) => c.phone === '9149473175');
    assert.ok(jkrtc);
    assert.equal(jkrtc.category, 'jkrtc');
    assert.ok(jkrtc.purpose.toLowerCase().includes('jkrtc passenger fare / timetable enquiry'));
  });

  await t.test('Dispute comparison is non-accusatory and handles missing context safely', () => {
    const noTariff = evaluateFareComparison({
      vehicleId: 'mini-bus',
      vehicleLabel: 'Mini-Bus',
      verifiedBenchmarkFare: null
    });
    assert.equal(noTariff.state, 'no_verified_tariff');
    assert.equal(noTariff.disclaimer, SAFE_COMPARISON_DISCLAIMER);

    const incomplete = evaluateFareComparison({
      vehicleId: 'e-auto',
      vehicleLabel: 'E-Auto',
      serviceModel: 'contract_carriage',
      chargeBasis: 'first_km_plus_subsequent',
      from: 'Lal Chowk',
      to: 'Hazratbal',
      travelDate: '',
      verifiedBenchmarkFare: 205,
      tariffProvenance: { notificationNumber: 'S.O. 126' },
      amountDemanded: 250
    });
    assert.equal(incomplete.state, 'insufficient_information');

    const diffResult = evaluateFareComparison({
      vehicleId: 'e-auto',
      vehicleLabel: 'E-Auto',
      serviceModel: 'contract_carriage',
      chargeBasis: 'first_km_plus_subsequent',
      from: 'Lal Chowk',
      to: 'Hazratbal',
      travelDate: '2026-06-01',
      verifiedBenchmarkFare: 205,
      tariffProvenance: { notificationNumber: 'S.O. 126' },
      amountDemanded: 250,
      demandedCoversBasis: 'per_passenger'
    });
    assert.equal(diffResult.state, 'possible_difference');
    assert.ok(!/illegal|extortion|guilty|violation/i.test(diffResult.headline + diffResult.explanation));
  });

  await t.test('External draft builder requires explicit notice and minimizes personal data', () => {
    const draft = buildExternalGrievanceDraft({
      recipientOrganisation: 'JKRTC Public Grievance Portal',
      recipientPurpose: 'JKRTC services only',
      from: 'Jammu',
      to: 'Katra',
      vehicleLabel: 'Big Bus',
      passengerPhone: '9999999999',
      vehiclePlate: 'JK01AB1234',
      includePersonalDetails: false,
      includeVehiclePlate: false
    });

    assert.equal(draft.notice, DRAFT_HANDOFF_NOTICE);
    assert.ok(!draft.messageText.includes('9999999999'));
    assert.ok(!draft.messageText.includes('JK01AB1234'));
  });

  await t.test('QR reference slip payload carries explicit non-ticket disclaimer', () => {
    const payloadJson = buildReferenceSlipPayload({
      origin: 'Lal Chowk',
      destination: 'Hazratbal',
      vehicle: 'Mini-Bus (Matador)',
      passengers: 1,
      baseFare: null,
      timestamp: 1757157600000
    });
    const parsed = JSON.parse(payloadJson);
    assert.equal(parsed.notATicket, true);
    assert.equal(parsed.disclaimer, SLIP_TITLE);
    assert.equal(parsed.fare, null);
  });

  await t.test('QR reference slip does not multiply whole-vehicle fare by passenger count', () => {
    const payloadJson = buildReferenceSlipPayload({
      origin: 'Srinagar',
      destination: 'Gulmarg',
      vehicle: 'Sedan Taxi',
      passengers: 4,
      baseFare: 1200,
      totalFare: 1200,
      chargeBasis: 'whole_vehicle',
      timestamp: 1757157600000,
      tariffSource: 'S.O. 126'
    });
    const parsed = JSON.parse(payloadJson);
    assert.equal(parsed.pax, 1);
    assert.equal(parsed.fare, 1200);
    assert.equal(parsed.seat, null);
  });

  await t.test('index.html allows pinch-zoom and includes required meta tags (D1/D3)', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf-8');
    assert.ok(!/user-scalable\s*=\s*no/i.test(html), 'Viewport must not block user scaling');
    assert.ok(!/maximum-scale\s*=\s*1(\.0)?/i.test(html), 'Viewport must not cap zoom at 1.0');
    assert.ok(html.includes('name="theme-color"'), 'Missing theme-color meta tag');
    assert.ok(html.includes('name="description"'), 'Missing description meta tag');
  });

  await t.test('VehicleIllustration loads existing .svg assets without fetching deleted .jpg files (P1-1)', () => {
    const source = readFileSync(
      new URL('../src/components/VehicleIllustration.jsx', import.meta.url),
      'utf-8'
    );
    assert.ok(!source.includes('.jpg'), 'VehicleIllustration must not reference deleted .jpg assets');
    assert.ok(source.includes('.svg'), 'VehicleIllustration should load .svg assets');
  });

  await t.test('App and DesktopView remove pseudo-hash distances, legacy slab strings, and live alert claim', () => {
    const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf-8');
    const desktopSource = readFileSync(new URL('../src/components/DesktopView.jsx', import.meta.url), 'utf-8');
    assert.ok(!appSource.includes('Stage slabs: ₹9'), 'Legacy Tata Magic slab string must be removed');
    assert.ok(!appSource.includes('Urban stage slabs: ₹8'), 'Legacy Vikram Tempo slab string must be removed');
    assert.ok(!appSource.includes('₹35 base + ₹5.20/km'), 'Legacy Shared Cab formula string must be removed');
    assert.ok(!appSource.includes('pseudoDist'), 'Pseudo-hash fallback distance must be removed');
    assert.ok(!appSource.includes('c.name.toLowerCase().includes(f)'), 'Substring corridor matching must be removed');
    assert.ok(!desktopSource.includes('Real-time Alpine Alerts'), 'Misleading live alerts label must be removed');
  });

  await t.test('Tailwind palette and UI meet outdoor WCAG AA contrast and Nastaliq font config', () => {
    const twConfig = readFileSync(new URL('../tailwind.config.js', import.meta.url), 'utf-8');
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf-8');
    const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf-8');
    const desktopSource = readFileSync(new URL('../src/components/DesktopView.jsx', import.meta.url), 'utf-8');
    const mobileSource = readFileSync(new URL('../src/components/MobileView.jsx', import.meta.url), 'utf-8');

    assert.ok(twConfig.includes('"#a94f27"'), 'terracotta must be #a94f27');
    assert.ok(twConfig.includes('"#4a6d65"'), 'sage must be #4a6d65');
    assert.ok(!twConfig.includes('amber:'), 'redundant amber token must be removed');
    assert.ok(twConfig.includes('borderStrong:'), 'borderStrong token must be defined');
    assert.ok(twConfig.includes("'Noto Nastaliq Urdu'"), 'urdu font family must be defined');
    assert.ok(css.includes(':lang(ur)') && css.includes(':lang(ks)'), 'CSS must style ur/ks lang tags');
    assert.ok(
      !appSource.includes('#d36b3d') && !desktopSource.includes('#d36b3d') && !mobileSource.includes('#d36b3d'),
      'Low-contrast #d36b3d must be replaced with #a94f27'
    );
    assert.ok(
      !appSource.includes('#78908a') && !desktopSource.includes('#78908a') && !mobileSource.includes('#78908a'),
      'Low-contrast #78908a must be replaced with #4a6d65'
    );
  });

  await t.test('App.jsx removes invented distances, dead coordinate table, and unused vehicle rates', () => {
    const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf-8');
    assert.ok(!appSource.includes('findLocationCoord'), 'findLocationCoord substring matcher must be removed');
    assert.ok(!appSource.includes('locationCoordinates'), 'locationCoordinates straight-line table must be removed');
    assert.ok(!appSource.includes('const aerialKm'), 'Straight-line distance estimate must be removed');
    assert.ok(!appSource.includes('s1.toLowerCase() === s2.toLowerCase()'), '3 km same-place default must be removed');
    assert.ok(appSource.includes('const loadRoute ='), 'loadRoute helper must be used for presets and samples');
    assert.ok(appSource.includes('Number(distance) === matchedCorridor.roadNetworkDistance'), 'Edited distances must not remain verified');
    assert.ok(appSource.includes('fareState={fareState}'), 'FareScreen must receive fareState');
    assert.ok(!/\n\s*base:\s*\d+/.test(appSource), 'Unused hardcoded base fares must be removed from vehicleOptions');
    assert.ok(!/\n\s*perKm:\s*[\d.]+/.test(appSource), 'Unused hardcoded perKm rates must be removed from vehicleOptions');
  });

  await t.test('FareScreen is wired as the single responsive layout with safe distance/basis checks', () => {
    const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf-8');
    const fareScreenSource = readFileSync(new URL('../src/components/FareScreen.jsx', import.meta.url), 'utf-8');
    assert.ok(appSource.includes('<FareScreen'), 'App.jsx must render FareScreen');
    assert.ok(!appSource.includes('handleViewportChange("pc")'), 'Auto/PC/Mobile switcher must be removed');
    assert.ok(
      fareScreenSource.includes('Number(distance) === matchedCorridor.roadNetworkDistance'),
      'FareScreen must invalidate verified corridor status when distance is edited'
    );
    assert.ok(
      fareScreenSource.includes('provenance?.chargeBasis === "whole_vehicle"'),
      'FareScreen whole-vehicle toggle must check tariff chargeBasis'
    );
    assert.ok(fareScreenSource.includes('aria-live="polite"'), 'FareScreen fare card must be aria-live');
  });

  await t.test('72-hour release hygiene: admin hidden, independent disclosure present, legal-orders pending', () => {
    const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf-8');
    const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf-8');
    const flagsSource = readFileSync(new URL('../src/services/featureFlags.js', import.meta.url), 'utf-8');
    const legalOrders = JSON.parse(
      readFileSync(new URL('../public/data/legal-orders.json', import.meta.url), 'utf-8')
    );

    assert.ok(/independent civic project/i.test(readme), 'README must disclose independent civic project');
    assert.ok(!readme.includes('Official fares under S.O. 126'), 'README must not overclaim official fares');
    assert.ok(
      appSource.includes('SAFAR is an independent civic project. It is not operated by the Government of Jammu and Kashmir.'),
      'Footer must carry independent civic project disclosure'
    );
    assert.ok(flagsSource.includes('adminReconciliation: false'), 'Admin reconciliation must be off by default');
    assert.ok(Array.isArray(legalOrders.orders) && legalOrders.orders.length >= 3, 'Legal-order register must list pending orders');
    for (const order of legalOrders.orders) {
      assert.equal(order.reviewStatus, 'pending', `${order.orderId} must remain pending until PDF review`);
    }
  });
});
