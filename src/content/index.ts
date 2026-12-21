import type { QuestDef, WorldDef } from '../types';

/**
 * Chargement du contenu structurel. Vite inclut automatiquement tout fichier
 * JSON déposé dans quests/ ou worlds/ : ajouter une quête = ajouter un fichier.
 */

const questModules = import.meta.glob<{ default: QuestDef }>('./quests/*.json', { eager: true });
const worldModules = import.meta.glob<{ default: WorldDef }>('./worlds/*.json', { eager: true });

export const QUESTS: QuestDef[] = Object.values(questModules)
  .map((m) => m.default)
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
export const STORY_QUESTS: QuestDef[] = QUESTS.filter((q) => !q.season);

/** Mission de saison en cours (ex. Noël, du 21 décembre au 1er janvier). */
export function seasonQuest(today = new Date()): QuestDef | undefined {
  const md = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return QUESTS.find((q) => {
    if (!q.season) return false;
    const { from, to } = q.season;
    return from <= to ? md >= from && md <= to : md >= from || md <= to;
  });
}
