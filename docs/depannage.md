# Dépannage

[← Retour au README](../README.md)

## L'intranet affiche « Index of / »

**Symptôme.** Apache répond en HTTPS, mais liste un dossier vide.

<p align="center"><img src="../images/intranet-dossier-vide.png" alt="Dossier du site vide" width="75%"></p>

**Cause.** L'archive avait créé un dossier en trop : `~/intranet/intranet/`. La commande `cp ~/intranet/*` sans `-r` a ignoré ce sous-dossier. Le message était visible, mais perdu au milieu des autres.

<p align="center"><img src="../images/intranet-cp-erreur.png" alt="Message de cp : répertoire omis" width="90%"></p>

**Correction.**

```bash
find ~ -name index.html
sudo cp ~/intranet/intranet/* /var/www/intranet/
sudo chown -R www-data:www-data /var/www/intranet
```

**Ce que j'en retiens.** Je vérifie d'abord où sont les fichiers, avant de toucher à la configuration d'Apache.

## La nouvelle page ne s'affiche pas

Avec `grep`, je vois tout de suite si le serveur a la bonne version. Si oui, c'est le cache du navigateur (Ctrl+F5) :

```bash
grep -c "Bienvenue sur l'intranet" /var/www/intranet/index.html   # 1 = à jour
```

## `scp` : « Could not resolve hostname c »

J'avais lancé la commande **sur la VM** au lieu de mon PC. Linux prend `C:` pour un nom de machine. Je quitte la session SSH avec `exit`, puis je relance depuis PowerShell.

## SRV-WEB ne trouve pas le domaine

**Cause.** Les DNS ne sont pas ceux du domaine. Le fichier `90-NM-….yaml` dans `/etc/netplan` indique que NetworkManager gère la carte.

**Correction.** Je règle les DNS avec `nmcli`, voir [l'étape 5](05-intranet-https.md#2-utiliser-les-dns-du-domaine).

## Compte désactivé après un déploiement WDS

**Symptôme.** Windows s'installe, puis affiche « Votre compte a été désactivé ».

**Cause.** Le fichier de réponse créait un compte `administrateur`. Sur un Windows en français, c'est déjà le nom du compte intégré, désactivé par défaut, et Windows ignore les majuscules.

**Correction.** Je donne un autre nom au compte :

```xml
<LocalAccount wcm:action="add">
    <Name>adminlocal</Name>
    <Group>Administrateurs</Group>
    <Password>
        <Value>MOT_DE_PASSE_A_REMPLACER</Value>
        <PlainText>true</PlainText>
    </Password>
</LocalAccount>
```

## Le fond d'écran de la GPO ne s'affiche pas

Le chemin doit contenir **l'extension** du fichier (`.jpg`). Je colle le chemin dans l'Explorateur du poste pour vérifier que l'image s'ouvre.

## L'installateur Windows ne voit pas le disque

Le pilote VirtIO manque. J'ajoute `virtio-win.iso` à la VM et je charge le pilote, voir [l'étape 1](01-proxmox.md#créer-les-vm).

## Une VM supprimée par erreur

C'est arrivé pendant le projet. Un snapshot disparaît avec la VM : seule une sauvegarde permet de la récupérer.
