// Serveur local : sert l'interface et relie les appareils autorisés au jeu.
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import qrcode from 'qrcode-generator';
import { WebSocketServer } from 'ws';
import { Jeu } from './jeu.js';
import { lire, reglages, VERSION } from './fichiers.js';
import { NOM, annoncer, cartes, principale } from './reseau.js';
import * as windows from './windows.js';
import { vue } from '../public/vue.js';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8' };
// « 192.168.1.20 » ou « nom:port ». Vide : le jeu est sur ce PC. null : saisie refusée.
export function normaliserHote(v) {
  if (typeof v !== 'string') return null;
  const t = v.trim(); if (!t) return '';
  const m = /^([a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?)(?::(\d{1,5}))?$/i.exec(t), port = +(m?.[2] ?? 2942);
  return m && port >= 1 && port <= 65535 ? `${m[1]}:${port}` : null;
}
const empreinte = j => crypto.createHash('sha256').update(j).digest('hex');
const appareil = ua => [/iPad/.test(ua) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac / iPad' : /Windows/.test(ua) ? 'Windows' : '?', /Firefox/.test(ua) ? 'Firefox' : /Edg/.test(ua) ? 'Edge' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : ''].filter(Boolean).join(', ');

export async function demarrer({ ports = [80, 4710], adresseJeu = '127.0.0.1:2942', dossier, mdns = true, sys = windows, surMaj } = {}) {
  const conf = reglages(dossier); let maj = null, jeuOuvert = null, launcher = null, derniere = 0;
  const cible = () => conf.hote || adresseJeu, distant = () => !/^(127\.0\.0\.1|localhost)(:|$)/i.test(cible());
  // Jeu sur un autre PC : le profil local ne concerne pas ce jeu, sa phrase n'est pas envoyée.
  const jeu = new Jeu(cible(), () => { let p = null; if (!distant()) try { p = sys.phraseDuProfil(); } catch { /* profil illisible */ } return [conf.phrase, p]; });

  let numero; const port = () => numero ??= web.address().port, suffixe = () => port() === 80 ? '' : ':' + port();
  const hoteOk = h => [NOM, 'localhost', '127.0.0.1', ...cartes().map(c => c.address)].some(x => (h ?? '').toLowerCase() === x + suffixe());
  const web = http.createServer((q, r) => {
    if (!hoteOk(q.headers.host)) return r.writeHead(403).end();
    let nom; try { nom = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { return r.writeHead(400).end(); }
    if (nom === '/pont.json') return r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ pont: true, version: VERSION }));
    const notes = nom === '/notes.md', f = notes ? 'CHANGELOG.md' : path.posix.normalize('public/' + (nom === '/' ? 'index.html' : nom)), d = (notes || f.startsWith('public/') && !f.includes('\\')) && lire(f);
    if (!d) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' }).end(d);
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });
  const local = q => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(q.socket.remoteAddress);
  web.on('upgrade', (q, s, tete) => {
    s.on('error', () => {});
    if (!hoteOk(q.headers.host) || q.headers.origin !== `http://${q.headers.host}`) return s.end('HTTP/1.1 403 Forbidden\r\n\r\n');
    wss.handleUpgrade(q, s, tete, ws => accueillir(ws, q));
  });
  const dire = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  const tous = (m, f = ws => ws.permis) => wss.clients.forEach(ws => f(ws) && dire(ws, m));
  const surPc = ws => ws.pc;

  const etat = () => ({ type: 'etat', lien: jeu.lien, jeuOuvert, launcher: !!launcher, hote: conf.hote, distant: distant(), actions: jeu.actions?.length ?? null, version: VERSION, maj, adresse: `http://${NOM}${suffixe()}`, secours: principale() ? `http://${principale()}${suffixe()}` : null });
  const qr = () => { const u = etat().secours; if (!u) return null; const q = qrcode(0, 'M'); q.addData(u); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return { n, d }; };
  const demandes = () => tous({ type: 'demandes', liste: [...wss.clients].filter(w => w.attend).map(w => ({ id: w.id, nom: w.nom, ip: w.ip })) }, surPc);
  const appareils = () => tous({ type: 'appareils', liste: conf.appareils.map(a => ({ id: a.id, nom: a.nom, date: a.date })) }, surPc);

  function ouvrir(ws) {
    ws.permis = true; ws.attend = false; dire(ws, { type: 'bienvenue', pc: ws.pc }); dire(ws, etat());
    if (jeu.actions) dire(ws, { type: 'actions', actions: jeu.actions });
    if (ws.pc) { dire(ws, { type: 'qr', qr: qr() }); demandes(); appareils(); }
  }
  function accueillir(ws, q) {
    Object.assign(ws, { id: crypto.randomUUID(), pc: local(q), ip: q.socket.remoteAddress.replace('::ffff:', ''), nom: appareil(q.headers['user-agent'] ?? '') });
    ws.on('error', () => {}); ws.on('close', () => ws.attend && demandes());
    ws.on('message', async brut => {
      let m; try { m = JSON.parse(brut); } catch { return; }
      if (!m || typeof m !== 'object') return;
      if (!ws.permis) {
        if (m.type !== 'bonjour' || ws.attend) return;
        const a = typeof m.jeton === 'string' && conf.appareils.find(x => x.empreinte === empreinte(m.jeton));
        if (a) { ws.appareil = a.id; return ouvrir(ws); }
        // Une seule demande par appareil, cinq au total.
        const l = [...wss.clients].filter(w => w.attend);
        if (l.length >= 5 || l.some(w => w.ip === ws.ip)) return ws.close(4001);
        ws.attend = true; dire(ws, { type: 'autorisation' }); return demandes();
      }
      if (m.type === 'agir') return dire(ws, { type: 'resultat', id: m.id, status: await jeu.agir(m.action, m.ms) });
      if (m.type === 'lancer') { const ok = await sys.ouvrirLauncher(); return dire(ws, { type: 'lance', ok }); }
      if (m.type === 'installer' && maj?.pret) return surMaj?.();
      if (!ws.pc) return;
      if (m.type === 'phrase' && typeof m.valeur === 'string' && windows.PHRASE_OK.test(m.valeur)) { conf.phrase = m.valeur; conf.garder(); jeu.nouvellePhrase(); }
      if (m.type === 'hote') {
        const h = normaliserHote(m.valeur); if (h === null) return dire(ws, { type: 'hote', ok: false });
        conf.hote = h; conf.garder(); jeu.viser(cible()); jeuOuvert = null; tous(etat()); sonder(); return dire(ws, { type: 'hote', ok: true });
      }
      const w = [...wss.clients].find(x => x.attend && x.id === m.id);
      if (m.type === 'autoriser' && w) {
        const jeton = crypto.randomBytes(32).toString('hex'); w.appareil = crypto.randomUUID();
        conf.appareils.push({ id: w.appareil, nom: w.nom, date: Date.now(), empreinte: empreinte(jeton) }); conf.garder();
        dire(w, { type: 'jeton', jeton }); ouvrir(w); demandes(); appareils();
      }
      if (m.type === 'refuser' && w) { w.attend = false; w.close(4003); demandes(); }
      if (m.type === 'oublier') { conf.appareils = conf.appareils.filter(a => a.id !== m.id); conf.garder(); wss.clients.forEach(x => x.appareil === m.id && x.close(4003)); appareils(); }
    });
    if (ws.pc) ouvrir(ws);
  }

  jeu.on('lien', () => tous(etat()));
  jeu.on('actions', a => { tous({ type: 'actions', actions: a }); tous(etat()); });
  jeu.on('trame', (t, c) => { if (Date.now() - derniere >= 95) { derniere = Date.now(); if (wss.clients.size) tous({ type: 'vue', vue: vue(t, c) }); } });

  let pris;
  for (const p of ports) {
    pris = await new Promise(ok => { const ko = e => ok(e); web.once('error', ko); web.listen(p, '0.0.0.0', () => { web.off('error', ko); ok(null); }); });
    if (!pris) break;
  }
  if (pris) throw pris;
  web.on('error', () => {});
  const stopMdns = mdns ? annoncer() : () => {};
  const sonder = async () => {
    const o = jeu.lien === 'ok' ? true : distant() ? false : await sys.jeuOuvert(), l = distant() ? null : await sys.trouverLauncher();
    if (o !== jeuOuvert || l !== launcher) { jeuOuvert = o; launcher = l; tous(etat()); }
  };
  sonder(); const t = setInterval(sonder, 8000);
  jeu.connecter();
  return {
    port: port(), jeu, etat, majPrete(x) { maj = x; tous(etat()); },
    fermer() { clearInterval(t); stopMdns(); jeu.fermer(); wss.clients.forEach(w => w.terminate()); return new Promise(ok => { web.close(ok); web.closeAllConnections(); }); },
  };
}
