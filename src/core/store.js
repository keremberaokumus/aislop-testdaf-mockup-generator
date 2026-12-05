import { LEGACY_MODEL_MAP } from '../config/models.js';
import { STARTER_CARDS } from '../data/redemittel.js';

const STORAGE_KEY = 'testdaf_studio_modular_v1';

function createDefaultState() {
  return {
    apiKey: '',
    preferredModel: 'gemini-3.8-flash',
    activeTab: 'generator',
    currentExam: null,
    userAnswers: {},
    examSubmitted: false,
    scratchpad: '',
    history: [],
    vocabDeck: STARTER_CARDS.map((c, idx) => ({
      ...c,
      id: `starter_${idx + 1}`,
      reps: 0,
      interval: 0,
      ease: 2.5,
      due: Date.now()
    })),
    clozeStats: {
      xp: 0,
      streak: 0,
      solved: 0
    },
    updatedAt: Date.now()
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    const base = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (parsed.preferredModel && LEGACY_MODEL_MAP[parsed.preferredModel]) {
        parsed.preferredModel = LEGACY_MODEL_MAP[parsed.preferredModel];
      }
      return {
        ...base,
        ...parsed,
        clozeStats: { ...base.clozeStats, ...(parsed.clozeStats || {}) },
        vocabDeck: Array.isArray(parsed.vocabDeck) && parsed.vocabDeck.length > 0 ? parsed.vocabDeck : base.vocabDeck
      };
    } catch {
      return base;
    }
  }

  saveLocal() {
    try {
      this.state.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.state));
  }

  update(patch, { sync = true } = {}) {
    Object.assign(this.state, patch);
    this.saveLocal();
    this.notify();
    if (sync && window.__scheduleCloudSync) {
      window.__scheduleCloudSync();
    }
  }

  addVocabularyItems(items = [], sourceTag = 'TestDaF') {
    if (!Array.isArray(items) || items.length === 0) return 0;
    const existingTerms = new Set(this.state.vocabDeck.map((c) => c.term.toLowerCase().trim()));
    let added = 0;
    const nextDeck = [...this.state.vocabDeck];

    for (const item of items) {
      if (!item || !item.term || !item.example) continue;
      const key = item.term.toLowerCase().trim();
      if (existingTerms.has(key)) continue;
      existingTerms.add(key);
      nextDeck.unshift({
        id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        term: item.term.trim(),
        meaning: (item.meaning || '').trim(),
        example: item.example.trim(),
        clozeTarget: (item.clozeTarget || item.term.split(' ')[0]).trim(),
        source: sourceTag,
        reps: 0,
        interval: 0,
        ease: 2.5,
        due: Date.now()
      });
      added++;
    }

    if (added > 0) {
      this.update({ vocabDeck: nextDeck });
    }
    return added;
  }

  mergeCloudData(cloud) {
    if (!cloud || typeof cloud !== 'object') return;
    const localHistoryMap = new Map(this.state.history.map((h) => [h.id, h]));
    if (Array.isArray(cloud.history)) {
      for (const item of cloud.history) {
        if (item && item.id && !localHistoryMap.has(item.id)) {
          localHistoryMap.set(item.id, item);
        }
      }
    }

    const deckMap = new Map(this.state.vocabDeck.map((c) => [c.term.toLowerCase().trim(), c]));
    if (Array.isArray(cloud.vocabDeck)) {
      for (const card of cloud.vocabDeck) {
        if (!card || !card.term) continue;
        const k = card.term.toLowerCase().trim();
        const existing = deckMap.get(k);
        if (!existing || (card.reps || 0) > (existing.reps || 0)) {
          deckMap.set(k, card);
        }
      }
    }

    const mergedStats = {
      xp: Math.max(this.state.clozeStats.xp || 0, cloud.clozeStats?.xp || 0),
      streak: Math.max(this.state.clozeStats.streak || 0, cloud.clozeStats?.streak || 0),
      solved: Math.max(this.state.clozeStats.solved || 0, cloud.clozeStats?.solved || 0)
    };

    this.state.history = Array.from(localHistoryMap.values()).slice(0, 50);
    this.state.vocabDeck = Array.from(deckMap.values());
    this.state.clozeStats = mergedStats;
    if (!this.state.apiKey && cloud.apiKey) {
      this.state.apiKey = cloud.apiKey;
    }
    this.saveLocal();
    this.notify();
  }

  exportBackupJSON() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'TestDaF Studio Modular',
      history: this.state.history,
      vocabDeck: this.state.vocabDeck,
      clozeStats: this.state.clozeStats
    };
    return JSON.stringify(payload, null, 2);
  }

  importBackupJSON(jsonString) {
    const parsed = JSON.parse(jsonString);
    this.mergeCloudData(parsed);
  }
}

export const store = new Store();
