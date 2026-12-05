const VOCAB_SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      term: { type: 'STRING' },
      meaning: { type: 'STRING' },
      example: { type: 'STRING' },
      clozeTarget: { type: 'STRING' }
    },
    required: ['term', 'meaning', 'example', 'clozeTarget']
  }
};

export function getSectionSpec(sectionType, topic) {
  if (sectionType === 'lesetext1') {
    return {
      sectionType: 'lesetext1',
      title: 'Lesetext 1 — Hochschulalltag (Zuordnung)',
      durationMinutes: 20,
      prompt: `Erstelle einen realistischen TestDaF-Modelltest für **Lesetext 1 (Hochschulalltag, Niveau TDN 4–5)** zum Thema "${topic}".
- Schreibe exakt **8 kurze, prägnante Informationstexte (A bis H)** (je ca. 55–75 Wörter), z. B. Seminarankündigungen, Praktikumsangebote, Beratungsstellen oder Hochschulprojekte.
- Erstelle exakt **10 Personenbeschreibungen / Situationen (Aufgaben 1 bis 10)**.
- Genau **2 Aufgaben** müssen die Lösung **"X"** haben (keiner der Texte A–H passt vollständig, weil ein entscheidendes Kriterium fehlt oder widerspricht). Die übrigen 8 Aufgaben ordnen sich eindeutig je einem Text A–H zu (kein Buchstabe doppelt).
- Gib für jede Aufgabe die korrekte Lösung ("A".."H" oder "X"), ein kurzes Textzitat als Beleg und eine präzise Begründung auf Deutsch an.
- Extrahiere außerdem **12 wichtige akademische Wörter/Kollokationen** aus den Texten für Anki & Clozemaster (mit vollständigem Beispielsatz und genau dem Zielwort in clozeTarget, das exakt im Beispielsatz vorkommt).`,
      schema: {
        type: 'OBJECT',
        properties: {
          headline: { type: 'STRING' },
          instruction: { type: 'STRING' },
          miniTexts: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING' },
                title: { type: 'STRING' },
                body: { type: 'STRING' }
              },
              required: ['id', 'title', 'body']
            }
          },
          questions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                number: { type: 'INTEGER' },
                stem: { type: 'STRING' },
                correctAnswer: { type: 'STRING' },
                evidence: { type: 'STRING' },
                explanation: { type: 'STRING' }
              },
              required: ['number', 'stem', 'correctAnswer', 'evidence', 'explanation']
            }
          },
          vocabulary: VOCAB_SCHEMA
        },
        required: ['headline', 'instruction', 'miniTexts', 'questions', 'vocabulary']
      }
    };
  }

  if (sectionType === 'lesetext2') {
    return {
      sectionType: 'lesetext2',
      title: 'Lesetext 2 — Wissenschaftsjournalismus (Multiple Choice)',
      durationMinutes: 20,
      prompt: `Erstelle einen anspruchsvollen TestDaF-Modelltest für **Lesetext 2 (Wissenschaftsjournalismus, Niveau TDN 4–5)** zum Thema "${topic}".
- Schreibe einen zusammenhängenden wissenschaftsjournalistischen Artikel mit **5 Absätzen (ca. 480–560 Wörter)** auf gehobenem C1-Niveau (Passivkonstruktionen, Partizipialattribute, Nominalstil).
- Erstelle exakt **10 Dreifach-Auswahlaufgaben (Aufgaben 11 bis 20)** mit je drei Optionen (**A, B, C**), die chronologisch dem Textverlauf folgen.
- Achte darauf, dass die Distraktoren (falsche Optionen) typische TestDaF-Fallen enthalten (Teilaussagen, falsche Kausalität, Übertreibungen), während genau eine Option inhaltlich exakt dem Text entspricht.
- Gib für jede Aufgabe die korrekte Lösung ("A", "B" oder "C"), ein wörtliches Belegzitat aus dem Artikel und eine kurze Erklärung an.
- Extrahiere außerdem **12 wichtige akademische Wörter/Kollokationen** aus dem Text für Anki & Clozemaster (mit vollständigem Beispielsatz und genau dem Zielwort in clozeTarget, das exakt im Beispielsatz vorkommt).`,
      schema: {
        type: 'OBJECT',
        properties: {
          headline: { type: 'STRING' },
          subtitle: { type: 'STRING' },
          paragraphs: { type: 'ARRAY', items: { type: 'STRING' } },
          questions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                number: { type: 'INTEGER' },
                stem: { type: 'STRING' },
                options: {
                  type: 'OBJECT',
                  properties: {
                    A: { type: 'STRING' },
                    B: { type: 'STRING' },
                    C: { type: 'STRING' }
                  },
                  required: ['A', 'B', 'C']
                },
                correctAnswer: { type: 'STRING' },
                evidence: { type: 'STRING' },
                explanation: { type: 'STRING' }
              },
              required: ['number', 'stem', 'options', 'correctAnswer', 'evidence', 'explanation']
            }
          },
          vocabulary: VOCAB_SCHEMA
        },
        required: ['headline', 'subtitle', 'paragraphs', 'questions', 'vocabulary']
      }
    };
  }

  return {
    sectionType: 'lesetext3',
    title: 'Lesetext 3 — Wissenschaftlicher Fachtext (Ja / Nein / Text sagt dazu nichts)',
    durationMinutes: 20,
    prompt: `Erstelle einen hochakademischen TestDaF-Modelltest für **Lesetext 3 (Wissenschaftlicher Fachtext, Niveau TDN 4–5)** zum Thema "${topic}".
- Schreibe einen dichten wissenschaftlichen Fachtext mit **5 Absätzen (ca. 550–650 Wörter)** im Stil einer Hochschulpublikation.
- Erstelle exakt **10 Aussagen (Aufgaben 21 bis 30)** mit den drei Antwortmöglichkeiten:
  - **"Ja"** (Aussage stimmt mit dem Text überein),
  - **"Nein"** (Aussage widerspricht dem Text),
  - **"Text sagt dazu nichts"** (Aussage klingt plausibel oder greift Begriffe aus dem Text auf, wird aber im Text weder bestätigt noch widerlegt — baue mindestens 3 solcher Fallen ein!).
- Gib für jede Aufgabe die korrekte Lösung ("Ja", "Nein" oder "Text sagt dazu nichts"), ein Belegzitat (oder den Hinweis auf die Textstelle) und eine präzise Erklärung an.
- Extrahiere außerdem **12 wichtige akademische Wörter/Kollokationen** aus dem Text für Anki & Clozemaster (mit vollständigem Beispielsatz und genau dem Zielwort in clozeTarget, das exakt im Beispielsatz vorkommt).`,
    schema: {
      type: 'OBJECT',
      properties: {
        headline: { type: 'STRING' },
        subtitle: { type: 'STRING' },
        paragraphs: { type: 'ARRAY', items: { type: 'STRING' } },
        questions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              number: { type: 'INTEGER' },
              stem: { type: 'STRING' },
              correctAnswer: { type: 'STRING' },
              evidence: { type: 'STRING' },
              explanation: { type: 'STRING' }
            },
            required: ['number', 'stem', 'correctAnswer', 'evidence', 'explanation']
          }
        },
        vocabulary: VOCAB_SCHEMA
      },
      required: ['headline', 'subtitle', 'paragraphs', 'questions', 'vocabulary']
    }
  };
}

export function getVocabPackSpec(topic) {
  return {
    prompt: `Erstelle **15 anspruchsvolle TestDaF-Vokabelkarten (Niveau C1 / TDN 4–5)** zum Thema "${topic}".
- Bevorzuge akademische Verben, Nomen-Verb-Verbindungen und Konnektoren.
- Gib für jede Karte:
  - "term": Zielwort/Wendung (bei Nomen mit Artikel und Plural),
  - "meaning": präzise deutsche Umschreibung + englisches Äquivalent,
  - "example": ein natürlicher C1-Beispielsatz im TestDaF-Stil,
  - "clozeTarget": exakt das Wort (oder die gebeugte Form) aus dem Beispielsatz, das als Lücke abgefragt werden soll.`,
    schema: {
      type: 'OBJECT',
      properties: {
        cards: VOCAB_SCHEMA
      },
      required: ['cards']
    }
  };
}
