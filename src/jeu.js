// Client du service gRPC officiel du jeu.
import { EventEmitter } from 'node:events';
import grpc from '@grpc/grpc-js';
import loader from '@grpc/proto-loader';
import { embarque, lire, PROTO } from './fichiers.js';

const OPTIONS = { keepCase: true, longs: Number, enums: String, defaults: true, arrays: true };
export function service() {
  const def = embarque ? loader.fromJSON(JSON.parse(lire('proto.json')), OPTIONS)
    : loader.loadSync('sc/game/telemetry/v1/api.proto', { ...OPTIONS, includeDirs: [PROTO] });
  return grpc.loadPackageDefinition(def).sc.game.telemetry.v1.GameTelemetryService;
}

// phrases() rend les phrases possibles, par ordre de préférence.
export class Jeu extends EventEmitter {
  lien = 'attente'; actions = null; contrat; #refusees = new Set(); #flux; #timer; #ferme = false; #phrase = ''; #client; #phrases;
  constructor(adresse, phrases) { super(); this.#phrases = phrases; this.#client = this.#creer(adresse); }
  #creer(adresse) { return new (service())(adresse, grpc.credentials.createInsecure(), { 'grpc.enable_http_proxy': 0 }); }
  // Change de PC de jeu sans redémarrer.
  viser(adresse) {
    const vieux = this.#flux; this.#flux = null; vieux?.cancel(); this.#client.close(); this.#client = this.#creer(adresse);
    this.actions = null; this.contrat = undefined; this.#etat('attente'); this.nouvellePhrase();
  }
  #meta() { const m = new grpc.Metadata(); m.set('authorization', `Bearer ${this.#phrase}`); return m; }
  #etat(x) { if (x !== this.lien) { this.lien = x; this.emit('lien', x); } }
  #plusTard(ms) { clearTimeout(this.#timer); if (!this.#ferme) this.#timer = setTimeout(() => this.connecter(), ms); }
  nouvellePhrase() { this.#refusees.clear(); this.connecter(); }
  connecter() {
    clearTimeout(this.#timer); const vieux = this.#flux; this.#flux = null; vieux?.cancel();
    const possibles = this.#phrases().filter(Boolean), p = possibles.find(x => !this.#refusees.has(x));
    // Une phrase refusée n'est jamais renvoyée : on attend une nouvelle phrase.
    if (!p) { this.#etat(possibles.length ? 'phrase-refusee' : 'sans-phrase'); return this.#plusTard(5000); }
    this.#phrase = p; if (this.lien !== 'phrase-refusee') this.#etat('attente');
    const f = this.#flux = this.#client.TelemetryStream({}, this.#meta());
    const fin = e => {
      if (f !== this.#flux || this.#ferme) return;
      this.#flux = null; this.actions = null; this.contrat = undefined;
      if (e?.code === grpc.status.UNAUTHENTICATED) { this.#refusees.add(p); return this.#plusTard(1100); }
      this.#etat('attente'); this.#plusTard(2000);
    };
    f.on('error', fin); f.on('end', () => fin());
    f.on('data', t => {
      if (f !== this.#flux) return;
      if (this.lien !== 'ok') { this.#etat('ok'); this.#lister(f); }
      const c = t.actor?.state?.tracked_contract; if (c?.details) this.contrat = c.details; else if (t.actor && !c) this.contrat = undefined;
      this.emit('trame', t, this.contrat);
    });
  }
  #lister(f) {
    this.#client.ListTriggerableActions({}, this.#meta(), { deadline: Date.now() + 3000 }, (e, r) => {
      if (f !== this.#flux) return;
      this.actions = e ? [] : r.actions.map(x => ({ nom: x.action_name, maintien: x.holdable }));
      this.emit('actions', this.actions);
      // Liste vide : actions coupées dans les options du jeu. On redemande.
      if (!this.actions.length) setTimeout(() => f === this.#flux && this.#lister(f), 5000);
    });
  }
  agir(nom, ms) {
    const def = this.actions?.find(x => x.nom === nom);
    if (this.lien !== 'ok') return Promise.resolve('HORS_LIGNE');
    if (!def) return Promise.resolve('UNKNOWN_ACTION');
    const n = Number.isInteger(ms) && ms > 0 ? Math.min(ms, 10000) : 0;
    if (n && !def.maintien) return Promise.resolve('HOLD_NOT_ALLOWED');
    return new Promise(ok => this.#client.TriggerGameAction({ action_name: nom, ...(n && { hold_ms: n }) }, this.#meta(), { deadline: Date.now() + 3000 }, (e, r) =>
      ok(e ? (e.code === grpc.status.DEADLINE_EXCEEDED ? 'SANS_REPONSE' : 'ERREUR') : r.status.replace('TRIGGER_GAME_ACTION_STATUS_', ''))));
  }
  fermer() { this.#ferme = true; clearTimeout(this.#timer); this.#flux?.cancel(); this.#client.close(); }
}
