// Arbre des boutons. t = texte, k = boutons à l'intérieur, a = action du jeu,
// s = état lu dans la télémétrie, hold = maintien possible, danger = deux appuis.
const g = (t, k) => ({ t, k });
const a = (t, a, x = {}) => ({ t, a, ...x });
// Un appui bascule ; le bouton intérieur propose activer / couper.
const tri = (t, base, s, on = 'Activer', off = 'Couper', [T, N, F] = ['_toggle', '_on', '_off']) =>
  a(t, base + T, { s, k: [a(on, base + N), a(off, base + F)] });
const hold = (t, id) => a(t, id, { hold: true, k: [500, 1000, 3000, 10000].map(ms =>
  a(`Maintenir ${String(ms / 1000).replace('.', ',')} s`, id, { ms })) });

const emotes = {
  'Saluer et répondre': { greet: 'Bonjour', wave: 'Signe de la main', salute: 'Salut militaire', bow: 'Révérence', agree: 'Oui', disagree: 'Non', clap: 'Applaudir', cheer: 'Acclamer' },
  'Donner un signal': { attention: 'Garde-à-vous', atease: 'Repos', come: 'Venez', point: 'Montrer', wait: 'Attendre', launch: 'Décollage', whistle: 'Siffler', failure: 'Échec' },
  'Montrer une humeur': { angry: 'Colère', bored: 'Ennui', cry: 'Pleurer', gasp: 'Surprise', laugh: 'Rire', gloat: 'Jubiler', flirt: 'Flirter', smell: 'Odeur' },
  'Provoquer': { taunt: 'Narguer', threaten: 'Menacer', rude: 'Geste grossier', chicken: 'Poule', blah: 'Bla-bla', burp: 'Roter', flex: 'Muscles' },
  'Bouger': { dance: 'Danser', sit: "S'asseoir", sleep: 'Dormir' },
};

export const catalogue = [
  g('Vol', [
    a('Prêt au vol', 'v_flightready'),
    a("Train d'atterrissage", 'v_toggle_landing_system', { s: 'gear', k: [a('Sortir', 'v_deploy_landing_system'), a('Rentrer', 'v_retract_landing_system')] }),
    g('Contrôle aérien', [a('Atterrir ou décoller', 'v_atc_request'), a('Zone de chargement', 'v_atc_loading_area_request'), a("Demande d'amarrage", 'v_toggle_docking_request')]),
    tri('VTOL', 'v_vtol', 'vtol'),
    tri('Mode découplé', 'v_ifcs_vector_decoupling', 'decoupled'),
    a('Configuration des ailes', 'v_transform_cycle', { s: 'transform', k: [a('Déployer', 'v_transform_deploy'), a('Replier', 'v_transform_retract')] }),
    g('Vitesse et poussée', [
      tri('Limiteur de vitesse', 'v_ifcs_speed_limiter', 'limiter'),
      hold('Limiteur plus haut', 'v_ifcs_speed_limiter_up'), hold('Limiteur plus bas', 'v_ifcs_speed_limiter_down'),
      a('Type de manette des gaz', 'v_ifcs_throttle_swap_mode', { k: [a('Position gardée', 'v_ifcs_throttle_set_sticky'), a('Retour à zéro', 'v_ifcs_throttle_set_normal')] }),
    ]),
    g('Aides au pilotage', [
      a('Limite de G', 'v_ifcs_toggle_gforce_safety', { s: 'gsafe', k: [a('Activer', 'v_ifcs_gsafe_on'), a('Couper', 'v_ifcs_gsafe_off')] }),
      a('Aide à la visée ESP', 'v_ifcs_toggle_esp', { s: 'esp' }),
      tri('Aide de proximité', 'v_ifcs_proximity_assist', 'proximity'),
      tri('Compensation gravité', 'v_ifcs_gravity_compensation', 'gravity'),
      tri('Compensation vent', 'v_ifcs_wind_compensation', 'wind'),
      tri('Stabilité', 'v_ifcs_stability', 'stability'),
      tri('Comportement des commandes', 'v_ifcs_command', 'command'),
      tri('IFCS central', 'v_ifcs_core', 'core'),
      a('Remettre le G-mètre à zéro', 'v_ifcs_reset_gmeter_max'),
    ]),
    tri('Affichage avancé', 'v_flight_advanced_hud', 'hud'),
  ]),
  g('Énergie', [
    a('Alimentation générale', 'v_power_toggle', { s: 'power', k: [a('Allumer', 'v_power_set_on'), a('Éteindre', 'v_power_set_off')] }),
    ...[['Propulseurs', 'thrusters'], ['Boucliers', 'shields'], ['Armes', 'weapons']].map(([t, n]) =>
      a(t, `v_power_toggle_${n}`, { s: n, k: [a('Allumer', `v_power_set_${n}_on`), a('Éteindre', `v_power_set_${n}_off`)] })),
  ]),
  g('Navigation', [
    a('Saut quantique', 'v_toggle_qdrive_engagement', { s: 'quantum' }),
    a('Mode principal', 'v_master_mode_cycle', { k: [a('Navigation (NAV)', 'v_master_mode_set_nav', { s: 'nav' }), a('Combat (SCM)', 'v_master_mode_set_scm', { s: 'scm' })] }),
    a('Carte stellaire', 'v_starmap'),
    hold('Ping radar', 'v_invoke_ping'),
  ]),
  g('Combat', [
    tri('Cardans', 'v_weapon_gimbals_state', 'gimbals', 'Verrouiller', 'Libérer', ['_toggle', '_set_locked', '_set_unlocked']),
    tri('Tir décalé', 'v_weapon_staggered_fire', 'staggered'),
    g('Repères de visée', [
      a('Avance ou retard', 'v_weapon_pip_toggle_lead_lag', { k: [a('Avance', 'v_weapon_pip_set_lead', { s: 'lead' }), a('Retard', 'v_weapon_pip_set_lag', { s: 'lag' })] }),
      a('Regroupement', 'v_weapon_pip_combination_type_toggle', { k: [a('Repère unique', 'v_weapon_pip_combination_type_set_single', { s: 'single' }), a('Par groupe', 'v_weapon_pip_combination_type_set_combined_weapon_group')] }),
      tri('Fondu', 'v_weapon_pip_fade', 'fade'),
      tri('Lignes de précision', 'v_weapon_pip_prec_line', 'preclines'),
      tri('Affichage agrandi', 'v_weapon_ui_scale', 'magnified'),
    ]),
    a('Appeler la cible', 'v_target_hail'),
    g('Rejoindre une tourelle', [1, 2, 3].map(n => a(`Tourelle ${n}`, `v_enter_remote_turret_${n}`))),
  ]),
  g('Métiers', [
    g('Poste actif', [
      ['Vol', 'flight'], ['Canons', 'guns'], ['Minage', 'mining'], ['Quantum', 'quantum'], ['Ravitaillement', 'refuel'], ['Récupération', 'salvage'], ['Scan', 'scan'],
    ].map(([t, n]) => a(t, `v_set_${n}_mode`, { s: `op_${n}` })).concat(a('Poste précédent', 'v_operator_mode_cycle_back'), a('Poste suivant', 'v_operator_mode_cycle_forward'))),
    g('Minage', [
      a('Changer de laser', 'v_toggle_mining_laser_type'),
      g('Modules', [1, 2, 3].map(n => a(`Module ${n}`, `v_mining_use_consumable${n}`)).concat(a('Module permanent', 'v_mining_use_permanent_modifier'))),
      a('Larguer le minerai volatil', 'v_jettison_volatile_cargo', { danger: true }),
    ]),
    g('Récupération', [
      g('Têtes actives', [['Toutes', 'all_heads'], ['Gauche', 'left'], ['Droite', 'right'], ['Fracturer', 'fracture'], ['Désintégrer', 'disintegrate']].map(([t, n]) => a(t, `v_salvage_focus_${n}`))),
      g('Faisceaux', [a('Écarter', 'v_salvage_increase_beam_spacing'), a('Resserrer', 'v_salvage_decrease_beam_spacing'), a("Changer d'axe", 'v_salvage_toggle_beam_spacing_axis')]),
      g('Modificateurs', [['Tête active', 'focused'], ['Gauche', 'left'], ['Droite', 'right'], ['Structurel', 'structural']].map(([t, n]) => a(t, `v_salvage_cycle_modifiers_${n}`))),
      a('Mode cardan', 'v_salvage_toggle_gimbal_mode'), a('Recentrer le cardan', 'v_salvage_reset_gimbal'),
    ]),
    g('Scan', [hold('Lancer le scan', 'v_scanning_trigger_scan'), a('Resserrer le faisceau', 'v_inc_scan_focus_level'), a('Élargir le faisceau', 'v_dec_scan_focus_level')]),
    g('Rayon tracteur', [a('Éloigner', 'tractor_beam_vehicle_increase_distance'), a('Rapprocher', 'tractor_beam_vehicle_decrease_distance')]),
  ]),
  g('Vaisseau', [
    a('Feux', 'v_lights', { s: 'lights', k: [a('Allumer', 'v_lights_on'), a('Éteindre', 'v_lights_off')] }),
    tri('Vision nocturne', 'v_light_amplification', 'nightvision'),
    a('Portes', 'v_toggle_all_doors', { s: 'doors', k: [a('Ouvrir', 'v_open_all_doors'), a('Fermer', 'v_close_all_doors')] }),
    a('Verrou des portes', 'v_toggle_all_doorlocks', { s: 'locks', k: [a('Verrouiller', 'v_lock_all_doors'), a('Déverrouiller', 'v_unlock_all_doors')] }),
    a('Verrou des accès', 'v_toggle_all_portlocks', { k: [a('Verrouiller', 'v_lock_all_ports'), a('Déverrouiller', 'v_unlock_all_ports')] }),
    g('Urgence', [
      a('Sortie rapide du siège', 'v_emergency_exit', { danger: true }),
      a("S'éjecter", 'v_eject', { danger: true }),
      a('Autodestruction', 'v_self_destruct', { danger: true }),
    ]),
  ]),
  g('Personnage', [
    a('mobiGlas', 'mobiglas'), a('Inventaire', 'pc_pit_inventory'),
    g('Combinaison', [a('Casque', 'toggleEquipHelmet'), a('Lampe', 'toggle_flashlight'), a('Essuyer la visière', 'visor_wipe')]),
    g('Émotes', Object.entries(emotes).map(([t, o]) => g(t, Object.entries(o).map(([id, l]) => a(l, `emote_${id}`))))),
    g('Voix et caméra', [hold('Parler au canal', 'foip_pushtotalk'), hold('Parler à proximité', 'foip_pushtotalk_proximity'), a('Changer de canal', 'foip_cyclechannel'), hold('Voir mon personnage', 'foip_viewownplayer')]),
    g('Casque VR et suivi', [a('Suivi de tête', 'headtrack_enabled'), a('Recentrer le suivi', 'headtrack_recenter_device'), a('Mode VR', 'hmd_toggle'), a('Mode cinéma', 'hmd_theater_mode_toggle'), a('Recentrer la VR', 'hmd_recenter')]),
  ]),
];

export const feuilles = (nodes = catalogue) => nodes.flatMap(n => [...(n.a ? [n] : []), ...feuilles(n.k ?? [])]);
