# ============================================================================
# 02-Importer-Utilisateurs.ps1 - UrbanStyle
# Rôle    : créer les 200 comptes à partir du CSV, les ranger dans l'OU de
#           leur service et les ajouter à leur groupe
# Où      : sur SRV-DC1, PowerShell administrateur
# Ordre   : APRÈS 01-Creer-OU-Groupes.ps1
# Mot de passe : demandé à l'exécution (jamais écrit dans le script)
# ============================================================================
Import-Module ActiveDirectory

$CheminCSV = Join-Path $PSScriptRoot "Personnel_UrbanStyle.csv"
$ADDomaine = Get-ADDomain
$Racine    = "OU=UrbanStyle,$($ADDomaine.DistinguishedName)"
$Suffixe   = $ADDomaine.DNSRoot                     # ex. urbanstyle.lan

# true = le salarié devra changer son mot de passe à la 1re connexion
# (réaliste en entreprise ; laisser $false pendant les tests de la maquette)
$ChangerALaConnexion = $false

$MotDePasse = Read-Host "Mot de passe initial commun (complexe, 8 caractères min.)" -AsSecureString
$Personnel  = Import-Csv -Path $CheminCSV -Delimiter ";" -Encoding UTF8

$crees = 0; $existants = 0; $erreurs = 0

foreach ($p in $Personnel) {
    $id = $p.Identifiant.Trim()
    $ou = "OU=$($p.Service),OU=Utilisateurs,$Racine"

    try {
        if (Get-ADUser -Filter "SamAccountName -eq '$id'" -ErrorAction SilentlyContinue) {
            Write-Host "Existe déjà : $id" -ForegroundColor Yellow
            $existants++
        } else {
            New-ADUser -Name "$($p.Prenom) $($p.Nom)" `
                       -GivenName $p.Prenom -Surname $p.Nom `
                       -DisplayName "$($p.Prenom) $($p.Nom)" `
                       -SamAccountName $id `
                       -UserPrincipalName "$id@$Suffixe" `
                       -Title $p.Fonction -Department $p.Service `
                       -Company "UrbanStyle" `
                       -Path $ou `
                       -AccountPassword $MotDePasse `
                       -ChangePasswordAtLogon $ChangerALaConnexion `
                       -Enabled $true
            Write-Host "Créé : $id -> $($p.Service)" -ForegroundColor Green
            $crees++
        }
        # Ajout au groupe indiqué dans le CSV (sans erreur si déjà membre)
        Add-ADGroupMember -Identity $p.Groupe -Members $id -ErrorAction Stop
    }
    catch {
        Write-Host "ERREUR sur $id : $($_.Exception.Message)" -ForegroundColor Red
        $erreurs++
    }
}

Write-Host "`nBilan : $crees créés, $existants déjà présents, $erreurs erreurs (total CSV : $($Personnel.Count))"
Write-Host "Lancer ensuite 03-Verifier-Effectifs.ps1"
