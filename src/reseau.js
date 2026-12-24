// Adresse lisible : répond à « passerelle.local » sur chaque réseau local du PC (mDNS).
import os from 'node:os';
import mdns from 'multicast-dns';

export const NOM = 'passerelle.local';
export const cartes = () => Object.values(os.networkInterfaces()).flat().filter(x => x.family === 'IPv4' && !x.internal && !x.address.startsWith('169.254.'));
const num = ip => ip.split('.').reduce((n, x) => n * 256 + +x, 0);
export const memeReseau = (a, b, masque) => ((num(a) & num(masque)) >>> 0) === ((num(b) & num(masque)) >>> 0);
// La carte la plus probable d'abord : les cartes virtuelles sont souvent en 172.x.
export const principale = () => cartes().map(c => c.address).sort((a, b) => rang(a) - rang(b))[0];
const rang = ip => ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2;

export function annoncer() {
  let ouverts = [], cle = '';
  const fermer = () => { ouverts.forEach(m => m.destroy()); ouverts = []; };
  const maj = () => {
    const l = cartes(), c = l.map(x => x.address).join(); if (c === cle) return;
    cle = c; fermer();
    for (const x of l) {
      const m = mdns({ interface: x.address, bind: '0.0.0.0', reuseAddr: true });
      const a = { name: NOM, type: 'A', ttl: 120, flush: true, data: x.address };
      const nsec = { name: NOM, type: 'NSEC', ttl: 120, flush: true, data: { nextDomain: NOM, rrtypes: ['A'] } };
      m.on('error', () => {}); m.on('warning', () => {});
      m.on('query', (q, de) => {
        if (!memeReseau(de.address, x.address, x.netmask)) return;
        const d = q.questions.filter(k => k.name.toLowerCase() === NOM); if (!d.length) return;
        const veutA = d.some(k => k.type === 'A' || k.type === 'ANY');
        m.respond({ answers: veutA ? [a] : [nsec], additionals: veutA ? [nsec] : [a] });
      });
      m.on('ready', () => m.respond({ answers: [a] }));
      ouverts.push(m);
    }
  };
  maj(); const t = setInterval(maj, 15000);
  return () => { clearInterval(t); fermer(); };
}
