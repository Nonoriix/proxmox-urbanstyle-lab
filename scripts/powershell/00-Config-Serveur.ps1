# ============================================================================
# 00-Config-Serveur.ps1 - UrbanStyle
# Rôle    : donner une IP fixe, le DNS et un nom à un serveur Windows
# Où      : sur CHAQUE serveur Windows, juste après l'installation
#           (SRV-DC1, SRV-DC2, SRV-WDS, SRV-F1, SRV-F2), en PowerShell administrateur
# Exemple : .\00-Config-Serveur.ps1 -Nom SRV-DC1 -IP 192.168.255.235
# Le serveur redémarre à la fin.
# ============================================================================
param(
    [Parameter(Mandatory)] [string]$Nom,            # ex. SRV-DC1
    [Parameter(Mandatory)] [string]$IP,             # ex. 192.168.255.235
    [string]$Passerelle = "192.168.255.254",
    [string[]]$DNS = @("192.168.255.235", "192.168.255.236")
)

# Carte réseau active (une seule carte par VM dans la maquette)
$carte = Get-NetAdapter | Where-Object Status -eq "Up" | Select-Object -First 1
Write-Host "Carte utilisée : $($carte.Name)"

# On retire une éventuelle ancienne IP, puis on pose l'IP fixe
Remove-NetIPAddress -InterfaceIndex $carte.ifIndex -AddressFamily IPv4 -Confirm:$false -ErrorAction SilentlyContinue
Remove-NetRoute    -InterfaceIndex $carte.ifIndex -AddressFamily IPv4 -Confirm:$false -ErrorAction SilentlyContinue
New-NetIPAddress -InterfaceIndex $carte.ifIndex -IPAddress $IP -PrefixLength 24 -DefaultGateway $Passerelle

# DNS : les deux contrôleurs de domaine
# (Sur SRV-DC1 AVANT la création du domaine, mettre 127.0.0.1 en premier si besoin)
Set-DnsClientServerAddress -InterfaceIndex $carte.ifIndex -ServerAddresses $DNS

# Renommage + redémarrage
Rename-Computer -NewName $Nom -Restart
