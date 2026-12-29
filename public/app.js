import { catalogue, feuilles } from './catalogue.js';
import { vue } from './vue.js';
import { archives, charger } from './archives.js';
import { simulation, actions as actionsSim } from './simulation.js';
import { TEXTES, L, choisirLangue, langueActive, region } from './textes.js';
import { ICONES } from './icones.js';
import * as R from './rappels.js';
import { THEMES, CLES, ALERTE } from './ambiances.js';
import { tuto } from './tuto.js';
import { analyser } from './notes.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, ...dans) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...dans.filter(x => x != null)); return e; };
const memoire = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const nb = x => Math.round(x).toLocaleString(region());
function icone(nom) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONES[nom] ?? ICONES['circle-dot']; return s; }
const bt = (nom, texte, f, cls = '') => { const b = el('button', 'bt ' + cls, nom && icone(nom), texte); b.type = 'button'; b.onclick = f; return b; };

let envoyer = () => {}, dispo = null, V = null, demo = false, num = 0, autres = [];
let E = { lien: 'connexion' }, pc = false, demandes = [], appareils = [], qr = null, phraseVoulue = false;
const journal = [], attente = new Map();
choisirLangue(memoire('langue') ?? (navigator.language?.startsWith('fr') ? 'fr' : 'en'));

// Couleurs : une ambiance, en version sombre ou claire.
const systeme = matchMedia('(prefers-color-scheme: light)');
let ambianceChoisie = THEMES.sombre[memoire('ambiance')] ? memoire('ambiance') : 'Bordeaux';
let theme = ['sombre', 'clair', 'auto'].includes(memoire('theme')) ? memoire('theme') : 'sombre';
function peindre() {
  const t = theme === 'auto' ? (systeme.matches ? 'clair' : 'sombre') : theme, r = document.documentElement;
  THEMES[t][ambianceChoisie].split(' ').forEach((c, i) => r.style.setProperty('--' + CLES[i], c));
  r.style.setProperty('--alerte', ALERTE[t]); r.dataset.theme = t === 'clair' ? 'light' : 'dark';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEMES[t][ambianceChoisie].split(' ')[0]);
}
const ambiance = nom => { ambianceChoisie = nom; memoire('ambiance', nom); peindre(); };
const choisirTheme = t => { theme = t; memoire('theme', t); peindre(); };
systeme.addEventListener('change', peindre); peindre();

let minuteur;
function dire(texte, ok = true) {
  const m = $('message'); m.textContent = texte; m.className = 'vu' + (ok ? '' : ' non');
  clearTimeout(minuteur); minuteur = setTimeout(() => m.className = '', 3000);
}

// --- Commandes : envoi, réponse du jeu, puis contrôle de l'effet dans la télémétrie
const REPONSES = {
  UNKNOWN_ACTION: 'le jeu ne propose pas cette action', MAP_INACTIVE: 'indisponible dans ta situation actuelle', RATE_LIMITED: 'trop rapide, attends un instant', FAILED: 'le jeu a refusé',
  HOLD_NOT_ALLOWED: 'maintien impossible', FILTERED: 'bloqué par le jeu (menu ou cinématique)', HORS_LIGNE: 'le jeu n’est pas connecté', SANS_REPONSE: 'le jeu n’a pas répondu',
};
const DELAI = 4000;
function agir(n) {
  if (rappels.some(r => r.cle === cle(n))) { garderRappels(R.relancer(rappels, cle(n))); dessinerFavoris(); }
  const c = { id: ++num, n, t: Date.now(), avant: n.s ? V?.s[n.s] : undefined };
  attente.set(c.id, c); marquer(n.a, 'envoi'); envoyer({ type: 'agir', id: c.id, action: n.a, ms: n.ms });
  setTimeout(() => attente.get(c.id) === c && !c.recu && conclure(c, 'rate', REPONSES.SANS_REPONSE), 5000);
}
function resultat(id, statut) {
  const c = attente.get(id); if (!c) return;
  if (statut !== 'OK') return conclure(c, 'rate', REPONSES[statut] ?? 'erreur de connexion au jeu');
  c.recu = true;
  if (c.avant == null) return conclure(c, 'fait', 'reçu par le jeu');
  if (c.n.veut === c.avant) return conclure(c, 'fait', 'déjà dans cet état');
  setTimeout(() => attente.get(c.id) === c && conclure(c, 'rate', 'reçu par le jeu, mais aucun changement vu'), DELAI);
  verifier();
}
function verifier() {
  for (const c of attente.values()) {
    if (!c.recu) continue; const e = V?.s[c.n.s];
    if (e != null && (c.n.veut === undefined ? e !== c.avant : e === c.n.veut)) conclure(c, 'fait', 'fait');
  }
}
function conclure(c, cls, texte) {
  attente.delete(c.id); marquer(c.n.a, cls);
  const t = c.n.parent ? `${L(c.n.parent)}, ${L(c.n.t)}` : L(c.n.t); dire(`${t} : ${L(texte)}`, cls === 'fait');
  journal.unshift({ quand: new Date(), nom: [c.n.parent, c.n.t], texte, ms: Date.now() - c.t }); journal.length = Math.min(journal.length, 50);
  if (onglet === 'Réglages' || onglet === 'Démarrage') dessiner();
}
const marques = new Map();
function marquer(a, cls) {
  clearTimeout(marques.get(a)?.fin);
  marques.set(a, { cls, fin: cls === 'envoi' ? null : setTimeout(() => { marques.delete(a); rafraichir(); }, 1400) }); rafraichir();
}

// --- Accès rapide et rappels, mémorisés sur l'appareil
const lireListe = k => { try { return JSON.parse(memoire(k) ?? '[]'); } catch { return []; } };
let favoris = [].concat(lireListe('favoris')).filter(x => typeof x === 'string'), rappels = R.valides(lireListe('rappels'));
let mode = null, vivantsF = [], signales = '';
const cle = n => n.ms ? `${n.a}:${n.ms}` : n.a;
const garderRappels = l => { rappels = l; memoire('rappels', JSON.stringify(l)); };
function indexer() {
  const carte = new Map();
  const voir = (noeuds, herite) => noeuds.forEach(n => {
    const ic = TEXTES[n.t]?.icone || herite;
    if (n.a && !carte.has(cle(n))) carte.set(cle(n), { n, ic });
    if (n.k) voir(n.a ? enfants(n) : n.k, ic);
  });
  voir([...catalogue, ...autres]); return carte;
}
const nomComplet = n => n.brut ? n.t : [n.parent, n.t].filter(Boolean).map(L).join(', ');
// Seul un appui du joueur arrive ici. En mode choix, rien n'est envoyé au jeu.
function choisir(n) {
  const k = cle(n);
  if (mode.min) { garderRappels(R.ajouter(rappels, k, mode.min)); mode = null; onglet = 'Rappels'; dire(`${nomComplet(n)} : ${L('rappel ajouté')}`); }
  else { favoris = favoris.includes(k) ? favoris.filter(x => x !== k) : [...favoris, k]; memoire('favoris', JSON.stringify(favoris)); }
  dessiner();
}
function appui(n, c, petit, nom) {
  navigator.vibrate?.(15);
  if (mode) return choisir(n);
  if (dispo && !dispo.has(n.a)) return dire(`${nom} : ${L(REPONSES.UNKNOWN_ACTION)}`, false);
  if (n.danger && !c.classList.contains('armee')) {
    c.classList.add('armee'); petit.textContent = L('Appuie encore pour confirmer');
    setTimeout(() => { c.classList.remove('armee'); petit.textContent = L('Deux appuis'); }, 3000); return;
  }
  if (n.danger) { c.classList.remove('armee'); petit.textContent = L('Deux appuis'); }
  agir(n);
}
function mini({ n, ic }) {
  const nom = nomComplet(n), petit = el('small', '', n.danger ? L('Deux appuis') : ''), b = el('button', 'titre', icone(ic), el('span', '', nom), petit);
  const c = el('div', 'case mini' + (n.danger ? ' danger' : ''), b);
  b.onclick = () => appui(n, c, petit, nom); vivantsF.push({ n: { ...n, muet: true, etatS: n.s }, c, b, petit }); return c;
}
function dessinerFavoris() {
  const z = $('favoris'), x = z.scrollLeft, carte = indexer(); vivantsF = [];
  z.setAttribute('aria-label', L('Accès rapide'));
  if (mode) {
    z.replaceChildren(el('p', 'consigne', L(mode.min ? 'Touche le bouton à rappeler.' : 'Touche les boutons à ajouter ou retirer.')), bt(mode.min ? 'x' : 'check', L(mode.min ? 'Annuler' : 'Terminé'), () => { mode = null; dessiner(); }, 'fort'),
      ...(mode.min ? [] : favoris.map(k => carte.get(k)).filter(Boolean).map(mini)));
  } else {
    const dus = R.echus(rappels).filter(r => carte.has(r.cle));
    z.replaceChildren(
      ...dus.map(r => { const m = mini(carte.get(r.cle)); m.classList.add('du'); const p = bt('hourglass', L('Plus tard'), () => { garderRappels(R.relancer(rappels, r.cle)); dessinerFavoris(); }); return el('div', 'echu', m, p); }),
      ...favoris.filter(k => !dus.some(r => r.cle === k)).map(k => carte.get(k)).filter(Boolean).map(mini),
      bt('pencil', favoris.length ? L('Modifier') : L('Accès rapide'), () => { mode = {}; if (!categories().some(c => c.t === onglet)) onglet = 'Vol'; dessiner(); }));
  }
  z.scrollLeft = x; rafraichir();
}
// Chaque seconde : affiche les échéances. Aucune action n'est envoyée ici.
setInterval(() => {
  const dus = R.echus(rappels), s = dus.map(r => r.cle).join();
  if (s !== signales) { if (dus.length > signales.split(',').filter(Boolean).length) navigator.vibrate?.([200, 100, 200]); signales = s; dessinerFavoris(); rail(); }
  for (const e of document.querySelectorAll('[data-rappel]')) { const r = rappels.find(x => x.cle === e.dataset.rappel); if (r) e.textContent = r.prochain <= Date.now() ? L('À faire') : `${L('Dans')} ${R.reste(r)}`; }
}, 1000);
function pageRappels() {
  const carte = indexer();
  const l = rappels.filter(r => carte.has(r.cle)).map(r => { const t = el('span', 'quand', r.prochain <= Date.now() ? L('À faire') : `${L('Dans')} ${R.reste(r)}`); t.dataset.rappel = r.cle;
    return el('div', 'rang rappel', el('b', '', nomComplet(carte.get(r.cle).n)), el('span', '', `${L('Intervalle :')} ${r.min} min`), t, bt('trash-2', L('Supprimer'), () => { garderRappels(R.retirer(rappels, r.cle)); dessiner(); })); });
  return [el('h2', '', L('Rappels')), el('div', 'volets',
    volet('Ajouter un rappel', 'large', el('p', '', L('Un rappel ne déclenche rien : la tablette te prévient, et c’est toi qui appuies.')), el('p', '', L('Choisis d’abord l’intervalle, puis touche le bouton.')),
      el('div', 'rang', ...R.INTERVALLES.map(min => bt('bell', `${min} min`, () => { mode = { min }; onglet = 'Vol'; dessiner(); })))),
    volet('Rappels actifs', 'large', ...(l.length ? [...l, bt('x', L('Tout supprimer'), () => { garderRappels([]); dessiner(); })] : [el('p', '', L('Aucun rappel.'))])))];
}

// --- Boutons imbriqués
let ouverts; try { ouverts = new Set(JSON.parse(memoire('ouverts2') ?? '[]')); } catch { ouverts = new Set(); }
let onglet = memoire('onglet') ?? 'Démarrage', vivants = [];
const categories = () => [...catalogue, archives, ...(autres.length ? [{ t: 'Autres actions', k: autres }] : [])];
function rail() {
  $('rail').setAttribute('aria-label', L('Commandes'));
  $('rail').replaceChildren(...[...categories().map(c => c.t), 'Rappels', 'Démarrage', 'Réglages'].map(t => {
    const b = el('button', '', icone(TEXTES[t].icone), el('span', '', L(t)));
    if (t === onglet) b.setAttribute('aria-current', 'page');
    if ((t === 'Démarrage' && /phrase/.test(E.lien)) || (t === 'Rappels' && R.echus(rappels).length)) b.classList.add('appel');
    b.onclick = () => { onglet = t; ecranNotes = false; memoire('onglet', t); dessiner(); $('pupitre').scrollTop = 0; }; return b;
  }));
}
function dessiner() {
  vivants = []; document.documentElement.lang = langueActive(); rail();
  const z = $('pupitre'), y = z.scrollTop, c = categories().find(x => x.t === onglet);
  z.replaceChildren(...(c ? [el('h2', '', L(c.t)), grille(c.k, c.t + '/', c.t)] : onglet === 'Réglages' ? (ecranNotes ? pageNotes() : pageReglages()) : onglet === 'Rappels' ? pageRappels() : pageDemarrage()));
  z.scrollTop = y; dessinerFavoris(); entete();
}
function ouvrir(chemin, freres) {
  const deja = ouverts.has(chemin);
  for (const p of [...ouverts]) if (freres.some(f => p === f || p.startsWith(f + '/'))) ouverts.delete(p);
  if (!deja) ouverts.add(chemin);
  memoire('ouverts2', JSON.stringify([...ouverts])); dessiner();
  const b = [...document.querySelectorAll('[data-ouvre]')].find(x => x.dataset.ouvre === chemin);
  b?.focus({ preventScroll: true }); b?.closest('.case').scrollIntoView({ block: 'nearest' });
}
function grille(noeuds, base, parent) {
  const freres = noeuds.map(n => base + n.t);
  return el('div', 'grille', ...noeuds.map(n => bouton(n, base + n.t, freres, parent)));
}
const nomIcone = (n, parent) => TEXTES[n.t]?.icone || TEXTES[parent]?.icone;
// « Activer / Couper » : l'état attendu vient du bouton parent, sauf si le bouton a le sien.
const enfants = n => n.k.map((k, i) => n.a && k.a && !k.ms ? { ...k, parent: n.t, ...(k.s ? { veut: true } : n.s && n.k.length === 2 ? { s: n.s, veut: i === 0, muet: true } : {}) } : k.ms ? { ...k, parent: n.t } : k);
function bouton(n, chemin, freres, parent) {
  const nom = n.brut ? n.t : L(n.t), ic = nomIcone(n, parent), heritage = TEXTES[n.t]?.icone ? n.t : parent;
  const ouvert = (n.k || n.src || n.fiche) && ouverts.has(chemin), c = el('div', 'case');
  if (ouvert) {
    c.classList.add('ouverte');
    const t = el('button', 'tete', icone(ic), nom, el('small', '', L('Fermer')));
    t.dataset.ouvre = chemin; t.setAttribute('aria-expanded', 'true'); t.onclick = () => ouvrir(chemin, freres); c.append(t);
    if (n.fiche) c.append(el('dl', 'fiche', ...n.fiche().flatMap(([a, b]) => [el('dt', '', L(a)), el('dd', '', b)])));
    else if (n.src) c.append(contenu(n.src, chemin, heritage));
    else c.append(grille(n.a ? [{ ...n, t: n.hold ? 'Appui court' : 'Basculer', parent: n.t, k: undefined }, ...enfants(n)] : enfants(n), chemin + '/', heritage));
    return c;
  }
  const petit = el('small'), b = el('button', 'titre', icone(ic), el('span', '', nom), petit); c.append(b);
  if (!n.a) {
    petit.textContent = n.nombre != null ? `${nb(n.nombre)} ${L('fiches')}` : n.k ? `${n.k.length} ${L('boutons')}` : L(n.fiche ? 'Voir la fiche' : 'Ouvrir la liste');
    b.dataset.ouvre = chemin; b.setAttribute('aria-expanded', 'false'); b.onclick = () => ouvrir(chemin, freres); return c;
  }
  if (n.danger) { c.classList.add('danger'); petit.textContent = L('Deux appuis'); }
  b.onclick = () => appui(n, c, petit, nom);
  if (mode && !mode.min && favoris.includes(cle(n))) c.classList.add('choisi');
  if (n.k) {
    c.classList.add('dedans');
    const p = el('button', 'plus', icone('layout-grid')); p.setAttribute('aria-label', `${L('Autres boutons :')} ${nom}`); p.setAttribute('aria-expanded', 'false');
    p.dataset.ouvre = chemin; p.onclick = () => ouvrir(chemin, freres); c.append(p);
  }
  vivants.push({ n, c, b, petit }); return c;
}
function rafraichir() {
  for (const { n, c, b, petit } of [...vivants, ...vivantsF]) {
    c.classList.toggle('absente', !!dispo?.size && !dispo.has(n.a));
    const m = marques.get(n.a)?.cls; for (const x of ['envoi', 'fait', 'rate']) c.classList.toggle(x, m === x);
    if (n.etatS && n.veut === undefined) c.classList.toggle('allumee', V?.s[n.etatS] === true);
    if (!n.s || n.muet) continue;
    const e = V?.s[n.s], t = e == null ? '' : L(e ? 'Actif' : 'Inactif'); c.classList.toggle('allumee', e === true);
    if (petit.textContent !== t) petit.textContent = t;
    if (e == null) b.removeAttribute('aria-pressed'); else b.setAttribute('aria-pressed', e);
  }
}

// --- Listes de l'API du wiki
const pages = new Map(), charges = new Map();
function contenu(src, chemin, parent) {
  const page = pages.get(chemin) ?? 1, cle = `${chemin}#${page}`, d = charges.get(cle), z = el('div');
  if (d?.k) {
    z.append(d.k.length ? grille(d.k, chemin + '/', parent) : el('p', 'etat', L('Aucune fiche.')));
    if (d.pages > 1) {
      const va = (ic, t, p) => { const b = bt(ic, L(t), () => { pages.set(chemin, p); dessiner(); }); b.disabled = p < 1 || p > d.pages; return b; };
      z.append(el('div', 'pages', va('arrow-left', 'Précédent', page - 1), el('span', '', `${L('Page')} ${page} ${L('sur')} ${d.pages}`), va('arrow-right', 'Suivant', page + 1)));
    }
  } else if (d?.erreur) z.append(el('p', 'etat', L(demo ? 'Les archives ne marchent pas dans cette démonstration en ligne, seulement dans l’application.' : 'Les archives ne répondent pas. Il faut Internet sur la tablette.')), bt('rotate-cw', L('Réessayer'), () => { charges.delete(cle); dessiner(); }));
  else {
    z.append(el('p', 'etat', L('Chargement…')));
    if (!d) { charges.set(cle, {}); charger({ ...src, page }).catch(() => ({ erreur: true })).then(x => { charges.set(cle, x); dessiner(); }); }
  }
  return z;
}

// --- Démarrage et réglages
const volet = (titre, cls, ...x) => el('section', 'volet ' + (cls ?? ''), el('h3', '', L(titre)), ...x);
let etape = +memoire('etape') || 0, montage = memoire('montage');
const allerA = i => { etape = i; memoire('etape', String(i)); dessiner(); const t = $('titre-etape'); t?.focus({ preventScroll: true }); t?.closest('.guide').scrollIntoView({ block: 'start' }); };
function codeQr() {
  if (!qr) return null;
  const q = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  q.setAttribute('viewBox', `0 0 ${qr.n} ${qr.n}`); q.setAttribute('class', 'qr'); q.setAttribute('role', 'img'); q.setAttribute('aria-label', 'QR code'); p.setAttribute('d', qr.d); q.append(p); return q;
}
function pageDemarrage() {
  const s = [el('h2', '', L('Démarrage'))];
  if ((!E.jeuOuvert && !E.distant && E.lien !== 'ok') || demo) {
    const l = el('button', 'lancer', icone('play'), el('span', '', L('Lancer Star Citizen'), el('small', '', L('Ouvre le launcher officiel sur le PC. Appuie ensuite sur Play dans le launcher.'))));
    l.onclick = () => envoyer({ type: 'lancer' }); s.push(l);
  }
  s.push(el('div', 'volets', ...tuto({ E, pc, demo, el, bt, icone, etape, journal, appareils, qr: codeQr(), montage: montage ?? (E.distant ? 'deux' : 'un'), allerA, agir, envoyer: m => envoyer(m),
    choisirMontage: v => { montage = v; memoire('montage', v); allerA(1); }, finir: () => { onglet = 'Vol'; memoire('onglet', onglet); dessiner(); } })));
  return s;
}
function pageReglages() {
  const choix = (ic, t, actif, f) => { const b = bt(ic, t, f); b.setAttribute('aria-pressed', actif); return b; };
  const v = el('div', 'volets',
    volet('Langue', '', el('div', 'rang', ...[['fr', 'Français'], ['en', 'English']].map(([c, t]) => choix('languages', t, langueActive() === c, () => { choisirLangue(c); memoire('langue', c); dessiner(); instruments(); })))),
    volet('Écran', '', el('div', 'rang', bt('maximize', L('Plein écran'), async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch { dire(L('Plein écran impossible dans ce navigateur'), false); } }))),
    volet('Affichage', 'large', el('div', 'rang', ...[['sombre', 'Sombre', 'moon'], ['clair', 'Clair', 'sun'], ['auto', 'Automatique', 'monitor']].map(([v, t, i]) => choix(i, L(t), theme === v, () => { choisirTheme(v); dessiner(); })))),
    volet('Ambiance', 'large', el('div', 'rang', ...Object.keys(THEMES.sombre).map(t => choix('palette', L(t), ambianceChoisie === t, () => { ambiance(t); dessiner(); })))));
  if (pc) v.append(volet('Appareils autorisés', '', ...(appareils.length ? appareils.map(a => el('div', 'rang', el('span', '', `${a.nom}, ${new Date(a.date).toLocaleDateString(region())}`), bt('x', L('Retirer'), () => envoyer({ type: 'oublier', id: a.id })))) : [el('p', '', L('Aucun appareil.'))])));
  if (pc && !phraseVoulue && !/phrase/.test(E.lien)) v.append(volet('Phrase secrète', '', bt('key-round', L('Phrase secrète'), () => { phraseVoulue = true; onglet = 'Démarrage'; dessiner(); })));
  v.append(volet('Version', '', el('p', '', `Passerelle ${E.version ?? ''}`), el('p', '', bt('file-text', L('Notes de version'), () => voirNotes(true))), E.maj?.erreur ? el('p', '', L('Mise à jour impossible. Télécharge la nouvelle version à la main.')) : null),
    volet('Journal des commandes', 'large', journal.length ? el('div', 'journal', ...journal.map(j => el('div', '', el('time', '', j.quand.toLocaleTimeString(region())), el('span', '', `${j.nom.filter(Boolean).map(L).join(', ')} : ${L(j.texte)} (${nb(j.ms)} ms)`)))) : el('p', '', L('Aucune commande pour l’instant.'))));
  const w = el('a', '', 'api.star-citizen.wiki'); w.href = 'https://api.star-citizen.wiki';
  return [el('h2', '', L('Réglages')), v, el('p', 'note', L('Projet non officiel et indépendant. Ni approuvé ni pris en charge par Roberts Space Industries ou Cloud Imperium Games. Données des archives :'), ' ', w)];
}

// --- Notes de version
// notes : null (à charger), 'attente', ou la liste des versions (vide : indisponibles).
let ecranNotes = false, notes = null;
const voirNotes = v => { ecranNotes = v; dessiner(); $('pupitre').scrollTop = 0; };
function chargerNotes() {
  notes = 'attente';
  fetch('notes.md').then(r => r.ok ? r.text() : '').then(analyser).catch(() => []).then(l => {
    notes = l.sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
    if (ecranNotes && onglet === 'Réglages') dessiner();
  });
}
function blocs(liste) {
  const z = []; let puces = null;
  for (const { type, texte } of liste) {
    const t = texte.replaceAll('`', '');
    if (type !== 'point') { puces = null; z.push(el(type === 'titre' ? 'h4' : 'p', '', t)); continue; }
    if (!puces) z.push(puces = el('ul'));
    puces.append(el('li', '', t));
  }
  return z;
}
function pageNotes() {
  if (!notes) chargerNotes();
  const corps = notes === 'attente' ? [el('p', 'etat', L('Chargement…'))]
    : !notes.length ? [el('p', 'etat', L('Notes de version indisponibles.')), bt('rotate-cw', L('Réessayer'), () => { notes = null; dessiner(); })]
      : [el('div', 'volets notes', ...notes.map(n => volet(n.version, 'large', n.version === E.version ? el('p', 'installee', L('Version installée')) : null, ...blocs(n[langueActive()]))))];
  return [el('div', 'rang retour', bt('arrow-left', L('Retour'), () => voirNotes(false))), el('h2', '', L('Notes de version')), ...corps];
}

// --- Cadran
const pt = (r, d) => { const x = (d - 90) * Math.PI / 180; return `${(r * Math.cos(x)).toFixed(1)} ${(r * Math.sin(x)).toFixed(1)}`; };
function lignes(id, liste, faire, maj) {
  const h = $(id), cle = liste.map(x => x[0]).join('|');
  if (h.dataset.cle !== cle) { h.dataset.cle = cle; h.replaceChildren(...liste.flatMap(faire)); }
  liste.forEach((x, i) => maj(h, x, i));
}
let roseLangue;
function instruments() {
  if (roseLangue !== langueActive()) {
    roseLangue = langueActive(); $('cadran').setAttribute('aria-label', L('Vitesse, cap et boucliers')); $('bord').setAttribute('aria-label', L('Instruments'));
    $('rose').innerHTML = Array.from({ length: 36 }, (_, i) => { const d = i * 10; return d % 90 ? `<path d="M${pt(150, d)}L${pt(d % 30 ? 143 : 136, d)}" stroke="var(--doux)" stroke-width="2"/>` : `<text transform="rotate(${d}) translate(0 -134)">${{ 0: 'N', 90: 'E', 180: 'S', 270: roseLangue === 'en' ? 'W' : 'O' }[d]}</text>`; }).join('');
  }
  const v = V?.vol, s = V?.ship, c = V?.corps;
  $('valeur').textContent = v ? nb(v.vitesse) : c ? nb(c.coeur) : '–';
  $('unite').textContent = v ? 'm/s' : L(c ? 'battements/min' : 'en attente du jeu');
  $('cap').textContent = v ? `${Math.round(v.cap) % 360}°` : ''; $('rose').setAttribute('transform', `rotate(${v ? -v.cap : 0})`);
  // Ordre officiel des faces : avant, arrière, gauche, droite
  const f = s?.faces ?? [], angles = f.length === 4 ? [[-41, 41], [139, 221], [229, 311], [49, 131]] : f.length === 2 ? [[-86, 86], [94, 266]] : f.length ? [[-179.9, 179.9]] : [];
  const arc = (a, b, k) => `<path d="M${pt(98, a)}A98 98 0 ${b - a > 180 ? 1 : 0} 1 ${pt(98, b)}" stroke="var(--${k})"/>`;
  $('faces').innerHTML = angles.map(([a, b], i) => arc(a, b, 'cadre') + (f[i] > .01 ? arc(a, a + (b - a) * f[i], f[i] < .3 ? 'alerte' : 'menthe') : '')).join('');
  const j = (v ? [['Bouclier', s?.bouclier], ['Coque', s?.coque], ['Hydrogène', v.h2], ['Quantum', v.qf], ['Turbo', v.turbo]] : [['Santé', c?.sante], ['Oxygène', c?.o2], ['Faim', c?.faim], ['Soif', c?.soif]]).filter(x => x[1] != null).map(([t, x]) => [L(t), x]);
  lignes('jauges', j, ([t]) => [el('div', '', el('span', '', t), el('i', '', el('b')), el('span'))],
    (h, [, x], i) => { const d = h.children[i], p = Math.round(Math.max(0, Math.min(1, x)) * 100); d.className = p < 25 ? 'bas' : ''; d.children[1].firstChild.style.width = p + '%'; d.children[2].textContent = p + ' %'; });
  const I = [['Vaisseau', s?.nom], ['Mode', { NAVIGATION: L('Navigation'), SCM: L('Combat (SCM)'), STEALTH: L('Furtif') }[V?.mode]],
    ['Lieu', V?.lieu?.length ? V.lieu.join(', ') + (V.armistice ? ` (${L('zone d’armistice')})` : '') : null],
    ['Contrat', V?.contrat && [V.contrat.titre, V.contrat.objectif].filter(Boolean).join(' : ')], ['Solde', V?.solde != null ? nb(V.solde) + ' aUEC' : null]].filter(x => x[1]).map(([t, x]) => [L(t), x]);
  lignes('infos', I, ([t]) => [el('dt', '', t), el('dd')], (h, [, x], i) => { const d = h.children[i * 2 + 1]; if (d.textContent !== x) d.textContent = x; });
}

// --- État général et autorisations
function entete() {
  const [t, c] = { ok: ['Jeu connecté', 'ok'], attente: ['En attente du jeu', ''], 'sans-phrase': ['Phrase secrète à trouver', 'souci'], 'phrase-refusee': ['Phrase secrète refusée', 'souci'], coupe: ['Passerelle arrêtée', 'souci'], autorisation: ['Autorisation à donner', 'souci'], demo: ['Démonstration, données inventées', ''], connexion: ['Connexion…', ''] }[E.lien];
  $('lien').textContent = L(t); $('lien').className = c;
  const m = $('majbouton'); m.hidden = !E.maj?.pret;
  if (E.maj?.pret) { m.className = 'bt fort'; m.replaceChildren(icone('download'), `${L('Installer et redémarrer')} (${E.maj.version})`); m.onclick = () => envoyer({ type: 'installer' }); }
}
function voile() {
  const v = $('voile'), d = demandes[0]; v.hidden = !(d || E.lien === 'autorisation' || E.lien === 'refus');
  if (d) v.replaceChildren(el('div', '', el('h2', '', L('Un appareil demande l’accès')), el('p', '', `${d.nom} (${d.ip})`), el('div', 'rang', bt('check', L('Autoriser'), () => envoyer({ type: 'autoriser', id: d.id }), 'fort'), bt('x', L('Refuser'), () => envoyer({ type: 'refuser', id: d.id })))));
  else if (E.lien === 'autorisation') v.replaceChildren(el('div', '', el('h2', '', L('Sur l’ordinateur qui fait tourner Passerelle, ouvre la page « localhost » et appuie sur Autoriser.')), el('p', '', L('Tu n’auras à le faire qu’une fois pour cet appareil.'))));
}
function etat(n) {
  const avant = JSON.stringify(E); E = n; if (JSON.stringify(E) === avant) return;
  if (E.lien !== 'ok' && E.lien !== 'demo') { V = null; dispo = null; instruments(); }
  // Ne pas redessiner pendant la saisie de la phrase secrète.
  const saisie = document.activeElement?.id;
  if (saisie === 'hote' || (saisie === 'secret' && /phrase/.test(E.lien))) entete(); else dessiner();
  voile();
}
const montrer = v => { V = v; verifier(); rafraichir(); instruments(); };
function recevoirActions(liste) {
  dispo = new Set(liste.map(x => x.nom)); const connues = new Set(feuilles().map(n => n.a));
  // Une action ajoutée par une mise à jour du jeu apparaît sans changer le code.
  autres = liste.filter(x => !connues.has(x.nom)).map(x => ({ t: x.nom, a: x.nom, brut: true })); dessiner();
}

function modeDemo() {
  demo = true; const sim = simulation(); let contrat;
  envoyer = m => { if (m.type === 'agir') setTimeout(() => resultat(m.id, sim.trigger(m.action, m.ms).status.replace('TRIGGER_GAME_ACTION_STATUS_', '')), 40); if (m.type === 'lancer') dire(L('Launcher ouvert sur le PC')); };
  if (!memoire('onglet')) onglet = 'Vol';
  etat({ lien: 'demo', version: '(démo)' }); recevoirActions(actionsSim.map(x => ({ nom: x.action_name })));
  const pas = () => { const f = sim.frame(); contrat = f.actor.state.tracked_contract.details ?? contrat; montrer(vue(f, contrat)); };
  pas(); setInterval(pas, 100);
}
function modePont(version) {
  let ws;
  const recevoir = {
    bienvenue: m => { pc = m.pc; }, etat: m => { const { type, ...x } = m; etat(x); }, vue: m => montrer(m.vue), actions: m => recevoirActions(m.actions), resultat: m => resultat(m.id, m.status),
    autorisation: () => etat({ lien: 'autorisation' }), jeton: m => memoire('jeton', m.jeton), qr: m => { qr = m.qr; dessiner(); }, demandes: m => { demandes = m.liste; voile(); }, appareils: m => { appareils = m.liste; if (onglet === 'Réglages' || onglet === 'Démarrage') dessiner(); },
    hote: m => dire(L(m.ok ? 'Adresse enregistrée' : 'Adresse non valide'), m.ok),
    lance: m => dire(L(m.ok ? 'Launcher ouvert sur le PC' : 'Launcher introuvable sur le PC'), m.ok),
  };
  const ouvre = () => {
    ws = new WebSocket(`ws://${location.host}/`);
    ws.onopen = () => { fetch('pont.json').then(r => r.json()).then(r => r.version !== version && location.reload()).catch(() => {}); ws.send(JSON.stringify({ type: 'bonjour', jeton: memoire('jeton') ?? '' })); };
    ws.onmessage = e => { const m = JSON.parse(e.data); recevoir[m.type]?.(m); };
    ws.onclose = e => {
      for (const c of [...attente.values()]) conclure(c, 'rate', REPONSES.HORS_LIGNE);
      demandes = []; etat({ ...E, lien: 'coupe' }); if (e.code === 4003) dire(L('Accès refusé'), false);
      setTimeout(ouvre, e.code === 4003 ? 15000 : 1500);
    };
  };
  envoyer = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); else if (m.type === 'agir') resultat(m.id, 'HORS_LIGNE'); };
  ouvre();
}

dessiner(); instruments();
fetch('pont.json').then(r => r.ok ? r.json() : null).catch(() => null).then(r => r?.pont ? modePont(r.version) : modeDemo());
