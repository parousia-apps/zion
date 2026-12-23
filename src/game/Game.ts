import * as THREE from 'three';
import type { DialogLine, QuestDef, QuestText, SoundName } from '../types';
import { QuestRunner, TRAIT_KEY, gameKey, scrollKey, type RunnerAction } from '../quest/QuestRunner';
import { DAILY_QUESTS, getWorld } from '../content';
import { questText, t, typo, worldText } from '../core/i18n';
import { audio } from '../core/audio';
import { music } from '../core/music';
import { speech } from '../core/speech';
import { persist, save } from '../core/save';
import { season } from '../core/season';
import type { Settings } from '../core/settings';
import { $, announce, fadeThrough } from '../ui/dom';
import type { Hud } from '../ui/Hud';
import type { DialogBox } from '../ui/DialogBox';
import type { ScrollView, TraitCard } from '../ui/Overlays';
import type { GameBoard } from '../ui/Games';
import type { Engine } from './Engine';
import { Effects } from './Effects';
import { Input } from './Input';
import { Player } from './Player';
import { World, type EntityState } from './World';
import { preload } from './assets';
import { markerHeight } from './models';
import { findPath } from './pathfind';

/**
 * Une partie en cours (une quête).
 *
 * Game est le « chef d'orchestre » : il transmet les événements du joueur
 * au QuestRunner (la logique) et exécute les actions qu'il renvoie sur le
 * World (la 3D) et l'interface (le HTML).
 *
 * Toutes les actions passent par une file (this.seq) : un dialogue doit être
 * fini avant que l'étape suivante ne s'affiche, un changement de monde doit
 * être fini avant d'y faire apparaître quelqu'un, etc.
 */

export interface GameUI {
  hud: Hud;
  dialog: DialogBox;
  scroll: ScrollView;
  trait: TraitCard;
  games: GameBoard;
}

export interface GameCallbacks {
  onComplete: () => void;
  onMenu: () => void;
}

interface Target {
  pos: THREE.Vector3;
  /** Distance à laquelle on considère être arrivé. */
  stop: number;
  name: string;
  entity?: EntityState;
  zone?: string;
}

/** Caméra : position par rapport au joueur, et distance à laquelle elle regarde devant lui. */
const CAMERA_LANDSCAPE = { offset: new THREE.Vector3(0, 9, 10.5), ahead: 1, talk: -0.4 };
// En portrait (téléphone), l'écran est haut et étroit : on monte la caméra et on
// regarde plus loin devant, pour que le joueur soit dans le tiers bas de l'écran.
const CAMERA_PORTRAIT = { offset: new THREE.Vector3(0, 14, 10), ahead: 5, talk: 1.2 };

export class Game {
  private readonly runner: QuestRunner;
  private readonly text: QuestText;
  private readonly input: Input;
  private readonly unsubscribe: () => void;
  private world: World | null = null;
  private player: Player | null = null;
  private effects: Effects | null = null;
  private worldId = '';
  private names: Record<string, string> = {};
  private colors: Record<string, string> = {};

  private seq: Promise<void> = Promise.resolve();
  private pending = 0;
  private disposed = false;
  private paused = false;

  /** Marche automatique : vers un point touché, ou vers l'objectif (guide). */
  private walkTo: Target | null = null;
  private guiding = false;
  private guideMode = false;
  private autoActTimer = -1;
  private path: { x: number; z: number }[] | null = null;
  private pathGoal = { x: Infinity, z: Infinity };
  private arrowOn = false;
  private arrowTimer = 0;
  private arrowTo: { x: number; z: number } | null = null;
  private lostTimer = 0;
  private lostHints = 0;
  private stuck = { best: Infinity, timer: 0, detour: 0, side: 1, sideUntil: 0 };
  private nearest: EntityState | null = null;
  private beaconTimer = 1.5;
  private objectivePending = false;
  private objectiveSpeech = '';
  private help = 0;
  private misses = 0;
  private guidePaused = false;
  private heat = -1;
  private heatTimer = 0;
  private lastStar: string | null = null;
  private ahead = 0;
  private fountainAt: THREE.Vector3 | null = null;
  private readonly raycaster = new THREE.Raycaster();
  private readonly groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  constructor(
    private readonly engine: Engine,
    private readonly ui: GameUI,
    private readonly def: QuestDef,
    startStep: number,
    private readonly settings: Settings,
    private readonly cb: GameCallbacks,
  ) {
    this.text = questText(def.id);
    this.runner = new QuestRunner(def, startStep);
    this.input = new Input(engine.renderer.domElement, $('joystick'), {
      action: () => this.onAction(),
      where: () => this.describeWhere(),
      guide: () => this.toggleGuide(),
      menu: () => this.cb.onMenu(),
      tap: (x, y) => this.onTap(x, y),
    });
    this.unsubscribe = engine.onUpdate((dt, time) => this.update(dt, time));
    if (import.meta.env.DEV) (window as unknown as { __zion: Game }).__zion = this;
  }

  get calm(): boolean {
    return this.settings.reduceMotion;
  }

  /** Ombres portées réelles, sauf en mode économie. */
  get shadows(): boolean {
    return !this.settings.lowQuality;
  }

  start(): void {
    this.ui.hud.reset();
    this.ui.hud.captionsOn = this.settings.captions;
    this.handle(this.runner.start());
    this.engine.start();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.input.enabled = !paused;
    this.ui.games.setPaused(paused);
    if (paused) this.stopWalking();
  }

  /** Bouton d'action (clavier, bouton à l'écran, ou touche Entrée). */
  onAction(): void {
    if (this.paused || this.disposed) return;
    this.autoActTimer = -1;
    if (this.ui.dialog.open) {
      this.ui.dialog.advance();
      return;
    }
    if (this.uiBusy || !this.nearest) return;
    const id = this.nearest.def.id;
    const decoy = this.runner.step.type === 'search' && this.nearest.def.model !== 'spot' && !this.runner.wanted().includes(id);
    const actions = decoy ? [] : this.runner.step.type === 'gather' ? this.runner.touch(id) : this.runner.act(id);
    if (actions.length) {
      this.stopWalking();
      this.handle(actions);
      return;
    }
    const idle = this.text.idle?.[id] ?? worldText(this.worldId).idle?.[id];
    if (idle) {
      this.stopWalking();
      this.enqueue(() => this.playLines(idle));
    }
  }

  toggleGuide(): void {
    if (this.paused || this.uiBusy) return;
    if (this.guideMode) {
      this.setGuideMode(false);
      return;
    }
    if (this.askHelp()) return;
    this.setGuideMode(true);
    if (!this.startGuiding(true)) {
      this.ui.hud.toast(t('where.none'));
      speech.speak(t('where.none'));
    }
    this.focusGame();
  }

  private get secret(): boolean {
    const s = this.runner.step;
    return (!!s.quiet || s.type === 'search' || s.type === 'give') && this.help < 2;
  }

  private askHelp(): boolean {
    if (!this.secret) return false;
    this.help++;
    this.lostTimer = 0;
    if (this.help >= 2) return false;
    this.say(this.hint(), 7000);
    this.focusGame();
    return true;
  }

  private hint(): string {
    const s = this.runner.step;
    if (s.type === 'give') return t(this.runner.following.length ? 'give.hintWho' : 'give.hintNeed');
    const id = s.type === 'search' ? (this.guideTarget()?.entity?.def.id ?? this.runner.wanted()[0]) : s.id;
    return this.text.riddles?.[id]?.hint ?? t('search.hint');
  }

  private say(message: string, ms?: number): void {
    this.ui.hud.toast(message, ms);
    speech.speak(message);
  }

  private setGuideMode(on: boolean): void {
    this.guideMode = on;
    this.autoActTimer = -1;
    if (!on) this.stopWalking();
    this.lostTimer = 0;
    this.ui.hud.setGuiding(on);
  }

  private startGuiding(say: boolean): boolean {
    const target = this.guideTarget();
    if (!target) return false;
    this.guiding = true;
    this.walkTo = target;
    this.resetStuck();
    if (say) {
      this.ui.hud.toast(t('where.guiding', { name: target.name }));
      speech.speak(t('where.guiding', { name: target.name }));
    }
    return true;
  }

  /** Décrit en mots où se trouve l'objectif (pour tous, et surtout sans la vue). */
  describeWhere(): void {
    if (this.paused || this.uiBusy || !this.player) return;
    if (this.askHelp()) return;
    const target = this.guideTarget();
    if (!target) {
      this.ui.hud.toast(t('where.none'));
      speech.speak(t('where.none'));
      return;
    }
    const dx = target.pos.x - this.player.position.x;
    const dz = target.pos.z - this.player.position.z;
    const dist = Math.hypot(dx, dz);
    let parts: string[];
    if (dist <= arrivedAt(target)) {
      parts = [t('where.here', { name: target.name })];
    } else {
      const distance = dist < 4 ? t('where.close') : dist < 12 ? t('where.near') : t('where.far');
      parts = [t('where.looking', { name: target.name }), t('where.direction', { distance, dir: t(`where.dirs.${screenDirection(dx, dz)}`) })];
      this.arrowOn = true;
      this.arrowTimer = 0;
    }
    this.ui.hud.toast(parts.join(' '), 5000);
    if (this.arrowOn && !this.guideMode) parts.push(t(matchMedia('(pointer: coarse)').matches ? 'where.followTouch' : 'where.followKeys'));
    speech.speak(parts);
    this.focusGame();
  }

  dispose(): void {
    this.disposed = true;
    this.unsubscribe();
    this.input.dispose();
    this.effects?.dispose();
    this.world?.dispose();
    audio.stopAll();
    speech.cancel();
    if (this.ui.dialog.open) this.ui.dialog.close();
    if (this.ui.scroll.open) this.ui.scroll.close();
    if (this.ui.trait.open) this.ui.trait.close();
    if (this.ui.games.open) this.ui.games.close();
    this.ui.hud.reset();
  }

  /* -------------------------------------------------- file d'actions */

  private get uiBusy(): boolean {
    return this.pending > 0 || this.ui.dialog.open || this.ui.scroll.open || this.ui.trait.open || this.ui.games.open;
  }

  private enqueue(fn: () => void | Promise<void>): void {
    this.pending++;
    this.seq = this.seq
      .then(async () => {
        if (!this.disposed) await fn();
      })
      .catch((err) => console.error('[Zion]', err))
      .finally(() => this.pending--);
  }

  private handle(actions: RunnerAction[]): void {
    for (const a of actions) this.enqueue(() => this.apply(a));
  }

  private async apply(a: RunnerAction): Promise<void> {
    const world = this.world;
    switch (a.kind) {
      case 'chapter':
        await this.loadChapter(a.index);
        return;
      case 'step':
        this.onStep();
        return;
      case 'show':
        world?.show(a.ids);
        return;
      case 'hide':
        world?.hide(a.ids);
        return;
      case 'move':
        world?.move(a.moves);
        return;
      case 'follow':
        audio.pickup();
        if (this.runner.step.type === 'give') {
          world?.carry(a.id);
          this.say(t('give.carry', { name: this.names[a.id] ?? a.id }));
          return;
        }
        world?.follow(a.id);
        this.ui.hud.toast(t('announce.follow', { name: this.names[a.id] ?? a.id }));
        return;
      case 'found':
        this.onFound(a.id);
        return;
      case 'miss': {
        this.misses++;
        audio.play('drum', 0, 0.3);
        if (this.misses > 1) this.help = Math.max(this.help, 1);
        const parts = this.misses > 1 ? [t('search.nothing'), this.hint()] : [t('search.nothing')];
        this.ui.hud.toast(parts.join(' '), 5000);
        speech.speak(parts);
        return;
      }
      case 'putback':
        world?.putBack(a.id);
        return;
      case 'given':
        this.quietAgain();
        if (this.player) world?.giveTo(a.id, a.to, this.player.position);
        audio.play('chime');
        return;
      case 'deliver':
        world?.deliver(a.id, a.zone);
        return;
      case 'progress':
        this.ui.hud.setCounter(a.done, a.total);
        if (a.done > 0) audio.play('chime', 0, 0.6);
        return;
      case 'dialog': {
        const lines = this.text.dialogs[a.key];
        if (lines) await this.playLines(this.inSeason(a.key, lines));
        this.handle(this.runner.done(a.key));
        return;
      }
      case 'scroll': {
        const scroll = this.text.scrolls?.[a.key];
        if (scroll) {
          this.ui.scroll.calm = this.calm;
          await this.ui.scroll.play(scroll);
          this.focusGame();
        }
        this.handle(this.runner.done(scrollKey(a.key)));
        return;
      }
      case 'trait':
        this.ui.trait.calm = this.calm;
        await this.ui.trait.play(this.text, this.def.traitIcon);
        this.focusGame();
        this.handle(this.runner.done(TRAIT_KEY));
        return;
      case 'game':
        this.ui.games.calm = this.calm;
        this.ui.games.easy = this.settings.level === 'petit';
        await this.ui.games.play(a.step, this.text, this.def.id);
        this.focusGame();
        this.handle(this.runner.done(gameKey(a.step.id)));
        return;
      case 'complete':
        save.quests[this.def.id] = { step: 0, done: true };
        persist();
        this.cb.onComplete();
        return;
    }
  }

  private onStep(): void {
    const step = this.runner.step;
    if (step.type !== 'gather' && step.type !== 'search' && step.type !== 'give') this.ui.hud.setCounter(0, 0);
    this.world?.highlightZone(step.type === 'gather' || step.type === 'reach' ? step.zone : null);
    this.world?.showSpots(step.type === 'search' && !step.auto ? (step.spots ?? this.world.spots) : []);
    this.stopWalking();
    this.lastStar = null;
    this.quietAgain();
    if (!this.secret && this.guidePaused) {
      this.guidePaused = false;
      this.setGuideMode(true);
    }
    this.showObjective();
    this.autoActTimer = -1;
    this.lostTimer = 0;
    this.lostHints = 0;
    this.arrowOn = false;
    const prev = save.quests[this.def.id];
    save.quests[this.def.id] = { step: this.runner.index, done: prev?.done ?? false };
    persist();
  }

  private showObjective(): void {
    const step = this.runner.step;
    const clue = step.type === 'search' && !step.free ? this.text.riddles?.[this.runner.wanted()[0]]?.clue : undefined;
    const text = clue ?? this.text.objectives[step.id] ?? null;
    this.ui.hud.setObjective(text, t(clue ? 'search.riddle' : 'hud.objective'));
    this.objectiveSpeech = clue ?? (text ? t('announce.objective', { text }) : '');
    this.objectivePending = !!text;
  }

  private quietAgain(): void {
    this.help = 0;
    this.misses = 0;
    this.heat = -1;
    this.arrowOn = false;
    this.lostTimer = 0;
    this.lostHints = 0;
    if (this.secret && this.guideMode) {
      this.guidePaused = true;
      this.setGuideMode(false);
    }
  }

  private onFound(id: string): void {
    const icon = this.text.riddles?.[id]?.icon;
    this.stopWalking();
    this.quietAgain();
    audio.pickup();
    if (icon) this.ui.hud.reward(icon);
    this.ui.hud.setHeat(null);
    const star = this.world?.entity(id);
    if (star?.def.hidden) {
      if (this.lastStar) this.world!.hide([this.lastStar]);
      star.obj.position.copy(this.player!.position);
      this.world!.show([id]);
      this.lastStar = id;
    }
    this.showObjective();
  }

  /** Hors saison, Ezra ne dit plus « jusqu'au premier janvier » (sa première réplique) ni « Reviens demain » (sa dernière). */
  private inSeason(key: string, lines: DialogLine[]): DialogLine[] {
    if (!this.def.day || season()) return lines;
    if (key === 'intro' && this.def === DAILY_QUESTS[0]) return lines.slice(1);
    return key === 'demain' && this.def !== DAILY_QUESTS[DAILY_QUESTS.length - 1] ? lines.slice(0, -1) : lines;
  }

  private async playLines(lines: DialogLine[]): Promise<void> {
    this.ui.hud.setAction(null);
    this.ui.hud.hideToast();
    await this.ui.dialog.play(lines, {
      names: this.names,
      colors: this.colors,
      autoAdvance: this.settings.autoAdvance,
      onLine: (line) => {
        this.world?.gesture(line.who);
        if (line.fx) {
          this.effects?.play(line.fx);
          this.ui.hud.caption(t(`captions.${line.fx}`));
        }
        if (line.snd) this.playSound(line.snd);
      },
    });
    this.effects?.settle();
    this.focusGame();
  }

  private playSound(name: SoundName, pan = 0, volume = 1): void {
    audio.play(name, pan, volume);
    if (name === 'ping') return;
    const side = pan < -0.3 ? ` ${t('captions.fromLeft')}` : pan > 0.3 ? ` ${t('captions.fromRight')}` : '';
    this.ui.hud.caption(t(`captions.${name}`).replace(']', `${side}]`));
  }

  /* -------------------------------------------------- mondes */

  private async loadChapter(index: number): Promise<void> {
    const chapter = this.def.chapters[index];
    const wdef = getWorld(chapter.world);
    const wtext = worldText(chapter.world);
    await fadeThrough(async () => {
      // Téléchargement des modèles 3D de ce lieu (une seule fois ; ensuite ils sont en cache).
      await preload(World.assetsNeeded(wdef, chapter), (done, total) => this.ui.hud.loading(done, total));
      if (this.disposed) return;
      this.effects?.dispose();
      this.world?.dispose();
      this.worldId = chapter.world;
      this.world = new World(wdef, chapter, {
        reduceMotion: this.calm,
        shadows: this.shadows,
        lowQuality: this.settings.lowQuality,
        growth: Object.values(save.quests).filter((q) => q.done).length,
      });
      this.engine.scene.add(this.world.root);
      this.engine.scene.fog = this.world.fog;
      this.player = new Player(wdef.player.look, this.calm, this.shadows);
      this.world.root.add(this.player.obj);
      const start = chapter.player ?? wdef.player;
      this.player.place(start.pos[0], start.pos[1], start.rot ?? 180);
      const player = this.player;
      this.effects = new Effects(this.world, () => player.position, this.calm, this.settings.lowQuality, (key) => this.ui.hud.caption(t(key)));
      if (chapter.weather) this.effects.setWeather(chapter.weather);
      $('screen-game').classList.toggle('no-snow', !!chapter.weather || !!wdef.souvenir);
      this.world.applyHistory(this.runner.historyInChapter());
      this.names = {
        narrator: t('dialog.narrator'),
        player: t('dialog.player'),
        ...wtext.names,
        ...this.text.names,
      };
      this.colors = { narrator: '#ffc21a', player: wdef.player.look.tunic };
      for (const [id, e] of this.world.entities) this.colors[id] = e.def.look?.tunic ?? this.def.color;
      this.ui.hud.setSouvenir(wdef.souvenir ? typo(`${t('hud.souvenir')} : ${wtext.name}`) : null);
      this.snapCamera();
    }, this.calm);
    if (this.disposed) return;
    announce(t('announce.worldEnter', { place: wtext.name }));
    music.play(wdef.souvenir ? 'souvenir' : 'zion');
    // Ambiance sonore : oiseaux partout, eau si le lieu a une fontaine.
    audio.ambience(true);
    const fountain = wdef.props.find((p) => p.model === 'fountain');
    this.fountainAt = fountain ? new THREE.Vector3(fountain.pos[0], 0, fountain.pos[1]) : null;
    if (this.settings.captions) this.ui.hud.caption(t('captions.ambience'));
    if (this.settings.music) this.ui.hud.caption(t(wdef.souvenir ? 'captions.musicSouvenir' : 'captions.music'));
  }

  /* -------------------------------------------------- boucle */

  private update(dt: number, time: number): void {
    const world = this.world;
    const player = this.player;
    if (!world || !player || this.disposed) return;
    const active = !this.paused && !this.uiBusy;

    let dir = { x: 0, y: 0 };
    if (active) {
      if (this.input.hasManualInput()) {
        if (this.guideMode) this.setGuideMode(false);
        if (this.walkTo) this.stopWalking();
        dir = this.input.direction();
      } else {
        if (this.guideMode && !this.walkTo && this.autoActTimer < 0 && !this.objectivePending) this.startGuiding(false);
        if (this.walkTo) dir = this.steer(dt);
      }
    }
    player.update(dt, dir, world);
    world.followSun(player.position);
    // L'eau de la fontaine s'entend plus fort quand on s'en approche.
    audio.setWater(this.fountainAt ? Math.max(0, 1 - this.fountainAt.distanceTo(player.position) / 14) : 0);
    world.update(dt, time, player.obj);
    this.effects?.update(dt);
    this.followCamera(dt);

    const target = this.runner.busy ? null : this.guideTarget();
    const shown = this.secret && !target?.zone ? null : target;
    world.setMarker(shown?.pos ?? null, shown?.entity ? markerHeight(shown.entity.def.model, shown.entity.def.look) : 1.2);

    this.updateArrow(dt, time, active ? shown : null);
    this.updateHeat(dt, target, active);

    if (!active) {
      this.ui.hud.setAction(null);
      return;
    }
    this.checkGather();
    this.checkStars();
    this.checkZones();
    this.checkNearest();
    this.beacon(dt, target);
    if (this.autoActTimer >= 0) {
      this.autoActTimer -= dt;
      if (this.autoActTimer < 0) this.onAction();
    }
    this.lostHint(dt, target);
    if (this.objectivePending) {
      this.objectivePending = false;
      announce(this.objectiveSpeech);
      speech.speak(this.objectiveSpeech);
    }
  }

  private checkGather(): void {
    const step = this.runner.step;
    if (step.type !== 'gather') return;
    const p = this.player!.position;
    for (const id of this.runner.pendingTargets()) {
      const e = this.world!.entity(id);
      if (!e || !e.obj.visible) continue;
      if (e.obj.position.distanceTo(p) <= Math.max(1.6, e.reach * 0.9)) this.handle(this.runner.touch(id));
    }
  }

  private checkStars(): void {
    const step = this.runner.step;
    if (step.type !== 'search' || !step.auto) return;
    const p = this.player!.position;
    for (const id of this.runner.wanted()) {
      const e = this.world!.entity(id);
      if (e && e.obj.position.distanceTo(p) <= e.reach) return this.handle(this.runner.act(id));
    }
  }

  private checkZones(): void {
    const step = this.runner.step;
    if (step.type !== 'gather' && step.type !== 'reach') return;
    const zone = this.world!.zones.get(step.zone);
    if (!zone) return;
    const p = this.player!.position;
    if (Math.hypot(p.x - zone.pos[0], p.z - zone.pos[1]) <= zone.radius) {
      const actions = this.runner.enterZone(step.zone);
      if (actions.length) {
        if (step.type === 'reach') this.stopWalking();
        this.handle(actions);
      }
    }
  }

  /** Trouve l'entité la plus proche avec qui on peut interagir et met à jour le bouton. */
  private checkNearest(): void {
    const p = this.player!.position;
    const step = this.runner.step;
    const targets = step.type === 'gather' ? [] : this.runner.pendingTargets();
    const items = step.type === 'give' ? Object.keys(step.gifts).filter((k) => !this.runner.delivered.has(k)) : [];
    const people = step.type === 'give' ? items.map((k) => step.gifts[k]) : [];
    const idle = { ...worldText(this.worldId).idle, ...this.text.idle };
    let best: EntityState | null = null;
    let bestD = Infinity;
    for (const [id, e] of this.world!.entities) {
      if (!e.obj.visible || e.mode === 'follow' || e.mode === 'carry') continue;
      const useful = targets.includes(id) || items.includes(id) || people.includes(id) || e.def.model === 'spot';
      if (!useful && !idle[id]) continue;
      const d = e.obj.position.distanceTo(p);
      // La cible de l'étape est prioritaire sur les bavardages.
      const score = this.guiding && this.walkTo?.entity === e ? -Infinity : useful ? d - 1 : d;
      if (d <= e.reach && score < bestD) {
        best = e;
        bestD = score;
      }
    }
    if (best !== this.nearest && best) audio.play('ping', 0, 0.25);
    this.nearest = best;
    if (!best) {
      this.ui.hud.setAction(null);
      return;
    }
    const id = best.def.id;
    const name = this.names[id] ?? id;
    const verb =
      best.def.model === 'spot'
        ? t('search.look')
        : items.includes(id)
          ? t('give.take', { name })
          : people.includes(id) && this.runner.following.length
            ? t('give.offer', { name })
            : (this.text.verbs?.[id] ?? worldText(this.worldId).verbs?.[id]);
    const isUse = step.type === 'interact' && targets.includes(id);
    this.ui.hud.setAction(verb ?? (isUse ? t('hud.use', { name }) : t('hud.talk', { name })));
    // Un enfant qui ne lit pas encore ne sait pas quel bouton toucher : le guide agit à sa place.
    if (this.guiding && this.walkTo?.entity === best) {
      this.stopWalking();
      this.autoActTimer = 0.8;
    }
  }

  /** Où le joueur doit-il aller maintenant ? */
  private guideTarget(): Target | null {
    const world = this.world;
    const player = this.player;
    if (!world || !player) return null;
    const step = this.runner.step;
    const entityTarget = (id: string): Target | null => {
      const e = world.entity(id);
      if (!e || (!e.obj.visible && !(step.type === 'search' && step.auto))) return null;
      return { pos: e.obj.position, stop: Math.max(1.2, e.reach * 0.7), name: this.names[id] ?? id, entity: e };
    };
    const zoneTarget = (id: string): Target | null => {
      const z = world.zones.get(id);
      if (!z) return null;
      return { pos: new THREE.Vector3(z.pos[0], 0, z.pos[1]), stop: 0.3, name: this.names[id] ?? t('where.zone'), zone: id };
    };
    if (step.type === 'talk' || step.type === 'interact') return entityTarget(step.target);
    if (step.type === 'reach') return zoneTarget(step.zone);
    const p = player.position;
    const pending = this.runner.pendingTargets();
    const current = this.guiding ? this.walkTo?.entity?.def.id : undefined;
    const kept = current && pending.includes(current) ? entityTarget(current) : null;
    if (kept) return kept;
    const nearest = pending
      .map(entityTarget)
      .filter((x): x is Target => !!x)
      .sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0];
    return nearest ?? (step.type === 'gather' ? zoneTarget(step.zone) : null);
  }

  /** Direction de marche automatique, avec un petit contournement si on est bloqué. */
  private steer(dt: number): { x: number; y: number } {
    const p = this.player!.position;
    if (this.guiding) {
      const fresh = this.guideTarget();
      if (!fresh) {
        this.stopWalking();
        return { x: 0, y: 0 };
      }
      this.walkTo = fresh;
    }
    const target = this.walkTo!;
    const dx = target.pos.x - p.x;
    const dz = target.pos.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d <= target.stop) {
      if (!this.guiding) this.stopWalking();
      return { x: 0, y: 0 };
    }
    // Détection de blocage : si on ne se rapproche plus, on contourne.
    if (d < this.stuck.best - 0.2) {
      this.stuck.best = d;
      this.stuck.timer = 0;
    } else {
      this.stuck.timer += dt;
    }
    const stuck = this.stuck.timer > 1.5;
    if (stuck) {
      this.stuck.detour = 0.9;
      this.stuck.timer = 0;
      this.stuck.best = d;
    }
    let x = dx / d;
    let y = -dz / d;
    const world = this.world!;
    if (stuck || !this.path || Math.hypot(target.pos.x - this.pathGoal.x, target.pos.z - this.pathGoal.z) > 0.8) {
      this.path = findPath(world.obstacles, world.radius, 0.5, p, target.pos, target.stop) ?? [];
      this.pathGoal = { x: target.pos.x, z: target.pos.z };
    }
    const path = this.path;
    while (path?.length && Math.hypot(path[0].x - p.x, path[0].z - p.z) < 0.4) path.shift();
    const next = path?.[0];
    const obstacle = next ? null : world.firstObstacle(p, target.pos);
    if (next) {
      const nd = Math.hypot(next.x - p.x, next.z - p.z) || 1;
      x = (next.x - p.x) / nd;
      y = -(next.z - p.z) / nd;
    } else if (obstacle) {
      const ox = obstacle.x - p.x;
      const oz = obstacle.z - p.z;
      // Le côté choisi est gardé 2,5 s : un gros obstacle fait de plusieurs cercles
      // (l'arche, une maison) est contourné d'une traite, sans hésiter.
      const od = Math.hypot(ox, oz) || 1;
      // Direction tangente au cercle (d'un côté ou de l'autre), légèrement écartée de son centre.
      const tangent = (side: number) => ({ x: (-oz / od) * side - (ox / od) * 0.5, z: (ox / od) * side - (oz / od) * 0.5 });
      const now = performance.now();
      if (now > this.stuck.sideUntil) {
        // On note les deux côtés : se rapprocher du but, sans foncer vers le bord du monde.
        const score = (side: number) => {
          const tg = tangent(side);
          const ahead = Math.hypot(p.x + tg.x * 3, p.z + tg.z * 3);
          const edgePenalty = Math.max(0, ahead - (this.world!.radius - 2)) * 2;
          return (tg.x * dx + tg.z * dz) / d - edgePenalty;
        };
        this.stuck.side = score(1) >= score(-1) ? 1 : -1;
      }
      this.stuck.sideUntil = now + 2500;
      const { x: tx, z: tz } = tangent(this.stuck.side);
      const tl = Math.hypot(tx, tz) || 1;
      x = tx / tl;
      y = -tz / tl;
    }
    if (this.stuck.detour > 0) {
      this.stuck.detour -= dt;
      const a = 1.2 * this.stuck.side;
      [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    }
    return { x, y };
  }

  /** La flèche suit le vrai chemin, pas la ligne droite : sinon elle mènerait dans un mur. */
  private updateArrow(dt: number, time: number, target: Target | null): void {
    const world = this.world!;
    const p = this.player!.position;
    if (!this.arrowOn || !target || Math.hypot(target.pos.x - p.x, target.pos.z - p.z) <= arrivedAt(target)) {
      world.setArrow(p, null, time);
      this.arrowTimer = 0;
      return;
    }
    this.arrowTimer -= dt;
    if (this.arrowTimer <= 0) {
      this.arrowTimer = 0.4;
      const path = findPath(world.obstacles, world.radius, 0.5, p, target.pos, target.stop);
      this.arrowTo = path?.find((w) => Math.hypot(w.x - p.x, w.z - p.z) > 1) ?? { x: target.pos.x, z: target.pos.z };
    }
    world.setArrow(p, this.arrowTo, time);
  }

  private updateHeat(dt: number, target: Target | null, active: boolean): void {
    const step = this.runner.step;
    if (step.type !== 'search' || !target?.entity || !(this.help > 0 || step.auto || this.settings.level === 'petit')) {
      this.ui.hud.setHeat(null);
      return;
    }
    if (!active) return;
    const dx = target.pos.x - this.player!.position.x;
    const d = Math.hypot(dx, target.pos.z - this.player!.position.z);
    const level = d < target.entity.reach + 0.8 ? 3 : d < 9 ? 2 : d < 16 ? 1 : 0;
    this.ui.hud.setHeat(level);
    if (level !== this.heat && this.heat >= 0 && !speech.speaking) speech.speak(t(`search.heat${level}`));
    this.heat = level;
    this.heatTimer -= dt;
    if (this.heatTimer > 0) return;
    this.heatTimer = 1.9 - level * 0.4;
    audio.heat(level, this.settings.beacon ? Math.max(-1, Math.min(1, dx / 8)) : 0);
  }

  private stopWalking(): void {
    this.walkTo = null;
    this.guiding = false;
    this.path = null;
  }

  private lostHint(dt: number, target: Target | null): void {
    if (this.guideMode || !target || this.lostHints >= 3) return;
    this.lostTimer += dt;
    if (this.lostTimer < 25 + this.lostHints * 20) return;
    this.lostTimer = 0;
    this.lostHints++;
    const touch = matchMedia('(pointer: coarse)').matches;
    this.say(t(this.secret ? (touch ? 'search.lostTouch' : 'search.lostKeys') : touch ? 'hud.lostTouch' : 'hud.lostKeys'), 6000);
    this.ui.hud.nudgeGuide();
  }

  private resetStuck(): void {
    this.path = null;
    this.stuck = { best: Infinity, timer: 0, detour: 0, side: 1, sideUntil: 0 };
  }

  private onTap(clientX: number, clientY: number): void {
    if (this.paused || this.uiBusy || !this.world) return;
    const rect = this.engine.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.engine.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, hit)) return;
    // Toucher près d'un personnage = marcher jusqu'à lui.
    let entity: EntityState | undefined;
    for (const e of this.world.entities.values()) {
      if (e.obj.visible && e.obj.position.distanceTo(hit) < 1.4) entity = e;
    }
    // L'étincelle d'un endroit à fouiller flotte en l'air : on compare avec sa place à l'écran.
    const finger = new THREE.Vector2(clientX - rect.left, clientY - rect.top);
    for (const e of this.world.entities.values()) {
      if (e.def.model !== 'spot' || !e.obj.visible) continue;
      const at = e.obj.position.clone().setY(2.2).project(this.engine.camera);
      if (at.z < 1 && finger.distanceTo(new THREE.Vector2(((at.x + 1) / 2) * rect.width, ((1 - at.y) / 2) * rect.height)) < 48) entity = e;
    }
    if (this.guideMode) this.setGuideMode(false);
    this.guiding = false;
    this.resetStuck();
    this.walkTo = entity
      ? { pos: entity.obj.position, stop: Math.max(1.1, entity.reach * 0.7), name: entity.def.id, entity }
      : { pos: hit, stop: 0.25, name: '' };
  }

  /** Bip spatialisé vers l'objectif, toutes les ~2,5 s. */
  private beacon(dt: number, target: Target | null): void {
    if (!target || !this.player) return;
    const step = this.runner.step;
    // Ce qu'il faut trouver ne sonne pas, sauf si l'étape se joue justement à l'oreille.
    const byEar = step.type === 'gather' && !!step.beacon && !!step.quiet;
    if (!byEar && (this.secret || !this.settings.beacon)) return;
    this.beaconTimer -= dt;
    if (this.beaconTimer > 0) return;
    this.beaconTimer = 2.5;
    const dx = target.pos.x - this.player.position.x;
    const dz = target.pos.z - this.player.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < target.stop + 0.5) return;
    const pan = Math.max(-1, Math.min(1, dx / 8));
    const volume = Math.max(0.3, Math.min(1, 1 - dist / 40));
    const sound: SoundName = step.type === 'gather' && step.beacon && target.entity ? step.beacon : 'ping';
    this.playSound(sound, pan, volume);
  }

  /* -------------------------------------------------- caméra */

  private cameraRig() {
    return this.engine.camera.aspect < 1 ? CAMERA_PORTRAIT : CAMERA_LANDSCAPE;
  }

  private snapCamera(): void {
    this.followCamera(1);
  }

  private followCamera(dt: number): void {
    const p = this.player!.position;
    const cam = this.engine.camera;
    const rig = this.cameraRig();
    const goal = p.clone().add(rig.offset);
    const ease = dt >= 1 ? 1 : 1 - Math.exp(-dt * 5);
    cam.position.lerp(goal, ease);
    this.ahead += ((this.ui.dialog.open ? rig.talk : rig.ahead) - this.ahead) * ease;
    // On vise un point devant le joueur, calculé depuis la position (lissée) de la caméra.
    cam.lookAt(cam.position.x - rig.offset.x, 0.8, cam.position.z - rig.offset.z - this.ahead);
  }

  private focusGame(): void {
    $('screen-game').focus({ preventScroll: true });
  }

  /* -------------------------------------------------- outils de test (dev uniquement) */

  /** Téléporte le joueur (utilisé par les tests automatisés en développement). */
  debugTeleport(x: number, z: number): void {
    this.player?.place(x, z);
  }

  debugState() {
    return {
      step: this.runner.step.id,
      index: this.runner.index,
      busy: this.runner.busy,
      finished: this.runner.finished,
      pending: this.pending,
      following: [...this.runner.following],
      nearest: this.nearest?.def.id ?? null,
      player: this.player ? [this.player.position.x, this.player.position.z] : null,
      target: this.guideTarget()?.name ?? null,
      targetId: this.guideTarget()?.entity?.def.id ?? null,
      type: this.runner.step.type,
      help: this.help,
      heat: this.heat,
    };
  }
}

function arrivedAt(target: Target): number {
  return target.entity ? Math.max(target.stop, target.entity.reach * 0.9) : target.stop;
}

/** Direction écran en 8 secteurs (haut = s'éloigner de la caméra). */
function screenDirection(dx: number, dz: number): string {
  const angle = (Math.atan2(dx, -dz) * 180) / Math.PI; // 0 = haut, 90 = droite
  const sectors = ['up', 'upRight', 'right', 'downRight', 'down', 'downLeft', 'left', 'upLeft'];
  const i = Math.round(((angle + 360) % 360) / 45) % 8;
  return sectors[i];
}
