# IngTorVergata

Il sito dell'organizzazione: l'elenco dei corsi con i loro appunti. Ogni repository pubblico dell'organizzazione è un
corso; la sua descrizione è il nome del corso e il suo campo *Website* è il sito con gli appunti. La pagina si
ricostruisce a ogni push e ogni giorno, quindi un corso nuovo compare da solo.

```sh
npm install
npm run dev     # anteprima su http://localhost:5173
npm run build   # sito statico in dist/ (index.html, robots.txt, sitemap.xml, llms.txt)
```

- `build/courses.mjs` legge i corsi dall'API di GitHub e, dal sito di ogni corso, descrizione, numero di pagine e
  `llms.txt`.
- `build/page.mjs` scrive l'elenco, i dati strutturati e i file per motori di ricerca e assistenti AI.
- `src/cabinet.js` disegna lo schedario dell'apertura con il kit di [anatomy](https://github.com/wheresryan22/anatomy)
  (`vendor/anatomy/`, licenza MIT): un cassetto per corso.
- `src/main.js`: GSAP per l'entrata, anime.js per i cassetti, Motion per le schede; tutto fermo con "riduci movimento".

Per aggiungere un corso basta un repository pubblico con descrizione e *Website* impostati.
