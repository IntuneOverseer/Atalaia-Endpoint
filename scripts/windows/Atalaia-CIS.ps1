<#
.SYNOPSIS
  Atalaia Endpoint · Checagens de configuração segura (inspiradas no CIS Benchmark) no Windows.
  Atalaia Endpoint · Secure configuration checks (CIS-inspired) on Windows.

.DESCRIPTION
  PT: Sempre audita e mostra o estado. Com -Apply corrige o que é seguro corrigir automaticamente,
      gravando antes o estado anterior em manifesto de rollback.
      fw   Firewall ativo nos perfis Domínio/Privado/Público     (corrige)
      smb1 SMBv1 desativado no servidor SMB                         (corrige)
      pwd  Senha local com no mínimo 14 caracteres                  (corrige: net accounts)
      enc  Disco do sistema criptografado com BitLocker            (somente auditoria)
      upd  Windows Update automático não desativado por política   (somente auditoria)
  Atenção: em máquinas de domínio a GPO pode sobrescrever a correção local na próxima atualização
  de política — corrija na GPO quando o resultado voltar a falhar.

.EXAMPLE
  .\Atalaia-CIS.ps1                         # audita tudo
  .\Atalaia-CIS.ps1 -Check fw,smb1 -Apply   # corrige firewall e SMBv1
  .\Atalaia-CIS.ps1 -Rollback C:\ProgramData\Atalaia\Backup\20261204-101500-cis.json -Apply

.NOTES
  Saída / Exit: 0 conforme · 1 falha de execução · 5 há itens não conformes
#>
[CmdletBinding(DefaultParameterSetName = 'Run')]
param(
  [Parameter(ParameterSetName = 'Run')]
  [string[]]$Check = @('fw', 'smb1', 'pwd', 'enc', 'upd'),

  [Parameter(ParameterSetName = 'Rollback', Mandatory = $true)]
  [string]$Rollback,

  [switch]$Apply,
  [string]$BaseDir = "$env:ProgramData\Atalaia"
)

$ErrorActionPreference = 'Stop'
$Stamp   = Get-Date -Format 'yyyyMMdd-HHmmss'
$LogDir  = Join-Path $BaseDir 'Logs'
$BakDir  = Join-Path $BaseDir 'Backup'
$LogFile = Join-Path $LogDir "cis-$Stamp.log"
$Mode    = if ($Apply) { 'APPLY' } else { 'AUDITORIA' }

function Write-Log([string]$Msg, [string]$Level = 'INFO') {
  $line = '{0} [{1}] [{2}] {3}' -f (Get-Date -Format 's'), $Level, $Mode, $Msg
  Write-Host $line
  if ($Apply) { Add-Content -Path $LogFile -Value $line -Encoding UTF8 }
}
if ($Apply) { New-Item -ItemType Directory -Force -Path $LogDir, $BakDir | Out-Null }

# Aceita "fw,smb1" (linha de comando remota) ou array.
$Check = @($Check | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim().ToLower() } | Where-Object { $_ })
$bad = $Check | Where-Object { $_ -notin 'fw', 'smb1', 'pwd', 'enc', 'upd' }
if ($bad) { Write-Host "Checagem inválida: $($bad -join ', ') (válidas: fw, smb1, pwd, enc, upd)"; exit 2 }

function Get-MinPwdLen {
  $l = (net accounts) | Where-Object { $_ -match '^(Minimum password length|Comprimento m.{1,3}nimo da senha)' }
  if ($l -match '(\d+)\s*$') { return [int]$Matches[1] } else { return $null }
}

# ---------- Rollback ----------
if ($PSCmdlet.ParameterSetName -eq 'Rollback') {
  $m = Get-Content $Rollback -Raw | ConvertFrom-Json
  foreach ($p in $m.before.PSObject.Properties) {
    switch ($p.Name) {
      'fw'   { foreach ($f in $p.Value.PSObject.Properties) {
                 Write-Log "Restaurar firewall perfil $($f.Name) = $($f.Value)"
                 if ($Apply) { Set-NetFirewallProfile -Profile $f.Name -Enabled ([bool]$f.Value) } } }
      'smb1' { Write-Log "Restaurar EnableSMB1Protocol = $($p.Value)"
               if ($Apply) { Set-SmbServerConfiguration -EnableSMB1Protocol ([bool]$p.Value) -Force } }
      'pwd'  { Write-Log "Restaurar comprimento mínimo de senha = $($p.Value)"
               if ($Apply) { net accounts /minpwlen:$($p.Value) | Out-Null } }
    }
  }
  if (-not $Apply) { Write-Log 'Simulação: nada foi alterado. Use -Apply para executar.' 'WHATIF' }
  exit 0
}

# ---------- Auditoria ----------
$before = [ordered]@{}; $fails = 0; $fixes = @()
foreach ($c in $Check) {
  switch ($c) {
    'fw' {
      $prof = Get-NetFirewallProfile
      $state = [ordered]@{}; $prof | ForEach-Object { $state[$_.Name] = [bool]$_.Enabled }
      $off = @($prof | Where-Object { -not $_.Enabled } | ForEach-Object { $_.Name })
      if ($off) { $fails++; Write-Log "fw  NÃO CONFORME · perfis desligados: $($off -join ', ')" 'WARN'; $before.fw = $state; $fixes += 'fw' }
      else { Write-Log 'fw  conforme' }
    }
    'smb1' {
      $on = (Get-SmbServerConfiguration).EnableSMB1Protocol
      if ($on) { $fails++; Write-Log 'smb1 NÃO CONFORME · SMBv1 habilitado' 'WARN'; $before.smb1 = $true; $fixes += 'smb1' }
      else { Write-Log 'smb1 conforme' }
    }
    'pwd' {
      $len = Get-MinPwdLen
      if ($null -eq $len) { Write-Log 'pwd não foi possível ler net accounts' 'ERROR' }
      elseif ($len -lt 14) { $fails++; Write-Log "pwd NÃO CONFORME · mínimo atual $len" 'WARN'; $before.pwd = $len; $fixes += 'pwd' }
      else { Write-Log "pwd conforme · mínimo $len" }
    }
    'enc' {
      try { $v = Get-BitLockerVolume -MountPoint $env:SystemDrive -ErrorAction Stop
            if ($v.ProtectionStatus -ne 'On') { $fails++; Write-Log "enc NÃO CONFORME · BitLocker $($v.ProtectionStatus) (correção manual: exige plano de chave de recuperação)" 'WARN' }
            else { Write-Log 'enc conforme' } }
      catch { $fails++; Write-Log 'enc NÃO VERIFICADO · BitLocker indisponível nesta edição ou sem permissão' 'WARN' }
    }
    'upd' {
      $k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate\AU'
      $no = (Get-ItemProperty -Path $k -Name NoAutoUpdate -ErrorAction SilentlyContinue).NoAutoUpdate
      if ($no -eq 1) { $fails++; Write-Log 'upd NÃO CONFORME · NoAutoUpdate=1 por política (corrigir na GPO/Intune)' 'WARN' }
      else { Write-Log 'upd conforme · atualização automática não bloqueada por política' }
    }
  }
}

if (-not $fixes) { if ($fails) { exit 5 } else { exit 0 } }
if (-not $Apply) { Write-Log ("Correções automáticas disponíveis: " + ($fixes -join ', ') + '. Use -Apply para corrigir.') 'WHATIF'; exit 5 }

$manifest = Join-Path $BakDir "$Stamp-cis.json"
[ordered]@{ tool = 'Atalaia-CIS'; host = $env:COMPUTERNAME; before = $before; time = (Get-Date -Format 's') } | ConvertTo-Json -Depth 4 | Set-Content $manifest -Encoding UTF8
Write-Log "Manifesto de rollback: $manifest"

foreach ($f in $fixes) {
  switch ($f) {
    'fw'   { Set-NetFirewallProfile -Profile Domain, Private, Public -Enabled True; Write-Log 'fw corrigido' }
    'smb1' { Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force; Write-Log 'smb1 corrigido' }
    'pwd'  { net accounts /minpwlen:14 | Out-Null; Write-Log 'pwd corrigido (14)' }
  }
}
# Validação pós-correção
$ok = $true
if ($fixes -contains 'fw'   -and (Get-NetFirewallProfile | Where-Object { -not $_.Enabled })) { $ok = $false; Write-Log 'fw continua não conforme' 'ERROR' }
if ($fixes -contains 'smb1' -and (Get-SmbServerConfiguration).EnableSMB1Protocol)          { $ok = $false; Write-Log 'smb1 continua não conforme' 'ERROR' }
if ($fixes -contains 'pwd'  -and (Get-MinPwdLen) -lt 14)                                     { $ok = $false; Write-Log 'pwd continua não conforme' 'ERROR' }
if (-not $ok) { exit 1 }
exit 0
