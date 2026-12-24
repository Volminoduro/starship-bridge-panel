// Réduit une trame officielle aux seules données affichées.
const act = x => x?.enabled ? !!x.active : undefined;
const dep = x => x === undefined || /UNSPECIFIED/.test(x) ? undefined : /DEPLOY(ED|ING)$/.test(x);
const court = (x, p) => (x ?? '').replace(p, '');
const ratio = g => g?.max ? g.current / g.max : undefined;

export function vue(f, contrat) {
  const v = f.vehicle?.state, fl = v?.flight, i = fl?.instruments, r = fl?.settings, p = v?.power;
  const w = f.weapons?.settings, st = f.actor?.state, vi = f.actor?.vitals;
  const mode = court(v?.master_mode?.mode, 'VEHICLE_MASTER_MODE_');
  const op = court(st?.operator_mode, 'ACTOR_OPERATOR_MODE_');
  const qt = court(v?.quantum_travel?.state, 'QUANTUM_TRAVEL_STATE_');
  const s = {
    lights: v?.lights_enabled, power: p?.powerplants, thrusters: p?.engines, shields: p?.shield_generators, weapons: p?.weapons,
    gear: dep(fl?.state?.gear), vtol: dep(fl?.state?.vtol), transform: dep(fl?.state?.transformation),
    decoupled: r?.ifcs_coupled?.enabled ? !r.ifcs_coupled.active : undefined,
    limiter: act(r?.ifcs_speed_limiter), gsafe: act(r?.ifcs_g_safe), esp: act(r?.ifcs_esp), proximity: act(r?.ifcs_proximity_assist),
    gravity: act(r?.ifcs_gravity_compensation), wind: act(r?.ifcs_wind_compensation), stability: act(r?.ifcs_stability),
    command: act(r?.ifcs_command_behaviour), core: act(r?.ifcs_core),
    hud: mode === 'NAVIGATION' ? r?.advanced_hud_enabled_nav : r?.advanced_hud_enabled_scm, nightvision: r?.flight_light_amplification,
    doors: v?.doors && v.doors.open_state === 'DOOR_OPEN_STATE_OPENED', locks: v?.doors && v.doors.lock_state === 'DOOR_LOCK_STATE_LOCKED',
    gimbals: w?.gimbals_locked, staggered: w?.staggered_fire, lag: w?.use_lag_pips, lead: w && !w.use_lag_pips, single: w?.use_single_pips,
    fade: w?.use_fading_pips, preclines: w?.precision_lines, magnified: w?.magnified_ui,
    quantum: qt ? /ALIGNING|TRAVELING/.test(qt) : undefined, nav: mode ? mode === 'NAVIGATION' : undefined, scm: mode ? mode === 'SCM' : undefined,
  };
  for (const [k, m] of Object.entries({ flight: 'FLIGHT', guns: 'COMBAT', mining: 'MINING', quantum: 'QUANTUM_NAVIGATION', refuel: 'REFUEL', salvage: 'SALVAGE', scan: 'SCANNING' }))
    s['op_' + k] = op ? op === m : undefined;
  return {
    jeu: court(f.game?.state, 'GAME_STATE_'), menu: !!f.game?.menu_open, s, mode, qt,
    ship: v && { nom: v.name, coque: v.health, bouclier: v.shields?.level, faces: v.shields?.faces ?? [] },
    vol: i && { vitesse: i.speed, cap: i.heading, h2: i.hydrogen_fuel, qf: i.quantum_fuel, turbo: i.boost?.reserves, sol: i.radar_altitude },
    corps: vi && { coeur: vi.heart_rate, sante: ratio(vi.health), o2: ratio(vi.oxygen), faim: ratio(vi.hunger), soif: ratio(vi.thirst) },
    lieu: st?.location?.hierarchy?.map(x => x.display_name).filter(Boolean), armistice: st?.location?.armistice_zone,
    solde: st?.uec_balance, contrat: contrat && { titre: contrat.title, objectif: contrat.current_objective?.text },
  };
}
