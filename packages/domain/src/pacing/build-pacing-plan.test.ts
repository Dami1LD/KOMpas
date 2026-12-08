import { describe, expect, test } from 'vitest';
import { buildPacingPlan } from './build-pacing-plan';
import { InvalidChunkSizeError, InvalidTargetTimeError } from './errors';
import type { Profile } from './types';

const ramp = (total: number, gradePct: number, step = 10): Profile => {
  const distance = Array.from({ length: Math.floor(total / step) + 1 }, (_, i) => i * step);
  if (distance.at(-1) !== total) distance.push(total);
  return { distance, altitude: distance.map((d) => 100 + (d * gradePct) / 100) };
};

const sum = (values: number[]) => values.reduce((s, v) => s + v, 0);

describe('buildPacingPlan — postconditions', () => {
  test.each([
    [1000, 0, 300],
    [2500, 4, 900],
    [1234.5, -6, 421.7],
    [10_000, 2, 3600],
  ])('Σ targetTime = cible (distance %f, pente %f %%, cible %f s)', (total, grade, target) => {
    const profile = ramp(total, grade);

    const plan = buildPacingPlan(profile, target);

    expect(sum(plan.map((c) => c.targetTimeInSec))).toBeCloseTo(target, 0);
    expect(Math.abs(sum(plan.map((c) => c.targetTimeInSec)) - target)).toBeLessThan(0.5);
  });

  test('dernier cumTargetTime = cible', () => {
    const profile = ramp(3000, 3);

    const plan = buildPacingPlan(profile, 1000);

    expect(plan.at(-1)!.cumTargetTimeInSec).toBeCloseTo(1000, 6);
  });

  test('cumTargetTime croissant et égal à la somme partielle', () => {
    const profile = ramp(2000, 5);

    const plan = buildPacingPlan(profile, 700);

    let running = 0;
    for (const chunk of plan) {
      running += chunk.targetTimeInSec;
      expect(chunk.cumTargetTimeInSec).toBeCloseTo(running, 6);
    }
  });

  test('tronçons contigus de 0 à la distance totale', () => {
    const profile = ramp(950, 2);

    const plan = buildPacingPlan(profile, 300);

    expect(plan[0].fromInMeter).toBe(0);
    expect(plan.at(-1)!.toInMeters).toBe(950);
    for (let i = 1; i < plan.length; i++) {
      expect(plan[i].fromInMeter).toBe(plan[i - 1].toInMeters);
    }
  });

  test('allure = temps / distance en s/km', () => {
    const profile = ramp(1050, 3);

    const plan = buildPacingPlan(profile, 400);

    for (const chunk of plan) {
      const km = (chunk.toInMeters - chunk.fromInMeter) / 1000;
      expect(chunk.targetPaceInSecPerKm).toBeCloseTo(chunk.targetTimeInSec / km, 6);
    }
  });

  test('temps cibles tous strictement positifs', () => {
    const profile = ramp(1500, -8);

    const plan = buildPacingPlan(profile, 500);

    plan.forEach((c) => expect(c.targetTimeInSec).toBeGreaterThan(0));
  });
});

describe('buildPacingPlan — allure', () => {
  test('sur un plat, allure identique partout', () => {
    const profile = ramp(2000, 0);

    const plan = buildPacingPlan(profile, 600);

    const expectedPace = 600 / 2;
    plan.forEach((c) => expect(c.targetPaceInSecPerKm).toBeCloseTo(expectedPace, 6));
  });

  test('sur un plat, tronçon final court : même allure', () => {
    const profile = ramp(1250, 0);

    const plan = buildPacingPlan(profile, 500);

    plan.forEach((c) => expect(c.targetPaceInSecPerKm).toBeCloseTo(400, 6));
  });

  test('une montée est plus lente qu’une descente de même pente', () => {
    const climb = buildPacingPlan(ramp(2000, 5), 600);
    const descent = buildPacingPlan(ramp(2000, -5), 600);

    const climbPace = climb[5].targetPaceInSecPerKm;
    const descentPace = descent[5].targetPaceInSecPerKm;

    expect(climbPace).toBeGreaterThan(descentPace);
  });

  test('profil montée puis descente : montée plus lente que le plat, au sein d’un même plan', () => {
    const profile: Profile = {
      distance: [0, 1000, 2000, 3000],
      altitude: [100, 150, 150, 100],
    };

    const plan = buildPacingPlan(profile, 1200);

    const up = plan[2].targetPaceInSecPerKm;
    const flat = plan[12].targetPaceInSecPerKm;
    const down = plan[25].targetPaceInSecPerKm;
    expect(up).toBeGreaterThan(flat);
    expect(down).toBeLessThan(flat);
  });

  test('plus la pente monte, plus l’allure ralentit', () => {
    const gentle = buildPacingPlan({ distance: [0, 1000, 2000], altitude: [100, 120, 120] }, 600);
    const steep = buildPacingPlan({ distance: [0, 1000, 2000], altitude: [100, 200, 200] }, 600);

    expect(steep[3].targetPaceInSecPerKm).toBeGreaterThan(gentle[3].targetPaceInSecPerKm);
  });

  test('temps cible doublé : tous les temps doublés', () => {
    const profile = ramp(1500, 3);

    const single = buildPacingPlan(profile, 400);
    const double = buildPacingPlan(profile, 800);

    single.forEach((c, i) =>
      expect(double[i].targetTimeInSec).toBeCloseTo(2 * c.targetTimeInSec, 6),
    );
  });
});

describe('buildPacingPlan — paramètres', () => {
  test('chunkM personnalisé : tronçons de cette taille', () => {
    const profile = ramp(1000, 1);

    const plan = buildPacingPlan(profile, 300, 200);

    expect(plan).toHaveLength(5);
    expect(plan[0].toInMeters).toBe(200);
  });

  test('chunkM invalide : erreur de taille de tronçon', () => {
    const profile = ramp(1000, 1);

    const act = () => buildPacingPlan(profile, 300, 10);

    expect(act).toThrow(InvalidChunkSizeError);
  });

  test.each([0, -10])('temps cible %f : rejeté', (target) => {
    const profile = ramp(1000, 1);

    const act = () => buildPacingPlan(profile, target);

    expect(act).toThrow(InvalidTargetTimeError);
  });

  test('ne modifie pas le profil reçu', () => {
    const profile = ramp(1000, 4);
    const copy = structuredClone(profile);

    buildPacingPlan(profile, 300);

    expect(profile).toEqual(copy);
  });
});
