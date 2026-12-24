// Service gRPC de test : remplace le jeu. Phrase secrète : demo
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import grpc from '@grpc/grpc-js';
import { service } from './src/jeu.js';
import { simulation, actions } from './public/simulation.js';

export async function fauxJeu({ port = 2942, phrase = 'demo' } = {}) {
  const sim = simulation(), recues = [], s = new grpc.Server();
  const refus = c => c.metadata.get('authorization')[0] !== `Bearer ${phrase}` && { code: grpc.status.UNAUTHENTICATED, details: 'passphrase' };
  s.addService(service().service, {
    TelemetryStream(c) {
      const e = refus(c); if (e) return void c.emit('error', e);
      const t = setInterval(() => c.write(sim.frame()), 50); c.on('cancelled', () => clearInterval(t));
    },
    ListTriggerableActions: (c, cb) => { const e = refus(c); e ? cb(e) : cb(null, { actions }); },
    TriggerGameAction(c, cb) {
      const e = refus(c); if (e) return cb(e);
      recues.push(c.request); cb(null, sim.trigger(c.request.action_name, c.request.hold_ms));
    },
  });
  const p = await new Promise((ok, ko) => s.bindAsync(`127.0.0.1:${port}`, grpc.ServerCredentials.createInsecure(), (e, n) => e ? ko(e) : ok(n)));
  return { port: p, recues, fermer: () => s.forceShutdown() };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await fauxJeu(); console.log('Faux jeu prêt sur 127.0.0.1:2942. Phrase secrète : demo');
}
