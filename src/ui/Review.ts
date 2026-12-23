import type { GameStep, QuestDef, QuestText, StepDef } from '../types';
import { DAILY_QUESTS } from '../content';
import { LANGUAGES, currentLanguage, questText, t, typo } from '../core/i18n';
import { persist, save } from '../core/save';
import { speech } from '../core/speech';
import type { GameBoard } from './Games';
import { $, esc, showScreen } from './dom';
import { renderIcon } from './illustrations';

interface Hooks {
  games: GameBoard;
  start: (questId: string, step: number) => void;
  stop: () => void;
  language: (code: string) => Promise<void>;
}
type Verdict = { ok: boolean; note?: string };
interface Row {
  key: string;
  quest: QuestDef;
  step: StepDef;
  index: number;
}

const STORE = 'zion.validation';
const KINDS: Partial<Record<StepDef['type'], string>> = {
  search: 'Énigmes dans la ville',
  gather: 'Aller chercher',
  give: 'Le bon cadeau à la bonne personne',
  quiz: 'Questions',
  order: "Remettre dans l'ordre",
  pairs: 'Paires',
  melody: 'Cloches',
  pray: 'Prière et consécration',
};

const css = `
.rv { background: #14123a; color: #14123a; padding: 0 1rem 7rem; }
.rv > * { max-width: 54rem; margin-inline: auto; }
.rv-top { position: sticky; top: 0; z-index: 2; margin-inline: -1rem; max-width: none; padding: 0.8rem 1rem; background: #c8102e; color: #fff; }
.rv-top > div { max-width: 54rem; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 1.4rem; }
.rv-top h2 { margin: 0; font-size: clamp(1.6rem, 6vw, 2.3rem); font-style: italic; }
.rv-top output { font-weight: 700; font-size: 1.15rem; color: #ffe27a; }
.rv-help { color: #fff; font-size: 1.15rem; line-height: 1.5; margin: 1.2rem auto; }
.rv-set { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1.6rem; }
.rv button { font: inherit; font-weight: 700; font-size: 1.1rem; min-height: 48px; padding: 0.3rem 1.2rem; border-radius: 999px; border: 3px solid #14123a; background: #fff; color: #14123a; cursor: pointer; }
.rv button:focus-visible, .rv-back:focus-visible { outline: 4px solid #ffd54a; outline-offset: 3px; }
.rv .rv-play { background: #ffc21a; }
.rv-set button[aria-pressed='true'] { background: #2b3dd8; color: #fff; border-color: #fff; }
.rv-day { background: #fff; border-radius: 22px; margin-bottom: 1.4rem; overflow: hidden; }
.rv-day > header { display: flex; align-items: center; gap: 1rem; padding: 0.8rem 1.1rem; background: #2b3dd8; color: #fff; }
.rv-day > header .ill { flex: none; width: 5.4rem; height: 5.4rem; border-radius: 16px; object-fit: cover; }
.rv-day h3 { margin: 0; font-size: 1.5rem; line-height: 1.2; }
.rv-day h3 span { display: block; font-family: var(--font-body, inherit); font-size: 1.1rem; font-weight: 700; color: #ffe27a; }
.rv-row { padding: 1rem 1.1rem; border-top: 3px solid #dfe2ff; scroll-margin: 6rem; }
.rv-row.ok { background: #dff6e8; }
.rv-row.no { background: #ffe3e6; }
.rv-row h4 { margin: 0; font-size: 1.25rem; }
.rv-row p { margin: 0.2rem 0 0; font-size: 1.1rem; }
.rv-acts { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.8rem; }
.rv-row.ok [data-ok='1'] { background: #0a7a43; color: #fff; }
.rv-row.no [data-ok='0'] { background: #c8102e; color: #fff; }
.rv-row textarea { display: block; width: 100%; margin-top: 0.8rem; padding: 0.7rem; font: inherit; font-size: 1.1rem; border: 3px solid #c8102e; border-radius: 14px; color: #14123a; background: #fff; }
.rv-row summary { margin-top: 0.8rem; font-weight: 700; font-size: 1.1rem; cursor: pointer; color: #2b3dd8; min-height: 44px; display: flex; align-items: center; }
.rv-row dl { margin: 0; font-size: 1.1rem; line-height: 1.45; }
.rv-row dt { font-weight: 700; margin-top: 0.7rem; }
.rv-row dd { margin: 0; white-space: pre-line; }
.rv-back { position: fixed; left: 0; top: 47%; z-index: 9; min-height: 52px; padding: 0 1.1rem 0 0.8rem; border-radius: 0 999px 999px 0; border: 3px solid #fff; border-left: 0; background: #c8102e; color: #fff; font: inherit; font-weight: 700; font-size: 1.1rem; cursor: pointer; }
`;

const isGame = (s: StepDef): s is GameStep => 'game' in s;
const said = (text: QuestText, key?: string) => (key ? (text.dialogs[key] ?? []).map((l) => l.text).join('\n') : '');

function title(step: StepDef, text: QuestText): string {
  if (step.type === 'quiz') return text.quizzes![step.game].map((q) => q.question)[0];
  if (step.type === 'order') return text.orders![step.game].question;
  if (step.type === 'pairs') return text.pairs![step.game].question;
  if (step.type === 'melody') return text.melodies![step.game].question;
  if (step.type === 'pray') return text.prayers![step.game].ask;
  if (step.type === 'search' && !step.free) return text.riddles![step.finds[0]].clue;
  return text.objectives[step.id] ?? step.id;
}

function script(step: StepDef, text: QuestText): [string, string][] {
  const start: [string, string][] = step.startDialog ? [['Avant de commencer', said(text, step.startDialog)]] : [];
  switch (step.type) {
    case 'quiz':
      return text.quizzes![step.game].flatMap((q): [string, string][] => [
        [q.question, `Bonne réponse : ${q.choices[0].text}\nAutres réponses : ${q.choices.slice(1).map((c) => c.text).join(' / ')}`],
        ["Aide en cas d'erreur", q.hint],
        ['Félicitations', q.praise],
      ]);
    case 'order': {
      const o = text.orders![step.game];
      return [...start, ["Le bon ordre", o.items.map((x, i) => `${i + 1}. ${x.text}`).join('\n')], ["Aide en cas d'erreur", o.hint]];
    }
    case 'pairs':
      return text.pairs![step.game].items.map((x) => [x.name, x.text]);
    case 'melody':
      return [...start, ['Le chant', text.melodies![step.game].song]];
    case 'pray': {
      const p = text.prayers![step.game];
      return [['Pour commencer', p.intro], ['La prière à répéter', p.lines.join('\n')], [p.ask, p.gifts.map((g) => g.text).join('\n')], ...(p.months ? [['Les douze mois', p.months] as [string, string]] : [])];
    }
    case 'search':
      return [...start, ...step.finds.flatMap((id): [string, string][] => [[text.riddles![id].clue, `Aide : ${text.riddles![id].hint}`], ['Quand on a trouvé', said(text, step.foundDialogs?.[id])]])];
    case 'give':
      return [...start, ...Object.values(step.gifts).map((who): [string, string] => [said(text, step.needDialogs[who]), said(text, step.givenDialogs[who])])];
    case 'gather':
      return [...start, ...Object.values(step.pickupDialogs ?? {}).map((k): [string, string] => ['En chemin', said(text, k)]), ['À la fin', said(text, step.dialog)]];
    default:
      return [];
  }
}

const rows: Row[] = DAILY_QUESTS.flatMap((quest) =>
  quest.chapters.flatMap((c) => c.steps).map((step, index) => ({ key: `${quest.id}/${step.id}`, quest, step, index })),
).filter((r) => KINDS[r.step.type]);

export function openReview(hooks: Hooks): void {
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
  const box = Object.assign(document.createElement('section'), { id: 'screen-review', className: 'screen rv' });
  const back = Object.assign(document.createElement('button'), { className: 'rv-back', textContent: 'Liste', hidden: true });
  document.body.append(box, back);
  const verdicts: Record<string, Verdict> = JSON.parse(localStorage.getItem(STORE) ?? '{}');
  const store = () => localStorage.setItem(STORE, JSON.stringify(verdicts));

  const list = (key?: string) => {
    back.hidden = true;
    box.hidden = false;
    showScreen('screen-review');
    render();
    if (key) box.querySelector(`[data-row="${key}"]`)?.scrollIntoView({ block: 'center' });
  };
  let leave = () => {};
  back.addEventListener('click', () => leave());
  const menu = $('game-menu');
  menu.textContent = 'Liste';
  menu.classList.remove('btn-icon');
  menu.addEventListener('click', (e) => { e.stopImmediatePropagation(); leave(); }, true);

  const play = (r: Row) => {
    back.hidden = isGame(r.step);
    leave = () => {
      if (isGame(r.step)) hooks.games.close();
      else {
        hooks.stop();
        list(r.key);
      }
    };
    if (!isGame(r.step)) {
      box.hidden = true;
      hooks.start(r.quest.id, r.index);
      return;
    }
    hooks.games.calm = save.settings.reduceMotion;
    hooks.games.easy = save.settings.level === 'petit';
    void hooks.games.play(r.step, questText(r.quest.id), r.quest.id).then(() => list(r.key));
  };

  const row = (r: Row) => {
    const text = questText(r.quest.id);
    const v = verdicts[r.key];
    return `<article class="rv-row ${v ? (v.ok ? 'ok' : 'no') : ''}" data-row="${r.key}">
      <h4>${esc(KINDS[r.step.type]!)}</h4><p>${esc(typo(title(r.step, text)))}</p>
      <div class="rv-acts"><button class="rv-play" data-play="${r.key}">Jouer</button><button data-ok="1" aria-pressed="${v?.ok === true}">C'est bon</button><button data-ok="0" aria-pressed="${v?.ok === false}">À changer</button></div>
      ${v && !v.ok ? `<textarea rows="3" aria-label="Ce qu'il faut changer" placeholder="Que faut-il changer ?">${esc(v.note ?? '')}</textarea>` : ''}
      <details><summary>Lire tous les textes</summary><dl>${script(r.step, text).filter(([, b]) => b).map(([a, b]) => `<dt>${esc(typo(a))}</dt><dd>${esc(typo(b))}</dd>`).join('')}</dl></details>
    </article>`;
  };

  const count = () => {
    const ok = rows.filter((r) => verdicts[r.key]?.ok).length;
    const no = rows.filter((r) => verdicts[r.key]?.ok === false).length;
    return `${ok} sur ${rows.length} validés${no ? `, ${no} à changer` : ''}`;
  };

  function render(): void {
    const toggle = (group: string, value: string, label: string, on: boolean) => `<button data-set="${group}:${value}" aria-pressed="${on}">${esc(label)}</button>`;
    box.innerHTML = `<div class="rv-top"><div><h2 tabindex="-1">Valider les jeux de Noël</h2><output>${count()}</output></div></div>
      <p class="rv-help">${esc(typo('Lance chaque jeu, puis choisis « C\'est bon » ou « À changer ». Tes choix restent enregistrés ici. Rien n\'est envoyé, et les voix ne seront fabriquées qu\'après ton accord.'))}</p>
      <div class="rv-set">${LANGUAGES.map((l) => toggle('lang', l.code, l.label, l.code === currentLanguage().code)).join('')}
        ${(['petit', 'grand'] as const).map((l) => toggle('level', l, t(`daily.${l}`), save.settings.level === l)).join('')}</div>
      ${DAILY_QUESTS.map((q) => `<section class="rv-day"><header>${renderIcon(q.icon)}<h3>${esc(typo(questText(q.id).title))}<span>${esc(t(`daily.day.${q.day}`))}</span></h3></header>${rows.filter((r) => r.quest === q).map(row).join('')}</section>`).join('')}`;
  }

  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const [group, value] = (b.dataset.set ?? '').split(':');
    if (group === 'lang') return void hooks.language(value).then(render);
    if (group === 'level') {
      save.settings.level = value as 'petit' | 'grand';
      persist();
      return render();
    }
    const key = b.closest<HTMLElement>('[data-row]')!.dataset.row!;
    if (b.dataset.play) return play(rows.find((r) => r.key === key)!);
    const ok = b.dataset.ok === '1';
    if (verdicts[key]?.ok === ok) delete verdicts[key];
    else verdicts[key] = { ok, note: verdicts[key]?.note };
    store();
    const r = rows.find((x) => x.key === key)!;
    b.closest('[data-row]')!.outerHTML = row(r);
    box.querySelector('output')!.textContent = count();
    const again = box.querySelector(`[data-row="${key}"]`)!;
    (ok ? again.querySelector<HTMLElement>('[data-ok="1"]') : again.querySelector<HTMLElement>('textarea') ?? again.querySelector<HTMLElement>('[data-ok="0"]'))?.focus();
  });
  box.addEventListener('input', (e) => {
    const area = e.target as HTMLTextAreaElement;
    const key = area.closest<HTMLElement>('[data-row]')?.dataset.row;
    if (!key || !verdicts[key]) return;
    verdicts[key].note = area.value;
    store();
  });
  speech.cancel();
  $('screen-title').hidden = true;
  list();
}
