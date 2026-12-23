import { describe, expect, it } from 'vitest';
import type { QuestDef } from '../types';
import { pastSeason, season, untilTomorrow } from './season';

const days = ['12-23', '12-24', '12-25', '12-31', '01-01'];
const quests = days.map((day, order) => ({ id: `noel-${day}`, order, day }) as unknown as QuestDef);
const at = (y: number, m: number, d: number, h = 10) => season(new Date(y, m - 1, d, h), quests);

describe('rendez-vous de Noël', () => {
  it('s’annonce juste avant, puis disparaît après le 1er janvier', () => {
    expect(at(2026, 12, 10)).toBeNull();
    expect(at(2026, 12, 22)?.today).toBeUndefined();
    expect(at(2026, 12, 22)?.next?.quest.day).toBe('12-23');
    expect(at(2027, 1, 2)).toBeNull();
  });

  it('ouvre la mission du jour et garde les suivantes fermées', () => {
    const s = at(2026, 12, 25)!;
    expect(s.today?.quest.day).toBe('12-25');
    expect(s.days.map((d) => d.open)).toEqual([true, true, true, false, false]);
    expect(s.next?.quest.day).toBe('12-31');
  });

  it('passe le nouvel an : le 1er janvier, tout est ouvert', () => {
    const s = at(2027, 1, 1)!;
    expect(s.today?.quest.day).toBe('01-01');
    expect(s.days.every((d) => d.open)).toBe(true);
    expect(s.next).toBeUndefined();
    expect(at(2026, 12, 31)?.days[4].open).toBe(false);
  });

  it('se revit après le 1er janvier, toutes lanternes ouvertes', () => {
    const again = (y: number, m: number, d: number) => pastSeason(new Date(y, m - 1, d, 10), quests);
    expect(again(2027, 1, 1)).toBeNull();
    for (const s of [again(2027, 1, 2), again(2027, 8, 15), again(2027, 12, 19)]) {
      expect(s?.over).toBe(true);
      expect(s?.days.every((d) => d.open && !d.isToday)).toBe(true);
      expect(s?.next).toBeUndefined();
    }
    expect(again(2027, 12, 20)).toBeNull();
  });

  it('compte le temps jusqu’à minuit', () => {
    expect(untilTomorrow(new Date(2026, 11, 24, 22, 30))).toEqual({ hours: 1, minutes: 30 });
    expect(untilTomorrow(new Date(2026, 11, 24, 0, 0))).toEqual({ hours: 24, minutes: 0 });
    expect(untilTomorrow(new Date(2026, 11, 31, 23, 59))).toEqual({ hours: 0, minutes: 1 });
  });
});
