# 7. Tests

[← Étape précédente](06-ftp-tls.md) · [README](../README.md) · [Dépannage →](depannage.md)

Je vérifie ce qui doit marcher **et** ce qui doit être refusé.

## Vérifié pendant le lab

| Test | Résultat |
|---|---|
| `SRV-WEB` résout `urbanstyle.lan` | Les deux contrôleurs répondent |
| Connexion SSH à `SRV-WEB` | Acceptée |
| Intranet ouvert par son nom | Page affichée en HTTPS |
| Dépôt puis récupération d'un fichier en FTP | Réussis |
| FTP anonyme | Refusé (erreur 530) |
| FTP avec un compte hors liste | Refusé (erreur 530) |
| Dossier de dépôt ouvert sans les droits | Refusé |
| Basculement DHCP | État normal |
| Même compte sur `PC1` et `PC2` | Session ouverte sur les deux |
| Lecteur réseau par GPO | Présent sur le poste |
| Volume RAID 5 | Sain |
| Démarrage PXE | `boot.wim` chargé depuis `SRV-WDS` |
| Rôles DFS sur `SRV-F1` | Installés |

<p align="center">
  <img src="../images/session-pc1.png" alt="Session sur PC-1" width="44%">
  <img src="../images/session-pc2.png" alt="Session sur PC-2" width="46%">
</p>

## À vérifier si tu refais le lab

Je n'ai pas de preuve pour ces points :

- [ ] Un fichier créé sur `SRV-F1` apparaît sur `SRV-F2`
- [ ] `SRV-F1` éteint, le partage reste accessible par `\\urbanstyle.lan\Partages`
- [ ] `SRV-F1` et `SRV-F2` sont bien en adresse fixe
- [ ] `SRV-DC1` éteint, un salarié peut encore ouvrir sa session
- [ ] `SRV-DC1` éteint, un poste reçoit encore une adresse
- [ ] FTP sans TLS refusé par le serveur : `530 Non-anonymous sessions must use encryption`

## Le script d'installation

[`install-srv-web.sh`](../scripts/linux/install-srv-web.sh) regroupe les commandes des étapes 5 et 6. Je l'ai ajouté après le projet. Il a été essayé dans un environnement Ubuntu 24.04 isolé, pas sur `SRV-WEB`. Résultats : redirection HTTPS, page servie, dépôt et récupération en FTP, et les trois refus (anonyme, hors liste, sans TLS).
