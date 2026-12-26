// The five areas of knowledge the home page tells: what each gives to the mascot on its way (src/world.ts, one landmark per
// area), what it does in the film of the city (src/film.ts) and what happens to the city without it.
export type Area = 'basi' | 'elettrica' | 'calcolo' | 'reti' | 'decisioni';

export interface AreaInfo {
  id: Area;
  name: string;
  gift: string; // the part of the mascot
  why: string;
  film: string;
  without: string;
}

export const AREAS: AreaInfo[] = [
  {
    id: 'basi',
    name: 'Matematica e fisica',
    gift: 'Le zampe',
    why: 'Per stare in piedi bisogna sapere quali forze si annullano. Tutto il resto poggia qui sopra.',
    film: 'Prima di ogni muro c’è un calcolo: forze, derivate, probabilità. Il disegno diventa una città.',
    without: 'Senza matematica e fisica si va a tentativi. E i muri se ne accorgono.',
  },
  {
    id: 'elettrica',
    name: 'Elettrotecnica ed elettronica',
    gift: 'Gli occhi',
    why: 'La corrente arriva dove deve, nella misura giusta. La scatola si accende e finalmente vede.',
    film: 'La corrente va prodotta nell’istante in cui serve. Qualcuno ha dimensionato ogni metro di quella linea.',
    without: 'Senza elettrotecnica si spegne tutto, computer e antenne compresi.',
  },
  {
    id: 'calcolo',
    name: 'Calcolatori e software',
    gift: 'Il muso',
    why: 'Miliardi di istruzioni al secondo e un sistema operativo che decide a chi tocca. Ora sa rispondere.',
    film: 'Miliardi di istruzioni al secondo, migliaia di programmi, e un sistema operativo che decide a chi tocca.',
    without: 'Senza calcolatori la luce c’è, ma nessuno la usa per pensare: rete, furgone e razzo restano fermi.',
  },
  {
    id: 'reti',
    name: 'Telecomunicazioni e reti',
    gift: 'Le orecchie',
    why: 'Un messaggio diventa bit, poi onde, poi di nuovo parole. Le orecchie sono due antenne.',
    film: 'Un «sono arrivato» diventa bit, pacchetti, onde. Passa dallo spazio e torna intero, anche se per strada si rovina.',
    without: 'Senza telecomunicazioni ogni edificio è un’isola. Funziona tutto, ma nessuno lo sa.',
  },
  {
    id: 'decisioni',
    name: 'Algoritmi e controllo',
    gift: 'La coda',
    why: 'Misura l’errore e correggilo, molte volte al secondo. Con la coda resta in equilibrio e può saltare il vuoto.',
    film: 'Fra tutte le strade possibili, un algoritmo trova la più breve senza provarle tutte.',
    without: 'Senza algoritmi il furgone gira a vuoto. Senza controllo il razzo cade di lato.',
  },
];
