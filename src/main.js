import { GEMINI_MODELS, TOPIC_PRESETS } from './config/models.js';
import { store } from './core/store.js';
import { firebaseSync } from './core/firebase.js';
import { geminiClient } from './core/gemini-client.js';
import { DEMO_EXAMS } from './data/demo-exams.js';
import { leseverstehenModule } from './modules/leseverstehen.js';
import { wortschatzModule } from './modules/wortschatz.js';
import { renderUpcomingModules } from './modules/upcoming.js';

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function renderGeneratorControls() {
  const modelSelect = document.getElementById('model-select');
  const topicSelect = document.getElementById('topic-select');
  const apiKeyInput = document.getElementById('api-key-input');

  if (modelSelect && modelSelect.options.length === 0) {
    GEMINI_MODELS.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.label;
      modelSelect.appendChild(opt);
    });
  }
  if (modelSelect) modelSelect.value = store.state.preferredModel;

  if (topicSelect && topicSelect.options.length === 0) {
    TOPIC_PRESETS.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      topicSelect.appendChild(opt);
    });
  }

  if (apiKeyInput && apiKeyInput.value !== store.state.apiKey) {
    apiKeyInput.value = store.state.apiKey;
  }
}

function renderHistoryView() {
  const container = document.getElementById('history-list-container');
  if (!container) return;
  const list = store.state.history;

  if (list.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted);">Noch keine generierten Prüfungen gespeichert.</p>`;
    return;
  }

  container.innerHTML = list
    .map(
      (item) => `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; padding:0.75rem; border:1px solid var(--border); border-radius:10px; margin-bottom:0.55rem; background:var(--surface-alt);">
        <div>
          <strong>${item.topic}</strong>
          <div style="font-size:0.78rem; color:var(--text-muted);">
            Modus: ${item.mode.toUpperCase()} · ${new Date(item.createdAt).toLocaleDateString('de-DE')}
            ${item.lastScore ? ` · Ergebnis: <strong>${item.lastScore} (${item.tdnEstimate})</strong>` : ''}
          </div>
        </div>
        <button class="btn btn-primary btn-sm load-history-btn" data-id="${item.id}">Öffnen</button>
      </div>`
    )
    .join('');

  container.querySelectorAll('.load-history-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      const found = store.state.history.find((h) => h.id === btn.dataset.id);
      if (found) leseverstehenModule.startExam(found, false);
    })
  );
}

function switchTab(tabName) {
  store.update({ activeTab: tabName }, { sync: false });
}

function renderApp() {
  const tab = store.state.activeTab || 'generator';

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${tab}`);
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  const vocabBadge = document.getElementById('nav-vocab-count');
  if (vocabBadge) vocabBadge.textContent = String(store.state.vocabDeck.length);

  renderGeneratorControls();
  if (tab === 'exam') leseverstehenModule.render();
  if (tab === 'wortschatz') wortschatzModule.render();
  if (tab === 'history') renderHistoryView();
  if (tab === 'roadmap') renderUpcomingModules();
}

function wireEvents() {
  document.querySelectorAll('[data-tab]').forEach((btn) =>
    btn.addEventListener('click', () => switchTab(btn.dataset.tab))
  );

  document.getElementById('api-key-input')?.addEventListener('input', (e) => {
    store.update({ apiKey: e.target.value.trim() }, { sync: false });
  });

  document.getElementById('model-select')?.addEventListener('change', (e) => {
    store.update({ preferredModel: e.target.value }, { sync: false });
  });

  document.getElementById('test-api-btn')?.addEventListener('click', async () => {
    try {
      await geminiClient.testConnection();
    } catch (err) {
      alert(`Verbindung fehlgeschlagen: ${err.message}`);
    }
  });

  document.getElementById('generate-exam-btn')?.addEventListener('click', async () => {
    const mode = document.getElementById('mode-select')?.value || 'lesetext2';
    const customTopic = document.getElementById('custom-topic-input')?.value.trim();
    const presetTopic = document.getElementById('topic-select')?.value || 'Künstliche Intelligenz & Hochschulbildung';
    const topic = customTopic || presetTopic;

    const btn = document.getElementById('generate-exam-btn');
    if (btn) btn.disabled = true;
    try {
      const exam = await geminiClient.generateExam(mode, topic);
      leseverstehenModule.startExam(exam, true);
    } catch (err) {
      alert(`Generierung fehlgeschlagen: ${err.message}`);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.querySelectorAll('[data-demo]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const demo = DEMO_EXAMS[btn.dataset.demo];
      if (demo) leseverstehenModule.startExam(JSON.parse(JSON.stringify(demo)), false);
    })
  );

  document.getElementById('inspect-json-btn')?.addEventListener('click', () => {
    const modal = document.getElementById('raw-json-modal');
    const pre = document.getElementById('raw-json-pre');
    if (modal && pre) {
      pre.textContent = geminiClient.lastRawJson
        ? JSON.stringify(geminiClient.lastRawJson, null, 2)
        : 'Noch keine API-Antwort vorhanden.';
      modal.classList.add('open');
    }
  });

  // Backup Export / Import
  document.getElementById('export-backup-btn')?.addEventListener('click', () => {
    const blob = new Blob([store.exportBackupJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TestDaF_Studio_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('import-backup-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importBackupJSON(reader.result);
        alert('Backup erfolgreich importiert und zusammengeführt!');
      } catch (err) {
        alert(`Import-Fehler: ${err.message}`);
      }
    };
    reader.readAsText(file);
  });

  // Auth Modal Controls
  const authModal = document.getElementById('auth-modal');
  document.getElementById('account-trigger-btn')?.addEventListener('click', () => {
    authModal?.classList.add('open');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) =>
    btn.addEventListener('click', () => {
      btn.closest('.modal-backdrop')?.classList.remove('open');
    })
  );

  document.getElementById('google-login-btn')?.addEventListener('click', async () => {
    try {
      await firebaseSync.signInGoogle();
      authModal?.classList.remove('open');
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('email-login-btn')?.addEventListener('click', async () => {
    const email = document.getElementById('auth-email')?.value.trim();
    const pass = document.getElementById('auth-pass')?.value;
    try {
      await firebaseSync.signInEmail(email, pass);
      authModal?.classList.remove('open');
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('email-register-btn')?.addEventListener('click', async () => {
    const email = document.getElementById('auth-email')?.value.trim();
    const pass = document.getElementById('auth-pass')?.value;
    try {
      await firebaseSync.registerEmail(email, pass);
      authModal?.classList.remove('open');
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    await firebaseSync.logout();
    authModal?.classList.remove('open');
  });

  document.getElementById('save-fb-config-btn')?.addEventListener('click', () => {
    const raw = document.getElementById('fb-config-textarea')?.value.trim();
    try {
      firebaseSync.saveCustomConfig(raw);
      alert('Firebase-Konfiguration gespeichert! Du kannst dich jetzt anmelden.');
    } catch (err) {
      alert(err.message);
    }
  });
}

store.subscribe(renderApp);
window.addEventListener('DOMContentLoaded', () => {
  registerServiceWorker();
  firebaseSync.init();
  wireEvents();
  renderApp();
});
