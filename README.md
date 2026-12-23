<p align="center">
  <img src="images/logo-urbanstyle.png" alt="Logo UrbanStyle" width="420">
</p>

<h1 align="center">Une infrastructure d'entreprise sur Proxmox VE</h1>

<p align="center">
  Lab : domaine Active Directory redondant, déploiement de postes, serveurs de fichiers, intranet HTTPS et FTP chiffré pour une entreprise fictive de 200 salariés.
</p>

<p align="center">
  <img alt="Proxmox VE" src="https://img.shields.io/badge/Proxmox-VE-E57000?logo=proxmox&logoColor=white">
  <img alt="Windows Server" src="https://img.shields.io/badge/Windows%20Server-AD%20DS%20%2F%20DNS%20%2F%20DHCP-0078D4">
  <img alt="Ubuntu" src="https://img.shields.io/badge/Ubuntu-26.04-E95420?logo=ubuntu&logoColor=white">
  <img alt="Apache" src="https://img.shields.io/badge/Apache-HTTPS-D22128?logo=apache&logoColor=white">
  <img alt="vsftpd" src="https://img.shields.io/badge/vsftpd-TLS-2F5496">
  <img alt="PowerShell" src="https://img.shields.io/badge/PowerShell-scripts-5391FE">
</p>

<p align="center"><a href="https://nonoriix.github.io/proxmox-urbanstyle-lab/"><b>Voir le site interactif du lab</b></a></p>

**En bref.** Dans ce lab, je construis l'infrastructure d'UrbanStyle, une entreprise fictive de 200 salariés, sur un seul serveur Proxmox VE. J'y présente un domaine Active Directory redondant, le déploiement des postes par le réseau, deux serveurs de fichiers, un intranet en HTTPS et un FTP chiffré. Chaque étape est expliquée avec ses commandes, ses captures, ses tests et les pannes rencontrées.

> **English summary** – Lab: a complete infrastructure for a fictional 200-employee company, running as eight VMs on one Proxmox VE host. It covers a redundant Active Directory domain (DNS, DHCP failover), GPOs, WDS/PXE deployment, DFS file servers and an Ubuntu server (HTTPS intranet, FTP over TLS, SSH). Based on a group project from my training.

## Sommaire

1. [Le besoin](#le-besoin)
2. [Architecture](#architecture)
3. [Refaire le lab](#refaire-le-lab)
4. [Résultats](#résultats)
5. [Ce qui a coincé](#ce-qui-a-coincé)
6. [Budget](#budget)
7. [Compétences mises en œuvre](#compétences-mises-en-œuvre)
8. [Structure du dépôt](#structure-du-dépôt)
9. [Limites et améliorations](#limites-et-améliorations)

## Le besoin

UrbanStyle, entreprise **fictive** de Saint-Denis, crée des vêtements et les vend en ligne. Ses 200 salariés sont répartis dans 8 services, et plusieurs équipes se relaient sur les mêmes postes. Chacun doit pouvoir :

- se connecter avec un compte unique sur n'importe quel poste ;
- retrouver le fond d'écran de son service ;
- consulter un intranet et échanger des fichiers de façon chiffrée.

J'ai documenté chaque étape pour pouvoir remonter le lab de zéro.

*Lab issu d'un projet de groupe, réalisé en décembre 2026 pendant ma formation d'administratrice systèmes et réseaux chez DesCodeuses.*

## Architecture

<p align="center"><img src="schema/schema-reseau.png" alt="Schéma réseau UrbanStyle" width="100%"></p>

J'ai dessiné le schéma dans draw.io : [`schema-reseau.drawio`](schema/schema-reseau.drawio). Mon PC est à la fois le PC admin 1 et le routeur, d'où l'adresse `.254` affichée deux fois.

| Machine | Rôle | Adresse |
|---|---|---|
| Routeur (PC Windows, partage ICS) | Passerelle vers Internet | `192.168.255.254` |
| Hôte Proxmox | Hyperviseur, pont `vmbr0` | `192.168.255.253` |
| `SRV-DC1` | AD DS, DNS, DHCP | `192.168.255.235` |
| `SRV-DC2` | AD DS, DNS, DHCP (redondance) | `192.168.255.236` |
| `SRV-WDS` | Déploiement PXE, RAID 5 | `192.168.255.237` |
| `SRV-F1` | Serveur de fichiers, DFS | `192.168.255.238` |
| `SRV-F2` | Serveur de fichiers, DFS | `192.168.255.239` |
| `SRV-WEB` | Ubuntu : intranet, FTP, SSH | `192.168.255.244` |
| `PC1`, `PC2` | Postes Windows 10 | DHCP, de `.10` à `.234` |

Je garde les adresses fixes **hors de la plage DHCP** : un poste ne peut pas recevoir l'adresse d'un serveur.

## Refaire le lab

Je suis cet ordre : je crée le domaine avant d'y joindre les serveurs, et le DNS avant d'ouvrir l'intranet par son nom.

```mermaid
flowchart LR
  A["1. Proxmox<br/>réseau et VM"] --> B["2. Domaine<br/>AD, DNS, DHCP"]
  B --> C["3. GPO"]
  B --> D["4. RAID, WDS<br/>et DFS"]
  B --> E["5. Intranet<br/>HTTPS"]
  E --> F["6. FTP<br/>avec TLS"]
  C --> G["7. Tests"]
  D --> G
  F --> G
```

| Étape | Contenu |
|---|---|
| [1. Proxmox](docs/01-proxmox.md) | Passerelle, `vmbr0`, création des VM, pilotes VirtIO, snapshots, sauvegarde |
| [2. Domaine](docs/02-domaine-ad-dns-dhcp.md) | Deux contrôleurs, 200 comptes par script, basculement DHCP |
| [3. GPO](docs/03-gpo.md) | Lecteur réseau, écran de veille, mots de passe, fonds d'écran |
| [4. Stockage et déploiement](docs/04-raid-wds-dfs.md) | RAID 5, démarrage PXE, serveurs de fichiers |
| [5. Intranet HTTPS](docs/05-intranet-https.md) | SSH, Apache, certificat auto-signé, DNS |
| [6. FTP avec TLS](docs/06-ftp-tls.md) | vsftpd, compte dédié, liste d'accès |
| [7. Tests](docs/07-tests.md) | Ce qui doit marcher, ce qui doit être refusé |
| [Dépannage](docs/depannage.md) | Symptômes, causes, corrections |

Si tu veux monter seulement `SRV-WEB` sur une VM Ubuntu :

```bash
sudo ./scripts/linux/install-srv-web.sh
sudo passwd ftpurban
```

## Résultats

<p align="center">
  <img src="images/proxmox-liste-vm.png" alt="Les machines virtuelles dans Proxmox" height="330">
  <img src="images/intranet-https.png" alt="Intranet ouvert en HTTPS par son nom DNS" height="330">
</p>

- Les huit machines du projet tournent sur un seul hôte (`PC-test` servait aux essais).
- L'intranet répond en HTTPS sur `intranet.urbanstyle.lan`, et HTTP y est redirigé.
- Le FTP accepte `ftpurban` et refuse les connexions anonymes et les comptes hors liste.
- Le basculement DHCP est à l'état normal, et un même compte ouvre sa session sur les deux postes.

Dans la [page de tests](docs/07-tests.md), je sépare ce qui est prouvé par une capture de ce qui reste à vérifier.

## Ce qui a coincé

| Symptôme | Cause | Correction |
|---|---|---|
| L'intranet affiche « Index of / » | `cp` sans `-r` a ignoré un sous-dossier en trop : le site était vide | Je retrouve les fichiers avec `find` et je copie depuis le bon dossier |
| `SRV-WEB` n'utilisait pas les DNS du domaine | La carte est gérée par NetworkManager | Je règle les DNS avec `nmcli` |
| « Votre compte a été désactivé » après un déploiement WDS | Le compte du fichier de réponse portait le nom du compte intégré | Je choisis un autre nom de compte |

Je détaille chaque panne, avec les captures, dans le [dépannage](docs/depannage.md).

## Budget

J'ai chiffré une installation réelle pour 200 salariés, hors achat des postes, avec des prix relevés en ligne le 21 décembre 2026.

| Poste | Montant HT |
|---|---:|
| Réseau et câblage | 48 611 € |
| Deux serveurs physiques | 35 568 € |
| Licences Windows Server et CAL | 14 748 € |
| Main-d'œuvre (136 h) | 10 880 € |
| Onduleurs | 4 270 € |
| Stockage et sauvegarde | 3 725 € |
| **Total initial** | **117 802 €** |
| Coût annuel | 1 531 € |

Le câblage pèse lourd (31 500 €) parce que l'hypothèse est un bâtiment sans prises réseau.

## Compétences mises en œuvre

- **Windows Server** : Active Directory, DNS, DHCP en basculement, GPO, WDS, RAID 5, DFS
- **Virtualisation** : Proxmox VE, pont réseau, VirtIO, snapshots, sauvegarde
- **Linux** : Ubuntu, SSH, droits, services systemd, NetworkManager
- **Web et sécurité** : Apache, HTTPS, certificat auto-signé, FTP avec TLS, liste d'accès
- **Réseau** : plan d'adressage, passerelle, DNS direct et inverse
- **Projet** : schéma réseau, chiffrage, documentation

## Structure du dépôt

```
├── index.html, site/      Site interactif du lab
├── docs/                  Les étapes du lab, les tests et le dépannage
├── configs/               Configurations Apache et vsftpd
├── web/                   Page de l'intranet
├── scripts/powershell/    Configuration des serveurs, comptes AD, DHCP
├── scripts/linux/         Installation de SRV-WEB
├── schema/                Schéma réseau (PNG et draw.io)
└── images/                Captures du lab
```

Je ne publie aucun mot de passe : les scripts les demandent au lancement. Les noms de salariés sont fictifs, et le fichier CSV est un extrait de 16 lignes sur 200.

## Limites et améliorations

- **Un seul hôte physique** : s'il tombe, tout s'arrête. J'ajouterais un second serveur Proxmox.
- **Certificat auto-signé** : je le remplacerais par un certificat émis par une autorité interne (AD CS).
- **Partage ICS** : j'utiliserais un vrai pare-feu, comme OPNsense ou pfSense.
- **Pare-feu `ufw` inactif sur `SRV-WEB`** : je l'activerais et je n'ouvrirais que les ports nécessaires.
- **Sauvegarde sur le même hôte** : j'appliquerais la règle 3-2-1.
- **Aucun verrouillage de compte** dans la politique de mots de passe : je fixerais un seuil.

## Autre lab

[Déployer Windows 11 par le réseau avec WDS](https://github.com/Nonoriix/wds-windows11-deployment-lab), où je détaille la capture d'image et le démarrage PXE.
