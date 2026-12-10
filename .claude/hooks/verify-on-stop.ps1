# Hook Stop de verbaria-final.
# Si des fichiers ont change depuis la fin du tour precedent, lance npm run verify.
# En cas d'echec, renvoie Claude au travail (exit 2) avec la fin de la sortie.
$null = [Console]::In.ReadToEnd()
Set-Location -LiteralPath $env:CLAUDE_PROJECT_DIR

# Empreinte de l'etat des fichiers : suivis (diff) + non suivis (hash du contenu)
$etat = (git status --porcelain --untracked-files=all | Out-String)
$etat += (git diff HEAD | Out-String)
foreach ($f in (git ls-files --others --exclude-standard)) {
  if (Test-Path -LiteralPath $f) { $etat += (Get-FileHash -LiteralPath $f).Hash }
}
$sha = [Security.Cryptography.SHA256]::Create()
$empreinte = [BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($etat))) -replace '-', ''

# Comparaison avec la fin du tour precedent
$nom = 'verify-' + ($env:CLAUDE_PROJECT_DIR -replace '[\\/: ]', '_') + '.txt'
$marque = Join-Path ([IO.Path]::GetTempPath()) $nom
$avant = ''
if (Test-Path -LiteralPath $marque) { $avant = "$(Get-Content -LiteralPath $marque -Raw)".Trim() }
Set-Content -LiteralPath $marque -Value $empreinte
if ($empreinte -eq $avant) { exit 0 }

# Fichiers modifies : verification
$sortie = & cmd.exe /c "npm run verify --silent 2>&1" | Out-String
if ($LASTEXITCODE -eq 0) { exit 0 }
$fin = (($sortie -split "`r?`n") | Where-Object { $_ -ne '' } | Select-Object -Last 30) -join "`n"
[Console]::Error.WriteLine("npm run verify echoue. Corrige avant de conclure. Si l'echec ne vient pas de tes changements, dis-le et arrete-toi.`n$fin")
exit 2
