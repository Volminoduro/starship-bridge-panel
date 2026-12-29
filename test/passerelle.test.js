import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';
import mdns from 'multicast-dns';
import { demarrer, normaliserHote } from '../src/pont.js';
import { fauxJeu } from '../faux-jeu.js';
import { phraseDans, phraseDuProfil } from '../src/windows.js';
import { cartes, memeReseau, NOM } from '../src/reseau.js';
import { chercher, installer, plusRecent } from '../src/maj.js';
import { catalogue, feuilles } from '../public/catalogue.js';
import { archives } from '../public/archives.js';
import { TEXTES } from '../public/textes.js';
import * as R from '../public/rappels.js';
import { THEMES, CLES, ALERTE } from '../public/ambiances.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'passerelle-'));
const sys = (p = null) => ({ phraseDuProfil: () => p, jeuOuvert: async () => false, trouverLauncher: async () => 'x', ouvrirLauncher: async () => true });
const lancer = (t, o) => demarrer({ ports: [0], mdns: false, dossier: tmp(), sys: sys(), adresseJeu: '127.0.0.1:1', ...o }).then(p => { t.after(() => p.fermer()); return p; });
function client(hote, { origin = `http://${hote}`, jeton } = {}) {
  const ws = new WebSocket(`ws://${hote}/`, { origin }), recus = []; ws.on('message', d => recus.push(JSON.parse(d))); ws.on('error', () => {}); ws.on('open', () => ws.send(JSON.stringify({ type: 'bonjour', jeton })));
  const attendre = async f => { for (let i = 0; i < 200; i++) { const m = recus.find(f); if (m) return m; await new Promise(r => setTimeout(r, 40)); } throw new Error('délai dépassé'); };
  return { ws, recus, attendre, dire: m => ws.send(JSON.stringify(m)) };
}

test('phrase, télémétrie, action, maintien, refus et reconnexion', async t => {
  let jeu = await fauxJeu({ port: 0, phrase: 'bonne' }); t.after(() => jeu.fermer());
  const p = await lancer(t, { adresseJeu: `127.0.0.1:${jeu.port}` }), c = client(`localhost:${p.port}`);
  await c.attendre(m => m.lien === 'sans-phrase');
  c.dire({ type: 'phrase', valeur: 'mauvaise' }); await c.attendre(m => m.lien === 'phrase-refusee');
  c.dire({ type: 'phrase', valeur: 'bonne' }); await c.attendre(m => m.lien === 'ok');
  assert.ok((await c.attendre(m => m.type === 'actions')).actions.length > 180);
  assert.equal((await c.attendre(m => m.type === 'vue')).vue.contrat.titre, 'Livraison de démonstration');
  const agir = async (id, action, ms) => { c.dire({ type: 'agir', id, action, ms }); return (await c.attendre(m => m.id === id)).status; };
  assert.equal(await agir(1, 'v_lights'), 'OK'); await c.attendre(m => m.type === 'vue' && m.vue.s.lights === false);
  assert.equal(await agir(2, 'v_invoke_ping', 3000), 'OK'); assert.equal(jeu.recues.at(-1).hold_ms, 3000);
  assert.equal(await agir(3, 'v_lights', 500), 'HOLD_NOT_ALLOWED'); assert.equal(await agir(4, 'inconnue'), 'UNKNOWN_ACTION');
  assert.equal(jeu.recues.length, 2, 'un appui = une action envoyée');
  const port = jeu.port; c.recus.length = 0; jeu.fermer(); await c.attendre(m => m.lien === 'attente');
  jeu = await fauxJeu({ port, phrase: 'bonne' }); await c.attendre(m => m.lien === 'ok');
});

test('adresse du PC du jeu : saisie, mémorisée, effacée', async t => {
  assert.equal(normaliserHote(' 192.168.1.20 '), '192.168.1.20:2942'); assert.equal(normaliserHote('mon-pc:3000'), 'mon-pc:3000'); assert.equal(normaliserHote(''), '');
  for (const x of ['http://pc', 'a b', 'pc:99999', 'pc/chemin', 5]) assert.equal(normaliserHote(x), null, String(x));
  const jeu = await fauxJeu({ port: 0 }); t.after(() => jeu.fermer()); const dossier = tmp();
  const p = await lancer(t, { dossier }), c = client(`localhost:${p.port}`); await c.attendre(m => m.type === 'bienvenue');
  c.dire({ type: 'phrase', valeur: 'demo' }); c.dire({ type: 'hote', valeur: 'pas valide' }); assert.equal((await c.attendre(m => m.type === 'hote')).ok, false);
  c.dire({ type: 'hote', valeur: `127.0.0.1:${jeu.port}` }); await c.attendre(m => m.type === 'etat' && m.lien === 'ok');
  const p2 = await lancer(t, { dossier }); await client(`localhost:${p2.port}`).attendre(m => m.lien === 'ok');
  c.recus.length = 0; c.dire({ type: 'hote', valeur: '' }); await c.attendre(m => m.type === 'etat' && m.lien === 'attente' && m.hote === '');
});

test('phrase lue dans le profil du jeu', async t => {
  const r = tmp(), d = path.join(r, 'USER', 'Client', '0', 'Profiles', 'default'); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'attributes.xml'), '<Attributes><Attr name="Autre" value="1"/><Attr name="GameTelemetryPassphrase" value="a&amp;b c"/></Attributes>');
  assert.equal(phraseDuProfil([r]), 'a&b c'); assert.equal(phraseDans('<Attr name="GameTelemetryPassphrase" value=""/>'), null);
  const jeu = await fauxJeu({ port: 0, phrase: 'a&b c' }); t.after(() => jeu.fermer());
  const p = await lancer(t, { adresseJeu: `127.0.0.1:${jeu.port}`, sys: sys('a&b c') });
  await client(`localhost:${p.port}`).attendre(m => m.lien === 'ok');
});

test('tablette : autorisation une fois, puis reconnue, puis retirée', async t => {
  const p = await lancer(t, {}), hote = `${cartes()[0].address}:${p.port}`, pc = client(`localhost:${p.port}`), tab = client(hote);
  await tab.attendre(m => m.type === 'autorisation');
  tab.dire({ type: 'agir', id: 9, action: 'v_lights' }); tab.dire({ type: 'phrase', valeur: 'pirate' });
  const d = await pc.attendre(m => m.type === 'demandes' && m.liste.length); assert.deepEqual(tab.recus.map(m => m.type), ['autorisation']);
  pc.dire({ type: 'autoriser', id: d.liste[0].id }); const { jeton } = await tab.attendre(m => m.type === 'jeton');
  assert.equal((await tab.attendre(m => m.type === 'bienvenue')).pc, false); tab.ws.close();
  const b = client(hote, { jeton }); await b.attendre(m => m.type === 'bienvenue');
  const a = await pc.attendre(m => m.type === 'appareils' && m.liste.length); const ferme = new Promise(ok => b.ws.on('close', ok));
  pc.dire({ type: 'oublier', id: a.liste[0].id }); assert.equal(await ferme, 4003);
  await client(hote, { jeton }).attendre(m => m.type === 'autorisation');
});

test('un autre site ou un autre nom de domaine est refusé', async t => {
  const p = await lancer(t, {}); const { ws } = client(`localhost:${p.port}`, { origin: 'http://exemple.test' });
  await assert.rejects(new Promise((ok, ko) => { ws.on('open', ok); ws.on('error', ko); }), /403/);
  const code = (chemin, host) => new Promise(ok => http.get({ port: p.port, path: chemin, headers: host ? { host } : {} }, r => { r.resume(); ok(r.statusCode); }));
  assert.equal(await code('/', 'exemple.test'), 403); assert.equal(await code('/', `${NOM}:${p.port}`), 200);
  assert.equal(await code('/..%2f..%2fpackage.json'), 404); assert.equal(await code('/%5c..%5cpackage.json'), 404);
});

test('les notes de version sont servies à /notes.md seulement', async t => {
  const p = await lancer(t, {}), base = `http://localhost:${p.port}`, r = await fetch(base + '/notes.md');
  assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'text/markdown; charset=utf-8');
  assert.ok((await r.text()).includes('## ' + JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version));
  for (const c of ['/CHANGELOG.md', '/..%2fCHANGELOG.md']) assert.equal((await fetch(base + c)).status, 404, c);
  assert.equal(await new Promise(ok => http.get({ port: p.port, path: '/notes.md', headers: { host: 'exemple.test' } }, x => { x.resume(); ok(x.statusCode); })), 403);
});

test('passerelle.local répond sur le réseau', async t => {
  assert.ok(memeReseau('192.168.1.5', '192.168.1.200', '255.255.255.0')); assert.ok(!memeReseau('192.168.1.5', '192.168.2.5', '255.255.255.0'));
  await lancer(t, { mdns: true }); const m = mdns({ interface: cartes()[0].address, bind: '0.0.0.0' }); t.after(() => m.destroy());
  const ip = await new Promise((ok, ko) => { m.on('response', r => { const a = r.answers.find(x => x.name === NOM && x.type === 'A'); if (a) ok(a.data); }); m.query(NOM, 'A'); setTimeout(ko, 4000, new Error('aucune réponse')); });
  assert.ok(cartes().some(c => c.address === ip));
});

test('mise à jour : version, empreinte et retour en arrière', async t => {
  assert.ok(plusRecent('v1.10.0', '1.9.9')); assert.ok(!plusRecent('v1.0.0', '1.0.0')); assert.ok(!plusRecent('n’importe', '1.0.0'));
  const neuf = Buffer.from('nouvelle version'), sha = crypto.createHash('sha256').update(neuf).digest('hex'); let base;
  const s = http.createServer((q, r) => q.url.endsWith('/latest') ? r.end(JSON.stringify({ tag_name: 'v9.0.0', assets: [{ name: 'Passerelle.exe', digest: 'sha256:' + sha, browser_download_url: `${base}/moi/app/releases/download/v9.0.0/Passerelle.exe` }] })) : r.end(neuf));
  await new Promise(ok => s.listen(0, ok)); t.after(() => { s.close(); s.closeAllConnections(); }); base = `http://localhost:${s.address().port}`;
  const n = await chercher('moi/app', '1.0.0', { api: base, site: base }); assert.equal(n.version, '9.0.0');
  assert.equal(await chercher('moi/app', '1.0.0', { api: base }), null, 'adresse hors GitHub refusée');
  const exe = path.join(tmp(), 'Passerelle.exe'); fs.writeFileSync(exe, 'ancienne');
  await assert.rejects(installer({ ...n, sha: '0'.repeat(64) }, exe), /empreinte/); assert.equal(fs.readFileSync(exe, 'utf8'), 'ancienne');
  await installer(n, exe); assert.equal(fs.readFileSync(exe, 'utf8'), 'nouvelle version');
});

test('rappels : échéance, relance, suppression, aucun envoi', () => {
  let l = R.ajouter([], 'v_lights', 2, 0);
  assert.equal(R.echus(l, 119999).length, 0); assert.equal(R.echus(l, 120000).length, 1); assert.equal(R.reste(l[0], 30000), '1:30');
  l = R.relancer(l, 'v_lights', 130000); assert.equal(R.echus(l, 130000).length, 0);
  assert.equal(R.ajouter(l, 'v_lights', 5, 0).length, 1); assert.equal(R.retirer(l, 'v_lights').length, 0);
  assert.deepEqual(R.valides([{ cle: 'x', min: 0.001, prochain: 0 }, null]), []);
  const code = fs.readFileSync(new URL('../public/rappels.js', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  assert.ok(!/fetch|WebSocket|envoyer|import /.test(code), 'le module des rappels ne doit rien pouvoir envoyer');
});

test('couleurs : contraste lisible dans les deux thèmes (4,5 pour 1)', () => {
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  for (const [theme, liste] of Object.entries(THEMES)) for (const [nom, couleurs] of Object.entries(liste)) {
    const c = Object.fromEntries(couleurs.split(' ').map((v, i) => [CLES[i], v])); c.alerte = ALERTE[theme];
    for (const [texte, fond] of [['ivoire', 'fond'], ['ivoire', 'cadre'], ['ivoire', 'touche'], ['doux', 'fond'], ['doux', 'cadre'], ['doux', 'touche'], ['creux', 'ivoire'], ['creux', 'menthe'], ['creux', 'alerte']])
      assert.ok(ratio(c[texte], c[fond]) >= 4.5, `${theme} ${nom} : ${texte} sur ${fond} = ${ratio(c[texte], c[fond]).toFixed(2)}`);
  }
});

test('chaque bouton a un texte anglais et une icône', () => {
  const voir = n => { assert.ok(TEXTES[n.t]?.en && TEXTES[n.t]?.icone, n.t); (n.k ?? []).forEach(voir); }; [...catalogue, archives].forEach(voir);
  assert.equal(new Set(feuilles().map(n => n.a)).size, 193);
  const source = fs.readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  for (const [, , s] of source.matchAll(/\bL\((['"])(.+?)\1\)/g)) assert.ok(TEXTES[s], s);
  for (const [, s] of source.matchAll(/volet\('([^']+)'/g)) assert.ok(TEXTES[s], s);
  for (const x of Object.values(TEXTES)) assert.ok(x.en);
  // Tutoriel : chaque texte a ses deux langues.
  const guide = fs.readFileSync(new URL('../public/tuto.js', import.meta.url), 'utf8');
  assert.ok(guide.match(/\['[^'\n]+', '[^'\n]+'\]/g).length > 50);
});

test('notes de version : lecture du CHANGELOG', async () => {
  const { analyser } = await import('../public/notes.js');
  const vraies = analyser(fs.readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8'));
  assert.ok(vraies.some(v => v.version === '1.0.0')); assert.ok(vraies.every(v => v.fr.length && v.en.length));
  assert.deepEqual(analyser('# T\r\n\r\n## Non publié\r\n- ignoré\r\n\r\n## 2.0.0\r\n### Titre\r\n- point\r\ntexte\r\n\r\n### English\r\nNew.\r\n'),
    [{ version: '2.0.0', fr: [{ type: 'titre', texte: 'Titre' }, { type: 'point', texte: 'point' }, { type: 'texte', texte: 'texte' }], en: [{ type: 'texte', texte: 'New.' }] }]);
  const [seule] = analyser('## 1.0.0\n- a\n'); assert.deepEqual(seule.en, seule.fr);
  assert.deepEqual(analyser(''), []);
});
