// Faux jeu : mêmes trames et mêmes réponses que le service officiel, données inventées.
import { feuilles } from './catalogue.js';
const all = feuilles();
export const actions = [...new Map(all.map(n => [n.a, { action_name: n.a, category: 'simulation', holdable: false }])).values()]
  .map(x => ({ ...x, holdable: all.some(n => n.a === x.action_name && n.hold) }));

export function simulation() {
  const on = { lights: true, power: true, thrusters: true, shields: true, weapons: true, gear: false, gsafe: true, esp: true, gravity: true, stability: true, core: true, command: true, proximity: true, locks: true, lead: true };
  let mode = 'SCM', op = 'FLIGHT', t0 = Date.now(), seq = 0, spd = 182, qt = 'IDLE'; const last = new Map();
  const av = k => ({ enabled: true, active: !!on[k] });
  const dep = k => 'VEHICLE_COMPONENT_DEPLOYMENT_STATE_' + (on[k] ? 'DEPLOYED' : 'RETRACTED');
  return {
    trigger(name, ms = 0) {
      const d = actions.find(x => x.action_name === name), now = Date.now();
      const rep = (s, message = '') => ({ status: 'TRIGGER_GAME_ACTION_STATUS_' + s, message });
      if (!d) return rep('UNKNOWN_ACTION');
      if (ms && !d.holdable) return rep('HOLD_NOT_ALLOWED');
      if (now < (last.get(name) ?? 0)) return rep('RATE_LIMITED');
      last.set(name, now + Math.max(200, ms));
      const main = all.find(n => n.a === name && n.s && n.k), par = all.find(n => n.s && n.k?.some(c => c.a === name));
      if (/set_(nav|scm)$/.test(name)) mode = name.endsWith('nav') ? 'NAVIGATION' : 'SCM';
      else if (name === 'v_master_mode_cycle') mode = mode === 'SCM' ? 'NAVIGATION' : 'SCM';
      else if (name === 'v_toggle_qdrive_engagement') qt = qt === 'IDLE' ? 'TRAVELING' : 'IDLE';
      else if (name === 'v_ifcs_toggle_esp') on.esp = !on.esp;
      else if (/^v_set_\w+_mode$/.test(name)) op = { flight: 'FLIGHT', guns: 'COMBAT', mining: 'MINING', quantum: 'QUANTUM_NAVIGATION', refuel: 'REFUEL', salvage: 'SALVAGE', scan: 'SCANNING' }[name.slice(6, -5)];
      else if (/lead_lag|set_lead|set_lag/.test(name)) on.lag = name.endsWith('set_lag') || (name.endsWith('lead_lag') && !on.lag);
      else if (/combination_type/.test(name)) on.single = name.endsWith('single') || (name.endsWith('toggle') && !on.single);
      else if (main) on[main.s] = !on[main.s];
      else if (par) on[par.s] = par.k[0].a === name;
      return rep('OK');
    },
    frame() {
      const t = (Date.now() - t0) / 1000; seq++;
      const but = qt === 'TRAVELING' ? 9400 : on.thrusters && on.power ? (mode === 'SCM' ? 182 : 640) + 14 * Math.sin(t / 2) : 0;
      spd += (but - spd) * .06;
      const b = on.shields && on.power;
      return {
        header: { sequence: seq, game_time_unix_ms: Date.now() },
        game: { state: 'GAME_STATE_IN_GAME', menu_open: false, game_mode: 'SC_Default' },
        vehicle: { state: {
          name: 'Vaisseau de démonstration', type: 'VEHICLE_TYPE_SPACESHIP', lights_enabled: !!on.lights, health: .94,
          doors: { open_state: 'DOOR_OPEN_STATE_' + (on.doors ? 'OPENED' : 'CLOSED'), lock_state: 'DOOR_LOCK_STATE_' + (on.locks ? 'LOCKED' : 'UNLOCKED') },
          power: { powerplants: !!on.power, engines: !!(on.power && on.thrusters), weapons: !!(on.power && on.weapons), shield_generators: !!b },
          shields: { level: b ? .83 : 0, faces: b ? [.95, .8, .62 + .2 * Math.sin(t / 3), .9] : [0, 0, 0, 0] },
          master_mode: { mode: 'VEHICLE_MASTER_MODE_' + mode, spooled: true }, quantum_travel: { state: 'QUANTUM_TRAVEL_STATE_' + qt },
          flight: {
            state: { is_landed: false, gear: dep('gear'), vtol: dep('vtol'), transformation: dep('transform') },
            instruments: { speed: spd, heading: (72 + 5 * t) % 360, hydrogen_fuel: .76, quantum_fuel: .58, radar_altitude: 1240 + 60 * Math.sin(t / 5), boost: { reserves: .88 } },
            settings: { ifcs_coupled: { enabled: true, active: !on.decoupled }, ifcs_speed_limiter: av('limiter'), ifcs_g_safe: av('gsafe'), ifcs_esp: av('esp'), ifcs_proximity_assist: av('proximity'), ifcs_gravity_compensation: av('gravity'), ifcs_wind_compensation: av('wind'), ifcs_stability: av('stability'), ifcs_command_behaviour: av('command'), ifcs_core: av('core'), advanced_hud_enabled_scm: !!on.hud, advanced_hud_enabled_nav: !!on.hud, flight_light_amplification: !!on.nightvision },
          } } },
        weapons: { settings: { gimbals_locked: !!on.gimbals, staggered_fire: !!on.staggered, use_lag_pips: !!on.lag, use_single_pips: !!on.single, use_fading_pips: !!on.fade, precision_lines: !!on.preclines, magnified_ui: !!on.magnified } },
        actor: {
          vitals: { health: { current: 100, max: 100 }, oxygen: { current: 91, max: 100 }, hunger: { current: 70, max: 100 }, thirst: { current: 64, max: 100 }, heart_rate: 76 },
          state: { locomotion: 'ACTOR_LOCOMOTION_STATE_SEATED', operator_mode: 'ACTOR_OPERATOR_MODE_' + op, uec_balance: 248500,
            location: { hierarchy: [{ id: '1', display_name: 'Système de démonstration' }, { id: '2', display_name: 'Orbite basse' }], armistice_zone: false },
            tracked_contract: { revision: 1, ...(seq === 1 && { details: { title: 'Livraison de démonstration', current_objective: { text: 'Déposer trois caisses au comptoir' } } }) } },
        },
      };
    },
  };
}
