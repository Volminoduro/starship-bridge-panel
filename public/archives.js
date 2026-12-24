// Boutons construits à la demande depuis https://api.star-citizen.wiki (faits chiffrés seulement, sans textes ni images).
import { L, region } from './textes.js';
const BASE = 'https://api.star-citizen.wiki/api/';
const nb = (x, u = '') => x == null || x === '' ? null : (typeof x === 'number' ? x.toLocaleString(region(), { maximumFractionDigits: 2 }) : x) + u;
const oui = x => x == null ? null : L(x ? 'Oui' : 'Non');

const FICHES = {
  vehicles: x => ({ Constructeur: x.manufacturer?.name, Rôle: x.role, Longueur: nb(x.sizes?.length, ' m'), Équipage: x.crew && (x.crew.min === x.crew.max ? nb(x.crew.max) : `${x.crew.min} - ${x.crew.max}`), Soute: nb(x.cargo_capacity, ' SCU'), Coque: nb(x.health), Bouclier: nb(x.shield_hp), 'Vitesse SCM': nb(x.speed?.scm, ' m/s'), 'Vitesse max': nb(x.speed?.max, ' m/s'), 'Vitesse quantum': x.quantum?.quantum_speed ? nb(x.quantum.quantum_speed / 1000, ' km/s') : null }),
  items: x => ({ Fabricant: x.manufacturer?.name, Type: x.type_label, Taille: nb(x.size), Grade: x.grade, Classe: x.class, Masse: nb(x.mass, ' kg'), 'Points de bouclier': nb(x.shield?.max_health), 'Régénération par seconde': nb(x.shield?.regen_rate), Fabricable: oui(x.is_craftable), 'Trouvable en butin': oui(x.is_lootable) }),
  commodities: x => ({ Groupe: x.commodity_groups?.join(', '), Densité: nb(x.density_g_per_cc, ' g/cm³'), 'Tailles de caisse': x.box_sizes_scu?.length ? x.box_sizes_scu.join(', ') + ' SCU' : null, Minable: oui(x.is_mineable), Systèmes: x.systems?.map(s => s?.name ?? s).filter(s => typeof s === 'string').join(', ') }),
  locations: x => ({ Type: x.type?.name, Système: x.star?.name, 'En orbite de': x.parent?.name, Désignation: x.designation, 'Missions liées': nb(x.mission_count), Ressources: oui(x.has_resources), 'Saut quantique possible': oui(x.type?.valid_quantum_travel_destination) }),
  missions: x => ({ Donneur: x.mission_giver, Récompense: x.reward_min ? nb(Math.max(x.reward_min, x.reward_max ?? 0), ' ' + (x.reward_currency ?? '')) : null, Légale: oui(!x.illegal), Partageable: oui(x.shareable), Combat: oui(x.has_combat), Transport: oui(x.has_hauling), 'Une seule fois': oui(x.once_only) }),
  blueprints: x => ({ Objet: x.output?.type_label, Durée: nb(x.craft_time_seconds, ' s'), Ingrédients: x.ingredients?.map(i => i.name + (i.quantity_scu ? ` (${nb(i.quantity_scu)} SCU)` : i.quantity ? ` × ${i.quantity}` : '')).join(', '), 'Connu dès le départ': oui(x.is_available_by_default) }),
  starsystems: x => ({ Affiliation: x.affiliation?.map(a => a.name).join(', '), Étoiles: nb(x.aggregated?.stars), Planètes: nb(x.aggregated?.planets), Lunes: nb(x.aggregated?.moons), Stations: nb(x.aggregated?.stations), 'Niveau de danger': nb(x.aggregated?.danger) }),
};

const liste = (t, r, filtre = '') => ({ t, src: { r, filtre, page: 1 } });
const par = (t, r, champ) => ({ t, src: { r, champ } });
const objets = o => Object.entries(o).map(([t, f]) => liste(t, 'items', 'filter[type]=' + f));

export const archives = { t: 'Archives', k: [
  par('Vaisseaux et véhicules', 'vehicles', 'manufacturer'),
  { t: 'Équipement', k: [
    { t: 'Composants', k: objets({ Boucliers: 'Shield', 'Générateurs': 'PowerPlant', Refroidisseurs: 'Cooler', 'Moteurs quantum': 'QuantumDrive', 'Moteurs de saut': 'JumpDrive', Radars: 'Radar' }) },
    { t: 'Armement', k: objets({ Canons: 'WeaponGun', Tourelles: 'Turret', Missiles: 'Missile', Bombes: 'Bomb', 'Armes à main': 'WeaponPersonal' }) },
    { t: 'Outils', k: objets({ 'Lasers de minage': 'WeaponMining', 'Modules de récupération': 'SalvageModifier', 'Rayons tracteurs': 'TractorBeam,TowingBeam' }) },
  ] },
  liste('Marchandises', 'commodities'),
  par('Lieux', 'locations', 'type_name'),
  par('Missions', 'missions', 'mission_giver'),
  par('Plans de fabrication', 'blueprints', 'output.type'),
  liste('Systèmes stellaires', 'starsystems'),
] };

const cache = new Map();
async function lire(chemin) {
  if (!cache.has(chemin)) {
    const p = fetch(BASE + chemin, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    cache.set(chemin, p); p.catch(() => cache.delete(chemin));
  }
  return cache.get(chemin);
}
const fiche = (r, x) => Object.entries(FICHES[r](x)).filter(([, v]) => v != null && v !== '');
function uniques(l) { const vus = new Map(); return l.map(n => { const i = (vus.get(n.t) ?? 0) + 1; vus.set(n.t, i); return i > 1 ? { ...n, t: `${n.t} (${i})` } : n; }); }

// Rend { k: boutons, page, pages, total }
export async function charger({ r, champ, filtre, page }) {
  if (champ) {
    const d = await lire(`${r}/filters`), v = (d.data ?? d).filters?.[champ] ?? [];
    return { k: uniques(v.filter(x => x.value != null && !/PLACEHOLDER/.test(x.label)).sort((a, b) => a.label.localeCompare(b.label)).map(x => ({ ...liste(x.label, r, `filter[${champ}]=${x.value}`), nombre: x.count, brut: true }))) };
  }
  const q = new URLSearchParams({ 'page[size]': 12, 'page[number]': page });
  if (filtre) { const i = filtre.indexOf('='); q.set(filtre.slice(0, i), filtre.slice(i + 1)); }
  const d = await lire(`${r}?${q}`);
  return { k: uniques(d.data.map(x => ({ t: x.name || x.title || x.output_name || 'Sans nom', brut: true, fiche: () => fiche(r, x) }))), page, pages: d.meta?.last_page ?? 1, total: d.meta?.total };
}
