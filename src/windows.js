// Lecture seule : trouve la phrase secrète dans le profil du jeu, le jeu en cours et le launcher.
import fs from 'node:fs';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';

const win = process.platform === 'win32';
const RSI = path.join(process.env.ProgramW6432 ?? process.env.ProgramFiles ?? 'C:\\Program Files', 'Roberts Space Industries');
const lancer = (c, a) => new Promise(ok => execFile(c, a, { windowsHide: true, timeout: 8000 }, (e, s) => ok(e ? '' : s)));
export const PHRASE_OK = /^[\x21-\x7e]([\x20-\x7e]{0,126}[\x21-\x7e])?$/;

let racineJeu = null;
export async function jeuOuvert() {
  if (!win) return null;
  const oui = /StarCitizen\.exe/i.test(await lancer('tasklist', ['/FI', 'IMAGENAME eq StarCitizen.exe', '/NH', '/FO', 'CSV']));
  if (oui && !racineJeu) {
    const exe = (await lancer('powershell', ['-NoProfile', '-Command', '(Get-Process StarCitizen -ErrorAction SilentlyContinue | Select-Object -First 1).Path'])).trim();
    if (exe) racineJeu = path.dirname(path.dirname(exe));
  }
  return oui;
}

const enfant = (d, n) => { try { const e = fs.readdirSync(d).find(x => x.toLowerCase() === n); return e && path.join(d, e); } catch { return undefined; } };
const suivre = (d, ...noms) => noms.reduce((x, n) => x && enfant(x, n), d);
const XML = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
export function phraseDans(xml) {
  for (const [ligne] of xml.matchAll(/<Attr\s[^>]*>/g)) {
    if (!/\sname\s*=\s*(["'])GameTelemetryPassphrase\1/.test(ligne)) continue;
    const v = ligne.match(/\svalue\s*=\s*(["'])(.*?)\1/)?.[2].replace(/&(?:(\w+)|#(\d+)|#x([\da-f]+));/gi, (m, n, d, h) => n ? XML[n] ?? m : String.fromCodePoint(d ? +d : parseInt(h, 16))).trim();
    return v && PHRASE_OK.test(v) ? v : null;
  }
  return null;
}
export function phraseDuProfil(racines = racineJeu ? [racineJeu] : ['LIVE', 'PTU', 'EPTU'].map(c => path.join(RSI, 'StarCitizen', c))) {
  for (const r of racines) {
    const clients = suivre(r, 'user', 'client'); if (!clients) continue;
    const l = fs.readdirSync(clients).map(c => suivre(path.join(clients, c), 'profiles', 'default', 'attributes.xml')).filter(Boolean)
      .map(f => ({ f, t: fs.statSync(f).mtimeMs })).sort((a, b) => b.t - a.t);
    for (const { f } of l) { const p = phraseDans(fs.readFileSync(f, 'utf8')); if (p) return p; }
  }
  return null;
}

let launcher;
export async function trouverLauncher() {
  if (!win) return null;
  if (launcher && fs.existsSync(launcher)) return launcher;
  const pistes = [path.join(RSI, 'RSI Launcher', 'RSI Launcher.exe')];
  for (const h of ['HKLM', 'HKCU']) {
    const s = await lancer('reg', ['query', `${h}\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall`, '/s', '/f', 'RSI Launcher.exe', '/d']);
    for (const m of s.matchAll(/([a-z]:\\[^"\r\n,]*?RSI Launcher\.exe)/gi)) pistes.push(m[1]);
  }
  return launcher = pistes.find(p => fs.existsSync(p)) ?? null;
}
// Ouvre uniquement le launcher officiel trouvé sur le PC ; la page ne fournit aucun chemin.
export async function ouvrirLauncher() {
  const exe = await trouverLauncher(); if (!exe) return false;
  spawn('explorer.exe', [exe], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); return true;
}
export const ouvrirPage = url => { if (win) spawn('explorer.exe', [url], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); };
