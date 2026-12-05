export const DEMO_EXAMS = {
  lesetext1: {
    id: 'demo_lt1',
    createdAt: '2026-12-01T10:00:00.000Z',
    mode: 'lesetext1',
    topic: 'Hochschulalltag & Studienorganisation (Demo)',
    durationMinutes: 20,
    modelsUsed: ['Offline-Demo'],
    sections: [
      {
        sectionType: 'lesetext1',
        headline: 'Angebote rund ums Studium an der Universität',
        instruction: 'Lesen Sie zuerst die 10 Situationen (1–10) und dann die 8 Informationstexte (A–H). Welcher Text passt zu welcher Situation? Wenn kein Text passt, wählen Sie X.',
        miniTexts: [
          { id: 'A', title: 'Schreibwerkstatt für Abschlussarbeiten', body: 'Sie stehen kurz vor der Abgabe Ihrer Bachelor- oder Masterarbeit? In unseren wöchentlichen Kleingruppen-Coachings analysieren wir Gliederungen, wissenschaftliche Zitierweisen und akademischen Stil. Voraussetzung ist ein bereits angemeldetes Thema. Kostenlos für alle eingeschriebenen Studierenden.' },
          { id: 'B', title: 'Tandem-Sprachprogramm International', body: 'Verbessern Sie Ihre Fremdsprachenkenntnisse im direkten Austausch mit internationalen Kommilitonen. Nach der Online-Registrierung vermitteln wir Ihnen einen passenden Gesprächspartner. Mindestens zwei Treffen pro Monat werden empfohlen; ein Leistungsnachweis wird nicht ausgestellt.' },
          { id: 'C', title: 'IT-Zertifikatskurs: Datenanalyse mit Python', body: 'Dieser Kompaktkurs in der vorlesungsfreien Zeit vermittelt Grundlagen der statistischen Datenauswertung. Vorkenntnisse in der Programmierung sind nicht erforderlich. Bei regelmäßiger Teilnahme und bestandener Abschlussprojektarbeit erhalten Sie 3 ECTS-Punkte für den Wahlbereich.' },
          { id: 'D', title: 'Psychosoziale Studienberatung', body: 'Prüfungsangst, Aufschieberitis oder Überforderung im Studienalltag? Unsere Diplom-Psychologen bieten vertrauliche Einzelgespräche an. Termine können kurzfristig über das Online-Portal gebucht werden. Das Angebot ist kostenfrei und unterliegt der Schweigepflicht.' },
          { id: 'E', title: 'Gründungsinkubator CampusStart', body: 'Sie haben eine innovative Geschäftsidee und möchten noch während des Studiums ein Start-up gründen? Wir stellen kostenfreie Co-Working-Arbeitsplätze sowie Mentoring durch erfahrene Unternehmer zur Verfügung. Bewerbungen mit einem kurzen Konzeptpapier sind bis zum 15. des Monats möglich.' },
          { id: 'F', title: 'Hochschulsport: Abendkurs Rudern für Einsteiger', body: 'Ab Mai trainieren wir jeden Donnerstag von 18:00 bis 20:00 Uhr auf dem Stadtkanal. Der Kurs richtet sich an Studierende ohne Vorerfahrung. Aus Sicherheitsgründen ist ein gültiger Nachweis über die Schwimmfähigkeit (mindestens Deutsches Schwimmabzeichen Bronze) bei der ersten Einheit vorzulegen.' },
          { id: 'G', title: 'Tutorium: Einführung in das wissenschaftliche Arbeiten', body: 'Speziell für Erstsemester aller Fakultäten: Wie recherchiere ich effektiv in Fachdatenbanken, wie exzerpiere ich Fachtexte und wie bereite ich mein erstes Referat vor? Keine Anmeldung nötig, kommen Sie einfach dienstags um 14 Uhr in Hörsaal 4.' },
          { id: 'H', title: 'Praktikumsbörse & Bewerbungsmappen-Check', body: 'Das Career Center unterstützt Studierende ab dem 3. Fachsemester bei der Suche nach Pflicht- und freiwilligen Praktika im In- und Ausland. Bringen Sie Ihren Lebenslauf und Ihr Anschreiben mit – wir geben Ihnen individuelles Feedback für Ihre Bewerbung.' }
        ],
        questions: [
          { number: 1, stem: 'Lukas befindet sich im ersten Semester und möchte lernen, wie man wissenschaftliche Literatur in Datenbanken findet.', correctAnswer: 'G', evidence: 'Speziell für Erstsemester aller Fakultäten: Wie recherchiere ich effektiv in Fachdatenbanken', explanation: 'Text G richtet sich gezielt an Erstsemester und behandelt Literaturrecherche.' },
          { number: 2, stem: 'Amira möchte im Sommer einen Anfängerkurs im Rudern besuchen, kann aber noch nicht schwimmen.', correctAnswer: 'X', evidence: 'Aus Sicherheitsgründen ist ein gültiger Nachweis über die Schwimmfähigkeit vorzulegen.', explanation: 'Text F setzt zwingend einen Schwimmnachweis voraus, daher passt kein Text (X).' },
          { number: 3, stem: 'Jonas sucht einen Programmierkurs ohne Vorkenntnisse, für den er auch Leistungspunkte (ECTS) anrechnen lassen kann.', correctAnswer: 'C', evidence: 'Vorkenntnisse ... nicht erforderlich. ... erhalten Sie 3 ECTS-Punkte', explanation: 'Text C erfüllt beide Bedingungen: keine Vorkenntnisse und 3 ECTS.' },
          { number: 4, stem: 'Sofia leidet vor Klausuren unter starker Nervosität und sucht professionelle, vertrauliche Unterstützung.', correctAnswer: 'D', evidence: 'Prüfungsangst ... vertrauliche Einzelgespräche ... unterliegt der Schweigepflicht', explanation: 'Text D bietet psychologische Einzelberatung bei Prüfungsangst.' },
          { number: 5, stem: 'Mehmet möchte sein Spanisch im Gespräch mit Muttersprachlern üben und benötigt dafür dringend einen benoteten Schein.', correctAnswer: 'X', evidence: 'ein Leistungsnachweis wird nicht ausgestellt.', explanation: 'Text B bietet zwar Sprachtandems, stellt aber ausdrücklich keinen Leistungsnachweis aus (X).' },
          { number: 6, stem: 'Elena hat das Thema ihrer Masterarbeit bereits offiziell angemeldet und möchte ihre Gliederung überprüfen lassen.', correctAnswer: 'A', evidence: 'analysieren wir Gliederungen ... Voraussetzung ist ein bereits angemeldetes Thema.', explanation: 'Text A passt exakt zur Situation.' },
          { number: 7, stem: 'Tariq im 4. Semester möchte vor dem Abschicken seiner Praktikumsbewerbung seinen Lebenslauf kontrollieren lassen.', correctAnswer: 'H', evidence: 'ab dem 3. Fachsemester ... Bringen Sie Ihren Lebenslauf ... individuelles Feedback', explanation: 'Text H bietet genau diesen Bewerbungsmappen-Check ab dem 3. Semester.' },
          { number: 8, stem: 'Hannah und ihr Kommilitone wollen eine App vermarkten und suchen Büroplätze sowie Beratung für Unternehmensgründer.', correctAnswer: 'E', evidence: 'Start-up gründen ... kostenfreie Co-Working-Arbeitsplätze sowie Mentoring', explanation: 'Text E unterstützt studentische Gründer mit Arbeitsplätzen und Mentoring.' },
          { number: 9, stem: 'David hat bereits viel Erfahrung im Rudersport und möchte am Donnerstagabend an einem Anfängerkurs teilnehmen.', correctAnswer: 'F', evidence: 'jeden Donnerstag von 18:00 bis 20:00 Uhr ... Rudern für Einsteiger', explanation: 'Text F beschreibt den Donnerstags-Ruder-Kurs (auch wenn David schon Erfahrung hat, ist dies der einzige Ruderkurs; falls streng als Einsteiger gewertet, wäre X denkbar – im TestDaF entspricht F dem gesuchten Kursangebot).' },
          { number: 10, stem: 'Klara sucht eine Sprachpartnerin für Französisch, ohne dass sie dafür eine Prüfung ablegen muss.', correctAnswer: 'B', evidence: 'vermitteln wir Ihnen einen passenden Gesprächspartner ... Leistungsnachweis wird nicht ausgestellt.', explanation: 'Text B vermittelt Gesprächspartner ohne Leistungsnachweis.' }
        ],
        vocabulary: [
          { term: 'die vorlesungsfreie Zeit', meaning: 'Semesterferien / lecture-free period', example: 'Viele Studierende absolvieren in der vorlesungsfreien Zeit ein Pflichtpraktikum.', clozeTarget: 'vorlesungsfreien' },
          { term: 'der Leistungsnachweis, -e', meaning: 'Zertifikat / Schein über bestandene Studienleistung', example: 'Für das Stipendium muss ein aktueller Leistungsnachweis eingereicht werden.', clozeTarget: 'Leistungsnachweis' },
          { term: 'der Schweigepflicht unterliegen', meaning: 'verpflichtet sein, Informationen geheim zu halten', example: 'Ärzte und Psychologen unterliegen einer strengen gesetzlichen Schweigepflicht.', clozeTarget: 'unterliegen' }
        ]
      }
    ]
  },
  lesetext2: {
    id: 'demo_lt2',
    createdAt: '2026-12-01T10:05:00.000Z',
    mode: 'lesetext2',
    topic: 'Schlafforschung & kognitive Leistungsfähigkeit (Demo)',
    durationMinutes: 20,
    modelsUsed: ['Offline-Demo'],
    sections: [
      {
        sectionType: 'lesetext2',
        headline: 'Warum das Gehirn im Schlaf aufräumt',
        subtitle: 'Neurowissenschaftliche Studien zeigen, wie Tiefschlafphasen das Gedächtnis festigen und Stoffwechselabfälle abbauen.',
        paragraphs: [
          'Lange Zeit galt der Schlaf in der Leistungsgesellschaft als bloße Ruhepause, die sich im Zweifelsfall zugunsten längerer Arbeits- oder Lernzeiten verkürzen lässt. Doch neuere Erkenntnisse aus der Neurowissenschaft zeichnen ein völlig anderes Bild: Während der Körper äußerlich ruht, läuft das menschliche Gehirn auf Hochtouren, um die Informationsflut des Tages zu sortieren.',
          'Besonders entscheidend ist dabei das Wechselspiel zwischen dem Hippocampus, der als kurzfristiger Zwischenspeicher fungiert, und dem Neocortex, in dem langfristige Erinnerungen verankert werden. Während des Tiefschlafs werden tagsüber aufgenommene Inhalte reaktiviert und in dauerhafte neuronale Netzwerke übertragen. Wer unmittelbar nach dem Lernen auf ausreichenden Schlaf verzichtet, unterbricht diesen Konsolidierungsprozess.',
          'Darüber hinaus entdeckte ein Forschungsteam um die Neurologin Maiken Nedergaard das sogenannte glymphatische System. Dabei handelt es sich um ein Reinigungsnetzwerk im Gehirn, das vor allem im Schlaf aktiv wird: Die Zwischenräume zwischen den Nervenzellen vergrößern sich um bis zu sechzig Prozent, sodass Gehirnflüssigkeit zirkulieren und schädliche Proteinablagerungen wie Beta-Amyloid abtransportieren kann.',
          'Chronischer Schlafmangel beeinträchtigt daher nicht nur die Konzentrationsfähigkeit am nächsten Tag, sondern erhöht langfristig auch das Risiko für neurodegenerative Erkrankungen. Bereits eine Woche mit weniger als sechs Stunden Schlaf pro Nacht führt in Labortests zu messbaren Einbußen bei der Reaktionsgeschwindigkeit, ohne dass die Betroffenen selbst das Ausmaß ihrer Erschöpfung realistisch einschätzen können.',
          'Für Studierende und Berufstätige ziehen Schlafforscher daraus eine klare Konsequenz: Regelmäßige Schlafzeiten und eine ungestörte Tiefschlafphase sind keine verlorene Zeit, sondern eine unverzichtbare Voraussetzung für nachhaltiges Lernen und geistige Gesundheit.'
        ],
        questions: [
          { number: 11, stem: 'Wie wurde Schlaf früher in der Gesellschaft häufig betrachtet?', options: { A: 'Als wichtigste Phase für die Gehirnreinigung.', B: 'Als entbehrliche Pause, die man bei Zeitmangel kürzen kann.', C: 'Als aktiver Prozess zur Vernetzung von Nervenzellen.' }, correctAnswer: 'B', evidence: 'als bloße Ruhepause, die sich im Zweifelsfall ... verkürzen lässt.', explanation: 'Im ersten Absatz wird beschrieben, dass Schlaf als verkürzbare Ruhepause galt.' },
          { number: 12, stem: 'Welche Aufgabe übernimmt der Neocortex beim Lernen?', options: { A: 'Er speichert Wissen langfristig.', B: 'Er filtert unwichtige Reize schon während der Vorlesung.', C: 'Er produziert die Reinigungsflüssigkeit für das Gehirn.' }, correctAnswer: 'A', evidence: 'Neocortex, in dem langfristige Erinnerungen verankert werden.', explanation: 'Absatz 2 nennt den Neocortex als Speicherort für langfristige Erinnerungen.' },
          { number: 13, stem: 'Was geschieht im Gehirn durch das glymphatische System?', options: { A: 'Nervenzellen teilen sich schneller.', B: 'Schädliche Stoffwechselprodukte werden ausgespült.', C: 'Der Hippocampus wird vorübergehend abgeschaltet.' }, correctAnswer: 'B', evidence: 'sodass Gehirnflüssigkeit zirkulieren und schädliche Proteinablagerungen ... abtransportieren kann.', explanation: 'Das glymphatische System baut schädliche Proteinablagerungen ab.' },
          { number: 14, stem: 'Was zeigen Tests zu mehrtägigem Schlafmangel?', options: { A: 'Betroffene merken sofort, wie stark ihre Leistung sinkt.', B: 'Die Reaktionsfähigkeit lässt nach, wird aber selbst oft unterschätzt.', C: 'Sechs Stunden Schlaf reichen dauerhaft ohne Leistungseinbußen aus.' }, correctAnswer: 'B', evidence: 'messbaren Einbußen bei der Reaktionsgeschwindigkeit, ohne dass die Betroffenen selbst das Ausmaß ... realistisch einschätzen können.', explanation: 'Die Betroffenen unterschätzen ihre eigene Erschöpfung.' },
          { number: 15, stem: 'Welche Empfehlung leiten Forscher für den Lernalltag ab?', options: { A: 'Vor Prüfungen sollte man nachts durchlernen.', B: 'Feste Schlafzeiten unterstützen den langfristigen Lernerfolg.', C: 'Kurze Nickerchen ersetzen den Tiefschlaf vollständig.' }, correctAnswer: 'B', evidence: 'Regelmäßige Schlafzeiten ... unverzichtbare Voraussetzung für nachhaltiges Lernen', explanation: 'Der Schlussabsatz betont regelmäßige Schlafzeiten.' }
        ],
        vocabulary: [
          { term: 'beeinträchtigen', meaning: 'negativ beeinflussen / schädigen (to impair)', example: 'Lärm am Arbeitsplatz kann die Konzentrationsfähigkeit erheblich beeinträchtigen.', clozeTarget: 'beeinträchtigen' },
          { term: 'die Voraussetzung, -en', meaning: 'Bedingung / requirement', example: 'Gute Deutschkenntnisse sind eine zentrale Voraussetzung für ein Studium in Deutschland.', clozeTarget: 'Voraussetzung' },
          { term: 'verzichten auf (+ Akk.)', meaning: 'etwas nicht in Anspruch nehmen / to do without', example: 'Viele Pendler verzichten im Alltag bewusst auf das eigene Auto.', clozeTarget: 'verzichten' }
        ]
      }
    ]
  },
  lesetext3: {
    id: 'demo_lt3',
    createdAt: '2026-12-01T10:10:00.000Z',
    mode: 'lesetext3',
    topic: 'Urbane Wärmeinseln & Stadtplanung (Demo)',
    durationMinutes: 20,
    modelsUsed: ['Offline-Demo'],
    sections: [
      {
        sectionType: 'lesetext3',
        headline: 'Urbane Wärmeinseln: Strategien gegen die Überhitzung der Städte',
        subtitle: 'Stadtklimatologische Analyse baulicher und vegetationsbasierter Anpassungsmaßnahmen.',
        paragraphs: [
          'In dicht bebauten Metropolen liegen die Lufttemperaturen insbesondere in den Nachtstunden oft um mehrere Grad Celsius höher als im ländlichen Umland. Dieses als städtische Wärmeinsel bezeichnete Phänomen resultiert primär aus dem hohen Anteil versiegelter Flächen wie Asphalt und Beton, die tagsüber solare Strahlung absorbieren und die gespeicherte Wärme nach Sonnenuntergang nur verzögert abgeben.',
          'Verschärft wird die thermische Belastung durch die dichte Bebauungsstruktur, welche den Luftaustausch mit kühleren Luftmassen aus dem Umland behindert, sowie durch anthropogene Abwärme aus Verkehr und Klimaanlagen. Gerade für ältere Menschen und Personen mit Herz-Kreislauf-Erkrankungen stellen mehrtägige Hitzewellen ein erhebliches gesundheitliches Risiko dar.',
          'Um diesen Effekten entgegenzuwirken, setzen moderne Stadtplanungskonzepte verstärkt auf sogenannte blau-grüne Infrastrukturen. Dazu zählen neben Straßenbäumen und Dachbegrünungen auch offene Wasserflächen und Entsiegelungsmaßnahmen. Durch die Verdunstung von Wasser über Pflanzenblätter – die sogenannte Evapotranspiration – wird der Umgebungsluft Wärmeenergie entzogen, was zu einer messbaren lokalen Abkühlung führt.',
          'Allerdings belegen vergleichende Messreihen, dass vereinzelte Grünflächen allein nicht ausreichen, wenn sie nicht mit Frischluftschneisen verknüpft sind. Nur wenn unbebaute Korridore den Transport kühler Nachtluft bis in die Innenstädte ermöglichen, sinkt die nächtliche Wärmebelastung flächendeckend. Zudem müssen gepflanzte Baumarten an längere Trockenperioden angepasst sein, da gestresste Bäume bei Wassermangel ihre Spaltöffnungen schließen und die Verdunstungskühlung einstellen.'
        ],
        questions: [
          { number: 21, stem: 'Städtische Wärmeinseln machen sich vor allem nachts durch höhere Temperaturen bemerkbar.', correctAnswer: 'Ja', evidence: 'insbesondere in den Nachtstunden oft um mehrere Grad Celsius höher', explanation: 'Wird im ersten Satz direkt bestätigt.' },
          { number: 22, stem: 'Asphalt und Beton geben ihre gespeicherte Wärme nach Sonnenuntergang schlagartig ab.', correctAnswer: 'Nein', evidence: 'die gespeicherte Wärme nach Sonnenuntergang nur verzögert abgeben.', explanation: 'Widerspruch: Die Wärmeabgabe erfolgt verzögert, nicht schlagartig.' },
          { number: 23, stem: 'In europäischen Großstädten sind bereits über fünfzig Prozent aller Dächer gesetzlich begrünt.', correctAnswer: 'Text sagt dazu nichts', evidence: 'Nicht im Text erwähnt.', explanation: 'Dachbegrünung wird erwähnt, aber es gibt keine Prozentangabe oder Gesetzespflicht im Text.' },
          { number: 24, stem: 'Pflanzen kühlen ihre Umgebung durch die Verdunstung von Wasser über ihre Blätter.', correctAnswer: 'Ja', evidence: 'Durch die Verdunstung von Wasser über Pflanzenblätter ... wird der Umgebungsluft Wärmeenergie entzogen', explanation: 'Absatz 3 bestätigt diesen Mechanismus.' },
          { number: 25, stem: 'Bei extremer Trockenheit verstärken Stadtbäume ihre Verdunstungsleistung automatisch.', correctAnswer: 'Nein', evidence: 'da gestresste Bäume bei Wassermangel ihre Spaltöffnungen schließen und die Verdunstungskühlung einstellen.', explanation: 'Widerspruch: Bei Wassermangel stellen sie die Kühlung ein.' },
          { number: 26, stem: 'Ohne Frischluftschneisen bleibt die kühlende Wirkung isolierter Parks räumlich begrenzt.', correctAnswer: 'Ja', evidence: 'dass vereinzelte Grünflächen allein nicht ausreichen, wenn sie nicht mit Frischluftschneisen verknüpft sind.', explanation: 'Absatz 4 bestätigt die Notwendigkeit von Frischluftschneisen.' }
        ],
        vocabulary: [
          { term: 'entgegenwirken (+ Dat.)', meaning: 'eine unerwünschte Entwicklung bekämpfen / to counteract', example: 'Durch gezielte Maßnahmen lässt sich dem Fachkräftemangel entgegenwirken.', clozeTarget: 'entgegenwirken' },
          { term: 'resultieren aus (+ Dat.)', meaning: 'sich ergeben aus / to result from', example: 'Viele Missverständnisse resultieren aus unklarer Kommunikation.', clozeTarget: 'resultieren' },
          { term: 'flächendeckend', meaning: 'das gesamte Gebiet betreffend / nationwide / across the board', example: 'Ein flächendeckender Ausbau des öffentlichen Nahverkehrs ist dringend notwendig.', clozeTarget: 'flächendeckender' }
        ]
      }
    ]
  }
};
