import { GEMINI_MODELS } from '../config/models.js';
import { getSectionSpec, getVocabPackSpec } from '../config/schemas.js';
import { store } from './store.js';

class GeminiClient {
  constructor() {
    this.logs = [];
    this.lastRawJson = null;
    this.timerInterval = null;
    this.startTime = 0;
  }

  log(level, msg) {
    const ts = new Date().toLocaleTimeString('de-DE', { hour12: false });
    this.logs.push({ ts, level, msg });
    const container = document.getElementById('ai-console-logs');
    if (container) {
      const div = document.createElement('div');
      div.className = `log-line log-${level}`;
      div.innerHTML = `<span class="log-ts">[${ts}]</span> ${this.escapeHtml(msg)}`;
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
    }
  }

  clearLogs() {
    this.logs = [];
    const container = document.getElementById('ai-console-logs');
    if (container) container.innerHTML = '';
  }

  setStatus(text, running = false) {
    const statusEl = document.getElementById('ai-console-status');
    const timerEl = document.getElementById('ai-console-timer');
    if (statusEl) statusEl.textContent = text;
    if (running) {
      this.startTime = performance.now();
      clearInterval(this.timerInterval);
      this.timerInterval = setInterval(() => {
        if (timerEl) {
          timerEl.textContent = `${((performance.now() - this.startTime) / 1000).toFixed(1)}s`;
        }
      }, 100);
    } else {
      clearInterval(this.timerInterval);
    }
  }

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  getOrderedModels() {
    const preferred = store.state.preferredModel || 'gemini-3.8-flash';
    const allIds = GEMINI_MODELS.map((m) => m.id);
    const rest = allIds.filter((id) => id !== preferred);
    return [preferred, ...rest];
  }

  async callSinglePrompt(apiKey, prompt, responseSchema, label = 'Request') {
    const chain = this.getOrderedModels();
    let lastErr = null;

    for (const modelId of chain) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`;

      for (let attempt = 1; attempt <= 2; attempt++) {
        this.log('info', `[${label}] POST ${modelId} (Versuch ${attempt}/2)...`);
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.65,
                responseMimeType: 'application/json',
                responseSchema
              }
            })
          });

          if (res.status === 503) {
            const jitter = 900 + Math.floor(Math.random() * 800);
            this.log('warn', `[${label}] HTTP 503 Überlastung bei ${modelId} — Retry in ${jitter}ms...`);
            await new Promise((r) => setTimeout(r, jitter));
            lastErr = new Error(`HTTP 503 (${modelId})`);
            continue;
          }

          if (res.status === 429) {
            this.log('warn', `[${label}] HTTP 429 Rate-Limit bei ${modelId} — wechsle zum nächsten Modell...`);
            lastErr = new Error(`HTTP 429 (${modelId})`);
            break;
          }

          if (!res.ok) {
            const errBody = await res.text();
            throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 180)}`);
          }

          const data = await res.json();
          const usage = data.usageMetadata || {};
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) throw new Error('Leere Antwort von Gemini erhalten.');

          const parsed = JSON.parse(rawText);
          this.log(
            'ok',
            `[${label}] HTTP 200 OK (${modelId}) · Tokens: ${usage.promptTokenCount || '?'} in / ${usage.candidatesTokenCount || '?'} out`
          );
          return { data: parsed, modelUsed: modelId };
        } catch (err) {
          lastErr = err;
          this.log('err', `[${label}] Fehler (${modelId}): ${err.message}`);
          break;
        }
      }
    }

    throw lastErr || new Error('Alle Gemini-Modelle in der Fallback-Kette fehlgeschlagen.');
  }

  async testConnection() {
    const apiKey = store.state.apiKey.trim();
    if (!apiKey) throw new Error('Bitte zuerst einen Gemini API-Key eingeben.');
    this.clearLogs();
    this.setStatus('Teste API-Verbindung...', true);

    try {
      const schema = {
        type: 'OBJECT',
        properties: { status: { type: 'STRING' }, message: { type: 'STRING' } },
        required: ['status', 'message']
      };
      const res = await this.callSinglePrompt(
        apiKey,
        'Antworte mit status="OK" und message="TestDaF Studio verbunden".',
        schema,
        'Ping'
      );
      this.lastRawJson = res.data;
      this.setStatus(`Verbunden (${res.modelUsed})`, false);
      return res;
    } catch (err) {
      this.setStatus('Verbindungsfehler', false);
      throw err;
    }
  }

  async generateExam(mode, topic) {
    const apiKey = store.state.apiKey.trim();
    if (!apiKey) throw new Error('Bitte zuerst einen Gemini API-Key eingeben oder einen Beispieltest laden.');

    this.clearLogs();
    this.setStatus('KI generiert Modelltest...', true);

    try {
      const sectionTypes = mode === 'full' ? ['lesetext1', 'lesetext2', 'lesetext3'] : [mode];
      this.log('info', `Starte ${sectionTypes.length === 3 ? 'parallele 3-teilige' : 'einzelne'} Generierung zum Thema "${topic}"...`);

      const results = await Promise.all(
        sectionTypes.map((secType, idx) => {
          const spec = getSectionSpec(secType, topic);
          return this.callSinglePrompt(apiKey, spec.prompt, spec.schema, `Teil ${idx + 1} (${secType})`);
        })
      );

      const sections = results.map((r, idx) => ({
        sectionType: sectionTypes[idx],
        modelUsed: r.modelUsed,
        ...r.data
      }));

      const exam = {
        id: `exam_${Date.now()}`,
        createdAt: new Date().toISOString(),
        mode,
        topic,
        durationMinutes: mode === 'full' ? 60 : 20,
        modelsUsed: [...new Set(results.map((r) => r.modelUsed))],
        sections
      };

      this.lastRawJson = exam;
      this.setStatus('Generierung abgeschlossen', false);
      this.log('ok', `Modelltest erfolgreich erstellt (${sections.reduce((acc, s) => acc + s.questions.length, 0)} Aufgaben).`);
      return exam;
    } catch (err) {
      this.setStatus('Generierung fehlgeschlagen', false);
      throw err;
    }
  }

  async generateVocabPack(topic) {
    const apiKey = store.state.apiKey.trim();
    if (!apiKey) throw new Error('Bitte zuerst einen Gemini API-Key eingeben.');
    this.clearLogs();
    this.setStatus('Generiere +15 C1-Karten...', true);

    try {
      const spec = getVocabPackSpec(topic);
      const res = await this.callSinglePrompt(apiKey, spec.prompt, spec.schema, 'Wortschatz');
      this.lastRawJson = res.data;
      this.setStatus('Vokabelpaket bereit', false);
      return res.data.cards || [];
    } catch (err) {
      this.setStatus('Fehler beim Vokabelpaket', false);
      throw err;
    }
  }
}

export const geminiClient = new GeminiClient();
