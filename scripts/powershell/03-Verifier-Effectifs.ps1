# ============================================================================
# 03-Verifier-Effectifs.ps1 - UrbanStyle
# Rôle    : comparer, groupe par groupe, le nombre de membres dans l'AD
#           avec le nombre de lignes du CSV (preuve à mettre dans le rapport)
# Où      : sur SRV-DC1 (ou SRV-DC2 pour prouver la réplication)
# Ordre   : APRÈS 02-Importer-Utilisateurs.ps1
# ============================================================================
Import-Module ActiveDirectory

$CheminCSV = Join-Path $PSScriptRoot "Personnel_UrbanStyle.csv"
$Personnel = Import-Csv -Path $CheminCSV -Delimiter ";" -Encoding UTF8

$Resultat = $Personnel | Group-Object Groupe | ForEach-Object {
    $attendu = $_.Count
    $reel    = (Get-ADGroupMember -Identity $_.Name | Measure-Object).Count
    [PSCustomObject]@{
        Groupe  = $_.Name
        CSV     = $attendu
        AD      = $reel
        Statut  = if ($attendu -eq $reel) { "OK" } else { "ÉCART" }
    }
}

$Resultat | Sort-Object CSV -Descending | Format-Table -AutoSize
$totalAD = ($Resultat | Measure-Object AD -Sum).Sum
Write-Host "Total : $totalAD comptes dans les groupes / $($Personnel.Count) dans le CSV"

# Capture d'écran de ce tableau = preuve pour le rapport
