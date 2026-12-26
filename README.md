# IngTorVergata

Il sito dell'organizzazione: i corsi scelti, con i loro appunti, divisi in triennale e magistrale e per anno.
L'elenco è in [`data/courses.ts`](data/courses.ts) e si modifica a mano: sigla, nome, livello, anno, crediti, corsi
di laurea, pagina ufficiale dell'insegnamento ed eventuale repository. Un corso il cui repository è pubblico e ha il
campo *Website* impostato mostra i suoi appunti; gli altri risultano "in preparazione". La pagina si ricostruisce a
ogni push e ogni giorno, quindi un corso pubblicato compare da solo.

```sh
npm install
npm run dev     # anteprima su http://localhost:5173
npm run build   # controllo dei tipi (tsc), poi sito statico in dist/ (index.html, robots.txt, sitemap.xml, llms.txt)
```

- `build/courses.ts` completa l'elenco con l'API di GitHub e, dal sito di ogni corso pubblicato, descrizione, numero
  di pagine e `llms.txt`.
- `index.html` è la home (il viaggio di Vergatto, in ciclo continuo); `corsi/index.html` è la pagina dei corsi: quelli con
  appunti, con l'indice delle sezioni preso dal loro `llms.txt`, poi il piano di studi con una riga (`about` in
  `data/courses.ts`) su che cosa si impara. Ogni corso si apre in una nuova scheda: sugli appunti se ci sono, altrimenti sulla pagina dell'università.
- `build/page.ts` scrive l'elenco, i dati strutturati e i file per motori di ricerca e assistenti AI.
- `data/areas.ts`: i cinque saperi raccontati dalla home (che cosa danno alla mascotte, che cosa fanno nel film, che cosa
  si rompe senza). Ogni corso in `data/courses.ts` appartiene a uno di questi.
- `src/world.ts` disegna con il kit di [anatomy](https://github.com/wheresryan22/anatomy) (`vendor/anatomy/`, licenza
  MIT) la strada, una tappa per sapere e Vergatto, la mascotte: una scatola che a ogni tappa riceve un pezzo.
  Dopo l'ultima casella ricomincia da «VIA», di nuovo scatola: l'ultima immagine è uguale alla prima, e lì lo
  scorrimento torna in cima.
- `src/journey.ts` lo fa muovere: GSAP lega il viaggio allo scorrimento, anime.js disegna le tappe e dà al gatto i suoi
  tic (batte le palpebre, scodinzola, salta se lo tocchi), Motion anima il fumetto.
- `src/film.ts` e `src/city.ts` sono «Guarda l'animazione»: una città che si accende un sapere alla volta. Alla fine si
  può toglierne uno e vedere che cosa si ferma. Si scaricano solo a chi preme il pulsante.
- `src/common.ts` (entrambe le pagine): font e Motion per gli elenchi e i pulsanti.

Con "riduci movimento" la home è ferma: Vergatto è già completo accanto al titolo e il film si apre direttamente
sulla città finita. Senza script restano le parole e i collegamenti.

Per pubblicare gli appunti di un corso: rendere pubblico il suo repository, impostare il campo *Website* e indicare il
repository nella riga del corso in `data/courses.ts`.
