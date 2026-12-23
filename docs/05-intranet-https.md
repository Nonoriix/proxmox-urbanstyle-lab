# 5. SRV-WEB : SSH et intranet en HTTPS

[← Étape précédente](04-raid-wds-dfs.md) · [README](../README.md) · [Étape suivante →](06-ftp-tls.md)

J'administre ce serveur à distance, depuis PowerShell.

## 1. Accéder au serveur en SSH

J'installe SSH depuis la console Proxmox de la VM :

```bash
sudo apt update && sudo apt install -y openssh-server
sudo systemctl enable --now ssh
```

Puis je me connecte depuis mon PC Windows :

```powershell
ssh srv-web@192.168.255.244
```

<p align="center"><img src="../images/ssh-srv-web.png" alt="Connexion SSH à SRV-WEB" width="60%"></p>

## 2. Utiliser les DNS du domaine

La carte est gérée par NetworkManager, donc je règle les DNS avec `nmcli` et non dans les fichiers netplan :

```bash
nmcli con show        # nom de la connexion, ici netplan-ens18
sudo nmcli con mod "netplan-ens18" ipv4.dns "192.168.255.235 192.168.255.236" \
     ipv4.dns-search urbanstyle.lan ipv4.ignore-auto-dns yes
sudo nmcli con up "netplan-ens18"
nslookup urbanstyle.lan
```

<p align="center"><img src="../images/srv-web-dns-nmcli.png" alt="DNS du domaine sur SRV-WEB" width="75%"></p>

## 3. Créer le certificat

```bash
sudo apt install -y apache2
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
     -keyout /etc/ssl/private/intranet.key -out /etc/ssl/certs/intranet.crt \
     -subj "/CN=intranet.urbanstyle.lan" \
     -addext "subjectAltName=DNS:intranet.urbanstyle.lan"
sudo a2enmod ssl
```

## 4. Publier le site

J'envoie les fichiers depuis mon PC, à la racine de ce dépôt :

```powershell
scp -r web configs srv-web@192.168.255.244:~
```

Puis je les mets en place sur le serveur :

```bash
sudo mkdir -p /var/www/intranet
sudo cp -r ~/web/. /var/www/intranet/
sudo chown -R www-data:www-data /var/www/intranet
sudo cp ~/configs/apache/intranet.conf /etc/apache2/sites-available/
sudo a2ensite intranet
sudo a2dissite 000-default
sudo apache2ctl configtest      # Syntax OK
sudo systemctl restart apache2
```

La configuration est dans [`intranet.conf`](../configs/apache/intranet.conf) : le port 80 redirige vers le port 443, qui utilise le certificat.

<p align="center"><img src="../images/apache-vhost.png" alt="Configuration Apache" width="75%"></p>

## 5. Donner un nom au site

Sur un contrôleur de domaine, je crée l'hôte `intranet` vers `192.168.255.244` (voir [étape 2](02-domaine-ad-dns-dhcp.md#dns)). Le site s'ouvre alors par son nom depuis un poste :

<p align="center"><img src="../images/intranet-https.png" alt="Intranet en HTTPS" width="80%"></p>

**Pourquoi « Non sécurisé » ?** La connexion est bien chiffrée, mais j'ai signé le certificat moi-même. Aucune autorité reconnue ne garantit l'identité du site. En entreprise, j'utiliserais une autorité interne (AD CS) ou publique.

## Vérifier

```bash
curl -I http://intranet.urbanstyle.lan       # 301 vers https
curl -k https://intranet.urbanstyle.lan | head -5
```
