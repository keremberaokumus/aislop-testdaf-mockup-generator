import { store } from './store.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildSectionSheetsHtml(exam, section, secIdx, includeSolutions) {
  const headerLeft = `TestDaF Leseverstehen · ${escapeHtml(exam.topic)}`;
  const headerRight = `Teil ${secIdx + 1} (${section.sectionType.toUpperCase()})`;

  let page1Body = '';
  if (section.sectionType === 'lesetext1') {
    page1Body = `
      <div style="font-weight:700; margin-bottom:5px; font-size:9.5pt;">${escapeHtml(section.headline)}</div>
      <div class="print-lt1-grid">
        ${section.miniTexts
          .map(
            (t) => `
          <div class="print-lt1-box">
            <strong>[${escapeHtml(t.id)}] ${escapeHtml(t.title)}</strong><br/>
            <span>${escapeHtml(t.body)}</span>
          </div>`
          )
          .join('')}
      </div>`;
  } else {
    page1Body = `
      <div style="font-weight:700; font-size:10.5pt; margin-bottom:2px;">${escapeHtml(section.headline)}</div>
      <div style="font-style:italic; font-size:8.5pt; margin-bottom:6px;">${escapeHtml(section.subtitle || '')}</div>
      <div class="print-two-col">
        ${(section.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>`;
  }

  const questionsHtml = (section.questions || [])
    .map((q) => {
      if (section.sectionType === 'lesetext1') {
        return `<div class="print-q-item"><strong>${q.number}.</strong> ${escapeHtml(q.stem)} &nbsp; <strong>[ ___ ]</strong></div>`;
      }
      if (section.sectionType === 'lesetext2') {
        return `
          <div class="print-q-item">
            <strong>${q.number}.</strong> ${escapeHtml(q.stem)}<br/>
            <span>&#9744; <strong>A:</strong> ${escapeHtml(q.options?.A)} &nbsp; &#9744; <strong>B:</strong> ${escapeHtml(q.options?.B)} &nbsp; &#9744; <strong>C:</strong> ${escapeHtml(q.options?.C)}</span>
          </div>`;
      }
      return `
        <div class="print-q-item">
          <strong>${q.number}.</strong> ${escapeHtml(q.stem)}<br/>
          <span>&#9744; Ja &nbsp;&nbsp; &#9744; Nein &nbsp;&nbsp; &#9744; Text sagt dazu nichts</span>
        </div>`;
    })
    .join('');

  const bubbleCols =
    section.sectionType === 'lesetext1'
      ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X']
      : section.sectionType === 'lesetext2'
      ? ['A', 'B', 'C']
      : ['Ja', 'Nein', 'T.s.n.'];

  const bubbleRows = (section.questions || [])
    .map(
      (q) => `
      <tr>
        <td><strong>${q.number}</strong></td>
        ${bubbleCols.map(() => '<td>&#9711;</td>').join('')}
      </tr>`
    )
    .join('');

  const keyHtml = includeSolutions
    ? `<div class="print-key-footer"><strong>Lösungsschlüssel:</strong> ${(section.questions || [])
        .map((q) => `${q.number}:${q.correctAnswer}`)
        .join(' | ')}</div>`
    : '';

  return `
    <div class="print-sheet">
      <div class="print-sheet-inner">
        <div class="print-header-bar"><span>${headerLeft}</span><span>${headerRight} — Seite 1 (Text)</span></div>
        ${page1Body}
      </div>
    </div>
    <div class="print-sheet">
      <div class="print-sheet-inner">
        <div class="print-header-bar"><span>${headerLeft}</span><span>${headerRight} — Seite 2 (Aufgaben & Antwortbogen)</span></div>
        <div class="print-q-list">${questionsHtml}</div>
        <table class="print-bubble-table">
          <thead>
            <tr>
              <th>Nr.</th>
              ${bubbleCols.map((c) => `<th>${c}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${bubbleRows}</tbody>
        </table>
        ${keyHtml}
      </div>
    </div>
  `;
}

export function preparePrintSheets(includeSolutions = false) {
  const exam = store.state.currentExam;
  const root = document.getElementById('print-root');
  if (!exam || !root) return false;

  root.innerHTML = exam.sections
    .map((sec, idx) => buildSectionSheetsHtml(exam, sec, idx, includeSolutions))
    .join('');
  return true;
}

export function calibratePrintScale() {
  const sheets = document.querySelectorAll('#print-root .print-sheet');
  sheets.forEach((sheet) => {
    const inner = sheet.querySelector('.print-sheet-inner');
    if (!inner) return;
    inner.style.transform = 'none';
    inner.style.width = '100%';
    const maxH = sheet.clientHeight || 1035;
    const actualH = inner.scrollHeight;
    if (actualH > maxH && actualH > 0) {
      const ratio = Math.max(0.68, (maxH - 4) / actualH);
      inner.style.transform = `scale(${ratio.toFixed(4)})`;
      inner.style.width = `${(100 / ratio).toFixed(2)}%`;
    }
  });
}

export function triggerAutoFitPrint(includeSolutions = false) {
  if (!preparePrintSheets(includeSolutions)) {
    alert('Bitte zuerst einen Modelltest generieren oder laden.');
    return;
  }
  setTimeout(() => {
    calibratePrintScale();
    window.print();
  }, 80);
}

export function openPrintPreviewModal(includeSolutions = false) {
  if (!preparePrintSheets(includeSolutions)) {
    alert('Bitte zuerst einen Modelltest generieren oder laden.');
    return;
  }
  const modal = document.getElementById('print-preview-modal');
  const body = document.getElementById('print-preview-body');
  const root = document.getElementById('print-root');
  if (!modal || !body || !root) return;

  body.innerHTML = `<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:1rem;">
    ${Array.from(root.querySelectorAll('.print-sheet'))
      .map(
        (s, i) => `
      <div style="background:#fff; color:#000; border:1px solid #94a3b8; border-radius:8px; padding:12px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
        <div style="font-size:0.75rem; font-weight:700; color:#1e3a8a; margin-bottom:6px;">A4-Blatt ${i + 1}</div>
        ${s.innerHTML}
      </div>`
      )
      .join('')}
  </div>`;
  modal.classList.add('open');
}
