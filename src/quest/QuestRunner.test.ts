import { describe, expect, it } from 'vitest';
import { QuestRunner, TRAIT_KEY, gameKey, scrollKey } from './QuestRunner';
import type { QuestDef, StepDef } from '../types';

const quest: QuestDef = {
  id: 'test',
  order: 1,
  icon: '⭐',
  traitIcon: '❤️',
  color: '#000',
  chapters: [
    {
      world: 'zion',
      steps: [
        { id: 'hello', type: 'talk', target: 'gardien', dialog: 'welcome' },
        { id: 'story', type: 'scroll', scroll: 'story' },
      ],
    },
    {
      world: 'noe',
      steps: [
        { id: 'animals', type: 'gather', targets: ['a', 'b'], zone: 'arche', pickupDialog: 'pick' },
        { id: 'board', type: 'reach', zone: 'arche' },
        { id: 'trait', type: 'trait' },
      ],
    },
  ],
};

const kinds = (actions: { kind: string }[]) => actions.map((a) => a.kind);

describe('QuestRunner', () => {
  it('démarre sur le premier chapitre et la première étape', () => {
    const r = new QuestRunner(quest);
    expect(kinds(r.start())).toEqual(['chapter', 'step']);
    expect(r.step.id).toBe('hello');
  });

  it("ignore l'action sur une entité qui n'est pas la cible", () => {
    const r = new QuestRunner(quest);
    r.start();
    expect(r.act('quelquun')).toEqual([]);
  });

  it('parler à la cible lance le dialogue, et sa fin passe à l’étape suivante', () => {
    const r = new QuestRunner(quest);
    r.start();
    expect(r.act('gardien')).toEqual([{ kind: 'dialog', key: 'welcome' }]);
    expect(r.busy).toBe(true);
    // pendant le dialogue, une deuxième action est ignorée
    expect(r.act('gardien')).toEqual([]);
    const next = r.done('welcome');
    expect(kinds(next)).toEqual(['step', 'scroll']);
    expect(r.step.id).toBe('story');
  });

  it('change de chapitre quand on passe dans un autre monde', () => {
    const r = new QuestRunner(quest, 1);
    r.start();
    const next = r.done(scrollKey('story'));
    expect(next[0]).toEqual({ kind: 'chapter', index: 1 });
    expect(r.step.id).toBe('animals');
  });

  it('gather : les entités suivent puis sont livrées dans la zone', () => {
    const r = new QuestRunner(quest, 2);
    r.start();
    expect(kinds(r.touch('a'))).toEqual(['follow', 'dialog']); // dialogue au premier ramassage
    r.done('pick');
    expect(r.touch('a')).toEqual([]); // déjà en train de suivre
    expect(r.enterZone('ailleurs')).toEqual([]);
    const delivered = r.enterZone('arche');
    expect(delivered).toContainEqual({ kind: 'deliver', id: 'a', zone: 'arche' });
    expect(delivered).toContainEqual({ kind: 'progress', done: 1, total: 2 });
    expect(r.step.id).toBe('animals');
    expect(kinds(r.touch('b'))).toEqual(['follow']); // pas de dialogue la 2e fois
    const last = r.enterZone('arche');
    expect(r.step.id).toBe('board');
    expect(kinds(last)).toContain('step');
  });

  it('gather : un dialogue propre à une cible précise', () => {
    const q: QuestDef = {
      ...quest,
      chapters: [{ world: 'zion', steps: [{ id: 'g', type: 'gather', targets: ['a', 'b'], zone: 'z', pickupDialogs: { b: 'hello-b' } }] }],
    };
    const r = new QuestRunner(q);
    r.start();
    expect(kinds(r.touch('a'))).toEqual(['follow']);
    expect(r.touch('b')).toContainEqual({ kind: 'dialog', key: 'hello-b' });
  });

  it('reach sans dialogue enchaîne directement', () => {
    const r = new QuestRunner(quest, 3);
    r.start();
    expect(kinds(r.enterZone('arche'))).toEqual(['step', 'trait']);
  });

  it('la dernière étape termine la quête', () => {
    const r = new QuestRunner(quest, 4);
    r.start();
    expect(r.done(TRAIT_KEY)).toEqual([{ kind: 'complete' }]);
    expect(r.finished).toBe(true);
  });

  it("restaure l'historique du chapitre courant", () => {
    const r = new QuestRunner(quest, 3);
    expect(r.historyInChapter().map((s) => s.id)).toEqual(['animals']);
  });

  const only = (...steps: StepDef[]): QuestRunner => {
    const r = new QuestRunner({ ...quest, chapters: [{ world: 'zion', steps }] });
    r.start();
    return r;
  };

  it('search : une énigme après l’autre, un mauvais endroit ne bloque pas', () => {
    const r = only({ id: 's', type: 'search', finds: ['puits', 'tour'], foundDialogs: { puits: 'eau' } }, { id: 't', type: 'trait' });
    expect(r.wanted()).toEqual(['puits']);
    expect(r.act('tour')).toEqual([{ kind: 'miss', id: 'tour' }]);
    expect(r.act('puits')).toEqual([{ kind: 'found', id: 'puits' }, { kind: 'progress', done: 1, total: 2 }, { kind: 'dialog', key: 'eau' }]);
    expect(r.act('puits')).toEqual([]);
    expect(kinds(r.act('tour'))).toEqual(['found', 'progress', 'step', 'trait']);
  });

  it('search libre : dans n’importe quel ordre', () => {
    const r = only({ id: 's', type: 'search', free: true, finds: ['a', 'b'], dialog: 'fin' });
    expect(kinds(r.act('b'))).toEqual(['found', 'progress']);
    expect(r.wanted()).toEqual(['a']);
    expect(r.act('a')).toContainEqual({ kind: 'dialog', key: 'fin' });
    expect(r.done('fin')).toEqual([{ kind: 'complete' }]);
  });

  it('give : le bon objet à la bonne personne, un seul à la fois', () => {
    const r = only({
      id: 'g', type: 'give', gifts: { pain: 'rebecca', eau: 'tabitha' },
      needDialogs: { rebecca: 'faim', tabitha: 'soif' }, givenDialogs: { rebecca: 'merci-r', tabitha: 'merci-t' }, wrongDialog: 'non',
    });
    expect(r.act('rebecca')).toEqual([{ kind: 'dialog', key: 'faim' }]);
    expect(r.act('eau')).toEqual([{ kind: 'follow', id: 'eau' }]);
    expect(r.act('rebecca')).toEqual([{ kind: 'dialog', key: 'non' }, { kind: 'dialog', key: 'faim' }]);
    expect(r.act('pain')).toEqual([{ kind: 'putback', id: 'eau' }, { kind: 'follow', id: 'pain' }]);
    expect(r.pendingTargets()).toEqual(['rebecca']);
    expect(kinds(r.act('rebecca'))).toEqual(['given', 'progress', 'dialog']);
    expect(r.act('rebecca')).toEqual([]);
    r.act('eau');
    expect(kinds(r.act('tabitha'))).toEqual(['given', 'progress', 'dialog', 'complete']);
  });

  it('épreuve en plein écran : on attend qu’elle soit finie', () => {
    const r = new QuestRunner({ ...quest, chapters: [{ world: 'zion', steps: [{ id: 'q', type: 'quiz', game: 'oui' }] }] });
    expect(kinds(r.start())).toEqual(['chapter', 'step', 'game']);
    expect(r.busy).toBe(true);
    expect(r.done(gameKey('q'))).toEqual([{ kind: 'complete' }]);
  });
});
