// The terminal on the desktop, and what hides behind it.
import { animate as tween, stagger } from 'animejs';
import { still } from './common.ts';

const form = document.querySelector<HTMLFormElement>('.terminal form')!;
const input = form.querySelector('input')!;
const output = document.querySelector<HTMLElement>('.terminal output')!;
const icons = [...document.querySelectorAll<HTMLAnchorElement>('.icon')];
const find = (code: string) => icons.find((a) => a.dataset.code!.toLowerCase() === code.toLowerCase());

const COFFEE = `    ( (
     ) )
  ........
  |      |]
  \\      /
   \`----'   Pausa di 10 minuti. Diventeranno 40.`;
let trapped = false; // in vim

function crash() {
  if (still) return 'Kernel panic: finto. Con le animazioni spente non cade nulla.';
  tween(icons, {
    y: () => 300 + Math.random() * 500,
    rotate: () => (Math.random() - 0.5) * 140,
    opacity: 0,
    duration: 900,
    delay: stagger(25, { from: 'random' }),
    ease: 'inQuad',
    onComplete: () => void tween(icons, { y: 0, rotate: 0, opacity: 1, duration: 900, delay: stagger(20, { start: 1200 }), ease: 'outElastic(1, .7)' }),
  });
  return 'Hai cancellato la laurea.\nRipristino dal backup… (li fai, i backup?)';
}

function run(line: string): string {
  const [name, ...args] = line.split(/\s+/);
  if (trapped) {
    if (!/^:(q!?|wq|x)$/.test(line)) return 'Sei in vim. Nessuno sa come si esce.';
    trapped = false;
    return 'Ne sei uscito. Puoi scriverlo nel curriculum.';
  }
  switch (name) {
    case 'help':
      return 'ls            elenca i corsi\nopen fdt      apre un corso\nwhoami        chi sei\nclear         pulisce\n\nAltri comandi esistono, ma non te li dico.';
    case 'ls':
      return icons.map((a) => a.dataset.code!.toLowerCase() + (a.hasAttribute('data-notes') ? '*' : '')).join('  ') + (args.includes('-a') ? '\n.appunti_del_compagno  .esercizi_mai_fatti' : '\n\n* appunti già disponibili');
    case 'open':
    case 'cd': {
      const course = find(args[0] ?? '');
      if (!course) return `${name}: ${args[0] ?? '?'}: nessun corso con questa sigla. Prova ls.`;
      window.open(course.href, '_blank', 'noopener');
      return `Apro ${course.dataset.name} in una nuova scheda.`;
    }
    case 'whoami':
      return 'studente (fuori corso: dato non disponibile)';
    case 'sudo':
      return args.join(' ') === 'make laurea' ? 'make: *** Nessuna regola per saltare gli esami. Mancano 180 CFU.' : 'studente non è nel gruppo sudoers. Verrà avvisata la segreteria.';
    case 'rm':
      return args.length > 1 && args[0].startsWith('-') ? crash() : 'rm: con più convinzione, prego.';
    case 'caffe':
    case 'caffè':
    case 'coffee':
      return COFFEE;
    case 'vim':
    case 'vi':
      trapped = true;
      return '~\n~\n~\nBenvenuto in vim.';
    case 'exit':
      scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
      return 'A presto.';
    default:
      return `${name}: comando non trovato. Prova help.`;
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const line = input.value.trim();
  input.value = '';
  if (!line) return;
  output.textContent = line === 'clear' ? '' : `$ ${line}\n${run(line)}`;
});
