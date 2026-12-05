import { store } from '../core/store.js';
import { triggerAutoFitPrint, openPrintPreviewModal } from '../core/print-engine.js';

class LeseverstehenModule {
  constructor() {
    this.timerId = null;
    this.secondsLeft = 20 * 60;
    this.mobilePane = 'text';
  }

  startExam(exam, saveToHistory = true) {
    clearInterval(this.timerId);
    this.secondsLeft = (exam.durationMinutes || 20) * 60;
    this.mobilePane = 'text';

    const nextHistory = saveToHistory
      ? [exam, ...store.state.history.filter((h) => h.id !== exam.id)].slice(0, 40)
      : store.state.history;

    store.update({
      activeTab: 'exam',
      currentExam: exam,
      userAnswers: {},
      examSubmitted: false,
      history: nextHistory
    });

    this.startTimer();
  }

  startTimer() {
    clearInterval(this.timerId);
    this.updateTimerDom();
    this.timerId = setInterval(() => {
      if (store.state.examSubmitted) {
        clearInterval(this.timerId);
        return;
      }
      if (this.secondsLeft > 0) {
        this.secondsLeft--;
        this.updateTimerDom();
      } else {
        clearInterval(this.timerId);
        this.submitExam();
      }
    }, 1000);
  }

  updateTimerDom() {
    const el = document.getElementById('exam-timer-display');
    if (!el) return;
    const mins = Math.floor(this.secondsLeft / 60);
    const secs = this.secondsLeft % 60;
    el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    el.className = 'timer-box';
    if (this.secondsLeft <= 60) el.classList.add('danger');
    else if (this.secondsLeft <= 300) el.classList.add('warning');
  }

  selectAnswer(qNum, value) {
    if (store.state.examSubmitted) return;
    const nextAnswers = { ...store.state.userAnswers, [qNum]: value };
    store.update({ userAnswers: nextAnswers }, { sync: false });
  }

  submitExam() {
    const exam = store.state.currentExam;
    if (!exam) return;
    clearInterval(this.timerId);

    let total = 0;
    let correct = 0;
    for (const sec of exam.sections) {
      for (const q of sec.questions) {
        total++;
        if (store.state.userAnswers[q.number] === q.correctAnswer) {
          correct++;
        }
      }
    }

    const ratio = total > 0 ? correct / total : 0;
    const tdnEstimate = ratio >= 0.8 ? 'TDN 5' : ratio >= 0.6 ? 'TDN 4' : ratio >= 0.4 ? 'TDN 3' : 'Unter TDN 3';

    const updatedHistory = store.state.history.map((h) =>
      h.id === exam.id ? { ...h, lastScore: `${correct}/${total}`, tdnEstimate } : h
    );

    store.update({
      examSubmitted: true,
      history: updatedHistory
    });
  }

  harvestExamVocab() {
    const exam = store.state.currentExam;
    if (!exam) return;
    const allVocab = exam.sections.flatMap((s) => s.vocabulary || []);
    const added = store.addVocabularyItems(allVocab, exam.topic);
    alert(`${added} neue akademische Vokabeln wurden in dein Anki/Clozemaster-Deck übernommen!`);
  }

  render() {
    const container = document.getElementById('exam-view-container');
    if (!container) return;
    const exam = store.state.currentExam;

    if (!exam) {
      container.innerHTML = `
        <div class="card" style="text-align:center; padding:2.5rem 1rem;">
          <h3 style="margin-top:0;">Noch kein Modelltest geladen</h3>
          <p style="color:var(--text-muted); max-width:480px; margin:0 auto 1.25rem;">
            Generiere im Tab <strong>Generator</strong> einen neuen Lesetest mit Gemini oder lade sofort einen der drei Offline-Beispieltests.
          </p>
          <button class="btn btn-primary" id="goto-gen-btn">Zum Modelltest-Generator</button>
        </div>`;
      container.querySelector('#goto-gen-btn')?.addEventListener('click', () => {
        store.update({ activeTab: 'generator' }, { sync: false });
      });
      return;
    }

    let totalQ = 0;
    let correctQ = 0;
    exam.sections.forEach((sec) =>
      sec.questions.forEach((q) => {
        totalQ++;
        if (store.state.userAnswers[q.number] === q.correctAnswer) correctQ++;
      })
    );
    const ratio = totalQ > 0 ? correctQ / totalQ : 0;
    const tdn = ratio >= 0.8 ? 'TDN 5' : ratio >= 0.6 ? 'TDN 4' : ratio >= 0.4 ? 'TDN 3' : 'Unter TDN 3';

    const sectionsHtml = exam.sections
      .map((sec, sIdx) => {
        const textHtml =
          sec.sectionType === 'lesetext1'
            ? `<div class="lt1-grid">${sec.miniTexts
                .map(
                  (t) => `
                <div class="lt1-card">
                  <div class="lt1-card-head">
                    <span class="lt1-letter">${t.id}</span>
                    <strong>${t.title}</strong>
                  </div>
                  <div style="font-size:0.92rem;">${t.body}</div>
                </div>`
                )
                .join('')}</div>`
            : `<div class="passage-body">${(sec.paragraphs || []).map((p) => `<p>${p}</p>`).join('')}</div>`;

        const qHtml = sec.questions
          .map((q) => {
            const chosen = store.state.userAnswers[q.number] || '';
            const isCorrect = chosen === q.correctAnswer;
            const statusCls = store.state.examSubmitted ? (isCorrect ? 'correct' : 'incorrect') : '';

            let controlsHtml = '';
            if (sec.sectionType === 'lesetext1') {
              const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X'];
              controlsHtml = `<div class="lt1-letter-grid">
                ${letters
                  .map(
                    (l) =>
                      `<button type="button" class="lt1-opt ${chosen === l ? 'selected' : ''}" data-q="${q.number}" data-val="${l}">${l}</button>`
                  )
                  .join('')}
              </div>`;
            } else if (sec.sectionType === 'lesetext2') {
              controlsHtml = `<div class="options-list">
                ${['A', 'B', 'C']
                  .map(
                    (opt) => `
                  <button type="button" class="option-btn ${chosen === opt ? 'selected' : ''}" data-q="${q.number}" data-val="${opt}">
                    <span class="option-code">${opt}</span>
                    <span>${q.options?.[opt] || ''}</span>
                  </button>`
                  )
                  .join('')}
              </div>`;
            } else {
              controlsHtml = `<div class="options-list">
                ${['Ja', 'Nein', 'Text sagt dazu nichts']
                  .map(
                    (opt) => `
                  <button type="button" class="option-btn ${chosen === opt ? 'selected' : ''}" data-q="${q.number}" data-val="${opt}">
                    <span class="option-code">${opt === 'Text sagt dazu nichts' ? '?' : opt[0]}</span>
                    <span>${opt}</span>
                  </button>`
                  )
                  .join('')}
              </div>`;
            }

            const expHtml = store.state.examSubmitted
              ? `<div class="explanation-box">
                  <strong>Lösung: ${q.correctAnswer}</strong> ${isCorrect ? '✅' : `❌ (Deine Wahl: ${chosen || '—'})`}<br/>
                  <span style="color:var(--text-muted);">Beleg: „${q.evidence}“</span><br/>
                  <span>${q.explanation}</span>
                </div>`
              : '';

            return `
              <div class="question-card ${statusCls}">
                <div class="q-stem"><span class="q-num">${q.number}</span> ${q.stem}</div>
                ${controlsHtml}
                ${expHtml}
              </div>`;
          })
          .join('');

        return `
          <div style="margin-bottom:1.75rem;">
            <div class="exam-split" data-mobile-view="${this.mobilePane}">
              <div class="passage-pane">
                <div class="badge-pill" style="display:inline-block; margin-bottom:0.4rem;">Teil ${sIdx + 1} · ${sec.sectionType.toUpperCase()}</div>
                <h2 class="passage-title">${sec.headline}</h2>
                <div class="passage-subtitle">${sec.subtitle || sec.instruction || ''}</div>
                ${textHtml}
              </div>
              <div class="questions-pane">
                ${qHtml}
              </div>
            </div>
          </div>`;
      })
      .join('');

    const resultBanner = store.state.examSubmitted
      ? `<div class="card" style="background:var(--primary-soft); border-color:#93c5fd;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
            <div>
              <h3 style="margin:0; color:var(--primary);">Auswertung: ${correctQ} von ${totalQ} Punkten (${Math.round(ratio * 100)} %) — Einstufung: ${tdn}</h3>
              <p style="margin:0.25rem 0 0; font-size:0.86rem; color:var(--text-muted);">Modell: ${exam.modelsUsed.join(', ')}</p>
            </div>
            <div class="btn-row">
              <button class="btn btn-success btn-sm" id="harvest-vocab-btn">+ Vokabeln ins Anki-Deck</button>
              <button class="btn btn-secondary btn-sm" id="retake-exam-btn">Erneut lösen</button>
            </div>
          </div>
        </div>`
      : '';

    container.innerHTML = `
      <div class="exam-toolbar">
        <div>
          <strong>${exam.topic}</strong>
          <div style="font-size:0.78rem; color:var(--text-muted);">Modell: ${exam.modelsUsed.join(', ')}</div>
        </div>
        <div class="btn-row">
          <div id="exam-timer-display" class="timer-box">20:00</div>
          <label style="font-size:0.8rem; display:inline-flex; align-items:center; gap:0.3rem; cursor:pointer;">
            <input type="checkbox" id="print-with-solutions" /> Lösungen drucken
          </label>
          <button class="btn btn-secondary btn-sm" id="preview-2page-btn">2-Seiten Vorschau</button>
          <button class="btn btn-secondary btn-sm" id="print-2page-btn">Drucken (A4)</button>
          ${
            store.state.examSubmitted
              ? ''
              : '<button class="btn btn-primary btn-sm" id="submit-exam-btn">Abgeben & Auswerten</button>'
          }
        </div>
      </div>

      <div class="mobile-exam-toggle">
        <button type="button" class="${this.mobilePane === 'text' ? 'active' : ''}" data-pane="text">📖 Text lesen</button>
        <button type="button" class="${this.mobilePane === 'answers' ? 'active' : ''}" data-pane="answers">✍️ Antwortbogen (${Object.keys(store.state.userAnswers).length}/${totalQ})</button>
      </div>

      ${resultBanner}
      ${sectionsHtml}
    `;

    this.updateTimerDom();

    container.querySelectorAll('[data-pane]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mobilePane = btn.dataset.pane;
        this.render();
      });
    });

    container.querySelectorAll('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectAnswer(Number(btn.dataset.q), btn.dataset.val);
      });
    });

    container.querySelector('#submit-exam-btn')?.addEventListener('click', () => this.submitExam());
    container.querySelector('#harvest-vocab-btn')?.addEventListener('click', () => this.harvestExamVocab());
    container.querySelector('#retake-exam-btn')?.addEventListener('click', () => this.startExam(exam, false));

    container.querySelector('#print-2page-btn')?.addEventListener('click', () => {
      const withSol = Boolean(container.querySelector('#print-with-solutions')?.checked);
      triggerAutoFitPrint(withSol);
    });

    container.querySelector('#preview-2page-btn')?.addEventListener('click', () => {
      const withSol = Boolean(container.querySelector('#print-with-solutions')?.checked);
      openPrintPreviewModal(withSol);
    });
  }
}

export const leseverstehenModule = new LeseverstehenModule();
