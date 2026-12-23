import type { QuestDef } from '../types';
import { DAILY_QUESTS } from '../content';

export interface SeasonDay {
  quest: QuestDef;
  date: Date;
  open: boolean;
  isToday: boolean;
}

export interface Season {
  days: SeasonDay[];
  today?: SeasonDay;
  next?: SeasonDay;
  over?: boolean;
}

/** Mettre à false pour retirer « Revivre le défi de Noël ». */
const RELIVE = true;
const TEASER_DAYS = 3;
const DAY = 24 * 3600 * 1000;
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** En développement, « ?jour=12-25 » permet d'essayer un autre jour. */
export function now(): Date {
  const real = new Date();
  if (import.meta.env.DEV && typeof location !== 'undefined') {
    const [m, d] = (new URLSearchParams(location.search).get('jour') ?? '').split('-').map(Number);
    if (m && d) return new Date(real.getFullYear() + (m === 1 ? 1 : 0), m - 1, d, real.getHours(), real.getMinutes());
  }
  return real;
}

function calendar(at: Date, quests: QuestDef[]): SeasonDay[] {
  const day0 = midnight(at);
  // Le rendez-vous passe le nouvel an : en janvier, il a commencé l'année d'avant.
  const year = at.getMonth() < 6 ? at.getFullYear() - 1 : at.getFullYear();
  return quests.map((quest): SeasonDay => {
    const [m, d] = quest.day!.split('-').map(Number);
    const date = new Date(m < 7 ? year + 1 : year, m - 1, d);
    return { quest, date, open: date <= day0, isToday: date.getTime() === day0.getTime() };
  });
}

export function season(at: Date = now(), quests: QuestDef[] = DAILY_QUESTS): Season | null {
  if (!quests.length) return null;
  const day0 = midnight(at);
  const days = calendar(at, quests);
  const first = days[0].date.getTime();
  const last = days[days.length - 1].date.getTime();
  if (day0.getTime() < first - TEASER_DAYS * DAY || day0.getTime() > last) return null;
  return { days, today: days.find((d) => d.isToday), next: days.find((d) => !d.open) };
}

export function pastSeason(at: Date = now(), quests: QuestDef[] = DAILY_QUESTS): Season | null {
  if (!RELIVE || !quests.length || season(at, quests)) return null;
  return { days: calendar(at, quests).map((d) => ({ ...d, open: true, isToday: false })), over: true };
}

export function untilTomorrow(at: Date = now()): { hours: number; minutes: number } {
  const tomorrow = new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1);
  const total = Math.max(1, Math.ceil((tomorrow.getTime() - at.getTime()) / 60000));
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}
