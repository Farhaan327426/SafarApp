import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  corridors,
  getStageDistance,
  getStageFare,
  searchCorridors
} from '../src/data/corridors.js';
import { buildReferenceSlipPayload, SLIP_TITLE } from '../src/services/referenceSlip.js';

const canonicalCorridors = JSON.parse(
  readFileSync(new URL('../public/data/corridors.json', import.meta.url), 'utf-8')
);

test('Corridors Single Source of Truth & Data Integrity', async (t) => {
  await t.test('No duplicate src/data/corridors.json file exists', () => {
    const duplicatePath = new URL('../src/data/corridors.json', import.meta.url);
    assert.equal(existsSync(duplicatePath), false, 'Duplicate src/data/corridors.json must be removed');
    assert.deepStrictEqual(corridors, canonicalCorridors);
  });

  await t.test('All 8 priority corridors are defined', () => {
    assert.equal(canonicalCorridors.length, 8);
    const expectedIds = [
      'JK-SRI-01',
      'JK-SRI-02',
      'JK-SRI-03',
      'JK-JAM-01',
      'JK-JAM-02',
      'JK-KMR-01',
      'JK-NKA-01',
      'JK-NKA-02'
    ];
    assert.deepStrictEqual(
      canonicalCorridors.map((c) => c.id),
      expectedIds
    );
  });

  await t.test('Every corridor complies with provenance schema and carries no unsourced statutoryFare', () => {
    const validDivisions = ['Kashmir', 'Jammu', 'both'];
    const validTariffTerrains = ['kashmir-plain', 'kashmir-hill', 'jammu-plain', 'jammu-hill'];

    for (const c of canonicalCorridors) {
      assert.ok(typeof c.id === 'string' && c.id.startsWith('JK-'), `Invalid corridor id ${c.id}`);
      assert.ok(typeof c.name === 'string' && c.name.length > 0, `Invalid name in ${c.id}`);
      assert.ok(typeof c.origin === 'string' && c.origin.length > 0, `Invalid origin in ${c.id}`);
      assert.ok(typeof c.destination === 'string' && c.destination.length > 0, `Invalid destination in ${c.id}`);
      assert.ok(validDivisions.includes(c.division), `Invalid division in ${c.id}`);
      assert.ok(validTariffTerrains.includes(c.tariffTerrain), `Invalid tariffTerrain in ${c.id}`);
      assert.ok(typeof c.roadNetworkDistance === 'number' && c.roadNetworkDistance > 0);
      assert.ok(typeof c.distanceSource === 'string' && c.distanceSource.length > 0, `Missing distanceSource in ${c.id}`);
      assert.equal(typeof c.verified, 'boolean', `Missing verified flag in ${c.id}`);
      assert.ok(Array.isArray(c.stages) && c.stages.length >= 2, `Corridor ${c.id} must have at least 2 stages`);

      let lastKm = -1;
      for (let i = 0; i < c.stages.length; i++) {
        const stage = c.stages[i];
        assert.ok(typeof stage.stopId === 'string' && stage.stopId.length > 0);
        assert.ok(typeof stage.stopName === 'string' && stage.stopName.length > 0);
        assert.ok(typeof stage.kmFromSource === 'number');
        assert.equal(
          stage.statutoryFare,
          undefined,
          `Unsourced statutoryFare must not be hardcoded on ${c.id}/${stage.stopId}`
        );

        if (i === 0) {
          assert.equal(stage.kmFromSource, 0, `First stage of ${c.id} must be km 0`);
        } else {
          assert.ok(stage.kmFromSource > lastKm, `Stage ${stage.stopName} in ${c.id} must have km > previous`);
        }
        lastKm = stage.kmFromSource;
      }

      assert.equal(
        lastKm,
        c.roadNetworkDistance,
        `Final stage km must match roadNetworkDistance on ${c.id}`
      );
    }
  });

  await t.test('getStageDistance computes bidirectional distance deltas accurately', () => {
    assert.equal(getStageDistance('JK-SRI-01', 's1', 's3'), 11.5);
    assert.equal(getStageDistance('JK-SRI-01', 's2', 's3'), 8.3);
    assert.equal(getStageDistance('JK-SRI-01', 's3', 's2'), 8.3);
    assert.equal(getStageDistance('JK-SRI-01', 's2'), 3.2);
    assert.equal(getStageDistance('JK-INVALID', 's1', 's2'), null);
    assert.equal(getStageDistance('JK-SRI-01', 's999', 's2'), null);
  });

  await t.test('getStageFare fails closed when corridor is unverified', () => {
    assert.equal(getStageFare('JK-SRI-01', 's1', 's3'), null);
    assert.equal(getStageFare('JK-SRI-01', 's2'), null);
    assert.equal(getStageFare('JK-INVALID', 's1', 's2'), null);
  });

  await t.test('searchCorridors filters accurately', () => {
    const hazratbalSearch = searchCorridors('Hazratbal');
    assert.ok(hazratbalSearch.length >= 1);
    assert.equal(hazratbalSearch[0].id, 'JK-SRI-01');

    const katraSearch = searchCorridors('Katra');
    assert.ok(katraSearch.some((c) => c.id === 'JK-JAM-01'));
  });

  await t.test('QR reference slip payload v2 has locked key ordering and non-ticket marker', () => {
    const jsonString = buildReferenceSlipPayload({
      origin: 'Lal Chowk',
      destination: 'Hazratbal',
      vehicle: 'Matador',
      passengers: 2,
      baseFare: null,
      totalFare: null,
      timestamp: 1757157600000
    });
    const parsed = JSON.parse(jsonString);
    assert.deepStrictEqual(Object.keys(parsed), [
      'v',
      'type',
      'notATicket',
      'disclaimer',
      'o',
      'd',
      'veh',
      'pax',
      'fare',
      'seat',
      'ts',
      'src'
    ]);
    assert.equal(parsed.notATicket, true);
    assert.equal(parsed.disclaimer, SLIP_TITLE);
    assert.ok(Buffer.from(jsonString).toString('base64').length > 0);
  });
});
