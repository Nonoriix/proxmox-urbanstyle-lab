#!/usr/bin/env bash
# install-srv-web.sh - UrbanStyle
# Rôle    : installer l'intranet HTTPS (Apache) et le FTP avec TLS (vsftpd)
# Où      : sur SRV-WEB (Ubuntu), depuis une copie de ce dépôt
# Exemple : sudo ./scripts/linux/install-srv-web.sh
# Mot de passe FTP : à définir ensuite avec "sudo passwd ftpurban"
set -euo pipefail

SITE="intranet.urbanstyle.lan"
CRT="/etc/ssl/certs/intranet.crt"
KEY="/etc/ssl/private/intranet.key"
FTP_USER="ftpurban"
DEPOT="$(cd "$(dirname "$0")/../.." && pwd)"

[ "$(id -u)" -eq 0 ] || { echo "À lancer avec sudo." >&2; exit 1; }

echo "== 1. Paquets"
apt-get update -q
apt-get install -y -q apache2 vsftpd openssl

echo "== 2. Certificat auto-signé (365 jours)"
if [ ! -f "$KEY" ]; then
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout "$KEY" -out "$CRT" \
        -subj "/CN=$SITE" -addext "subjectAltName=DNS:$SITE"
    chmod 600 "$KEY"
fi

echo "== 3. Site intranet"
mkdir -p /var/www/intranet
# "/." copie le contenu du dossier, pas le dossier lui-même (voir docs/depannage.md)
cp -r "$DEPOT/web/." /var/www/intranet/
chown -R www-data:www-data /var/www/intranet
cp "$DEPOT/configs/apache/intranet.conf" /etc/apache2/sites-available/intranet.conf
a2enmod -q ssl
a2ensite -q intranet
a2dissite -q 000-default
apache2ctl configtest
systemctl restart apache2

echo "== 4. FTP avec TLS"
if ! id "$FTP_USER" >/dev/null 2>&1; then
    adduser --disabled-password --gecos "" "$FTP_USER"
fi
install -d -o "$FTP_USER" -g "$FTP_USER" -m 750 "/home/$FTP_USER/depot"
echo "$FTP_USER" > /etc/vsftpd.userlist
[ -f /etc/vsftpd.conf.bak ] || cp /etc/vsftpd.conf /etc/vsftpd.conf.bak
cp "$DEPOT/configs/vsftpd/vsftpd.conf" /etc/vsftpd.conf
systemctl restart vsftpd

echo "Terminé. Définir le mot de passe FTP : sudo passwd $FTP_USER"
