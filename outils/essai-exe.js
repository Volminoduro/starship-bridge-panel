// Lance le vrai exécutable face au faux jeu et appuie sur un bouton.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
import { fauxJeu } from '../faux-jeu.js';

const jeu = await fauxJeu({ port: 0 }), dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'passerelle-'));
fs.writeFileSync(path.join(dossier, 'reglages.json'), JSON.stringify({ phrase: 'demo' }));
const p = spawn(path.resolve(process.platform === 'win32' ? 'dist/Passerelle.exe' : 'dist/passerelle'), ['--apres-maj'], { stdio: 'inherit', env: { ...process.env, PASSERELLE_DATA: dossier, PASSERELLE_PORT: '4799', JEU: `127.0.0.1:${jeu.port}` } });
const limite = setTimeout(() => { console.error('Délai dépassé'); p.kill(); process.exit(1); }, 60000);
const url = 'http://localhost:4799'; let info;
while (!info) { try { info = await (await fetch(url + '/pont.json')).json(); } catch { await new Promise(r => setTimeout(r, 300)); } }
assert.equal(info.version, JSON.parse(fs.readFileSync('package.json', 'utf8')).version);
for (const f of ['/', '/app.js', '/icones.js', '/fonts/familjen.woff2', '/notes.md']) assert.equal((await fetch(url + f)).status, 200, f);
const ws = new WebSocket('ws://localhost:4799/', { origin: url });
await new Promise(ok => ws.on('message', d => { const m = JSON.parse(d); if (m.type === 'actions' && m.actions.length) ws.send(JSON.stringify({ type: 'agir', id: 1, action: 'v_lights' })); if (m.type === 'resultat') { assert.equal(m.status, 'OK'); ok(); } }));
assert.equal(jeu.recues[0].action_name, 'v_lights');
clearTimeout(limite); p.kill(); jeu.fermer(); console.log('Exécutable vérifié.'); process.exit(0);
