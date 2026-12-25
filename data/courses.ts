// The courses on the site, chosen by hand: only the important and useful ones, not every exam. Years follow the
// 2026/27 study plan of Ingegneria Informatica (curriculum "Sistemi software e Web"); a course from another degree says
// so in `degrees`. `repo` is the course's repository in the organization: when it is public and has a website, the
// course shows its notes; otherwise it is "in preparazione". `official` is the course page of the university.
//
// Sources: inginformatica.uniroma2.it (piani di studio 2026/27), the 2026/27 guide of the Macroarea di Ingegneria
// (ing.uniroma2.it), and didattica.uniroma2.it for the course pages.

export interface Course {
  code: string; // the label on the drawer and in the list
  name: string;
  level: 'triennale' | 'magistrale';
  year: number;
  cfu: number;
  degrees: string[];
  official: string; // the university's page for the course
  note?: string;
  repo?: string; // repository name in the organization
}

const INF_LT = 'https://inginformatica.uniroma2.it/laurea/docenti-e-corsi-triennale/';
const page = (id: number, slug: string) => `https://didattica.uniroma2.it/informazioni/index/insegnamento/${id}-${slug}/0`;
const INF = 'Ingegneria Informatica';

export const COURSES: Course[] = [
  // Triennale, 1° anno
  { code: 'AM1', name: 'Analisi matematica I', level: 'triennale', year: 1, cfu: 12, degrees: [INF], official: page(224085, 'Analisi-Matematica-I') },
  { code: 'GEO', name: 'Geometria', level: 'triennale', year: 1, cfu: 9, degrees: [INF], official: INF_LT },
  { code: 'FIS1', name: 'Fisica generale I', level: 'triennale', year: 1, cfu: 6, degrees: [INF], official: page(225056, 'Fisica-Generale-I') },
  // Triennale, 2° anno
  { code: 'AM2', name: 'Analisi matematica II', level: 'triennale', year: 2, cfu: 6, degrees: [INF], official: page(224002, 'Analisi-Matematica-II') },
  { code: 'FIS2', name: 'Fisica generale II', level: 'triennale', year: 2, cfu: 6, degrees: [INF], official: page(224275, 'Fisica-Generale-II') },
  { code: 'CAL', name: 'Calcolatori elettronici', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: page(223920, 'Calcolatori-Elettronici') },
  { code: 'IDA', name: 'Ingegneria degli algoritmi', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: page(224432, 'Ingegneria-Degli-Algoritmi') },
  { code: 'FDC', name: 'Fondamenti di controlli', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: INF_LT },
  { code: 'PS', name: 'Probabilità e statistica', level: 'triennale', year: 2, cfu: 6, degrees: [INF], official: INF_LT },
  { code: 'FDE', name: 'Fondamenti di elettronica', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: page(224658, 'Fondamenti-Di-Elettronica') },
  { code: 'SO', name: 'Sistemi operativi', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: INF_LT, repo: 'so' },
  { code: 'FDT', name: 'Fondamenti di telecomunicazioni', level: 'triennale', year: 2, cfu: 9, degrees: ['Ingegneria Elettronica', 'Ingegneria di Internet'], official: page(224660, 'Fondamenti-Di-Telecomunicazioni'), repo: 'fdt' },
  // Triennale, 3° anno
  { code: 'IIW', name: 'Ingegneria di Internet e Web', level: 'triennale', year: 3, cfu: 9, degrees: [INF], official: INF_LT },
  { code: 'RO', name: 'Ricerca operativa', level: 'triennale', year: 3, cfu: 6, degrees: [INF], official: page(224276, 'Ricerca-Operativa') },
  { code: 'CEM', name: 'Campi elettromagnetici', level: 'triennale', year: 3, cfu: 9, degrees: ['Ingegneria di Internet', 'Ingegneria Elettronica'], official: page(224384, 'Campi-Elettromagnetici') },
  // Magistrale in Ingegneria Informatica
  { code: 'SERT', name: 'Sistemi embedded e real-time', level: 'magistrale', year: 1, cfu: 6, degrees: [INF], official: page(225004, 'Sistemi-Embedded-E-Real-Time'), note: 'ad anni alterni: erogato nel 2026/27', repo: 'sert' },
  { code: 'AOS', name: 'Sistemi operativi avanzati e sicurezza dei sistemi', level: 'magistrale', year: 2, cfu: 9, degrees: [INF], official: page(224587, 'Sistemi-Operativi-Avanzati'), repo: 'aos' },
];
