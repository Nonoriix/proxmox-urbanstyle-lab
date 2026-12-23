# 4. RAID, déploiement WDS et serveurs de fichiers

[← Étape précédente](03-gpo.md) · [README](../README.md) · [Étape suivante →](05-intranet-https.md)

## RAID 5 sur SRV-WDS

| Type | Disques | Capacité utile | Panne supportée |
|---|---|---|---|
| RAID 0 | 2 | 100 % | Aucune |
| RAID 1 | 2 | 50 % | 1 disque |
| **RAID 5 (choisi)** | 3 | 67 % | 1 disque |

Avec trois disques virtuels de 100 Go, j'obtiens environ 200 Go utiles. J'initialise les disques, je crée un volume RAID-5, puis je le formate en NTFS.

<p align="center"><img src="../images/raid5-volume.png" alt="Volume RAID 5 sain" width="75%"></p>

**Limite du lab :** les trois disques reposent sur le même stockage physique. Le RAID est ici un exercice, pas une vraie protection.

## Déployer un poste avec WDS

Le poste vide démarre sur le réseau (PXE), reçoit une adresse du DHCP, puis charge `boot.wim` depuis `SRV-WDS`.

<p align="center"><img src="../images/wds-pxe-bootwim.png" alt="Chargement de boot.wim en PXE" width="60%"></p>

Pour une VM Proxmox, je vérifie :

- le même pont `vmbr0` que le serveur WDS ;
- une carte réseau Intel E1000 et un disque SATA, si l'image ne contient pas les pilotes VirtIO ;
- `net0` en premier dans l'ordre de démarrage, puis le disque une fois Windows installé.

J'automatise l'installation avec deux fichiers de réponse : l'un pour le démarrage (connexion à WDS, disque, image), l'autre pour la fin (langue, compte local). Je ne les publie pas, car ils contiennent des mots de passe. Je décris un piège sur le compte local dans le [dépannage](depannage.md#compte-désactivé-après-un-déploiement-wds).

Je détaille la capture d'image et PXE dans [mon lab WDS](https://github.com/Nonoriix/wds-windows11-deployment-lab).

## Serveurs de fichiers et DFS

J'ajoute à `SRV-F1` et à `SRV-F2` un second disque, `DONNEES (S:)`, séparé du système.

<p align="center"><img src="../images/dfs-disques-donnees.png" alt="Disques de données des deux serveurs" width="90%"></p>

J'installe ensuite trois rôles : serveur de fichiers, espaces de noms DFS et réplication DFS.

<p align="center"><img src="../images/dfs-roles-installes.png" alt="Rôles DFS installés" width="55%"></p>

| Fonction | Ce qu'elle fait |
|---|---|
| **DFS-R** | Recopie les fichiers entre les deux serveurs |
| **DFS-N** | Donne un chemin unique, `\\urbanstyle.lan\Partages`, qui ne dépend d'aucun serveur |

La réplication n'est **pas une sauvegarde** : un fichier supprimé d'un côté l'est aussi de l'autre.

> État à la fin du projet : disques et rôles en place. Je n'ai pas de capture prouvant la réplication d'un fichier. Voir les [tests](07-tests.md).
