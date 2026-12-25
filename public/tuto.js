// Tutoriel guidé : une action par écran, puis une aide classée par symptôme. Textes : [français, anglais].
import { langueActive } from './textes.js';
const t = p => p[langueActive() === 'en' ? 1 : 0];
const ouverts = new Set();

const CHEMIN = ['Dans le jeu : Options, puis l’onglet « Comms, FOIP, VR & Head Tracking ». Descends tout en bas.', 'In the game: Options, then the “Comms, FOIP, VR & Head Tracking” tab. Scroll to the very bottom.'];

export function tuto(x) {
  const { E, pc, demo, el, bt, icone } = x, autre = x.montage === 'deux';
  const p = (s, cls) => el('p', cls ?? '', t(s));
  const liste = (...l) => el('ol', '', ...l.map(s => el('li', '', ...[].concat(typeof s[0] === 'string' ? t(s) : s))));
  const code = c => el('pre', 'commande', el('code', '', c));
  const statut = (ok, oui, non) => { const d = el('p', 'controle ' + (ok ? 'oui' : ''), icone(ok ? 'check' : 'hourglass'), el('span', '', t(ok ? oui : non))); d.setAttribute('role', 'status'); return d; };
  const surPc = () => p(['Fais cette étape sur l’ordinateur qui fait tourner Passerelle, pas sur la tablette.', 'Do this step on the computer running Passerelle, not on the tablet.'], 'encadre');
  const relie = E.lien === 'ok' || demo;

  const champ = (id, type, valeur, nom, bouton, envoi) => {
    const i = el('input'); Object.assign(i, { id, type, value: valeur, autocomplete: 'off', spellcheck: false, maxLength: type === 'password' ? 128 : 260, required: id === 'secret' });
    const l = el('label', '', t(nom)); l.htmlFor = id;
    const f = el('form', 'saisie', l, el('div', 'rang', i, el('button', 'bt fort', t(bouton))));
    f.onsubmit = e => { e.preventDefault(); i.blur(); envoi(i.value); if (id === 'secret') i.value = ''; };
    return f;
  };

  const etapes = [
    { titre: ['Choisis ton montage', 'Choose your setup'], corps: () => [
      p(['Sur quel ordinateur ouvres-tu Passerelle ?', 'Which computer do you run Passerelle on?']),
      el('div', 'choix', ...[['un', ['Le même que Star Citizen', 'The same one as Star Citizen'], ['Conseillé : moins de réglages.', 'Recommended: fewer settings.']], ['deux', ['Un autre ordinateur', 'Another computer'], ['Il faut ouvrir le jeu au réseau local.', 'The game must be opened to the local network.']]].map(([v, a, b]) => {
        const c = el('button', 'bt grand', el('b', '', t(a)), el('small', '', t(b))); c.type = 'button'; c.setAttribute('aria-pressed', x.montage === v); c.onclick = () => x.choisirMontage(v); return c;
      }))] },
    { titre: ['Règle le jeu', 'Set up the game'], corps: () => [
      p(CHEMIN),
      liste(['Mets « Game Telemetry » sur Yes (Oui).', 'Set “Game Telemetry” to Yes.'], ['Mets « Game Telemetry Actions » sur Yes (Oui).', 'Set “Game Telemetry Actions” to Yes.'],
        autre ? ['Mets « Local Services Access » sur External. Puis relance le jeu.', 'Set “Local Services Access” to External. Then restart the game.'] : ['Ne touche pas à « Local Services Access » : il doit rester sur Local Only.', 'Leave “Local Services Access” on Local Only.']),
      autre ? p(['Si Windows demande une autorisation pour Star Citizen, accepte pour les réseaux privés. La connexion n’est pas chiffrée : utilise seulement ton réseau personnel.', 'If Windows asks about Star Citizen, allow private networks. The connection is not encrypted: use your own network only.'], 'encadre') : null] },
    { titre: ['Relie Passerelle au jeu', 'Link Passerelle to the game'], corps: () => [
      p(['Lance Star Citizen et laisse-le ouvert.', 'Start Star Citizen and keep it open.']),
      !pc && !demo ? surPc() : null,
      ...(autre ? [
        liste(['Sur le PC du jeu, ouvre PowerShell (menu Démarrer, tape « PowerShell »).', 'On the game PC, open PowerShell (Start menu, type “PowerShell”).'], [el('span', '', t(['Tape cette commande puis Entrée :', 'Type this command and press Enter:'])), code('ipconfig')],
          ['Note « Adresse IPv4 », par exemple 192.168.1.20. Ne prends pas « Passerelle par défaut » : c’est l’adresse de ta box.', 'Write down “IPv4 Address”, for example 192.168.1.20. Do not use “Default Gateway”: that is your router.'], ['Dans le jeu, clique sur « Game Telemetry Passphrase » pour copier la phrase secrète.', 'In the game, click “Game Telemetry Passphrase” to copy the passphrase.']),
        pc ? champ('hote', 'text', E.hote ?? '', ['Adresse du PC du jeu', 'Game PC address'], ['Enregistrer', 'Save'], v => x.envoyer({ type: 'hote', valeur: v })) : null,
        pc ? champ('secret', 'password', '', ['Phrase secrète', 'Passphrase'], ['Connecter', 'Connect'], v => x.envoyer({ type: 'phrase', valeur: v.trim() })) : null,
      ] : [
        p(['Passerelle trouve la phrase secrète toute seule. Attends 10 secondes.', 'Passerelle finds the passphrase by itself. Wait 10 seconds.']),
        pc && !relie ? el('details', '', el('summary', '', t(['Rien ne se passe ? Colle la phrase à la main', 'Nothing happens? Paste the passphrase yourself'])), p(['Dans le jeu, clique sur « Game Telemetry Passphrase », puis colle ici.', 'In the game, click “Game Telemetry Passphrase”, then paste here.']),
          champ('secret', 'password', '', ['Phrase secrète', 'Passphrase'], ['Connecter', 'Connect'], v => x.envoyer({ type: 'phrase', valeur: v.trim() }))) : null,
        pc && E.hote ? champ('hote', 'text', E.hote, ['Adresse du PC du jeu (à vider pour ce montage)', 'Game PC address (empty it for this setup)'], ['Enregistrer', 'Save'], v => x.envoyer({ type: 'hote', valeur: v })) : null,
      ]),
      statut(relie, ['Jeu connecté. Passe à l’étape suivante.', 'Game connected. Go to the next step.'], E.lien === 'phrase-refusee' ? ['Phrase secrète refusée. Copie-la de nouveau dans le jeu.', 'Passphrase refused. Copy it again from the game.'] : ['Pas encore connecté. Voir « Un problème ? » plus bas.', 'Not connected yet. See “A problem?” below.'])] },
    { titre: ['Ouvre Passerelle sur la tablette', 'Open Passerelle on the tablet'], corps: () => [
      liste(['Connecte la tablette au même Wi-Fi.', 'Connect the tablet to the same Wi-Fi.'], [el('span', '', t(['Scanne le code ci-dessous, ou tape cette adresse :', 'Scan the code below, or type this address:'])), code(E.secours ?? E.adresse ?? 'http://passerelle.local')],
        ['Facultatif : menu du navigateur, « Ajouter à l’écran d’accueil », pour ne plus taper l’adresse.', 'Optional: browser menu, “Add to Home screen”, so you never type it again.']),
      x.qr ?? null,
      E.secours && E.adresse ? el('p', '', `${t(['Adresse plus courte, si ta tablette la comprend :', 'Shorter address, if your tablet understands it:'])} ${E.adresse}`) : null,
      statut(!pc && !demo, ['Cette page est ouverte sur un appareil autorisé.', 'This page is open on an allowed device.'], ['À faire sur la tablette.', 'Do this on the tablet.'])] },
    { titre: ['Autorise la tablette', 'Allow the tablet'], corps: () => [
      p(['À faire une seule fois par tablette.', 'Only once per tablet.']),
      liste(['Sur l’ordinateur de Passerelle, ouvre http://localhost (ou l’adresse « Ce PC » de la fenêtre noire).', 'On the Passerelle computer, open http://localhost (or the “This PC” address in the black window).'], ['Une fenêtre demande l’accès : clique sur « Autoriser ».', 'A window asks for access: click “Allow”.']),
      statut((!pc && !demo) || x.appareils.length > 0, ['Au moins un appareil est autorisé.', 'At least one device is allowed.'], ['Aucun appareil autorisé pour l’instant.', 'No device allowed yet.'])] },
    { titre: ['Fais un essai', 'Try it'], corps: () => {
      const r = x.journal.find(j => j.nom.includes('Signe de la main'));
      return [p(['En jeu, à pied, menus fermés. Puis appuie ici :', 'In the game, on foot, menus closed. Then tap here:']),
        bt('hand', t(['Faire un signe de la main', 'Wave']), () => x.agir({ a: 'emote_wave', t: 'Signe de la main' }), 'fort grand'),
        p(['Ton personnage doit saluer.', 'Your character should wave.']),
        statut(r?.texte === 'reçu par le jeu', ['Le jeu a reçu la commande. Tout est prêt.', 'The game received the command. All set.'], ['En attente de l’essai.', 'Waiting for your test.'])];
    } },
  ];

  const i = Math.min(Math.max(x.etape, 0), etapes.length - 1), e = etapes[i];
  const titre = el('h3', '', t(e.titre)); titre.tabIndex = -1; titre.id = 'titre-etape';
  const avant = bt('arrow-left', t(['Précédent', 'Previous']), () => x.allerA(i - 1)); avant.disabled = i === 0;
  const apres = i < etapes.length - 1 ? bt('arrow-right', t(['Suivant', 'Next']), () => x.allerA(i + 1), 'fort') : bt('plane', t(['Aller aux commandes', 'Go to the controls']), x.finir, 'fort');
  const barre = el('ol', 'progres', ...etapes.map((s, k) => { const b = el('button', k < i ? 'passe' : '', String(k + 1)); b.type = 'button'; b.setAttribute('aria-label', `${k + 1}. ${t(s.titre)}`); if (k === i) b.setAttribute('aria-current', 'step'); b.onclick = () => x.allerA(k); return el('li', '', b); }));
  const guide = el('section', 'volet large guide', barre, el('p', 'compte', `${t(['Étape', 'Step'])} ${i + 1} ${t(['sur', 'of'])} ${etapes.length}`), titre, ...e.corps(), el('div', 'pages', avant, apres));

  const aide = (cle, q, ...corps) => { const d = el('details', '', el('summary', '', t(q)), ...corps); d.open = ouverts.has(cle); d.ontoggle = () => d.open ? ouverts.add(cle) : ouverts.delete(cle); return d; };
  const ip = (E.hote || '192.168.1.20').split(':')[0];
  const aides = el('section', 'volet large aides', el('h3', '', t(['Un problème ?', 'A problem?'])),
    aide('arret', ['« Passerelle arrêtée »', '“Passerelle is not running”'], liste(['Sur l’ordinateur de Passerelle, ferme tous les onglets Passerelle.', 'On the Passerelle computer, close every Passerelle tab.'], ['Ouvre Passerelle.exe et laisse la fenêtre noire ouverte.', 'Open Passerelle.exe and keep the black window open.'], ['Recharge la page sur la tablette.', 'Reload the page on the tablet.'])),
    aide('attente', ['« En attente du jeu »', '“Waiting for the game”'], liste(['Vérifie que le jeu est lancé et « Game Telemetry » sur Yes.', 'Check the game is running and “Game Telemetry” is Yes.'], [el('span', '', t(['Sur le PC du jeu :', 'On the game PC:'])), code('netstat -ano | findstr :2942'), el('span', '', t(['Rien : télémétrie coupée. 127.0.0.1 : « External » non appliqué. 0.0.0.0 : le jeu est prêt.', 'Nothing: telemetry is off. 127.0.0.1: “External” not applied. 0.0.0.0: the game is ready.']))],
      ...(autre ? [[el('span', '', t(['Sur l’ordinateur de Passerelle :', 'On the Passerelle computer:'])), code(`Test-NetConnection ${ip} -Port 2942`), el('span', '', t(['« TcpTestSucceeded : False » : mauvaise adresse ou pare-feu du PC du jeu.', '“TcpTestSucceeded : False”: wrong address or game PC firewall.']))]] : []))),
    aide('adresse', ['L’adresse ne s’ouvre pas sur la tablette', 'The address does not open on the tablet'], liste(['Utilise l’adresse en chiffres ou le QR code (étape 4) : certaines tablettes ne comprennent pas « .local ».', 'Use the numeric address or the QR code (step 4): some tablets do not understand “.local”.'], ['Vérifie que la tablette est sur le même Wi-Fi, pas le Wi-Fi invité.', 'Check the tablet is on the same Wi-Fi, not the guest network.'], ['Autorise Passerelle dans le pare-feu Windows (réseaux privés).', 'Allow Passerelle in Windows Firewall (private networks).'])),
    aide('effet', ['La commande est envoyée mais rien ne se passe', 'The command is sent but nothing happens'], liste(['Ferme les menus du jeu.', 'Close the game menus.'], ['Vérifie que tu es au bon endroit : aux commandes pour le vaisseau, à pied pour les émotes.', 'Check you are in the right place: at the controls for the ship, on foot for emotes.'], ['Regarde le journal des commandes dans Réglages.', 'Look at the command log in Settings.'])));
  return [guide, aides];
}
