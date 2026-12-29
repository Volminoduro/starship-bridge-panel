// Fichiers embarqués dans l'exécutable, ou lus sur le disque en développement.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sea from 'node:sea';
import { fileURLToPath } from 'node:url';

export const embarque = sea.isSea();
const racine = embarque ? '' : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = embarque ? null : JSON.parse(fs.readFileSync(path.join(racine, 'package.json'), 'utf8'));
/* global __VERSION__, __DEPOT__ */
export const VERSION = embarque ? __VERSION__ : pkg.version;
export const DEPOT = embarque ? __DEPOT__ : '';
export const PROTO = path.join(racine, 'vendor/starcitizen-sdk/proto');

export function lire(nom) {
  if (embarque) { try { return Buffer.from(sea.getAsset(nom)); } catch { return null; } }
  const f = path.join(racine, nom);
  if (nom !== 'CHANGELOG.md' && !f.startsWith(path.join(racine, 'public') + path.sep)) return null;
  try { return fs.readFileSync(f); } catch { return null; }
}

// Réglages du PC : phrase saisie à la main et appareils autorisés (empreintes seulement).
export function reglages(dossier = process.env.PASSERELLE_DATA ?? path.join(process.env.LOCALAPPDATA ?? path.join(os.homedir(), '.config'), 'Passerelle')) {
  const f = path.join(dossier, 'reglages.json');
  let v = {}; try { v = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { /* premier lancement */ }
  return {
    phrase: typeof v.phrase === 'string' ? v.phrase : '', hote: typeof v.hote === 'string' ? v.hote : '', appareils: Array.isArray(v.appareils) ? v.appareils : [],
    garder() { fs.mkdirSync(dossier, { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify({ phrase: this.phrase, hote: this.hote, appareils: this.appareils }, null, 2), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); },
  };
}
