export const GEMINI_MODELS = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Schnell-Standard · ~3–6s)',
    rpm: 5,
    rpd: 20
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen (Tiefes C1/TDN-5 · ~15–25s)',
    rpm: 5,
    rpd: 20
  },
  {
    id: 'gemini-3.6-flash',
    label: 'Gemini 3.6 Flash (Backup · 20 RPD)',
    rpm: 5,
    rpd: 20
  },
  {
    id: 'gemini-3-flash',
    label: 'Gemini 3 Flash (Backup · 20 RPD)',
    rpm: 5,
    rpd: 20
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Hochvolumen · 500 RPD)',
    rpm: 15,
    rpd: 500
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash-Lite (Reserve · 500 RPD)',
    rpm: 15,
    rpd: 500
  }
];

export const LEGACY_MODEL_MAP = {
  'gemini-2.5-pro': 'gemini-3.8-flash',
  'gemini-2.5-flash': 'gemini-3.8-flash',
  'gemini-1.5-pro': 'gemini-3.8-flash',
  'gemini-1.5-flash': 'gemini-3.5-flash-lite'
};

export const TOPIC_PRESETS = [
  'Künstliche Intelligenz & Hochschulbildung',
  'Klimawandel, Energiewende & Nachhaltigkeit',
  'Demografischer Wandel & Arbeitsmarkt',
  'Digitalisierung, Datenschutz & Soziale Medien',
  'Gesundheitsforschung, Schlaf & Ernährung',
  'Urbanisierung, Mobilität & Smart Cities',
  'Studienfinanzierung, Auslandssemester & Karriere',
  'Psychologie, Entscheidungsfindung & Kognition'
];
