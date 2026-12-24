// Rappels : la tablette prévient, le joueur appuie. Ce module ne peut rien envoyer au jeu.
export const INTERVALLES = [1, 2, 5, 10, 15, 30, 60];
export const ajouter = (liste, cle, min, t = Date.now()) => [...liste.filter(r => r.cle !== cle), { cle, min, prochain: t + min * 60000 }];
export const retirer = (liste, cle) => liste.filter(r => r.cle !== cle);
// Repart pour un intervalle complet : après un appui du joueur, ou « Plus tard ».
export const relancer = (liste, cle, t = Date.now()) => liste.map(r => r.cle === cle ? { ...r, prochain: t + r.min * 60000 } : r);
export const echus = (liste, t = Date.now()) => liste.filter(r => r.prochain <= t);
export const reste = (r, t = Date.now()) => { const s = Math.max(0, Math.ceil((r.prochain - t) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const valides = x => Array.isArray(x) ? x.filter(r => typeof r?.cle === 'string' && INTERVALLES.includes(r.min) && Number.isFinite(r.prochain)) : [];
