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
- `index.html` è la home (schedario, un esempio, gli anni); `corsi/index.html` è la pagina con tutti i corsi. Ogni corso
  si apre in una nuova scheda: sugli appunti se ci sono, altrimenti sulla pagina dell'università.
- `build/page.ts` scrive l'elenco, i dati strutturati e i file per motori di ricerca e assistenti AI.
- `src/cabinet.ts` disegna lo schedario dell'apertura con il kit di [anatomy](https://github.com/wheresryan22/anatomy)
  (`vendor/anatomy/`, licenza MIT): un cassetto per corso.
- `src/main.ts` (home): GSAP per l'entrata, anime.js per i cassetti. `src/common.ts` (entrambe le pagine): font e Motion
  per gli elenchi e i pulsanti. Tutto fermo con "riduci movimento".

Per pubblicare gli appunti di un corso: rendere pubblico il suo repository, impostare il campo *Website* e indicare il
repository nella riga del corso in `data/courses.ts`.
