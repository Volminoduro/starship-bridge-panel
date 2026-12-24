import { demarrer } from './pont.js';
import { DEPOT, VERSION, embarque } from './fichiers.js';
import { ouvrirPage } from './windows.js';
import * as maj from './maj.js';

const apres = process.argv.includes('--apres-maj'), actif = embarque && DEPOT && process.platform === 'win32';
const ports = process.env.PASSERELLE_PORT ? [+process.env.PASSERELLE_PORT] : [80, 4710];
const attendre = ms => new Promise(r => setTimeout(r, ms));
const url = p => `http://localhost${p === 80 ? '' : ':' + p}`;
const deja = async p => { try { return (await (await fetch(url(p) + '/pont.json', { signal: AbortSignal.timeout(800) })).json()).pont === true; } catch { return false; } };

async function principal() {
  if (embarque) maj.nettoyer();
  if (apres) await attendre(1500);
  else for (const p of ports) if (await deja(p)) { console.log('Passerelle est déjà ouverte. / Already running.'); ouvrirPage(url(p)); return setTimeout(() => process.exit(), 2000); }
  // Au démarrage : installer la dernière version avant d'ouvrir l'interface.
  if (actif && !apres) {
    try {
      const n = await maj.chercher(DEPOT, VERSION);
      if (n) { console.log(`Mise à jour ${VERSION} > ${n.version}...`); await maj.installer(n); maj.relancer(); return setTimeout(() => process.exit(), 500); }
    } catch (e) { console.log(`Mise à jour impossible (${e.message}). Passerelle démarre quand même.`); }
  }
  let nouvelle = null, encours = false;
  const poser = async () => {
    if (!nouvelle || encours) return; encours = true;
    try { await maj.installer(nouvelle); await pont.fermer(); maj.relancer(); setTimeout(() => process.exit(), 500); }
    catch (e) { encours = false; pont.majPrete({ erreur: true, version: nouvelle.version }); console.log(`Mise à jour impossible : ${e.message}`); }
  };
  const pont = await demarrer({ ports, adresseJeu: process.env.JEU, surMaj: poser });
  // Ensuite, toutes les 3 heures : proposée sur la tablette, jamais installée pendant une partie.
  if (actif) setInterval(async () => { try { nouvelle = await maj.chercher(DEPOT, VERSION); if (nouvelle) pont.majPrete({ pret: true, version: nouvelle.version }); } catch { /* hors ligne */ } }, 3 * 3600e3);
  const e = pont.etat();
  console.log(`\n  Passerelle ${VERSION}\n\n  Tablette / Tablet : ${e.adresse}\n  Secours / Fallback : ${e.secours ?? '-'}\n  Ce PC / This PC : ${url(pont.port)}\n\n  Laisse cette fenêtre ouverte. / Keep this window open.\n`);
  if (!apres && !process.env.PASSERELLE_PORT) ouvrirPage(url(pont.port));
}
principal().catch(e => { console.error('Passerelle ne démarre pas / cannot start:', e.message); setTimeout(() => process.exit(1), 15000); });
