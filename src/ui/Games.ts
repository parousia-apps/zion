import type { GameStep, MelodyText, PrayerText, QuestText, QuizQuestion } from '../types';
import { DAILY_QUESTS } from '../content';
import { currentLanguage, questText, t, typo } from '../core/i18n';
import { persist, save } from '../core/save';
import { shuffle } from '../core/shuffle';
import { speech } from '../core/speech';
import { audio } from '../core/audio';
import { $, esc, kineticWords } from './dom';
import { renderIcon } from './illustrations';

/** Ni chronomètre ni échec, et ce qui est lu à voix haute s'éclaire : un enfant qui ne lit pas encore joue seul. */

const BELLS = ['#c8102e', '#ff7a1a', '#f2b705', '#0f9d58', '#2b3dd8', '#7c4dff', '#d6336c', '#0b7285'];

const candleSvg = `<svg viewBox="0 0 120 190" aria-hidden="true">
  <g class="flame"><path d="M60,12 C78,42 84,56 60,82 C36,56 42,42 60,12 Z" fill="#ff9d2e"/><path d="M60,34 C71,53 73,62 60,78 C47,62 49,53 60,34 Z" fill="#fff3c4"/></g>
  <path d="M60,80 L60,94" stroke="#14123a" stroke-width="4" stroke-linecap="round"/>
  <path d="M38,100 Q38,92 46,92 L74,92 Q82,92 82,100 L82,166 L38,166 Z" fill="#fffaf0"/>
  <path d="M38,100 Q38,92 46,92 L52,92 L52,118 Q52,126 46,126 Q42,126 42,132 L42,166 L38,166 Z" fill="#ffe3b0"/>
  <ellipse cx="60" cy="168" rx="46" ry="12" fill="#f2b705"/><ellipse cx="60" cy="164" rx="40" ry="8" fill="#ffd54a"/>
</svg>`;

const bellSvg = `<svg viewBox="0 0 80 92" aria-hidden="true">
  <path d="M40,4 a7,7 0 1 1 -0.1,0 Z" fill="none" stroke="#fff" stroke-width="4"/>
  <path d="M40,16 C60,16 64,34 65,54 C65.500,64 70,68 74,72 L6,72 C10,68 14.500,64 15,54 C16,34 20,16 40,16 Z" fill="var(--c)" stroke="#fff" stroke-width="3"/>
  <circle cx="40" cy="80" r="8" fill="#ffd54a" stroke="#fff" stroke-width="3"/>
</svg>`;

interface Timer {
  id: number;
  left: number;
  since: number;
  fn: () => void;
}

export class GameBoard {
  private readonly root = $('game');
  private readonly paper = $('game-paper');
  private readonly title = $('game-title');
  private readonly note = $('game-note');
  private readonly board = $('game-board');
  private readonly status = $('game-status');
  private readonly listen = $<HTMLButtonElement>('game-listen');
  private readonly next = $<HTMLButtonElement>('game-next');
  private readonly nextLabel = $('game-next-label');
  private readonly timers = new Set<Timer>();
  private paused = false;
  private asked = false;
  private resolve: (() => void) | null = null;
  private replay: () => void = () => {};
  private onNext: () => void = () => {};
  private onKey: (e: KeyboardEvent) => void = () => {};
  calm = false;
  easy = false;
  onQuiet: (on: boolean) => void = () => {};

  constructor() {
    this.listen.addEventListener('click', () => {
      this.asked = true;
      this.replay();
      this.asked = false;
    });
    this.next.addEventListener('click', () => this.onNext());
    this.root.addEventListener('keydown', (e) => this.onKey(e));
  }

  get open(): boolean {
    return !this.root.hidden;
  }

  play(step: GameStep, text: QuestText, questId: string): Promise<void> {
    this.root.hidden = false;
    this.paper.className = `game-paper ${step.type === 'pray' ? 'prayer' : 'page'}`;
    this.onKey = () => {};
    this.title.focus({ preventScroll: true });
    this.onQuiet(step.type === 'melody' || step.type === 'pray');
    const done = new Promise<void>((r) => (this.resolve = r));
    const key = step.game;
    if (step.type === 'quiz') this.quiz(text.quizzes![key]);
    if (step.type === 'order') this.order(text.orders![key]);
    if (step.type === 'pairs') this.pairs(text.pairs![key]);
    if (step.type === 'melody') this.melody(text.melodies![key]);
    if (step.type === 'pray') this.pray(text.prayers![key], questId);
    return done;
  }

  close(): void {
    this.timers.forEach((x) => window.clearTimeout(x.id));
    this.timers.clear();
    this.paused = false;
    speech.cancel();
    this.root.hidden = true;
    this.board.innerHTML = '';
    this.onQuiet(false);
    const r = this.resolve;
    this.resolve = null;
    r?.();
  }

  private head(title: string, note = ''): void {
    kineticWords(this.title, typo(title), this.calm);
    this.title.setAttribute('aria-label', title);
    this.note.textContent = typo(note);
    this.note.hidden = !note;
    this.status.textContent = '';
    this.next.hidden = true;
    this.root.scrollTop = 0;
  }

  private later(ms: number, fn: () => void): void {
    const timer: Timer = { id: 0, left: ms, since: 0, fn };
    this.timers.add(timer);
    if (!this.paused) this.run(timer);
  }

  private run(timer: Timer): void {
    timer.since = performance.now();
    timer.id = window.setTimeout(() => {
      this.timers.delete(timer);
      timer.fn();
    }, timer.left);
  }

  setPaused(paused: boolean): void {
    if (paused === this.paused || !this.open) return;
    this.paused = paused;
    this.timers.forEach((x) => {
      if (!paused) return this.run(x);
      window.clearTimeout(x.id);
      x.left = Math.max(0, x.left - (performance.now() - x.since));
    });
  }

  private say(parts: string | string[], opts: { onEnd?: () => void; onPart?: (i: number) => void } = {}): void {
    if (speech.enabled || this.asked) return speech.speak(parts, { ...opts, asked: this.asked });
    speech.cancel();
    if (opts.onEnd) this.later(1200, opts.onEnd); // voix coupée : on laisse le temps de lire
  }

  private tell(message: string | string[], onEnd?: () => void): void {
    this.status.textContent = typo([message].flat().join(' '));
    this.status.classList.remove('pop');
    void this.status.offsetWidth;
    this.status.classList.add('pop');
    this.say(message, { onEnd });
  }

  /** Certains navigateurs ne signalent pas la fin de la voix : on continue quand même après un délai. */
  private tellThen(message: string, fn: () => void): void {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      fn();
    };
    this.tell(message, go);
    this.later((3000 + message.length * 110) / speech.rate, go);
  }

  private proceed(fn: () => void, label = t('games.next')): void {
    this.nextLabel.textContent = label;
    this.next.hidden = false;
    this.next.disabled = false;
    this.next.classList.remove('ready');
    this.onNext = () => {
      this.next.classList.remove('ready');
      fn();
    };
    this.next.focus({ preventScroll: true });
    this.reveal(this.next);
  }

  private reveal(el?: HTMLElement): void {
    el?.scrollIntoView({ block: 'nearest', behavior: this.calm ? 'auto' : 'smooth' });
  }

  private ready = (): void => this.next.classList.add('ready');

  private shake(el: HTMLElement): void {
    audio.play('drum', 0, 0.25);
    if (this.calm) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  private quiz(all: QuizQuestion[]): void {
    const list = this.easy ? all.slice(0, 2) : all;
    const ask = (i: number): void => {
      const q = list[i];
      const choices = shuffle(q.choices.slice(0, this.easy ? 2 : 3).map((c, k) => ({ ...c, right: k === 0 })));
      this.head(q.question, t('games.question', { n: i + 1, total: list.length }));
      this.board.innerHTML = `<div class="choices">${choices
        .map((c, k) => `<button class="choice" style="--i:${k}"><span class="choice-pic">${renderIcon(c.icon)}</span><span class="choice-text">${esc(typo(c.text))}</span></button>`)
        .join('')}</div>`;
      const buttons = [...this.board.querySelectorAll<HTMLButtonElement>('.choice')];
      const mark = (at: number) => buttons.forEach((b, k) => b.classList.toggle('reading', k === at));
      this.replay = () => this.say([q.question, ...choices.map((c) => c.text)], { onPart: (p) => mark(p - 1), onEnd: () => mark(-1) });
      this.title.focus({ preventScroll: true });
      this.replay();
      buttons.forEach((b, k) =>
        b.addEventListener('click', () => {
          mark(-1);
          if (!choices[k].right) {
            b.disabled = true;
            buttons.find((x) => !x.disabled)?.focus({ preventScroll: true });
            this.shake(b);
            this.tell([t('games.wrong'), q.hint]);
            return;
          }
          audio.celebrate();
          b.classList.add('right');
          buttons.forEach((x) => (x.disabled = true));
          this.replay = () => this.say(q.praise);
          this.tell(q.praise, this.ready);
          this.proceed(() => (i + 1 < list.length ? ask(i + 1) : this.close()));
        }),
      );
    };
    ask(0);
  }

  private order(o: NonNullable<QuestText['orders']>[string]): void {
    const pictures = o.items[0].icon.startsWith('ill:');
    const placed = new Set<number>(this.easy ? o.items.map((_, i) => i).filter((i) => i % 2 === 1) : []);
    const help = t(pictures ? 'games.orderPictures' : 'games.orderWords');
    this.head(o.question, help);
    const inside = (i: number) => `${renderIcon(o.items[i].icon)}<span>${esc(typo(o.items[i].text))}</span>`;
    const pool = shuffle(o.items.map((_, i) => i).filter((i) => !placed.has(i)));
    this.board.innerHTML = `<ol class="slots ${pictures ? 'pictures' : 'words'}">${o.items
      .map((_, i) => `<li class="slot${placed.has(i) ? ' filled' : ''}"><b aria-hidden="true">${i + 1}</b>${placed.has(i) ? inside(i) : ''}</li>`)
      .join('')}</ol><div class="pool ${pictures ? 'pictures' : 'words'}">${pool
      .map((i, k) => `<button class="piece" data-i="${i}" style="--i:${k}">${inside(i)}</button>`)
      .join('')}</div>`;
    const slots = [...this.board.querySelectorAll<HTMLElement>('.slot')];
    const pieces = [...this.board.querySelectorAll<HTMLButtonElement>('.piece')];
    const wanted = () => o.items.findIndex((_, i) => !placed.has(i));
    let misses = 0;
    const point = () => slots.forEach((s, i) => s.classList.toggle('now', i === wanted()));
    point();
    this.replay = () => this.say([o.question, help]);
    this.replay();

    pieces.forEach((b) =>
      b.addEventListener('click', () => {
        const at = wanted();
        const i = Number(b.dataset.i);
        if (i !== at) {
          misses++;
          this.shake(b);
          if (misses >= 2) pieces.find((x) => Number(x.dataset.i) === at)?.classList.add('glow');
          this.tell([t('games.wrong'), o.hint]);
          return;
        }
        misses = 0;
        placed.add(at);
        pieces.forEach((x) => x.classList.remove('glow'));
        slots[at].innerHTML = `<b aria-hidden="true">${at + 1}</b>${inside(at)}`;
        slots[at].classList.add('filled');
        b.classList.add('used');
        b.disabled = true;
        audio.note(67 + Math.round((at * 12) / Math.max(1, o.items.length - 1)), 0.6);
        point();
        if (wanted() >= 0) {
          this.say(o.items[at].text);
          pieces.find((x) => !x.disabled)?.focus({ preventScroll: true });
          return;
        }
        audio.celebrate();
        this.board.querySelector<HTMLElement>('.pool')!.hidden = true;
        this.board.querySelector('.slots')!.classList.add('told');
        this.note.hidden = true;
        this.status.textContent = t('games.orderDone');
        const texts = pictures ? o.items.map((x) => x.text) : [o.items.map((x) => x.text).join(' ')];
        const light = (p: number) => slots.forEach((s, k) => s.classList.toggle('reading', pictures ? k === p : p === 0));
        this.replay = () => this.say(texts, { onPart: light, onEnd: () => (light(-1), this.ready()) });
        this.later(500, () => this.replay());
        this.proceed(() => this.close());
      }),
    );
  }

  private pairs(p: NonNullable<QuestText['pairs']>[string]): void {
    const items = this.easy ? p.items.slice(0, 4) : p.items;
    const cards = shuffle(items.flatMap((_, k) => [k, k]));
    const help = t('games.pairsHelp');
    this.head(p.question, help);
    this.board.innerHTML = `<div class="pairs">${cards
      .map(
        (k, n) => `<button class="pair" style="--i:${n}"><span class="pair-in"><span class="pair-back">${renderIcon('pic:etoile')}</span>
        <span class="pair-front">${renderIcon(items[k].icon)}<b>${esc(items[k].name)}</b></span></span></button>`,
      )
      .join('')}</div>`;
    const els = [...this.board.querySelectorAll<HTMLButtonElement>('.pair')];
    const hide = (n: number) => {
      els[n].classList.remove('up');
      els[n].setAttribute('aria-label', t('games.card', { n: n + 1 }));
    };
    const reveal = (n: number) => {
      els[n].classList.add('up');
      els[n].setAttribute('aria-label', `${n + 1} : ${items[cards[n]].name}`);
    };
    const found = new Set<number>();
    let up: number[] = [];
    let locked = false;
    let misses = 0;
    els.forEach((_, n) => hide(n));
    const peek = (ms: number) => {
      locked = true;
      els.forEach((_, n) => reveal(n));
      this.later(ms, () => {
        els.forEach((_, n) => found.has(cards[n]) || hide(n));
        up = [];
        locked = false;
      });
    };
    this.replay = () => this.say([p.question, help]);
    this.replay();
    if (this.easy) this.later(600, () => peek(3200));

    els.forEach((el, n) =>
      el.addEventListener('click', () => {
        const k = cards[n];
        if (locked || found.has(k) || up.includes(n)) return;
        reveal(n);
        audio.play('ping', 0, 0.4);
        up.push(n);
        if (up.length < 2) return this.say(items[k].name);
        const [a, b] = up;
        up = [];
        if (cards[a] === cards[b]) {
          found.add(k);
          [a, b].forEach((x) => els[x].classList.add('match'));
          audio.play('chime');
          const last = found.size === items.length;
          this.tell(items[k].text, last ? this.ready : undefined);
          if (last) {
            audio.celebrate();
            this.replay = () => this.say(t('games.pairsDone'));
            this.proceed(() => this.close());
          }
          return;
        }
        locked = true;
        misses++;
        this.say(items[k].name);
        this.later(1300, () => {
          if (misses % 6 === 0) {
            this.tell(t('games.pairsPeek'));
            peek(2200);
            return;
          }
          hide(a);
          hide(b);
          locked = false;
        });
      }),
    );
  }

  private melody(m: MelodyText): void {
    const rounds = this.easy ? m.rounds.slice(0, 2) : m.rounds;
    this.head(m.question);
    this.board.innerHTML = `<div class="bells" style="--n:${m.notes.length}">${m.notes
      .map((_, i) => `<button class="bell" style="--c:${BELLS[i]};--i:${i}" aria-label="${esc(t('games.bell', { n: i + 1 }))}">${bellSvg}<b aria-hidden="true">${i + 1}</b></button>`)
      .join('')}</div><p class="rounds" aria-hidden="true">${rounds.map(() => '<i></i>').join('')}</p>`;
    const els = [...this.board.querySelectorAll<HTMLButtonElement>('.bell')];
    const dots = [...this.board.querySelectorAll<HTMLElement>('.rounds i')];
    let round = 0;
    let at = 0;
    let misses = 0;
    let locked = true;
    const ring = (i: number) => {
      audio.note(m.notes[i]);
      els[i].classList.remove('ring');
      void els[i].offsetWidth;
      els[i].classList.add('ring');
      this.later(420, () => els[i].classList.remove('ring'));
    };
    const assist = () => els.forEach((e, i) => e.classList.toggle('glow', misses >= 2 && !locked && i === rounds[round]?.[at]));
    const perform = (seq: number[], then: () => void) => {
      seq.forEach((i, k) => this.later(500 + k * 560, () => ring(i)));
      this.later(500 + seq.length * 560 + 250, then);
    };
    const demo = () => {
      locked = true;
      at = 0;
      assist();
      els.forEach((e) => e.classList.add('wait'));
      this.status.innerHTML = `${esc(typo(t('games.melodyListen')))}<span class="sr-only"> ${rounds[round].map((i) => i + 1).join(', ')}</span>`;
      perform(rounds[round], () => {
        locked = false;
        els.forEach((e) => e.classList.remove('wait'));
        assist();
        this.tell(t('games.melodyTurn'));
      });
    };
    const press = (i: number) => {
      if (locked) return;
      ring(i);
      if (rounds[round][at] !== i) {
        misses++;
        locked = true;
        this.shake(els[i]);
        this.tellThen(t('games.melodyWrong'), () => this.later(300, demo));
        return;
      }
      at++;
      assist();
      if (at < rounds[round].length) return;
      dots[round].classList.add('on');
      round++;
      misses = 0;
      locked = true;
      assist();
      if (round < rounds.length) {
        this.later(700, () => this.tellThen(t('games.melodyGood'), () => this.later(200, demo)));
        return;
      }
      this.later(700, () => {
        audio.celebrate();
        const bravo = t('games.melodyDone', { song: m.song });
        this.tell(bravo, () => perform(m.finale, this.ready));
        this.replay = () => perform(m.finale, this.ready);
        this.proceed(() => this.close());
      });
    };
    els.forEach((e, i) => e.addEventListener('click', () => press(i)));
    this.onKey = (e) => {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < els.length) press(i);
    };
    this.replay = () => {
      if (!locked) demo();
    };
    this.tellThen(m.question, demo);
    this.status.textContent = '';
  }

  private pray(p: PrayerText, questId: string): void {
    this.head(t('games.prayTitle'));
    this.board.innerHTML = `<div class="candle">${candleSvg}</div><p class="pray-text" id="pray-text" aria-live="polite"></p><div id="pray-extra" class="pray-extra"></div>`;
    const text = $('pray-text');
    const extra = $('pray-extra');
    const show = (message: string, hint = '') => {
      kineticWords(text, typo(message), this.calm);
      extra.innerHTML = '';
      this.status.textContent = typo(hint);
      this.root.scrollTop = 0;
      this.replay = () => this.say(message, { onEnd: this.ready });
      this.replay();
    };

    const line = (i: number): void => {
      show(p.lines[i], t('games.prayRepeat'));
      this.paper.style.setProperty('--glow', String((i + 1) / p.lines.length));
      this.proceed(() => (i + 1 < p.lines.length ? line(i + 1) : offer()), t('games.praySaid'));
    };

    const offer = (): void => {
      show(p.ask);
      const before = this.giftsBefore(questId);
      extra.innerHTML =
        (before.length ? `<div class="pray-before"><p>${esc(typo(t('games.prayBefore')))}</p><ul>${before.map((g) => `<li>${renderIcon(g.icon)}<span>${esc(typo(g.text))}</span></li>`).join('')}</ul></div>` : '') +
        `<div class="offers">${p.gifts.map((g, k) => `<button class="offer" aria-pressed="false" style="--i:${k}">${renderIcon(g.icon)}<span>${esc(typo(g.text))}</span></button>`).join('')}</div>`;
      const buttons = [...extra.querySelectorAll<HTMLButtonElement>('.offer')];
      const chosen = () => buttons.map((b, k) => (b.getAttribute('aria-pressed') === 'true' ? k : -1)).filter((k) => k >= 0);
      const mark = (at: number) => {
        buttons.forEach((b, k) => b.classList.toggle('reading', k === at));
        this.reveal(buttons[at]);
      };
      this.replay = () => this.say([p.ask, ...p.gifts.map((g) => g.text)], { onPart: (i) => mark(i - 1), onEnd: () => mark(-1) });
      this.replay();
      this.proceed(() => {
        save.gifts[questId] = chosen();
        persist();
        buttons.forEach((b) => (b.disabled = true));
        extra.classList.add('given');
        audio.play('chime');
        this.replay = () => this.say(t('games.prayGiven'));
        this.tell(t('games.prayGiven'), this.ready);
        this.proceed(() => {
          extra.classList.remove('given');
          if (p.months) year(p.months);
          else silence();
        });
      }, t('games.prayGive'));
      this.next.disabled = true;
      this.root.scrollTop = 0;
      buttons.forEach((b, k) =>
        b.addEventListener('click', () => {
          mark(-1);
          b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
          audio.play('ping', 0, 0.4);
          this.say(p.gifts[k].text);
          this.next.disabled = !chosen().length;
          this.next.classList.toggle('ready', chosen().length > 0);
          if (chosen().length) this.reveal(this.next);
        }),
      );
      buttons[0].focus({ preventScroll: true });
    };

    const year = (question: string): void => {
      show(question);
      this.next.hidden = true;
      const lang = currentLanguage().code;
      extra.innerHTML = `<div class="months">${Array.from({ length: 12 }, (_, i) => `<button class="month" aria-pressed="false" style="--i:${i}">${esc(new Date(2027, i, 1).toLocaleDateString(lang, { month: 'long' }))}</button>`).join('')}</div>`;
      const buttons = [...extra.querySelectorAll<HTMLButtonElement>('.month')];
      buttons[0].focus({ preventScroll: true });
      const scale = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];
      let lit = 0;
      buttons.forEach((b) =>
        b.addEventListener('click', () => {
          if (b.getAttribute('aria-pressed') === 'true') return;
          b.setAttribute('aria-pressed', 'true');
          audio.note(scale[lit++], 0.7);
          if (lit < 12) return;
          audio.celebrate();
          this.replay = () => this.say(t('games.prayYear'));
          this.tell(t('games.prayYear'), this.ready);
          this.proceed(silence);
        }),
      );
    };

    const silence = (): void => {
      show(t('games.praySilence'));
      this.paper.classList.add('quiet');
      this.proceed(() => {
        this.next.hidden = true;
        this.paper.classList.add('amen');
        audio.harp();
        kineticWords(text, t('games.prayAmen'), this.calm);
        this.status.textContent = '';
        this.later(this.calm ? 600 : 2200, () => this.close());
      }, t('games.prayAmen'));
      this.replay = () => this.say(t('games.praySilence'));
      this.replay();
      this.later(9000, this.ready);
    };

    show(p.intro);
    this.proceed(() => {
      this.paper.classList.add('lit');
      audio.play('bell');
      line(0);
    }, t('games.prayLight'));
  }

  private giftsBefore(questId: string): { icon: string; text: string }[] {
    const day = DAILY_QUESTS.find((q) => q.id === questId)?.day;
    if (day !== '12-31' && day !== '01-01') return [];
    return DAILY_QUESTS.filter((q) => q.id !== questId).flatMap((q) => {
      const gifts = Object.values(questText(q.id).prayers ?? {})[0]?.gifts ?? [];
      return (save.gifts[q.id] ?? []).map((k) => gifts[k]).filter(Boolean);
    });
  }
}
