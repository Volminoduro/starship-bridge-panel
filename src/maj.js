// Mise à jour depuis les releases GitHub, avec contrôle de l'empreinte SHA-256.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

const nums = v => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v)?.slice(1).map(Number);
export function plusRecent(a, b) {
  const x = nums(a), y = nums(b); if (!x || !y) return false;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
export async function chercher(depot, version, { api = 'https://api.github.com', site = 'https://github.com' } = {}) {
  const r = await fetch(`${api}/repos/${depot}/releases/latest`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'passerelle-app' }, signal: AbortSignal.timeout(10000) });
  if (r.status === 404) return null; // aucune release
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const d = await r.json(), f = d.assets?.find(x => x.name === 'Passerelle.exe'), sha = /^sha256:([\da-f]{64})$/.exec(f?.digest ?? '')?.[1];
  if (!plusRecent(d.tag_name, version) || !sha || !f.browser_download_url.startsWith(`${site}/${depot}/releases/download/`)) return null;
  return { version: d.tag_name.replace(/^v/, ''), url: f.browser_download_url, sha };
}
export async function installer({ url, sha }, exe = process.execPath) {
  const r = await fetch(url, { headers: { 'user-agent': 'passerelle-app' }, signal: AbortSignal.timeout(300000) });
  if (!r.ok) throw new Error(`téléchargement ${r.status}`);
  const b = Buffer.from(await r.arrayBuffer());
  if (crypto.createHash('sha256').update(b).digest('hex') !== sha) throw new Error('empreinte incorrecte');
  fs.writeFileSync(exe + '.nouveau', b, { mode: 0o755 });
  nettoyer(exe); fs.renameSync(exe, exe + '.ancien');
  try { fs.renameSync(exe + '.nouveau', exe); } catch (e) { fs.renameSync(exe + '.ancien', exe); throw e; }
}
export const nettoyer = (exe = process.execPath) => { try { fs.rmSync(exe + '.ancien', { force: true }); } catch { /* encore ouvert */ } };
export function relancer(exe = process.execPath) {
  if (process.platform === 'win32') spawn('cmd.exe', ['/d', '/s', '/c', `"start "Passerelle" "${exe}" --apres-maj"`], { detached: true, stdio: 'ignore', windowsVerbatimArguments: true, windowsHide: true }).unref();
  else spawn(exe, ['--apres-maj'], { detached: true, stdio: 'ignore' }).unref();
}
