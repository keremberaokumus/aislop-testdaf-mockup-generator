import { store } from '../core/store.js';
import { geminiClient } from '../core/gemini-client.js';

class WortschatzModule {
  constructor() {
    this.subMode = 'sm2'; // 'sm2' | 'cloze' | 'list'
    this.flipped = false;
    this.clozeIndex = 0;
    this.clozeInputMode = 'choice'; // 'choice' | 'type'
    this.clozeFeedback = null;
  }

  getDueCards() {
    const now = Date.now();
    const due = store.state.vocabDeck.filter((c) => (c.due || 0) <= now);
    return due.length > 0 ? due : store.state.vocabDeck;
  }

  rateSm2Card(cardId, quality) {
    // SM-2 algorithm (quality: 1=Again, 3=Hard, 4=Good, 5=Easy)
    const deck = store.state.vocabDeck.map((c) => {
      if (c.id !== cardId) return c;
      let reps = c.reps || 0;
      let interval = c.interval || 0;
      let ease = c.ease || 2.5;

      if (quality < 3) {
        reps = 0;
        interval = 0;
      } else {
        if (reps === 0) interval = 1;
        else if (reps === 1) interval = 4;
        else interval = Math.min(30, Math.round(interval * ease));
        reps += 1;
      }

      ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
      const due = interval === 0 ? Date.now() + 60 * 1000 : Date.now() + interval * 24 * 60 * 60 * 1000;

      return { ...c, reps, interval, ease, due };
    });

    this.flipped = false;
    store.update({ vocabDeck: deck });
  }

  buildClozeSentence(card) {
    const target = card.clozeTarget || card.term.split(' ')[0];
    const escaped = target.replace(/[.*+?^${}()|[\]\]/g, '\$&');
    const regex = new RegExp(escaped, 'i');
    if (regex.test(card.example)) {
      return {
        target,
        masked: card.example.replace(regex, '<span class="cloze-blank">[ ________ ]</span>')
      };
    }
    return {
      target,
      masked: `${card.example} <br/><span class="cloze-blank">[ ________ ]</span>`
    };
  }

  getClozeChoices(currentCard, target) {
    const pool = store.state.vocabDeck
      .filter((c) => c.id !== currentCard.id)
      .map((c) => c.clozeTarget || c.term.split(' ')[0])
      .filter((w) => w && w.toLowerCase() !== target.toLowerCase());

    const shuffled = pool.sort(() => Math.random() - 0.5).slice(0, 3);
    while (shuffled.length < 3) {
      shuffled.push(['Maßnahme', 'Entwicklung', 'Erkenntnis'][shuffled.length]);
    }
    return [target, ...shuffled].sort(() => Math.random() - 0.5);
  }

  submitClozeAnswer(answer, target) {
    const cleanUser = answer.trim().toLowerCase();
    const cleanTarget = target.trim().toLowerCase();
    const isCorrect = cleanUser === cleanTarget;

    const stats = { ...store.state.clozeStats };
    if (isCorrect) {
      stats.xp += 15;
      stats.streak += 1;
      stats.solved += 1;
      this.clozeFeedback = { ok: true, msg: `Richtig! (+15 XP) — Lösung: ${target}` };
    } else {
      stats.streak = 0;
      this.clozeFeedback = { ok: false, msg: `Nicht ganz. Richtig wäre: „${target}“` };
    }

    store.update({ clozeStats: stats });
  }

  exportAnkiCsv() {
    const rows = store.state.vocabDeck.map((c) => {
      const front = `${c.meaning} (${c.source || 'TestDaF'})`.replace(/;/g, ',');
      const back = `${c.term} — ${c.example}`.replace(/;/g, ',');
      return `${front};${back}`;
    });
    const csvContent = '﻿' + rows.join('
');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TestDaF_Anki_Deck_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async generateExtraCards() {
    const topic = prompt('Für welches TestDaF-Thema sollen +15 neue C1-Karten generiert werden?', 'Hochschule & Wissenschaft');
    if (!topic) return;
    try {
      const cards = await geminiClient.generateVocabPack(topic);
      const added = store.addVocabularyItems(cards, topic);
      alert(`${added} neue C1-Karten wurden hinzugefügt!`);
    } catch (err) {
      alert(`Fehler: ${err.message}`);
    }
  }

  render() {
    const container = document.getElementById('wortschatz-view-container');
    if (!container) return;

    const deck = store.state.vocabDeck;
    const dueCards = this.getDueCards();
    const stats = store.state.clozeStats;

    let bodyHtml = '';

    if (this.subMode === 'sm2') {
      const card = dueCards[0];
      if (!card) {
        bodyHtml = `<p>Keine Karten im Deck vorhanden.</p>`;
      } else {
        bodyHtml = `
          <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:var(--text-muted);">
            <span>Fällig: ${dueCards.length} / ${deck.length} Karten</span>
            <span>Quelle: ${card.source || 'TestDaF'}</span>
          </div>
          <div class="flashcard-stage">
            <div class="flashcard" id="sm2-flip-card">
              ${
                !this.flipped
                  ? `<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.06em; color:var(--primary); font-weight:700; margin-bottom:0.5rem;">Bedeutung / Impuls (Tippen zum Umdrehen)</div>
                     <div style="font-size:1.2rem; font-weight:700;">${card.meaning}</div>`
                  : `<div style="font-size:1.3rem; font-weight:800; color:var(--primary); margin-bottom:0.5rem;">${card.term}</div>
                     <div style="font-size:0.92rem; color:var(--text-muted); margin-bottom:0.75rem;">${card.meaning}</div>
                     <div style="font-style:italic; background:var(--surface-alt); padding:0.65rem 0.9rem; border-radius:8px;">„${card.example}“</div>`
              }
            </div>
          </div>
          <div class="sm2-rating-grid">
            <button class="btn btn-danger" data-rate="1" data-cid="${card.id}">Nochmal (1m)</button>
            <button class="btn btn-secondary" data-rate="3" data-cid="${card.id}">Schwer (1T)</button>
            <button class="btn btn-primary" data-rate="4" data-cid="${card.id}">Gut (${Math.max(1, card.interval || 1)}T)</button>
            <button class="btn btn-success" data-rate="5" data-cid="${card.id}">Einfach (${Math.min(30, Math.max(4, Math.round((card.interval || 2) * 2.5)))}T)</button>
          </div>`;
      }
    } else if (this.subMode === 'cloze') {
      const card = deck[this.clozeIndex % deck.length];
      const { target, masked } = this.buildClozeSentence(card);
      const choices = this.getClozeChoices(card, target);

      bodyHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
          <span style="font-size:0.84rem; color:var(--text-muted);">Hinweis: <strong>${card.meaning}</strong></span>
          <div class="btn-row">
            <button class="btn btn-sm ${this.clozeInputMode === 'choice' ? 'btn-primary' : 'btn-secondary'}" id="cloze-mode-choice">4 Optionen (Einhand)</button>
            <button class="btn btn-sm ${this.clozeInputMode === 'type' ? 'btn-primary' : 'btn-secondary'}" id="cloze-mode-type">Eintippen</button>
          </div>
        </div>

        <div class="cloze-sentence">${masked}</div>

        ${
          this.clozeInputMode === 'choice'
            ? `<div class="grid-2">
                ${choices
                  .map(
                    (opt) =>
                      `<button type="button" class="btn btn-secondary cloze-choice-btn" data-ans="${opt}">${opt}</button>`
                  )
                  .join('')}
              </div>`
            : `<div>
                <div style="display:flex; gap:0.5rem;">
                  <input type="text" class="input" id="cloze-type-input" placeholder="Fehlendes Wort eingeben..." autocomplete="off" />
                  <button class="btn btn-primary" id="cloze-type-submit">Prüfen</button>
                </div>
                <div class="umlaut-bar">
                  ${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü']
                    .map((ch) => `<button type="button" class="umlaut-btn" data-ch="${ch}">${ch}</button>`)
                    .join('')}
                </div>
              </div>`
        }

        ${
          this.clozeFeedback
            ? `<div style="margin-top:0.85rem; padding:0.75rem; border-radius:8px; background:${
                this.clozeFeedback.ok ? 'var(--success-soft)' : 'var(--danger-soft)'
              }; color:${this.clozeFeedback.ok ? 'var(--success)' : 'var(--danger)'}; font-weight:600; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <span>${this.clozeFeedback.msg}</span>
                <button class="btn btn-primary btn-sm" id="cloze-next-btn">Nächster Satz →</button>
              </div>`
            : ''
        }
      `;
    } else {
      bodyHtml = `
        <div style="max-height:420px; overflow-y:auto; display:flex; flex-direction:column; gap:0.55rem;">
          ${deck
            .map(
              (c) => `
            <div style="padding:0.75rem; border:1px solid var(--border); border-radius:8px; background:var(--surface-alt);">
              <div style="display:flex; justify-content:space-between; gap:0.5rem;">
                <strong style="color:var(--primary);">${c.term}</strong>
                <span style="font-size:0.75rem; color:var(--text-muted);">Wdh: ${c.reps || 0} · Intervall: ${c.interval || 0}T</span>
              </div>
              <div style="font-size:0.86rem;">${c.meaning}</div>
              <div style="font-size:0.82rem; color:var(--text-muted); font-style:italic; margin-top:0.2rem;">„${c.example}“</div>
            </div>`
            )
            .join('')}
        </div>`;
    }

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Wortschatz Studio — Anki SM-2 & Clozemaster</h2>
            <div style="font-size:0.8rem; color:var(--text-muted);">
              Deck: <strong>${deck.length} Karten</strong> · XP: <strong>${stats.xp}</strong> · Serie: <strong>${stats.streak}</strong>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-secondary btn-sm" id="gen-vocab-pack-btn">+15 KI-Karten</button>
            <button class="btn btn-primary btn-sm" id="export-anki-csv-btn">Anki CSV Export</button>
          </div>
        </div>

        <div class="btn-row" style="margin-bottom:1rem;">
          <button class="btn btn-sm ${this.subMode === 'sm2' ? 'btn-primary' : 'btn-secondary'}" data-sub="sm2">Anki Karteikarten (SM-2)</button>
          <button class="btn btn-sm ${this.subMode === 'cloze' ? 'btn-primary' : 'btn-secondary'}" data-sub="cloze">Clozemaster Lückensätze</button>
          <button class="btn btn-sm ${this.subMode === 'list' ? 'btn-primary' : 'btn-secondary'}" data-sub="list">Alle Karten (${deck.length})</button>
        </div>

        ${bodyHtml}
      </div>
    `;

    container.querySelectorAll('[data-sub]').forEach((b) =>
      b.addEventListener('click', () => {
        this.subMode = b.dataset.sub;
        this.clozeFeedback = null;
        this.render();
      })
    );

    container.querySelector('#sm2-flip-card')?.addEventListener('click', () => {
      this.flipped = !this.flipped;
      this.render();
    });

    container.querySelectorAll('[data-rate]').forEach((b) =>
      b.addEventListener('click', () => this.rateSm2Card(b.dataset.cid, Number(b.dataset.rate)))
    );

    container.querySelector('#cloze-mode-choice')?.addEventListener('click', () => {
      this.clozeInputMode = 'choice';
      this.render();
    });
    container.querySelector('#cloze-mode-type')?.addEventListener('click', () => {
      this.clozeInputMode = 'type';
      this.render();
    });

    const currentCard = deck[this.clozeIndex % deck.length];
    const currentTarget = currentCard ? this.buildClozeSentence(currentCard).target : '';

    container.querySelectorAll('.cloze-choice-btn').forEach((b) =>
      b.addEventListener('click', () => this.submitClozeAnswer(b.dataset.ans, currentTarget))
    );

    container.querySelector('#cloze-type-submit')?.addEventListener('click', () => {
      const val = container.querySelector('#cloze-type-input')?.value || '';
      this.submitClozeAnswer(val, currentTarget);
    });

    container.querySelectorAll('.umlaut-btn').forEach((b) =>
      b.addEventListener('click', () => {
        const inp = container.querySelector('#cloze-type-input');
        if (!inp) return;
        inp.value += b.dataset.ch;
        inp.focus();
      })
    );

    container.querySelector('#cloze-next-btn')?.addEventListener('click', () => {
      this.clozeIndex++;
      this.clozeFeedback = null;
      this.render();
    });

    container.querySelector('#export-anki-csv-btn')?.addEventListener('click', () => this.exportAnkiCsv());
    container.querySelector('#gen-vocab-pack-btn')?.addEventListener('click', () => this.generateExtraCards());
  }
}

export const wortschatzModule = new WortschatzModule();
