export function renderUpcomingModules() {
  const el = document.getElementById('roadmap-view-container');
  if (!el) return;

  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Ausbau-Module & Redemittel-Archiv (Nächste Schritte)</h2>
        <span class="badge-pill">Modulare Architektur bereit</span>
      </div>
      <p style="color:var(--text-muted); margin-top:0;">
        Durch die Trennung in <code>src/modules/</code> können die übrigen drei TestDaF-Prüfungsteile als eigenständige Dateien ergänzt werden:
      </p>
      <div class="grid-3">
        <div class="lt1-card">
          <strong>1. Schriftlicher Ausdruck (60 Min.)</strong>
          <p style="font-size:0.86rem; color:var(--text-muted);">
            Automatischer Grafik-Generator (Balken-/Liniendiagramme) + Kontroverse Fragestellung + TDN-Rubrik-Korrektur (inkl. Foto-Upload handschriftlicher Aufsätze).
          </p>
        </div>
        <div class="lt1-card">
          <strong>2. Hörverstehen (40 Min.)</strong>
          <p style="font-size:0.86rem; color:var(--text-muted);">
            Multi-Voice TTS-Hörtexte (1× Abspielen für Text 1 & 2, 2× für Text 3) + semantische Auswertung von Kurzantworten & Richtig/Falsch-Items.
          </p>
        </div>
        <div class="lt1-card">
          <strong>3. Mündlicher Ausdruck (35 Min.)</strong>
          <p style="font-size:0.86rem; color:var(--text-muted);">
            Alle 7 Aufgabentypen mit exakten Vorbereitungs- (30s–3m) und Sprech-Timern (30s–2m), Mikrofonaufnahme und C1-Struktur-Feedback.
          </p>
        </div>
      </div>
    </div>
  `;
}
