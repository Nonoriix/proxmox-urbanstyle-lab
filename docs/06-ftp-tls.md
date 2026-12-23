# 6. SRV-WEB : FTP chiffré avec TLS

[← Étape précédente](05-intranet-https.md) · [README](../README.md) · [Étape suivante →](07-tests.md)

Le FTP simple envoie le mot de passe en clair. Je rends donc TLS **obligatoire** et je n'autorise qu'un seul compte.

## 1. Installer vsftpd et créer le compte

```bash
sudo apt install -y vsftpd
sudo cp /etc/vsftpd.conf /etc/vsftpd.conf.bak

sudo adduser ftpurban
sudo mkdir -p /home/ftpurban/depot
sudo chown ftpurban:ftpurban /home/ftpurban/depot
sudo chmod 750 /home/ftpurban/depot
echo "ftpurban" | sudo tee /etc/vsftpd.userlist
```

## 2. Appliquer la configuration

```bash
sudo cp ~/configs/vsftpd/vsftpd.conf /etc/vsftpd.conf
sudo systemctl restart vsftpd
sudo ss -tlnp | grep :21
```

Les réglages importants de mon [`vsftpd.conf`](../configs/vsftpd/vsftpd.conf) :

| Réglage | Effet |
|---|---|
| `anonymous_enable=NO` | Pas de connexion anonyme |
| `userlist_deny=NO` | Seuls les comptes de la liste entrent |
| `chroot_local_user=YES` | L'utilisateur reste dans son dossier |
| `force_local_logins_ssl=YES` | Mot de passe toujours chiffré |
| `force_local_data_ssl=YES` | Fichiers toujours chiffrés |
| `pasv_min_port` / `pasv_max_port` | Ports 40000 à 40100 pour le mode passif |

Si `ufw` est actif :

```bash
sudo ufw allow 21/tcp
sudo ufw allow 40000:40100/tcp
```

## 3. Tester avec FileZilla

Je me connecte avec ces réglages : protocole **FTP**, hôte `192.168.255.244`, port 21, chiffrement **FTP explicite sur TLS**, utilisateur `ftpurban`.

Le fichier que j'ai déposé est bien sur le serveur, et le dossier est fermé aux autres comptes : `srv-web` doit passer par `sudo` pour le lire.

<p align="center"><img src="../images/ftp-droits-depot.png" alt="Droits sur le dossier de dépôt" width="75%"></p>

Je teste aussi ce qui doit être refusé :

<p align="center">
  <img src="../images/ftp-refus-anonyme.png" alt="Connexion anonyme refusée" width="46%">
  <img src="../images/ftp-refus-srv-web.png" alt="Compte hors liste refusé" width="46%">
</p>

`srv-web` est pourtant un compte valide du serveur. Il est refusé parce qu'il n'est pas dans `/etc/vsftpd.userlist`.

## FTPS ou SFTP ?

**FTPS**, que j'utilise ici, c'est FTP avec TLS. **SFTP** est un autre protocole, qui passe par SSH (port 22).
