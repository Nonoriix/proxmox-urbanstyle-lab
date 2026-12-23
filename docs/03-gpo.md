# 3. Stratégies de groupe (GPO)

[← Étape précédente](02-domaine-ad-dns-dhcp.md) · [README](../README.md) · [Étape suivante →](04-raid-wds-dfs.md)

J'utilise les GPO pour appliquer un réglage aux utilisateurs ou aux ordinateurs sans passer sur chaque poste.

| GPO | Pour qui | Effet |
|---|---|---|
| Lecteur réseau | Tous les salariés | « Dossier Entreprise (G:) » apparaît |
| Écran de veille | Tous les salariés | Mot de passe demandé à la reprise |
| Mots de passe | Tout le domaine | 12 caractères minimum, complexité, historique de 24 |
| Fond d'écran (×3) | Création, Marketing, Logistique | Le visuel du service |

<p align="center">
  <img src="../images/gpo-lecteur-reseau.png" alt="Lecteur réseau monté par GPO" width="55%">
  <img src="../images/gpo-ecran-veille.png" alt="Écran de veille protégé" width="32%">
</p>

<p align="center"><img src="../images/politique-mot-de-passe.png" alt="Politique de mots de passe du domaine" width="65%"></p>

`LockoutThreshold : 0` signifie qu'aucun compte ne se verrouille après des essais ratés. En production, je fixerais un seuil.

## Un fond d'écran par service

Je crée une GPO par service, liée à **son OU**. Le réglage est dans la configuration *utilisateur* : il suit donc la personne, quel que soit le poste.

1. Je place les images dans `\\urbanstyle.lan\NETLOGON\Fonds`, lisible par tous et répliqué entre les contrôleurs.
2. Sur l'OU du service, je choisis *Créer un objet GPO dans ce domaine, et le lier ici*.
3. J'ouvre Configuration utilisateur → Stratégies → Modèles d'administration → Bureau → Bureau → **Papier peint du Bureau**.
4. J'indique le chemin réseau complet, **avec l'extension** : `\\urbanstyle.lan\NETLOGON\Fonds\fond-creation.jpg`.

<p align="center"><img src="../images/fonds-ecran-services.png" alt="Fonds d'écran par service" width="90%"></p>

## Vérifier

```powershell
gpupdate /force
gpresult /r
```

## À retenir

- Ordre d'application : **L**ocal, **S**ite, **D**omaine, **OU** (LSDOU). La dernière appliquée l'emporte.
- La politique de mots de passe se règle au niveau du **domaine**. Pour une exception, j'utiliserais une stratégie affinée (PSO).
