// Libellé français | anglais | icône Lucide (vide : icône du bouton parent)
const TABLE = `Vol|Flight|plane
Prêt au vol|Flight ready|rocket
Train d'atterrissage|Landing gear|plane-landing
Sortir|Extend|arrow-down
Rentrer|Retract|arrow-up
Contrôle aérien|Traffic control|radio-tower
Atterrir ou décoller|Land or take off|plane-takeoff
Zone de chargement|Loading area|container
Demande d'amarrage|Request docking|anchor
VTOL|VTOL|chevrons-up
Activer|Turn on|check
Couper|Turn off|x
Mode découplé|Decoupled mode|move-3d
Configuration des ailes|Wing configuration|split
Déployer|Deploy|maximize
Replier|Fold|minimize
Vitesse et poussée|Speed and thrust|gauge
Limiteur de vitesse|Speed limiter|gauge
Limiteur plus haut|Limiter up|arrow-up
Maintenir 0,5 s|Hold 0.5 s|hourglass
Maintenir 1 s|Hold 1 s|hourglass
Maintenir 3 s|Hold 3 s|hourglass
Maintenir 10 s|Hold 10 s|hourglass
Limiteur plus bas|Limiter down|arrow-down
Type de manette des gaz|Throttle type|sliders-vertical
Position gardée|Keep position|lock
Retour à zéro|Return to zero|rotate-ccw
Aides au pilotage|Flight assists|life-buoy
Limite de G|G-force safety|shield-check
Aide à la visée ESP|ESP aim assist|crosshair
Aide de proximité|Proximity assist|scan-line
Compensation gravité|Gravity compensation|arrow-down-to-line
Compensation vent|Wind compensation|wind
Stabilité|Stability|scale
Comportement des commandes|Command behaviour|joystick
IFCS central|Core IFCS|cpu
Remettre le G-mètre à zéro|Reset G-meter|rotate-ccw
Affichage avancé|Advanced HUD|monitor
Énergie|Power|zap
Alimentation générale|Main power|power
Allumer|Switch on|power
Éteindre|Switch off|power-off
Propulseurs|Thrusters|flame
Boucliers|Shields|shield
Armes|Weapons|swords
Navigation|Navigation|compass
Saut quantique|Quantum jump|orbit
Mode principal|Master mode|repeat
Navigation (NAV)|Navigation (NAV)|compass
Combat (SCM)|Combat (SCM)|swords
Carte stellaire|Star map|map
Ping radar|Radar ping|radar
Combat|Combat|crosshair
Cardans|Gimbals|move
Verrouiller|Lock|lock
Libérer|Release|lock-open
Tir décalé|Staggered fire|align-vertical-distribute-center
Repères de visée|Aiming pips|target
Avance ou retard|Lead or lag|arrow-left-right
Avance|Lead|arrow-right
Retard|Lag|arrow-left
Regroupement|Grouping|combine
Repère unique|Single pip|circle-dot
Par groupe|By group|boxes
Fondu|Fading|contrast
Lignes de précision|Precision lines|ruler
Affichage agrandi|Magnified display|zoom-in
Appeler la cible|Hail target|phone-call
Rejoindre une tourelle|Enter a turret|rotate-3d
Tourelle 1|Turret 1|rotate-3d
Tourelle 2|Turret 2|rotate-3d
Tourelle 3|Turret 3|rotate-3d
Métiers|Jobs|pickaxe
Poste actif|Active station|armchair
Canons|Guns|crosshair
Minage|Mining|pickaxe
Quantum|Quantum|orbit
Ravitaillement|Refuelling|fuel
Récupération|Salvage|recycle
Scan|Scanning|scan-eye
Poste précédent|Previous station|arrow-left
Poste suivant|Next station|arrow-right
Changer de laser|Switch laser|repeat
Modules|Modules|cpu
Module 1|Module 1|cpu
Module 2|Module 2|cpu
Module 3|Module 3|cpu
Module permanent|Permanent module|cpu
Larguer le minerai volatil|Jettison volatile ore|trash-2
Têtes actives|Active heads|focus
Toutes|All|grid-3x3
Gauche|Left|arrow-left
Droite|Right|arrow-right
Fracturer|Fracture|hammer
Désintégrer|Disintegrate|sparkles
Faisceaux|Beams|sun
Écarter|Widen|unfold-horizontal
Resserrer|Tighten|fold-horizontal
Changer d'axe|Change axis|rotate-cw
Modificateurs|Modifiers|sliders-horizontal
Tête active|Active head|focus
Structurel|Structural|hammer
Mode cardan|Gimbal mode|move
Recentrer le cardan|Recentre gimbal|locate-fixed
Lancer le scan|Start scan|scan-line
Resserrer le faisceau|Narrow the beam|fold-horizontal
Élargir le faisceau|Widen the beam|unfold-horizontal
Rayon tracteur|Tractor beam|magnet
Éloigner|Push away|arrow-up
Rapprocher|Pull closer|arrow-down
Vaisseau|Ship|rocket
Feux|Lights|lightbulb
Vision nocturne|Night vision|moon
Portes|Doors|door-open
Ouvrir|Open|door-open
Fermer|Close|door-closed
Verrou des portes|Door locks|lock
Déverrouiller|Unlock|lock-open
Verrou des accès|Port locks|key-round
Urgence|Emergency|siren
Sortie rapide du siège|Emergency seat exit|log-out
S'éjecter|Eject|chevrons-up
Autodestruction|Self-destruct|bomb
Personnage|Character|user
mobiGlas|mobiGlas|watch
Inventaire|Inventory|backpack
Combinaison|Suit|shirt
Casque|Helmet|hard-hat
Lampe|Flashlight|flashlight
Essuyer la visière|Wipe visor|sparkles
Émotes|Emotes|smile
Saluer et répondre|Greet and reply|hand
Bonjour|Hello|hand
Signe de la main|Wave|hand
Salut militaire|Salute|medal
Révérence|Bow|arrow-down
Oui|Yes|thumbs-up
Non|No|thumbs-down
Applaudir|Clap|party-popper
Acclamer|Cheer|megaphone
Donner un signal|Give a signal|megaphone
Garde-à-vous|Attention|arrow-up
Repos|At ease|pause
Venez|Come here|undo-2
Montrer|Point|pointer
Attendre|Wait|hourglass
Décollage|Launch|plane-takeoff
Siffler|Whistle|music
Échec|Failure|circle-x
Montrer une humeur|Show a mood|laugh
Colère|Angry|angry
Ennui|Bored|meh
Pleurer|Cry|frown
Surprise|Gasp|circle-alert
Rire|Laugh|laugh
Jubiler|Gloat|trophy
Flirter|Flirt|heart
Odeur|Bad smell|wind
Provoquer|Provoke|flame
Narguer|Taunt|smile-plus
Menacer|Threaten|swords
Geste grossier|Rude gesture|ban
Poule|Chicken|egg
Bla-bla|Blah|message-circle
Roter|Burp|cup-soda
Muscles|Flex|biceps-flexed
Bouger|Move|footprints
Danser|Dance|music
S'asseoir|Sit|armchair
Dormir|Sleep|bed
Voix et caméra|Voice and camera|mic
Parler au canal|Talk to channel|mic
Parler à proximité|Talk nearby|volume-2
Changer de canal|Change channel|repeat
Voir mon personnage|View my character|video
Casque VR et suivi|VR and tracking|headset
Suivi de tête|Head tracking|scan-face
Recentrer le suivi|Recentre tracking|locate-fixed
Mode VR|VR mode|headset
Mode cinéma|Theatre mode|clapperboard
Recentrer la VR|Recentre VR|locate-fixed
Archives|Archives|archive
Vaisseaux et véhicules|Ships and vehicles|rocket
Équipement|Equipment|wrench
Composants|Components|cpu
Générateurs|Power plants|zap
Refroidisseurs|Coolers|snowflake
Moteurs quantum|Quantum drives|orbit
Moteurs de saut|Jump drives|chevrons-right
Radars|Radars|radar
Armement|Weaponry|swords
Tourelles|Turrets|rotate-3d
Missiles|Missiles|send
Bombes|Bombs|bomb
Armes à main|Personal weapons|crosshair
Outils|Tools|hammer
Lasers de minage|Mining lasers|pickaxe
Modules de récupération|Salvage modules|recycle
Rayons tracteurs|Tractor beams|magnet
Marchandises|Commodities|package
Lieux|Locations|map-pin
Missions|Missions|scroll-text
Plans de fabrication|Blueprints|drafting-compass
Systèmes stellaires|Star systems|sun
Autres actions|Other actions|ellipsis
Démarrage|Get started|book-open
Réglages|Settings|settings
Appui court|Tap|pointer
Basculer|Toggle|repeat
Constructeur|Manufacturer|
Rôle|Role|
Longueur|Length|
Équipage|Crew|
Soute|Cargo|
Coque|Hull|
Bouclier|Shield|
Vitesse SCM|SCM speed|
Vitesse max|Max speed|
Vitesse quantum|Quantum speed|
Fabricant|Maker|
Type|Type|
Taille|Size|
Grade|Grade|
Classe|Class|
Masse|Mass|
Points de bouclier|Shield points|
Régénération par seconde|Regeneration per second|
Fabricable|Craftable|
Trouvable en butin|Lootable|
Groupe|Group|
Densité|Density|
Tailles de caisse|Box sizes|
Minable|Mineable|
Systèmes|Systems|
Système|System|
En orbite de|Orbits|
Désignation|Designation|
Missions liées|Related missions|
Ressources|Resources|
Saut quantique possible|Quantum travel possible|
Donneur|Giver|
Récompense|Reward|
Légale|Legal|
Partageable|Shareable|
Transport|Hauling|
Une seule fois|Once only|
Objet|Item|
Durée|Duration|
Ingrédients|Ingredients|
Connu dès le départ|Known by default|
Affiliation|Affiliation|
Étoiles|Stars|
Planètes|Planets|
Lunes|Moons|
Stations|Stations|
Niveau de danger|Danger level|
Hydrogène|Hydrogen|
Turbo|Boost|
Santé|Health|
Oxygène|Oxygen|
Faim|Hunger|
Soif|Thirst|
Mode|Mode|
Lieu|Location|
Contrat|Contract|
Solde|Balance|
Furtif|Stealth|
Connexion…|Connecting…|
Jeu connecté|Game connected|
En attente du jeu|Waiting for the game|
Phrase secrète à trouver|Passphrase needed|
Phrase secrète refusée|Passphrase refused|
Passerelle arrêtée|Passerelle is not running|
Autorisation à donner|Waiting for approval|
Démonstration, données inventées|Demo, made-up data|
Actif|On|
Inactif|Off|
Deux appuis|Two taps|
Appuie encore pour confirmer|Tap again to confirm|
boutons|buttons|
fiches|entries|
Voir la fiche|View entry|
Ouvrir la liste|Open list|
Envoi…|Sending…|
fait|done|
déjà dans cet état|already in this state|
reçu par le jeu, mais aucun changement vu|received by the game, but no change seen|
reçu par le jeu|received by the game|
le jeu ne propose pas cette action|the game does not offer this action|
indisponible dans ta situation actuelle|not available in your current situation|
trop rapide, attends un instant|too fast, wait a moment|
le jeu a refusé|the game refused|
maintien impossible|cannot be held|
bloqué par le jeu (menu ou cinématique)|blocked by the game (menu or cutscene)|
le jeu n’est pas connecté|the game is not connected|
le jeu n’a pas répondu|the game did not answer|
erreur de connexion au jeu|game connection error|
Chargement…|Loading…|
Aucune fiche.|No entries.|
Réessayer|Try again|
Précédent|Previous|
Suivant|Next|
Page|Page|
sur|of|
Les archives ne répondent pas. Il faut Internet sur la tablette.|The archives are not answering. The tablet needs Internet access.|
Les archives ne marchent pas dans cette démonstration en ligne, seulement dans l’application.|The archives do not work in this online demo, only in the app.|
en attente du jeu|waiting for the game|
battements/min|beats/min|
zone d’armistice|armistice zone|
Lancer Star Citizen|Launch Star Citizen|play
Ouvre le launcher officiel sur le PC. Appuie ensuite sur Play dans le launcher.|Opens the official launcher on the PC. Then press Play in the launcher.|
Launcher ouvert sur le PC|Launcher opened on the PC|
Launcher introuvable sur le PC|Launcher not found on the PC|
État|Status|
Passerelle tourne sur le PC|Passerelle is running on the PC|
Le jeu est ouvert|The game is open|
La télémétrie est connectée|Telemetry is connected|
Les actions sont autorisées|Actions are allowed|
À régler dans le jeu, une seule fois|Set this in the game, once|
Dans Star Citizen, ouvre Options, puis l’onglet Comms, FOIP, VR & Head Tracking, et descends tout en bas. Les noms ci-dessous sont ceux du jeu en anglais.|In Star Citizen, open Options, then the Comms, FOIP, VR & Head Tracking tab, and scroll to the end.|
Option|Option|
Valeur|Value|
Rôle de l’option|What it does|
Envoie l’état du jeu à Passerelle|Sends the game state to Passerelle|
Autorise les boutons à agir|Lets the buttons act|
Garde l’accès limité au PC (valeur par défaut)|Keeps access limited to the PC (default value)|
À chaque partie|Every session|
Ouvre Passerelle sur le PC et laisse sa fenêtre ouverte.|Open Passerelle on the PC and keep its window open.|
Ouvre l’adresse ci-dessous sur la tablette, sur le même réseau.|Open the address below on the tablet, on the same network.|
La première fois, appuie sur Autoriser dans la page ouverte sur le PC.|The first time, press Allow on the page open on the PC.|
Appuie sur Lancer Star Citizen, puis sur Play dans le launcher.|Press Launch Star Citizen, then Play in the launcher.|
Attends l’indication Jeu connecté en haut de l’écran.|Wait for Game connected at the top of the screen.|
Adresse pour la tablette|Address for the tablet|
Si elle ne s’ouvre pas|If it does not open|
ou scanne ce code avec la tablette.|or scan this code with the tablet.|
Pour que l’écran reste allumé, allonge la mise en veille dans les réglages de la tablette.|To keep the screen on, extend the sleep delay in the tablet settings.|
Phrase secrète|Passphrase|
PC du jeu|Game PC|
Rappels|Reminders|bell
Accès rapide|Quick access|star
Modifier|Edit|pencil
Terminé|Done|check
Annuler|Cancel|x
Touche les boutons à ajouter ou retirer.|Tap buttons to add or remove them.|
Touche le bouton à rappeler.|Tap the button you want to be reminded of.|
rappel ajouté|reminder added|
Ajouter un rappel|Add a reminder|
Rappels actifs|Active reminders|
Un rappel ne déclenche rien : la tablette te prévient, et c’est toi qui appuies.|A reminder triggers nothing: the tablet warns you and you press the button.|
Choisis d’abord l’intervalle, puis touche le bouton.|Choose the interval first, then tap the button.|
Intervalle :|Interval:|
Dans|In|
À faire|Due now|
Supprimer|Delete|trash-2
Tout supprimer|Delete all|
Plus tard|Later|
Aucun rappel.|No reminders.|
Adresse du PC du jeu|Game PC address|
Enregistrer|Save|
Adresse enregistrée|Address saved|
Adresse non valide|Invalid address|
Laisse vide si Star Citizen tourne sur ce PC. Sinon, indique l’adresse du PC du jeu.|Leave empty if Star Citizen runs on this PC. Otherwise enter the game PC address.|
Dans le jeu, mets Local Services Access sur External. La connexion n’est pas chiffrée : réseau de confiance uniquement.|In the game, set Local Services Access to External. The connection is not encrypted: trusted networks only.|
Dans le jeu, clique sur Game Telemetry Passphrase pour la copier, puis colle-la ici.|In the game, click Game Telemetry Passphrase to copy it, then paste it here.|
Autorise un autre PC du réseau à se connecter|Lets another PC on the network connect|
Passerelle la cherche seule dans le profil du jeu. Si elle ne la trouve pas, clique sur Game Telemetry Passphrase dans le jeu pour la copier, puis colle-la ici.|Passerelle looks for it in your game profile. If it is not found, click Game Telemetry Passphrase in the game to copy it, then paste it here.|
Passerelle n’a pas trouvé la phrase secrète. Ouvre la page Passerelle sur le PC pour la coller.|Passerelle did not find the passphrase. Open the Passerelle page on the PC to paste it.|
Connecter|Connect|
Langue|Language|languages
Ambiance|Colours|palette
Plein écran|Full screen|maximize
Écran|Screen|
Plein écran impossible dans ce navigateur|Full screen is not available in this browser|
Appareils autorisés|Allowed devices|
Aucun appareil.|No devices.|
Retirer|Remove|x
Version|Version|
Nouvelle version prête :|New version ready:|
Installer et redémarrer|Install and restart|download
Mise à jour impossible. Télécharge la nouvelle version à la main.|Update failed. Download the new version by hand.|
Journal des commandes|Command log|
Aucune commande pour l’instant.|No commands yet.|
Un appareil demande l’accès|A device is asking for access|
Autoriser|Allow|check
Refuser|Deny|x
Sur l’ordinateur qui fait tourner Passerelle, ouvre la page « localhost » et appuie sur Autoriser.|On the computer running Passerelle, open the “localhost” page and press Allow.|
Tu n’auras à le faire qu’une fois pour cet appareil.|You only need to do this once for this device.|
Accès refusé|Access denied|
Autres boutons :|More buttons:|
Projet non officiel et indépendant. Ni approuvé ni pris en charge par Roberts Space Industries ou Cloud Imperium Games. Données des archives :|Unofficial, independent project. Neither endorsed nor supported by Roberts Space Industries or Cloud Imperium Games. Archive data:|
Bordeaux|Burgundy|palette
Abysse|Abyss|palette
Désert|Desert|palette
Orage|Storm|palette
Instruments|Instruments|
Commandes|Controls|
Vitesse, cap et boucliers|Speed, heading and shields|`;
export const TEXTES = Object.fromEntries(TABLE.split('\n').map(l => { const [fr, en, icone] = l.split('|'); return [fr, { en, icone }]; }));
let langue = 'fr';
export const choisirLangue = l => { langue = l === 'en' ? 'en' : 'fr'; };
export const langueActive = () => langue;
export const L = t => langue === 'en' ? TEXTES[t]?.en ?? t : t;
export const region = () => langue === 'en' ? 'en-GB' : 'fr-FR';
