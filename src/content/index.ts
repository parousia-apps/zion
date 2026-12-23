import type { ChapterDef, EntityDef, QuestDef, Vec2, WorldDef, ZoneDef } from '../types';
import crecheJson from './creche.json';

/**
 * Chargement du contenu structurel. Vite inclut automatiquement tout fichier
 * JSON déposé dans quests/ ou worlds/ : ajouter une quête = ajouter un fichier.
 */

const questModules = import.meta.glob<{ default: QuestDef }>('./quests/*.json', { eager: true });
const worldModules = import.meta.glob<{ default: WorldDef }>('./worlds/*.json', { eager: true });

const creche = crecheJson as unknown as {
  player: { pos: Vec2; rot?: number };
  clear: Vec2[];
  zones: ZoneDef[];
  entities: (EntityDef & { day: number })[];
};

function withCreche(chapter: ChapterDef): ChapterDef {
  const n = chapter.creche;
  if (!n) return chapter;
  const entities = creche.entities.filter((e) => e.day <= n).map(({ day, ...e }): EntityDef => (day === n ? { ...e, hidden: true } : e));
  return {
    ...chapter,
    player: chapter.player ?? creche.player,
    clear: creche.clear,
    entities: [...entities, ...(chapter.entities ?? [])],
    zones: [...creche.zones, ...(chapter.zones ?? [])],
  };
}

export const QUESTS: QuestDef[] = Object.values(questModules)
  .map((m) => ({ ...m.default, chapters: m.default.chapters.map(withCreche) }))
  .sort((a, b) => a.order - b.order);

const WORLDS = new Map(Object.values(worldModules).map((m) => [m.default.id, m.default]));

export function getQuest(id: string): QuestDef | undefined {
  return QUESTS.find((q) => q.id === id);
}

export function getWorld(id: string): WorldDef {
  const w = WORLDS.get(id);
  if (!w) throw new Error(`Monde inconnu : ${id}`);
  return w;
}

/** Les missions de toute l'année (sans les missions de saison comme Noël). */
export const STORY_QUESTS: QuestDef[] = QUESTS.filter((q) => !q.day);

export const DAILY_QUESTS: QuestDef[] = QUESTS.filter((q) => q.day);
