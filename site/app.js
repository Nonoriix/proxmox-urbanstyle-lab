{
const $ = id => document.getElementById(id);
const DOC = 'https://github.com/Nonoriix/proxmox-urbanstyle-lab/blob/main/docs/';

// Légendes des captures (dossier images/)
const SHOTS = {
  'routeur-ip-fixe': "L'adresse fixe du routeur",
  'proxmox-vmbr0': 'Le pont vmbr0 dans Proxmox',
  'proxmox-liste-vm': 'Les machines du lab en marche',
  'proxmox-creation-srv-web': 'Création de SRV-WEB',
  'virtio-pilote-disque': 'Choix du pilote VirtIO',
  'proxmox-snapshots': 'Les snapshots de SRV-WEB',
  'proxmox-sauvegarde': 'La sauvegarde de SRV-WEB',
  'ad-ou-services': "Les comptes rangés dans l'OU de leur service",
  'dns-ajout-intranet': "Ajout de l'hôte intranet dans le DNS",
  'dns-zone-inverse': 'La zone de recherche inverse',
  'dhcp-basculement': "Le basculement DHCP à l'état normal",
  'gpo-lecteur-reseau': 'Le lecteur réseau G: monté par GPO',
  'gpo-ecran-veille': "L'écran de veille protégé par mot de passe",
  'politique-mot-de-passe': 'La politique de mots de passe du domaine',
  'fonds-ecran-services': "Un fond d'écran par service",
  'session-pc1': 'La session du même compte sur PC-1',
  'session-pc2': 'La session du même compte sur PC-2',
  'raid5-volume': 'Le volume RAID 5 sain',
  'wds-pxe-bootwim': 'Démarrage PXE : chargement de boot.wim',
  'dfs-disques-donnees': 'Le disque DONNEES (S:) des deux serveurs',
  'dfs-roles-installes': 'Les rôles DFS installés sur SRV-F1',
  'ssh-srv-web': 'Connexion SSH à SRV-WEB',
  'srv-web-dns-nmcli': 'Les DNS du domaine réglés avec nmcli',
  'apache-vhost': 'La configuration Apache',
  'intranet-https': "L'intranet ouvert par son nom, en HTTPS",
  'ftp-droits-depot': 'Le dossier de dépôt fermé aux autres comptes',
  'ftp-refus-anonyme': 'Connexion anonyme refusée',
  'ftp-refus-srv-web': 'Compte hors liste refusé',
  'intranet-dossier-vide': 'Le dossier du site est vide',
  'intranet-cp-erreur': 'cp signale un répertoire omis'
};

// hit : machines touchées ; down : ce que prévoit l'architecture si la machine s'arrête
const M = {
  net: {n:'Internet', ip:'Réseau externe', s:'Accès externe', does:['Fournit les mises à jour et les téléchargements'], hit:['gw'],
    down:"Le réseau interne continue : annuaire, fichiers et intranet restent joignables. Seuls les accès vers l'extérieur sont coupés."},
  gw: {n:'Routeur', ip:'192.168.255.254', s:'.254', step:1, img:'routeur-ip-fixe', does:['Partage la connexion Internet (ICS) vers le lab','Sert de passerelle à toutes les machines','Est aussi mon PC d\'administration'], hit:['net'],
    down:"Plus d'accès à Internet. Les machines du lab sont sur le même réseau, elles continuent donc à se parler."},
  sw: {n:'Switch', ip:'Deux switchs, sans adresse IP', s:'Réseau du lab', does:["Relie le routeur, les PC d'administration et Proxmox"], hit:['gw','pve'],
    down:"Les PC d'administration perdent l'accès à Proxmox. Les VM communiquent encore entre elles par vmbr0."},
  pve: {n:'Serveur Proxmox', ip:'192.168.255.253', step:1, img:'proxmox-liste-vm', does:['Héberge les huit machines virtuelles','Les relie au réseau par le pont vmbr0','Garde les snapshots et la sauvegarde'], hit:['dc1','dc2','f1','f2','wds','web','pc1','pc2'],
    down:"Tout s'arrête. C'est le point faible du lab : j'ajouterais un second hôte."},
  dc1: {n:'SRV-DC1', ip:'192.168.255.235', s:'AD, DNS, DHCP', step:2, img:'ad-ou-services', does:['Contrôle les connexions au domaine urbanstyle.lan','Traduit les noms en adresses (DNS)','Distribue les adresses des postes, de .10 à .234'], hit:['dc2'],
    down:"SRV-DC2 prend le relais : il a une copie de l'annuaire et du DNS, et le basculement DHCP lui permet de servir les postes."},
  dc2: {n:'SRV-DC2', ip:'192.168.255.236', s:'AD, DNS, DHCP', step:2, img:'dhcp-basculement', does:["Réplique l'annuaire et le DNS de SRV-DC1",'Partage la distribution DHCP à 50/50'], hit:['dc1'],
    down:"SRV-DC1 continue seul. Le service reste disponible, mais il n'y a plus de redondance."},
  f1: {n:'SRV-F1', ip:'192.168.255.238', s:'Fichiers, DFS', step:4, img:'dfs-roles-installes', does:['Stocke les fichiers sur un disque séparé (S:)','Doit répliquer ses dossiers avec SRV-F2 (DFS-R)'], hit:['f2'],
    down:"Le chemin \\\\urbanstyle.lan\\Partages doit mener à SRV-F2, qui a une copie des fichiers."},
  f2: {n:'SRV-F2', ip:'192.168.255.239', s:'Fichiers, DFS', step:4, img:'dfs-disques-donnees', does:['Stocke la copie des fichiers de SRV-F1','A le même disque de données séparé (S:)'], hit:['f1'],
    down:"SRV-F1 continue de servir les fichiers. La copie se remet à jour au retour de SRV-F2."},
  wds: {n:'SRV-WDS', ip:'192.168.255.237', s:'Déploiement', step:4, img:'wds-pxe-bootwim', does:['Installe Windows 10 par le réseau (PXE)','Porte le volume RAID 5'], hit:[],
    down:"Impossible d'installer un nouveau poste par le réseau. Les postes déjà installés ne sont pas touchés."},
  web: {n:'SRV-WEB', ip:'192.168.255.244', s:'Intranet, FTP', step:5, img:'intranet-https', does:["Publie l'intranet en HTTPS avec Apache",'Échange les fichiers en FTP avec TLS',"S'administre à distance en SSH"], hit:[],
    down:"L'intranet et le dépôt FTP ne répondent plus. Je reviens en arrière avec un snapshot ou la sauvegarde."},
  pc1: {n:'PC1', ip:'Adresse donnée par le DHCP', s:'Windows 10', step:3, img:'session-pc1', does:['Ouvre une session avec un compte du domaine',"Reçoit les réglages du service par GPO"], hit:[],
    down:"Le salarié se connecte sur PC2 avec le même compte."},
  pc2: {n:'PC2', ip:'Adresse donnée par le DHCP', s:'Windows 10', step:3, img:'session-pc2', does:['Ouvre la même session que PC1','Prouve que le compte ne dépend pas du poste'], hit:[],
    down:"Le salarié se connecte sur PC1 avec le même compte."}
};

const STEPS = [
  {t:'Préparer Proxmox et le réseau', s:'Passerelle, pont vmbr0, machines virtuelles', d:'01-proxmox.md',
   li:["Mon PC partage Internet. ICS impose 192.168.137.1, donc je fixe l'adresse à 192.168.255.254.",'Je relie les VM à la carte physique avec vmbr0, un switch virtuel.',"Pour une VM Windows, je charge le pilote VirtIO : sans lui, l'installateur ne voit pas le disque.","Je fais un snapshot à chaque étape, plus une vraie sauvegarde : un snapshot disparaît avec la VM."],
   c:'ping -c 3 192.168.255.254     # la passerelle répond\nping -c 3 8.8.8.8             # Internet répond',
   im:['routeur-ip-fixe','proxmox-vmbr0','proxmox-creation-srv-web','virtio-pilote-disque','proxmox-snapshots','proxmox-sauvegarde']},
  {t:'Créer le domaine', s:'Active Directory, DNS et basculement DHCP', d:'02-domaine-ad-dns-dhcp.md',
   li:['Je réplique le domaine urbanstyle.lan sur deux contrôleurs.',"Je crée les OU, les groupes et les comptes avec des scripts PowerShell, à partir d'un fichier CSV.",'Je saisis le mot de passe au lancement : il n\'est jamais écrit dans un script.','Je répartis le DHCP à 50/50 entre les deux serveurs.'],
   c:'.\\01-Creer-OU-Groupes.ps1\n.\\02-Importer-Utilisateurs.ps1\n.\\03-Verifier-Effectifs.ps1\nrepadmin /replsummary',
   im:['ad-ou-services','dhcp-basculement','dns-ajout-intranet','dns-zone-inverse']},
  {t:'Appliquer les GPO', s:"Lecteur réseau, mots de passe, fonds d'écran", d:'03-gpo.md',
   li:['Je monte le lecteur G: pour tous les salariés.','J\'impose 12 caractères minimum et le mot de passe à la reprise de session.',"Je lie un fond d'écran à l'OU de chaque service : il suit la personne, pas le poste.",'Ordre d\'application : Local, Site, Domaine, OU. La dernière GPO appliquée l\'emporte.'],
   c:'gpupdate /force\ngpresult /r',
   im:['gpo-lecteur-reseau','gpo-ecran-veille','politique-mot-de-passe','fonds-ecran-services']},
  {t:'Stocker et déployer', s:'RAID 5, WDS et serveurs de fichiers DFS', d:'04-raid-wds-dfs.md',
   li:['Avec trois disques de 100 Go en RAID 5, j\'obtiens environ 200 Go utiles et je supporte la perte d\'un disque.','Je démarre un poste vide sur le réseau et j\'installe Windows 10 depuis SRV-WDS.','J\'installe DFS-R pour recopier les fichiers et DFS-N pour donner un chemin unique.','Ni le RAID ni la réplication ne remplacent une sauvegarde.'],
   im:['raid5-volume','wds-pxe-bootwim','dfs-disques-donnees','dfs-roles-installes']},
  {t:"Publier l'intranet en HTTPS", s:'Ubuntu, SSH, Apache, certificat', d:'05-intranet-https.md',
   li:['J\'administre le serveur en SSH depuis PowerShell.','Je redirige le port 80 vers le port 443.','Je signe moi-même le certificat : les échanges sont chiffrés, mais le navigateur affiche « Non sécurisé ».','Je donne au site le nom intranet.urbanstyle.lan dans le DNS du domaine.'],
   c:'sudo a2enmod ssl\nsudo a2ensite intranet\nsudo apache2ctl configtest      # Syntax OK\nsudo systemctl restart apache2',
   im:['intranet-https','apache-vhost','ssh-srv-web','srv-web-dns-nmcli'], x:'<p><a href="web/index.html">Ouvrir la page intranet</a></p>'},
  {t:'Sécuriser le FTP avec TLS', s:'vsftpd, compte dédié, liste d\'accès', d:'06-ftp-tls.md',
   li:['Le FTP simple envoie le mot de passe en clair : je rends donc TLS obligatoire.','Je n\'autorise que le compte ftpurban, avec une liste d\'accès.','J\'enferme chaque utilisateur dans son dossier.','FTPS, c\'est FTP avec TLS. SFTP est un autre protocole, qui passe par SSH.'],
   c:'anonymous_enable=NO\nuserlist_deny=NO\nchroot_local_user=YES\nforce_local_logins_ssl=YES\nforce_local_data_ssl=YES',
   im:['ftp-refus-anonyme','ftp-refus-srv-web','ftp-droits-depot']}
];

const TESTS = [
  [1,'SRV-WEB résout urbanstyle.lan','Les deux contrôleurs répondent','srv-web-dns-nmcli'],
  [1,'Connexion SSH à SRV-WEB','Acceptée','ssh-srv-web'],
  [1,'Intranet ouvert par son nom','Page affichée en HTTPS','intranet-https'],
  [1,'Connexion FTP anonyme','Refusée, erreur 530','ftp-refus-anonyme'],
  [1,'FTP avec un compte hors liste','Refusé, erreur 530','ftp-refus-srv-web'],
  [1,'Dossier de dépôt ouvert sans les droits','Refusé','ftp-droits-depot'],
  [1,'Basculement DHCP','État normal','dhcp-basculement'],
  [1,'Session du même compte sur PC1','Ouverte','session-pc1'],
  [1,'Session du même compte sur PC2','Ouverte','session-pc2'],
  [1,'Lecteur réseau monté par GPO','Présent sur le poste','gpo-lecteur-reseau'],
  [1,'Volume RAID 5','Sain','raid5-volume'],
  [1,'Démarrage PXE','boot.wim chargé depuis SRV-WDS','wds-pxe-bootwim'],
  [1,'Rôles DFS sur SRV-F1','Installés','dfs-roles-installes'],
  [0,'Un fichier créé sur SRV-F1 arrive sur SRV-F2','Pas de capture de la réplication'],
  [0,'SRV-F1 éteint, le partage reste accessible','À tester avec le chemin DFS'],
  [0,'SRV-F1 et SRV-F2 en adresse fixe','À contrôler avec ipconfig'],
  [0,'SRV-DC1 éteint, une session s\'ouvre encore','À tester'],
  [0,'SRV-DC1 éteint, un poste reçoit une adresse','À tester'],
  [0,'FTP sans TLS refusé par le serveur','Pas de capture du refus']
];

const FIXES = [
  {s:"L'intranet affiche « Index of / »", c:"Le dossier du site est vide : cp sans l'option -r a ignoré un sous-dossier en trop.", f:"Je retrouve les fichiers, puis je copie depuis le bon dossier. Je vérifie où sont les fichiers avant de toucher à Apache.", k:'find ~ -name index.html\nsudo cp ~/intranet/intranet/* /var/www/intranet/', im:['intranet-dossier-vide','intranet-cp-erreur']},
  {s:'SRV-WEB ne trouve pas le domaine', c:'La carte réseau n\'utilise pas les DNS du domaine, et c\'est NetworkManager qui la gère.', f:'Je règle les DNS avec nmcli plutôt que dans les fichiers netplan.', k:'sudo nmcli con mod "netplan-ens18" ipv4.dns "192.168.255.235 192.168.255.236"\nsudo nmcli con up "netplan-ens18"', im:['srv-web-dns-nmcli']},
  {s:'« Votre compte a été désactivé » après WDS', c:'Le fichier de réponse créait un compte « administrateur », déjà pris par le compte intégré, désactivé par défaut.', f:'Je donne un autre nom au compte local dans le fichier de réponse, puis je redéploie.', im:[]},
  {s:'scp : « Could not resolve hostname c »', c:'J\'ai lancé la commande sur la VM : Linux prend C: pour un nom de machine.', f:'Je quitte la session SSH avec exit, puis je relance scp depuis PowerShell.', im:[]},
  {s:"L'installateur Windows ne voit pas le disque", c:'Le pilote VirtIO manque.', f:'J\'ajoute virtio-win.iso à la VM et je charge le pilote w10\\amd64.', im:['virtio-pilote-disque']},
  {s:"Le fond d'écran de la GPO ne s'affiche pas", c:"Le chemin de l'image est incomplet.", f:"J'écris le chemin réseau complet, avec l'extension .jpg, et je le teste dans l'Explorateur du poste.", im:['fonds-ecran-services']}
];

const COST = [['Réseau et câblage',48611],['Deux serveurs physiques',35568],['Licences Windows Server et CAL',14748],["Main-d'œuvre, 136 heures",10880],['Onduleurs',4270],['Stockage et sauvegarde',3725]];

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shots = l => l.length ? `<div class="shots" data-set="${l}">${l.map(k => `<button type="button" data-shot="${k}"><img loading="lazy" src="images/${k}.png" alt=""><span>${esc(SHOTS[k])}</span></button>`).join('')}</div>` : '';
const code = c => c ? `<div class="code"><button type="button" data-copy>Copier</button><pre tabindex="0"><code>${esc(c)}</code></pre></div>` : '';

// --- Schéma réseau ---
let cur = 'dc1', off = null;
const node = id => `<button type="button" id="n-${id}" data-id="${id}"><b>${M[id].n}</b><span>${esc(M[id].s)}</span><em></em></button>`;
$('chain').innerHTML = ['net','gw','sw'].map(node).join('');
$('vms').innerHTML = ['dc1','dc2','f1','f2','wds','web','pc1','pc2'].map(node).join('');
$('n-pve').insertAdjacentHTML('beforeend', '<em></em>');

function draw() {
  for (const id in M) {
    const b = $('n-' + id), down = off === id, hit = !!off && M[off].hit.includes(id);
    b.setAttribute('aria-pressed', cur === id);
    b.classList.toggle('down', down); b.classList.toggle('hit', hit);
    b.querySelector('em').textContent = down ? 'Éteint' : !hit ? '' : off === 'pve' ? 'Arrêtée' : ['dc1','dc2','f1','f2'].includes(off) ? 'Prend le relais' : 'Touché';
  }
  const m = M[cur];
  $('panel').innerHTML = `<h2>${m.n}</h2><p class="ip">${m.ip}</p>` +
    (off === cur ? `<div class="outage"><p><b>Si cette machine s'arrête</b></p><p style="font-size:16px;color:inherit">${esc(m.down)}</p><p>C'est le comportement que j'ai prévu, pas un test que j'ai réalisé.</p></div>`
                 : `<ul>${m.does.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${m.img ? shots([m.img]).replace('class="shots"', 'class="shots one"') : ''}`) +
    `<div class="acts"><button type="button" class="primary" id="power">${off === cur ? 'Rallumer' : 'Éteindre'} ${m.n}</button>${m.step ? `<a href="#etape-${m.step}">Voir l'étape ${m.step}</a>` : ''}</div>`;
}
$('map').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; cur = b.dataset.id; if (off !== cur) off = null; draw(); if (innerWidth <= 1000) $('panel').scrollIntoView({block:'nearest'}); });
$('panel').addEventListener('click', e => { if (e.target.id !== 'power') return; off = off === cur ? null : cur; draw(); $('power').focus(); });
draw();

// --- Étapes ---
$('steps').innerHTML = STEPS.map((s, i) => `<details id="etape-${i + 1}"${i ? '' : ' open'}><summary><i>${i + 1}</i><span><b>${esc(s.t)}</b><small>${esc(s.s)}</small></span></summary><div class="body"><div><ul>${s.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${code(s.c)}${s.x || ''}<p><a href="${DOC}${s.d}">Guide détaillé de cette étape</a></p></div>${shots(s.im)}</div></details>`).join('');
const ds = [...document.querySelectorAll('#steps details')];
const label = () => $('all').textContent = ds.every(d => d.open) ? 'Tout replier' : 'Tout déplier';
$('all').addEventListener('click', () => { const o = !ds.every(d => d.open); ds.forEach(d => d.open = o); label(); });
ds.forEach(d => d.addEventListener('toggle', label));
const route = () => { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', route); route();
// Même étape demandée deux fois : le hash ne change pas, on ouvre quand même
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#etape-"]'); if (a && a.hash === location.hash) route(); });

// --- Tests ---
const icon = ok => ok ? '<svg viewBox="0 0 22 22" role="img" aria-label="Vérifié"><circle cx="11" cy="11" r="11" fill="#7fd6a0"/><path d="M6 11.5l3.4 3.4L16 8" fill="none" stroke="#10301d" stroke-width="2.4"/></svg>'
  : '<svg viewBox="0 0 22 22" role="img" aria-label="À vérifier"><circle cx="11" cy="11" r="9.5" fill="none" stroke="#ffc46b" stroke-width="2.4" stroke-dasharray="4 3"/></svg>';
let filt = 'tous';
const nOk = TESTS.filter(t => t[0]).length;
const F = [['tous', `Tous (${TESTS.length})`], ['ok', `Vérifiés (${nOk})`], ['todo', `À vérifier (${TESTS.length - nOk})`]];
function tests() {
  $('filters').innerHTML = F.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filt === k}">${l}</button>`).join('');
  $('testlist').innerHTML = TESTS.filter(t => filt === 'tous' || (filt === 'ok') === !!t[0]).map(t => `<li>${icon(t[0])}<div>${esc(t[1])}<span>${esc(t[2])}</span>${t[3] ? `<button type="button" data-shot="${t[3]}">Voir la preuve</button>` : ''}</div></li>`).join('');
}
$('filters').addEventListener('click', e => { const k = e.target.dataset.f; if (!k) return; filt = k; tests(); document.querySelector(`[data-f=${k}]`).focus(); });
tests();

// --- Dépannage ---
let fx = 0;
$('symptoms').innerHTML = FIXES.map((f, i) => `<button type="button" data-i="${i}">${esc(f.s)}</button>`).join('');
function fix() {
  [...$('symptoms').children].forEach((b, i) => b.setAttribute('aria-pressed', i === fx));
  const f = FIXES[fx];
  $('fix').innerHTML = `<h3>Cause</h3><p>${esc(f.c)}</p><h3>Correction</h3><p>${esc(f.f)}</p>${code(f.k)}${shots(f.im)}`;
}
$('symptoms').addEventListener('click', e => { const i = e.target.dataset.i; if (i === undefined) return; fx = +i; fix(); if (innerWidth <= 1000) $('fix').scrollIntoView({block:'nearest'}); });
fix();

// --- Budget ---
$('bars').innerHTML = COST.map(([l, v]) => `<div><p><span>${l}</span><b>${v.toLocaleString('fr-FR')} €</b></p><i style="width:${v / COST[0][1] * 100}%"></i></div>`).join('');

// --- Captures agrandies et bouton Copier ---
let set = [], at = 0;
function show() {
  const k = set[at];
  $('big').src = `images/${k}.png`; $('big').alt = SHOTS[k]; $('cap').textContent = SHOTS[k];
  $('count').textContent = `${at + 1} sur ${set.length}`;
  $('prev').disabled = $('next').disabled = set.length < 2;
}
const move = n => { at = (at + n + set.length) % set.length; show(); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-shot]');
  if (b) { const g = b.closest('[data-set]'); set = g ? g.dataset.set.split(',') : [b.dataset.shot]; at = set.indexOf(b.dataset.shot); show(); $('box').showModal(); return; }
  const c = e.target.closest('[data-copy]');
  if (c) navigator.clipboard.writeText(c.nextElementSibling.textContent).then(() => c.textContent = 'Copié', () => c.textContent = 'Échec, copie à la main').then(() => setTimeout(() => c.textContent = 'Copier', 1800));
});
$('prev').addEventListener('click', () => move(-1)); $('next').addEventListener('click', () => move(1));
$('close').addEventListener('click', () => $('box').close());
$('box').addEventListener('click', e => { if (e.target === $('box')) $('box').close(); });
$('box').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
}
