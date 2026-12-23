"""
Génère les voix des dialogues avec Kokoro (gratuit, libre, tourne sur l'ordinateur).

    npm run voices            # toutes les langues qui ont des voix réglées
    npm run voices -- fr      # une seule langue
    npm run voices -- fr amani  # une seule mission

Analogie : un « build » des voix. Pour chaque réplique (dialogues et parchemins),
on fabrique un mp3 dans public/audio/<langue>/<mission>/ et on écrit son chemin
dans le champ "audio" de la réplique. Le nom du fichier contient une empreinte
du texte et de la voix : si rien n'a changé, on ne régénère pas ; si le texte
change, un nouveau fichier est créé et l'ancien supprimé.

Le nom de la personne qui parle n'est pas lu (il est affiché, et annoncé aux
lecteurs d'écran) : chaque personnage a sa propre voix.

Les autres textes lus à voix haute (objectifs, trait du Christ, fin de mission,
veillée, prière…) vont dans un recueil : public/audio/<langue>/phrases.json
associe chaque phrase à son mp3 ; le jeu le consulte avant la synthèse vocale.

Installation (une fois) : bash scripts/voices/setup.sh
"""

import glob
import hashlib
import json
import os
import re
import sys
from multiprocessing import Pool

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_DIR = os.path.join(ROOT, 'assets-src', 'kokoro')
CONFIG = json.load(open(os.path.join(ROOT, 'scripts', 'voices', 'voices.json'), encoding='utf-8'))
LANG_CODES = {'fr': 'fr-fr', 'en': 'en-us'}

WORKERS = 4
kokoro = None
jobs = {}
outputs = {}
folders = set()


def load():
    global kokoro
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    session = ort.InferenceSession(os.path.join(MODEL_DIR, 'kokoro-v1.0.onnx'), options, providers=['CPUExecutionProvider'])
    kokoro = Kokoro.from_session(session, os.path.join(MODEL_DIR, 'voices-v1.0.bin'))
    phonemize = kokoro.tokenizer.phonemize
    # espeak encadre un mot qu'il croit étranger de « (en)…(fr) », et Kokoro lirait ces lettres.
    kokoro.tokenizer.phonemize = lambda *args, **kwargs: re.sub(r'\([a-z-]+\)', '', phonemize(*args, **kwargs))


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


def preset_for(lang, quest, who):
    name = CONFIG['personnages'].get(f'{quest}:{who}') or CONFIG['personnages'].get(who)
    if not name:
        print(f'  ! pas de voix pour « {who} » ({quest}) : narrateur par défaut')
        name = 'narrateur'
    return CONFIG['voix'][lang][name]


def fingerprint(*parts):
    return hashlib.sha1(json.dumps(parts, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:8]


REF_WORDS = {'fr': ('verset', 'à'), 'en': ('verse', 'to')}


def pronounced(lang, text):
    for word, say in CONFIG['prononciation'].get(lang, {}).items():
        text = re.sub(rf'(?<!\w){re.escape(word)}(?!\w)', say, text)
    return text


def spoken(lang, text):
    """Le texte tel qu'on veut l'entendre : prononciations corrigées, sans guillemets,
    références bibliques en toutes lettres (« Jean 14.27 » → « Jean 14, verset 27 »)."""
    text = pronounced(lang, text)
    verse, to = REF_WORDS.get(lang, REF_WORDS['en'])
    text = re.sub(r'(\d+)[.:](\d+)-(\d+)', rf'\1, {verse}s \2 {to} \3', text)
    text = re.sub(r'(\d+)[.:](\d+)', rf'\1, {verse} \2', text)
    return text.replace('«', '').replace('»', '').replace('…', '...').strip()


def phrase_key(text):
    """Même calcul que phraseKey() dans src/core/speech.ts."""
    import unicodedata
    text = unicodedata.normalize('NFC', text).lower()
    text = re.sub(r'[«»"“”]', '', text).replace('\u00a0', ' ').replace('\u202f', ' ')
    text = re.sub(r'\s+', ' ', text).strip()
    return re.sub(r'[\s.!?:;,…]+$', '', text)


def synth(lang, text, preset):
    """Une phrase → échantillons audio. La hauteur se règle en rééchantillonnant
    (comme accélérer un disque), et on compense la vitesse pour garder le débit."""
    style = sum(kokoro.get_voice_style(v) * w for v, w in preset['mix'].items())
    pitch = preset.get('hauteur', 1)
    samples, rate = kokoro.create(spoken(lang, text), voice=style, speed=preset.get('vitesse', 1) / pitch, lang=LANG_CODES[lang])
    if pitch != 1:
        n = int(len(samples) / pitch)
        samples = np.interp(np.linspace(0, len(samples) - 1, n), np.arange(len(samples)), samples).astype(np.float32)
    return samples, rate


def render(job):
    path, lang, text, preset = job
    samples, rate = synth(lang, text, preset)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sf.write(path + '.tmp', samples, rate, format='MP3', compression_level=0.85)
    os.replace(path + '.tmp', path)


def clip(lang, folder, name, text, preset):
    """Réserve un mp3 (fabriqué plus tard, en parallèle) et renvoie son adresse dans le site."""
    jobs[os.path.join(ROOT, 'public', 'audio', lang, folder, f'{name}.mp3')] = (lang, text, preset)
    return f'/audio/{lang}/{folder}/{name}.mp3'


def voice_idle(lang, quest, data):
    for lines in (data.get('idle') or {}).values():
        for line in lines:
            preset = preset_for(lang, quest, line['who'])
            line['audio'] = clip(lang, 'idle', fingerprint(pronounced(lang, line['text']), preset), line['text'], preset)


def build_quest(lang, file):
    quest = os.path.splitext(os.path.basename(file))[0]
    data = read_json(file)
    folders.add((lang, quest))

    def handle(item, key, text, preset):
        item['audio'] = clip(lang, quest, f'{key}-{fingerprint([(pronounced(lang, text), preset)])}', text, preset)

    for key, lines in data.get('dialogs', {}).items():
        for i, line in enumerate(lines):
            handle(line, f'{key}-{i}', line['text'], preset_for(lang, quest, line['who']))
    for key, scroll in (data.get('scrolls') or {}).items():
        for i, panel in enumerate(scroll['panels']):
            handle(panel, f'scroll-{key}-{i}', panel['text'], CONFIG['voix'][lang]['narrateur'])
    voice_idle(lang, quest, data)
    outputs[file] = data


def lookup(tree, key):
    for part in key.split('.'):
        tree = tree.get(part) if isinstance(tree, dict) else None
    return tree


def goals(lang, quest, texts):
    """Les noms des personnes et des lieux que le jeu peut demander de rejoindre."""
    for chapter in read_json(os.path.join(ROOT, 'src', 'content', 'quests', f'{quest}.json'))['chapters']:
        world = read_json(os.path.join(ROOT, 'src', 'content', 'i18n', lang, 'worlds', f"{chapter['world']}.json"))
        names = {**world.get('names', {}), **texts.get('names', {})}
        for step in chapter['steps']:
            gifts = step.get('gifts', {})
            ids = [step.get('target'), step.get('zone'), *step.get('targets', []), *step.get('finds', []), *gifts, *gifts.values()]
            yield from (names[i] for i in ids if i in names)


def challenges(q, tr, narrator, keeper):
    """Les épreuves des missions du jour : tout ce qui y est lu à voix haute."""
    for riddle in (q.get('riddles') or {}).values():
        yield from ((riddle[k], keeper) for k in ['clue', 'hint'] if riddle.get(k))
    for quiz in (q.get('quizzes') or {}).values():
        for x in quiz:
            yield from ((text, narrator) for text in [x['question'], *(c['text'] for c in x['choices']), x['hint'], x['praise']])
    for order in (q.get('orders') or {}).values():
        texts = [x['text'] for x in order['items']]
        yield from ((text, narrator) for text in [order['question'], order['hint'], *texts, ' '.join(texts)])
    for pairs in (q.get('pairs') or {}).values():
        yield (pairs['question'], narrator)
        for x in pairs['items']:
            yield from ((x[k], narrator) for k in ['name', 'text'])
    for melody in (q.get('melodies') or {}).values():
        yield from ((text, narrator) for text in [melody['question'], tr('games.melodyDone', song=melody['song'])])
    for prayer in (q.get('prayers') or {}).values():
        yield from ((text, narrator) for text in [prayer['intro'], *prayer['lines'], prayer['ask'], *(g['text'] for g in prayer['gifts']), prayer.get('months', '')])
    if q.get('daily'):
        daily = q['daily']
        yield from ((text, narrator) for text in [q['title'], daily['learn'], daily.get('tease', ''), daily.get('card', ''), tr('daily.give', gift=daily['gift'])])


def build_phrases(lang, quest_files):
    """Le recueil : tous les autres textes que le jeu lit à voix haute."""
    ui = read_json(os.path.join(ROOT, 'src', 'content', 'i18n', lang, 'ui.json'))
    voices = CONFIG['voix'][lang]
    narrator, keeper = voices['narrateur'], voices[CONFIG['personnages']['gardien']]
    items = []  # (texte, voix)
    names, carried = [], []

    def tr(key, **vars):
        text = lookup(ui, key) or ''
        for k, v in vars.items():
            text = text.replace('{' + k + '}', v)
        return text

    for key in ['setup.heading', 'setup.intro', 'setup.readAloud', 'end.bravo', 'end.missionDone',
                'trait.heading', 'trait.jesus', 'where.none', 'hud.lostTouch', 'hud.lostKeys',
                'where.followTouch', 'where.followKeys', 'noel.text',
                *(f'games.{k}' for k in ['wrong', 'orderPictures', 'orderWords', 'pairsHelp', 'pairsPeek', 'pairsDone',
                                         'melodyTurn', 'melodyWrong', 'melodyGood', 'prayGiven', 'prayYear', 'praySilence']),
                *(f'daily.{k}' for k in ['heading', 'soon', 'back', 'missed', 'todayWaits', 'happy', 'allDone', 'relive', 'reliveText', 'nextMission', 'reliveDone', 'levelPetit', 'levelGrand'])]:
        items.append((tr(key), narrator))
    for key in ['veillee.welcome', 'veillee.activityIntro', 'veillee.prayerIntro', 'veillee.challengeIntro',
                'veillee.goodbye', 'life.keeperAsks', 'journal.keeper', 'journal.encourage', 'give.hintNeed', 'give.hintWho',
                *(f'search.{k}' for k in ['nothing', 'hint', 'heat0', 'heat1', 'heat2', 'heat3', 'lostTouch', 'lostKeys'])]:
        items.append((tr(key), keeper))
    for date in ui['daily']['day'].values():
        items += [(tr('daily.lit', date=date), narrator), (tr('daily.locked', date=date), narrator)]

    for qf in quest_files:
        quest = os.path.splitext(os.path.basename(qf))[0]
        q = read_json(qf)
        names += goals(lang, quest, q)
        items += [(q['trait']['name'], narrator), (q['trait']['description'], narrator),
                  (q['trait']['jesus'], narrator), (q['ending']['message'], narrator)]
        items += [(tr('announce.objective', text=o), narrator) for o in q.get('objectives', {}).values()]
        life = q.get('life')
        if life:
            items += [(life[k], keeper) for k in ['bibleQuestion', 'prayer', 'followup', 'activity', 'challenge']]
            items += [(f, keeper) for f in life.get('family', [])]
            items += [(life['verse'], narrator), (life['verseRef'], narrator)]
        items += challenges(q, tr, narrator, keeper)
        for chapter in read_json(os.path.join(ROOT, 'src', 'content', 'quests', f'{quest}.json'))['chapters']:
            carried += [q['names'][item] for step in chapter['steps'] for item in step.get('gifts', {})]
    for name in [*names, tr('where.zone')]:
        for key in ['where.guiding', 'where.here', 'where.looking']:
            items.append((tr(key, name=name), narrator))
    items += [(tr('give.carry', name=name), narrator) for name in carried]
    for distance in ['close', 'near', 'far']:
        for direction in ui['where']['dirs'].values():
            items.append((tr('where.direction', distance=tr('where.' + distance), dir=direction), narrator))

    manifest = {}
    for text, preset in items:
        k = phrase_key(text)
        if k and k not in manifest:
            manifest[k] = clip(lang, 'phrases', fingerprint(pronounced(lang, text), preset), text, preset)
    folders.add((lang, 'phrases'))
    outputs[os.path.join(ROOT, 'public', 'audio', lang, 'phrases.json')] = manifest


def clean():
    """Les anciens mp3 (texte modifié depuis) ne servent plus."""
    for lang, folder in folders:
        for old in glob.glob(os.path.join(ROOT, 'public', 'audio', lang, folder, '*.mp3')):
            if old not in jobs:
                os.remove(old)


def collect(langs, only):
    for store in (jobs, outputs, folders):
        store.clear()
    for lang in langs:
        quest_files = sorted(glob.glob(os.path.join(ROOT, 'src', 'content', 'i18n', lang, 'quests', '*.json')))
        for qf in quest_files:
            if not only or os.path.splitext(os.path.basename(qf))[0] in only:
                build_quest(lang, qf)
        if not only:
            for wf in sorted(glob.glob(os.path.join(ROOT, 'src', 'content', 'i18n', lang, 'worlds', '*.json'))):
                data = read_json(wf)
                voice_idle(lang, 'monde', data)
                outputs[wf] = data
            folders.add((lang, 'idle'))
        if not only or 'phrases' in only:
            build_phrases(lang, quest_files)
    return [(path, *job) for path, job in jobs.items() if not os.path.exists(path)]


def main():
    args = sys.argv[1:]
    langs = [a for a in args if a in CONFIG['voix']] or list(CONFIG['voix'])
    only = [a for a in args if a not in CONFIG['voix']]
    # Un texte peut être corrigé pendant la fabrication : on relit tout avant d'écrire.
    while todo := collect(langs, only):
        print(f'{len(jobs)} répliques, {len(todo)} à fabriquer', flush=True)
        with Pool(WORKERS, initializer=load) as pool:
            for n, _ in enumerate(pool.imap_unordered(render, todo), 1):
                if n % 50 == 0 or n == len(todo):
                    print(f'  {n} / {len(todo)}', flush=True)
    for path, data in outputs.items():
        write_json(path, data)
    clean()


if __name__ == '__main__':
    main()
