# ============================================================================
# 04-DHCP-Basculement.ps1 - UrbanStyle
# Rôle    : créer l'étendue des postes clients et le basculement DHCP
# Où      : sur SRV-DC1, PowerShell administrateur
# Prérequis :
#   - rôle DHCP installé sur SRV-DC1 ET SRV-DC2
#   - les deux serveurs autorisés dans l'AD. Sur chacun :
#       Add-DhcpServerInDC   (puis redémarrer le service : Restart-Service dhcpserver)
# ============================================================================
$Partenaire = "SRV-DC2.urbanstyle.lan"

# 1. Étendue des postes clients (plage imposée par le cahier des charges)
Add-DhcpServerv4Scope -Name "Postes clients UrbanStyle" `
    -StartRange 192.168.255.10 -EndRange 192.168.255.234 `
    -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active

# 2. Options : passerelle (003), DNS du domaine (006), suffixe DNS (015)
Set-DhcpServerv4OptionValue -ScopeId 192.168.255.0 `
    -Router 192.168.255.254 `
    -DnsServer 192.168.255.235, 192.168.255.236 `
    -DnsDomain "urbanstyle.lan"

# 3. Basculement en mode ÉQUILIBRAGE DE CHARGE 50/50
#    Les deux serveurs distribuent des adresses en même temps ;
#    si l'un tombe, l'autre prend tout le relais.
$Secret = Read-Host "Secret partagé du basculement" -AsSecureString
$SecretTexte = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Secret))

Add-DhcpServerv4Failover -Name "Basculement-DC1-DC2" `
    -PartnerServer $Partenaire -ScopeId 192.168.255.0 `
    -LoadBalancePercent 50 -MaxClientLeadTime 01:00:00 `
    -AutoStateTransition $true -StateSwitchInterval 00:30:00 `
    -SharedSecret $SecretTexte

# 4. Vérifications (captures pour le rapport)
Get-DhcpServerv4Failover | Format-List Name, PartnerServer, Mode, LoadBalancePercent, State
Get-DhcpServerv4Scope -ComputerName $Partenaire     # l'étendue doit exister sur DC2 aussi
