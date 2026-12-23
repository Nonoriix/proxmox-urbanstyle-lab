# 2. Domaine : Active Directory, DNS et DHCP

[← Étape précédente](01-proxmox.md) · [README](../README.md) · [Étape suivante →](03-gpo.md)

J'installe le domaine `urbanstyle.lan` sur deux contrôleurs, `SRV-DC1` et `SRV-DC2`. Ils répliquent l'annuaire entre eux : si l'un tombe, les salariés peuvent toujours se connecter.

## Les scripts

Je les lance dans PowerShell en administrateur, avec le CSV dans le même dossier.

| Script | Machine | Rôle |
|---|---|---|
| [`00-Config-Serveur.ps1`](../scripts/powershell/00-Config-Serveur.ps1) | Chaque serveur Windows | Nom, adresse IP fixe, DNS |
| [`01-Creer-OU-Groupes.ps1`](../scripts/powershell/01-Creer-OU-Groupes.ps1) | `SRV-DC1` | OU et groupes des 8 services |
| [`02-Importer-Utilisateurs.ps1`](../scripts/powershell/02-Importer-Utilisateurs.ps1) | `SRV-DC1` | Comptes créés à partir du CSV |
| [`03-Verifier-Effectifs.ps1`](../scripts/powershell/03-Verifier-Effectifs.ps1) | `SRV-DC1`, puis `SRV-DC2` | Compare le CSV et l'annuaire |
| [`04-DHCP-Basculement.ps1`](../scripts/powershell/04-DHCP-Basculement.ps1) | `SRV-DC1` | Étendue et basculement DHCP |

```powershell
Set-ExecutionPolicy RemoteSigned -Scope Process
Get-ChildItem C:\Scripts | Unblock-File
.\00-Config-Serveur.ps1 -Nom SRV-DC1 -IP 192.168.255.235
```

Avant le script 01, j'installe le rôle AD DS et je crée le domaine. Avant le script 04, j'installe et j'autorise le rôle DHCP sur les deux contrôleurs.

> J'ai mis les adresses des scripts 00 et 04 au plan IP final après le lab. Je n'ai pas relancé cette version sur les serveurs. Le CSV publié est un extrait : avec lui, le script 03 attend 16 comptes et non 200.

Je range les comptes dans l'OU de leur service, ce qui me permet de cibler les GPO.

<p align="center"><img src="../images/ad-ou-services.png" alt="OU par service dans Active Directory" width="55%"></p>

## DNS

J'installe le DNS sur les deux contrôleurs. J'ajoute l'hôte `intranet`, qui pointe vers `SRV-WEB`, avec l'enregistrement inverse (PTR).

<p align="center">
  <img src="../images/dns-ajout-intranet.png" alt="Ajout de l'hôte intranet" width="48%">
  <img src="../images/dns-zone-inverse.png" alt="Zone de recherche inverse" width="48%">
</p>

## Basculement DHCP

Je répartis la distribution des adresses entre les deux contrôleurs.

- Étendue : `192.168.255.10` à `192.168.255.234`
- Mode : équilibrage de charge 50/50, car les deux serveurs sont sur le même site
- Options : passerelle `.254`, DNS `.235` et `.236`

<p align="center"><img src="../images/dhcp-basculement.png" alt="Basculement DHCP à l'état normal" width="65%"></p>

## Vérifier

```powershell
repadmin /replsummary            # aucun échec de réplication
Get-DhcpServerv4Failover         # State : Normal
nslookup intranet.urbanstyle.lan # 192.168.255.244
```
