// The courses on the site, chosen by hand: only the important and useful ones, not every exam. Years follow the
// 2026/27 study plans of Ingegneria Informatica (triennale, curriculum "Sistemi software e Web", and magistrale) and of
// ICT and Internet Engineering (magistrale); a course from another degree says so in `degrees`. `repo` is the course's repository in the organization: when it is public and has a website, the
// course shows its notes; otherwise it is "in preparazione". `official` is the course page of the university.
//
// Sources: inginformatica.uniroma2.it (piani di studio 2026/27), the 2026/27 guide of the Macroarea di Ingegneria
// (ing.uniroma2.it), and didattica.uniroma2.it for the course pages.

import type { Area } from './areas.ts';

export interface Course {
  code: string; // the label on the drawer and in the list
  area: Area; // the part of the story of the home page it belongs to (data/areas.ts)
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
const INF_LM = 'https://inginformatica.uniroma2.it/laurea-magistrale/docenti-e-corsi-magistrale/';
const ICT = 'ICT and Internet Engineering';
const page = (id: number, slug: string) => `https://didattica.uniroma2.it/informazioni/index/insegnamento/${id}-${slug}/0`;
const INF = 'Ingegneria Informatica';

export const COURSES: Course[] = [
  // Triennale, 1° anno
  { code: 'AM1', area: 'basi', name: 'Analisi matematica I', level: 'triennale', year: 1, cfu: 12, degrees: [INF], official: page(224085, 'Analisi-Matematica-I') },
  { code: 'GEO', area: 'basi', name: 'Geometria', level: 'triennale', year: 1, cfu: 9, degrees: [INF], official: INF_LT },
  { code: 'FIS1', area: 'basi', name: 'Fisica generale I', level: 'triennale', year: 1, cfu: 6, degrees: [INF], official: page(225056, 'Fisica-Generale-I') },
  { code: 'FDI', area: 'calcolo', name: 'Fondamenti di informatica', level: 'triennale', year: 1, cfu: 12, degrees: [INF], official: page(223916, 'Fondamenti-Di-Informatica') },
  // Triennale, 2° anno
  { code: 'AM2', area: 'basi', name: 'Analisi matematica II', level: 'triennale', year: 2, cfu: 6, degrees: [INF], official: page(224002, 'Analisi-Matematica-II') },
  { code: 'FIS2', area: 'basi', name: 'Fisica generale II', level: 'triennale', year: 2, cfu: 6, degrees: [INF], official: page(224275, 'Fisica-Generale-II') },
  { code: 'CAL', area: 'calcolo', name: 'Calcolatori elettronici', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: page(223920, 'Calcolatori-Elettronici') },
  { code: 'IDA', area: 'decisioni', name: 'Ingegneria degli algoritmi', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: page(224432, 'Ingegneria-Degli-Algoritmi') },
  { code: 'FDC', area: 'decisioni', name: 'Fondamenti di controlli', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: INF_LT },
  { code: 'PS', area: 'basi', name: 'Probabilità e statistica', level: 'triennale', year: 2, cfu: 6, degrees: [INF], official: INF_LT },
  { code: 'ELT', area: 'elettrica', name: 'Elettrotecnica', level: 'triennale', year: 2, cfu: 6, degrees: ['Ingegneria di Internet'], official: page(218827, 'Elettrotecnica'), note: 'pagina ufficiale 2025/26' },
  { code: 'FDE', area: 'elettrica', name: 'Fondamenti di elettronica', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: page(224658, 'Fondamenti-Di-Elettronica') },
  { code: 'SO', area: 'calcolo', name: 'Sistemi operativi', level: 'triennale', year: 2, cfu: 9, degrees: [INF], official: INF_LT, repo: 'so' },
  { code: 'FDT', area: 'reti', name: 'Fondamenti di telecomunicazioni', level: 'triennale', year: 2, cfu: 9, degrees: ['Ingegneria Elettronica', 'Ingegneria di Internet'], official: page(224660, 'Fondamenti-Di-Telecomunicazioni'), repo: 'fdt' },
  // Triennale, 3° anno
  { code: 'IIW', area: 'reti', name: 'Ingegneria di Internet e Web', level: 'triennale', year: 3, cfu: 9, degrees: [INF], official: INF_LT },
  { code: 'RO', area: 'decisioni', name: 'Ricerca operativa', level: 'triennale', year: 3, cfu: 6, degrees: [INF], official: page(224276, 'Ricerca-Operativa') },
  { code: 'CEM', area: 'elettrica', name: 'Campi elettromagnetici', level: 'triennale', year: 3, cfu: 9, degrees: ['Ingegneria di Internet', 'Ingegneria Elettronica'], official: page(224384, 'Campi-Elettromagnetici') },
  { code: 'AEL', area: 'calcolo', name: 'Automi e linguaggi', level: 'triennale', year: 3, cfu: 6, degrees: [INF], official: page(223915, 'Automi-E-Linguaggi') },
  { code: 'BD', area: 'calcolo', name: 'Basi di dati', level: 'triennale', year: 3, cfu: 9, degrees: [INF], official: page(224008, 'Basi-Di-Dati') },
  { code: 'ISW', area: 'calcolo', name: 'Ingegneria del software', level: 'triennale', year: 3, cfu: 12, degrees: [INF], official: page(224099, 'Ingegneria-Del-Software-E-Progettazione-Web') },
  { code: 'FIA', area: 'decisioni', name: 'Fondamenti di intelligenza artificiale', level: 'triennale', year: 3, cfu: 6, degrees: [INF], official: INF_LT },
  // Magistrale: Ingegneria Informatica (LM-32) and ICT and Internet Engineering (LM-27)
  { code: 'ML', area: 'decisioni', name: 'Machine learning', level: 'magistrale', year: 1, cfu: 9, degrees: [INF], official: page(224134, 'Machine-Learning') },
  { code: 'SDCC', area: 'calcolo', name: 'Sistemi distribuiti e cloud computing', level: 'magistrale', year: 1, cfu: 9, degrees: [INF], official: page(224287, 'Sistemi-Distribuiti-E-Cloud-Computing') },
  { code: 'PMCS', area: 'decisioni', name: 'Performance modeling of computer systems and networks', level: 'magistrale', year: 1, cfu: 9, degrees: [INF], official: INF_LM },
  { code: 'ITP', area: 'reti', name: 'Internet technology and protocols', level: 'magistrale', year: 1, cfu: 9, degrees: [ICT], official: page(224686, 'Internet-Technology-And-Protocols') },
  { code: 'MWN', area: 'reti', name: 'Mobile wireless networks', level: 'magistrale', year: 1, cfu: 9, degrees: [ICT], official: page(224565, 'Mobile-Wireless-Networks') },
  { code: 'NS', area: 'reti', name: 'Network security', level: 'magistrale', year: 1, cfu: 9, degrees: [ICT], official: page(224583, 'Network-Security'), note: '1° o 2° anno, anche da 6 CFU' },
  { code: 'SERT', area: 'calcolo', name: 'Sistemi embedded e real-time', level: 'magistrale', year: 1, cfu: 6, degrees: [INF], official: page(225004, 'Sistemi-Embedded-E-Real-Time'), note: '1° o 2° anno, ad anni alterni: erogato nel 2026/27', repo: 'sert' },
  { code: 'AOS', area: 'calcolo', name: 'Sistemi operativi avanzati e sicurezza dei sistemi', level: 'magistrale', year: 2, cfu: 9, degrees: [INF], official: page(224587, 'Sistemi-Operativi-Avanzati'), repo: 'aos' },
  { code: 'SCPA', area: 'calcolo', name: 'Sistemi di calcolo parallelo e applicazioni', level: 'magistrale', year: 2, cfu: 9, degrees: [INF], official: page(224430, 'Sistemi-Di-Calcolo-Parallelo-E-Applicazioni') },
  { code: 'NSD', area: 'reti', name: 'Network and systems defence', level: 'magistrale', year: 2, cfu: 9, degrees: [ICT], official: page(224504, 'Network-And-Systems-Defence') },
];
