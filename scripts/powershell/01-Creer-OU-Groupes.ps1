# ============================================================================
# 01-Creer-OU-Groupes.ps1 - UrbanStyle
# Rôle    : créer l'arborescence des OU et les 8 groupes de sécurité
# Où      : sur SRV-DC1, une fois le domaine créé, PowerShell administrateur
# Prérequis : Personnel_UrbanStyle.csv dans le même dossier que le script
# Ordre   : 1er script AD (avant 02-Importer-Utilisateurs.ps1)
# ============================================================================
Import-Module ActiveDirectory

$CheminCSV = Join-Path $PSScriptRoot "Personnel_UrbanStyle.csv"
$Domaine   = (Get-ADDomain).DistinguishedName      # ex. DC=urbanstyle,DC=lan
$Racine    = "OU=UrbanStyle,$Domaine"

# Lecture du CSV (UTF-8, séparateur ;)
$Personnel = Import-Csv -Path $CheminCSV -Delimiter ";" -Encoding UTF8

# Petite fonction : crée une OU seulement si elle n'existe pas déjà
function New-OUSiAbsente($Nom, $Parent) {
    $dn = "OU=$Nom,$Parent"
    if (-not (Get-ADOrganizationalUnit -Filter "DistinguishedName -eq '$dn'" -ErrorAction SilentlyContinue)) {
        New-ADOrganizationalUnit -Name $Nom -Path $Parent -ProtectedFromAccidentalDeletion $true
        Write-Host "OU créée : $dn" -ForegroundColor Green
    } else {
        Write-Host "OU déjà présente : $dn" -ForegroundColor Yellow
    }
}

# 1. Arborescence principale
New-OUSiAbsente "UrbanStyle"   $Domaine
New-OUSiAbsente "Utilisateurs" $Racine
New-OUSiAbsente "Groupes"      $Racine
New-OUSiAbsente "Ordinateurs"  $Racine
New-OUSiAbsente "Serveurs"     $Racine

# 2. Une OU par service, sous OU=Utilisateurs (noms lus dans le CSV)
$Services = $Personnel | Select-Object -ExpandProperty Service -Unique
foreach ($s in $Services) {
    New-OUSiAbsente $s "OU=Utilisateurs,$Racine"
}

# 3. Un groupe de sécurité global par service, dans OU=Groupes
$Couples = $Personnel | Select-Object Service, Groupe -Unique
foreach ($c in $Couples) {
    if (-not (Get-ADGroup -Filter "SamAccountName -eq '$($c.Groupe)'" -ErrorAction SilentlyContinue)) {
        New-ADGroup -Name $c.Groupe -SamAccountName $c.Groupe `
                    -GroupScope Global -GroupCategory Security `
                    -Path "OU=Groupes,$Racine" `
                    -Description "Salariés du service $($c.Service)"
        Write-Host "Groupe créé : $($c.Groupe)" -ForegroundColor Green
    } else {
        Write-Host "Groupe déjà présent : $($c.Groupe)" -ForegroundColor Yellow
    }
}

Write-Host "`nTerminé. Vérifier dans 'Utilisateurs et ordinateurs Active Directory'."
