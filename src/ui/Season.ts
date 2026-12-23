import { DAILY_QUESTS } from '../content';
import { questText, t, typo } from '../core/i18n';
import { persist, save } from '../core/save';
import { now, pastSeason, season, untilTomorrow, type Season, type SeasonDay } from '../core/season';
import { audio } from '../core/audio';
import { speech } from '../core/speech';
import { $, announce, esc } from './dom';
import { renderIcon } from './illustrations';

type Play = (questId: string) => void;
type State = 'done' | 'today' | 'open' | 'locked';

let selected: string | null = null;
let reopened = false;
let ticking = 0;
let tick: () => void = () => {};
// Un téléphone en veille arrête les minuteurs : au réveil, on regarde si le jour a changé.
document.addEventListener('visibilitychange', () => tick());

const lantern = `<svg viewBox="0 0 60 88" aria-hidden="true"><path d="M30,0 V14" stroke="#0a5c33" stroke-width="4"/>
  <path d="M18,22 Q30,8 42,22 Z" fill="var(--frame-c)"/><rect class="glass" x="10" y="22" width="40" height="46" rx="10"/>
  <path d="M10,34 H50 M10,56 H50" stroke="var(--frame-c)" stroke-width="3" opacity="0.45"/>
  <rect x="7" y="18" width="46" height="8" rx="4" fill="var(--frame-c)"/><rect x="7" y="64" width="46" height="8" rx="4" fill="var(--frame-c)"/>
  <path d="M24,72 H36 L30,86 Z" fill="var(--frame-c)"/></svg>`;

const check = `<svg class="bulb-check" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#0a7a43" stroke="#fff" stroke-width="2"/><path d="M7,12.500 L10.500,16 L17,8.500" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const playSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8,5 L19,12 L8,19 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>';

const dayName = (d: SeasonDay) => t(`daily.day.${d.quest.day}`);

function stateOf(d: SeasonDay): State {
  if (save.quests[d.quest.id]?.done) return 'done';
  if (!d.open) return 'locked';
  return d.isToday ? 'today' : 'open';
}

function garland(s: Season, current: string | null, justLit = ''): string {
  const labels: Record<State, string> = { done: 'stateDone', today: 'stateToday', open: 'stateOpen', locked: 'stateLocked' };
  const bulb = (d: SeasonDay, i: number) => {
    const st = stateOf(d);
    const label = `${dayName(d)}, ${st === 'locked' ? '' : `${questText(d.quest.id).title}, `}${t(`daily.${labels[st]}`)}`;
    return `<button type="button" class="bulb ${st}${d.quest.id === justLit ? ' just-lit' : ''}" data-day="${d.quest.id}" style="--i:${i};--k:${i % 5}" aria-pressed="${d.quest.id === current}" aria-label="${esc(label)}">
      ${lantern}<b aria-hidden="true">${d.date.getDate()}</b>${st === 'done' ? check : ''}</button>`;
  };
  const swag = (from: number) =>
    `<div class="swag"><svg class="rope" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0,2 Q50,40 100,2"/><path d="M0,2 Q50,40 100,2"/></svg>${s.days
      .slice(from, from + 5)
      .map((d, i) => bulb(d, from + i))
      .join('')}</div>`;
  return `<div class="garland" role="group" aria-label="${esc(t('daily.garland'))}">${swag(0)}${swag(5)}</div>`;
}

function countdown(): string {
  const { hours, minutes } = untilTomorrow();
  return hours ? t('daily.countdown', { h: hours, m: minutes }) : t('daily.countdownMin', { m: minutes });
}

function tomorrow(s: Season): SeasonDay | undefined {
  const at = now();
  const next = new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1).getTime();
  return s.next?.date.getTime() === next ? s.next : undefined;
}

function comeBack(s: Season): string {
  const next = tomorrow(s);
  if (!next) return '';
  return `<div class="come-back"><h4>${esc(typo(t('daily.back')))}</h4><span class="tomorrow">${renderIcon('pic:nuit')}${renderIcon('pic:soleil')}</span>
    <p>${esc(typo(questText(next.quest.id).daily?.tease ?? ''))}</p>
    <p class="count" data-countdown>${esc(typo(countdown()))}</p></div>`;
}

/** `more` : ce que la carte réduite cache. */
function panel(s: Season, day: SeasonDay | undefined): { html: string; speech: string[]; more: string[] } {
  const listen = `<button type="button" class="btn btn-light btn-small" data-listen><span aria-hidden="true">🔊</span> <span class="listen-label">${esc(t('daily.listen'))}</span></button>`;
  const tease = tomorrow(s) ? [t('daily.back'), questText(tomorrow(s)!.quest.id).daily?.tease ?? ''] : [];
  if (!day) {
    const later = s.next && !tease.length ? [t('daily.locked', { date: dayName(s.next) })] : [];
    const note = later.map((x) => `<p class="season-note">${esc(typo(x))}</p>`).join('');
    return { html: `<p class="season-soon">${esc(typo(t('daily.soon')))}</p>${note}<div class="season-actions">${listen}</div>${comeBack(s)}`, speech: [t('daily.soon'), ...later], more: tease };
  }
  const st = stateOf(day);
  if (st === 'locked') {
    const message = t('daily.locked', { date: dayName(day) });
    const back = s.today ? `<button type="button" class="btn btn-primary" data-today>${esc(t('daily.toToday'))}</button>` : '';
    return { html: `<p class="season-soon">${esc(typo(message))}</p><div class="season-actions">${back}${listen}</div>`, speech: [message], more: [] };
  }
  const text = questText(day.quest.id);
  const started = (save.quests[day.quest.id]?.step ?? 0) > 0;
  const label = t(st === 'done' ? 'daily.replay' : started ? 'daily.continue' : 'daily.play');
  const finished = st === 'done' && day.isToday;
  const last = finished && !s.next;
  const learn = last ? t('daily.allDone') : (text.daily?.learn ?? '');
  const give = t('daily.give', { gift: text.daily?.gift ?? '' });
  return {
    html: `<div class="season-day${finished ? ' finished' : ''}">
      <button type="button" class="season-pic" data-play="${day.quest.id}" tabindex="-1" aria-hidden="true">${renderIcon(day.quest.icon)}<i>${playSvg}</i></button>
      <div class="season-info">
        <h4 class="season-title">${esc(typo(text.title))}</h4>
        <p class="season-learn">${esc(typo(learn))}</p>
        <p class="season-give">${renderIcon('pic:offrir')}<span>${esc(typo(give))}</span></p>
        <div class="season-actions">
          <button type="button" class="btn ${st === 'done' ? 'btn-light' : 'btn-primary btn-xl'}" data-play="${day.quest.id}">${esc(label)}</button>
          ${listen}
        </div>
      </div></div>${finished ? comeBack(s) : ''}`,
    speech: [text.title, learn],
    more: finished ? tease : [give],
  };
}

function levels(): string {
  const one = (level: 'petit' | 'grand') =>
    `<button type="button" class="level" data-level="${level}" aria-pressed="${save.settings.level === level}">${renderIcon(level === 'petit' ? 'pic:jouet' : 'pic:force')}<span><b>${esc(t(`daily.${level}`))}</b><small>${esc(t(`daily.${level}Help`))}</small></span></button>`;
  return `<div class="season-level" role="group" aria-labelledby="season-level-label"><p id="season-level-label">${esc(t('daily.levelLabel'))}</p><div>${one('petit')}${one('grand')}</div></div>`;
}

export function renderSeason(play: Play): void {
  const box = $('season-card');
  const s = season() ?? pastSeason();
  box.hidden = !s;
  window.clearInterval(ticking);
  tick = () => {};
  if (!s) return;
  box.classList.toggle('relive', !!s.over && !reopened);
  if (s.over && !reopened) {
    renderRelive(box, play);
    return;
  }

  const current = s.days.find((d) => d.quest.id === selected) ?? s.today ?? (s.over ? (s.days.find((d) => stateOf(d) !== 'done') ?? s.days[0]) : undefined);
  const missed = !s.over && s.days.some((d) => stateOf(d) === 'open');
  const heading = t(s.over ? 'daily.relive' : 'daily.heading');
  const view = panel(s, current);
  const message = (current && stateOf(current) !== 'locked' && questText(current.quest.id).daily?.card) || t('noel.text');
  const reduced = !s.over && save.settings.seasonReduced;
  box.classList.toggle('reduced', reduced);
  box.innerHTML = `
    <div class="season-top">
      <h3 id="season-heading" class="season-heading">${esc(heading)}</h3>
      <p class="season-dates">${esc(typo(current ? dayName(current) : t('daily.range')))}</p>
      ${garland(s, current?.quest.id ?? null)}
    </div>
    <div class="season-panel">
      <div id="season-view">${view.html}</div>
      <p class="season-text">${esc(typo(message))}</p>
      <div class="season-more">
        ${missed ? `<p class="season-note">${esc(typo(t('daily.missed')))}</p>` : ''}
        ${levels()}
      </div>
      <button type="button" class="season-toggle" aria-expanded="${!reduced}">${esc(t(reduced ? 'daily.open' : 'daily.reduce'))}</button>
    </div>`;

  box.querySelectorAll<HTMLButtonElement>('.bulb').forEach((b) =>
    b.addEventListener('click', () => {
      const day = s.days.find((d) => d.quest.id === b.dataset.day)!;
      const spoken = panel(s, day).speech;
      audio.unlock();
      audio.note(60 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][s.days.indexOf(day)], 0.6);
      selected = day.quest.id;
      renderSeason(play);
      box.querySelector<HTMLButtonElement>(`[data-day="${selected}"]`)?.focus({ preventScroll: true });
      speech.speak(spoken);
      if (stateOf(day) === 'locked') announce(spoken.join(' '));
    }),
  );
  box.querySelectorAll<HTMLElement>('[data-play]').forEach((b) => b.addEventListener('click', () => play(b.dataset.play!)));
  box.querySelector('[data-today]')?.addEventListener('click', () => {
    selected = null;
    renderSeason(play);
    box.querySelector<HTMLButtonElement>('.season-actions [data-play]')?.focus({ preventScroll: true });
  });
  const more = reduced ? [] : [...view.more, message, ...(missed ? [t('daily.missed')] : [])];
  box.querySelector('[data-listen]')?.addEventListener('click', () => speech.speak([heading, ...view.speech, ...more], { asked: true }));
  box.querySelectorAll<HTMLButtonElement>('.level').forEach((b) =>
    b.addEventListener('click', () => {
      save.settings.level = b.dataset.level as 'petit' | 'grand';
      persist();
      box.querySelectorAll('.level').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const message = t(save.settings.level === 'petit' ? 'daily.levelPetit' : 'daily.levelGrand');
      announce(message);
      speech.speak(message);
    }),
  );
  box.querySelector<HTMLButtonElement>('.season-toggle')!.addEventListener('click', () => {
    if (s.over) reopened = false;
    else save.settings.seasonReduced = !reduced;
    persist();
    renderSeason(play);
    box.querySelector<HTMLButtonElement>('.season-toggle, [data-relive]')!.focus({ preventScroll: true });
    announce(t(reduced ? 'daily.opened' : 'daily.reduced'));
  });
  keepTime(box, () => renderSeason(play));
}

function renderRelive(box: HTMLElement, play: Play): void {
  box.classList.remove('reduced');
  box.innerHTML = `
    <div class="season-top">
      <h3 id="season-heading" class="season-heading">${esc(t('daily.relive'))}</h3>
      <p class="relive-text">${esc(typo(t('daily.reliveText')))}</p>
      <div class="season-actions">
        <button type="button" class="btn btn-primary" data-relive>${esc(t('daily.reliveStart'))}</button>
        <button type="button" class="btn btn-light btn-small" data-listen><span aria-hidden="true">🔊</span> ${esc(t('daily.listen'))}</button>
      </div>
    </div>`;
  box.querySelector('[data-relive]')!.addEventListener('click', () => {
    reopened = true;
    renderSeason(play);
    box.querySelector<HTMLButtonElement>('.season-actions [data-play]')?.focus({ preventScroll: true });
    announce(t('daily.opened'));
  });
  box.querySelector('[data-listen]')!.addEventListener('click', () => speech.speak([t('daily.relive'), t('daily.reliveText')], { asked: true }));
  keepTime(box, () => renderSeason(play));
}

function keepTime(root: HTMLElement, onNewDay: () => void): void {
  window.clearInterval(ticking);
  const day = now().toDateString();
  tick = () => {
    if (now().toDateString() === day) {
      root.querySelectorAll('[data-countdown]').forEach((p) => (p.textContent = typo(countdown())));
      return;
    }
    selected = null;
    onNewDay();
  };
  ticking = window.setInterval(() => tick(), 20000);
}

export function renderDailyEnd(questId: string, play: Play): string[] {
  const box = $('end-daily');
  const s = season() ?? pastSeason();
  const day = s?.days.find((d) => d.quest.id === questId);
  box.hidden = !s || !day;
  if (!s || !day) return [];
  selected = null;
  const lit = t('daily.lit', { date: dayName(day) });
  const waiting = s.today && !day.isToday && stateOf(s.today) !== 'done' ? s.today : undefined;
  const next = tomorrow(s);
  const allDone = s.days.every((d) => stateOf(d) === 'done');
  const at = s.days.indexOf(day);
  const following = s.over ? [...s.days.slice(at + 1), ...s.days.slice(0, at)].find((d) => stateOf(d) !== 'done') : undefined;
  const go = waiting ?? following;
  const spoken = [lit];
  let body = '';
  if (s.over) reopened = true;
  if (go) {
    const call = t(waiting ? 'daily.todayWaits' : 'daily.nextMission');
    spoken.push(call);
    body = `<div class="come-back"><h4>${esc(typo(call))}</h4><p>${esc(typo(questText(go.quest.id).title))}</p><button type="button" class="btn btn-primary" data-play="${go.quest.id}">${esc(t('daily.play'))}</button></div>`;
  } else if (next) {
    spoken.push(t('daily.back'), questText(next.quest.id).daily?.tease ?? '');
    body = comeBack(s);
  } else if (!s.next) {
    const message = t(s.over ? 'daily.reliveDone' : allDone ? 'daily.allDone' : 'daily.happy');
    spoken.push(message);
    body = `<div class="come-back"><p>${esc(typo(message))}</p></div>`;
  }
  box.innerHTML = `<h3 class="daily-lit">${esc(typo(lit))}</h3>${garland(s, null, questId)}${body}`;
  box.querySelectorAll<HTMLButtonElement>('.bulb').forEach((b) => {
    b.disabled = true;
    b.removeAttribute('aria-pressed');
  });
  box.querySelector('[data-play]')?.addEventListener('click', (e) => play((e.currentTarget as HTMLElement).dataset.play!));
  keepTime(box, () => renderDailyEnd(questId, play));
  return spoken;
}

export function renderGifts(): void {
  const box = $('journal-gifts');
  const items = DAILY_QUESTS.flatMap((q) => {
    const gifts = Object.values(questText(q.id).prayers ?? {})[0]?.gifts ?? [];
    return (save.gifts[q.id] ?? []).filter((k) => gifts[k]).map((k) => gifts[k]);
  });
  box.hidden = !items.length;
  box.innerHTML = items.length
    ? `<h3 class="traits-heading">${esc(t('daily.gifts'))}</h3><ul class="gift-list">${items.map((g) => `<li>${renderIcon(g.icon)}<span>${esc(typo(g.text))}</span></li>`).join('')}</ul>`
    : '';
}
