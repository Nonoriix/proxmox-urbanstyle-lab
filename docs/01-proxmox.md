# 1. Proxmox : réseau et machines virtuelles

[← Retour au README](../README.md) · [Étape suivante →](02-domaine-ad-dns-dhcp.md)

## La passerelle Internet

Mon PC Windows sert de routeur grâce au partage de connexion (ICS). Je partage la carte reliée à Internet vers la carte Ethernet, branchée sur le switch du lab.

ICS impose `192.168.137.1` par défaut. Le plan d'adressage demandait `192.168.255.254`, donc je fixe l'adresse de la carte Ethernet à la main, sans passerelle : c'est elle, la passerelle.

<p align="center"><img src="../images/routeur-ip-fixe.png" alt="Adresse IP fixe du routeur" width="45%"></p>

## Le pont vmbr0

J'utilise le pont `vmbr0` comme un switch virtuel. Il relie les VM à la carte physique du serveur, donc au réseau du lab.

<p align="center"><img src="../images/proxmox-vmbr0.png" alt="Pont vmbr0 dans Proxmox" width="90%"></p>

## Créer les VM

Je place les images ISO sur le stockage `local` et les disques des VM sur `data`. Exemple de `SRV-WEB` :

| Réglage | Valeur |
|---|---|
| Processeur | 2 sockets × 2 cœurs |
| Mémoire | 4 Go |
| Disque | 32 Go, VirtIO SCSI |
| Réseau | VirtIO sur `vmbr0` |

<p align="center"><img src="../images/proxmox-creation-srv-web.png" alt="Récapitulatif de la VM SRV-WEB" width="60%"></p>

**VM Windows : penser aux pilotes VirtIO.** Sans eux, l'installateur ne voit pas le disque. J'ajoute un second lecteur avec `virtio-win.iso`, puis je charge le pilote qui correspond au système (ici `w10\amd64`).

<p align="center"><img src="../images/virtio-pilote-disque.png" alt="Choix du pilote VirtIO" width="45%"></p>

Après l'installation, j'ajoute l'agent QEMU. Il permet à Proxmox de communiquer avec la VM, par exemple pour l'éteindre proprement.

## Snapshots et sauvegarde

Je crée un snapshot de `SRV-WEB` à chaque étape importante, pour pouvoir revenir en arrière.

<p align="center"><img src="../images/proxmox-snapshots.png" alt="Snapshots de SRV-WEB" width="65%"></p>

Un snapshot reste sur le même serveur : **ce n'est pas une sauvegarde**. J'ai donc aussi lancé une sauvegarde de la VM.

<p align="center"><img src="../images/proxmox-sauvegarde.png" alt="Sauvegarde de SRV-WEB" width="60%"></p>

## Vérifier

```bash
ping -c 3 192.168.255.254     # la passerelle répond
ping -c 3 8.8.8.8             # Internet répond
```
