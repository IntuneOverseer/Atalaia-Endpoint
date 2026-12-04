<#
.SYNOPSIS
  Atalaia Endpoint · Patch do Windows pela API nativa do Windows Update (sem módulos externos).
  Atalaia Endpoint · Windows patching through the native Windows Update API (no extra modules).

.DESCRIPTION
  PT: Lista e instala atualizações pendentes. Respeita a origem já configurada no equipamento
      (WSUS, Windows Update for Business ou Microsoft Update). SEM -Apply só lista o que instalaria.
      -KB 5072033,5071980  → somente esses KBs
      -Security            → todas as atualizações de segurança pendentes
      Rollback: -Rollback <manifesto> desinstala os KBs registrados (wusa /uninstall).
  EN: Lists and installs pending updates honoring the configured source (WSUS/WUfB/MU).
      WITHOUT -Apply it only lists. Rollback uninstalls the recorded KBs with wusa.

  Limitações / Limitations:
   - A API do Windows Update não aceita download por sessão WinRM remota: distribua com PsExec (-s),
     tarefa agendada, GPO de inicialização ou Intune. / WU API refuses remote WinRM sessions.
   - Atualizações cumulativas recentes (LCU+SSU combinadas) podem não desinstalar via wusa; nesse caso use
     DISM /Online /Get-Packages e /Remove-Package. O script avisa quando isso acontecer.

.EXAMPLE
  .\Atalaia-Patch.ps1 -Security                       # lista / list
  .\Atalaia-Patch.ps1 -KB 5072033 -Apply -NoReboot    # instala sem reiniciar
  .\Atalaia-Patch.ps1 -Rollback C:\ProgramData\Atalaia\Backup\20261204-101500-patch.json -Apply

.NOTES
  Saída / Exit: 0 ok · 1 falha · 2 parâmetro inválido · 4 nada a fazer · 3010 reinício pendente
#>
[CmdletBinding(DefaultParameterSetName = 'Security')]
param(
  [Parameter(ParameterSetName = 'KB', Mandatory = $true)]
  [ValidatePattern('^(KB)?\d{6,8}(,(KB)?\d{6,8})*$')]
  [string[]]$KB,

  [Parameter(ParameterSetName = 'Security')]
  [switch]$Security,

  [Parameter(ParameterSetName = 'Rollback', Mandatory = $true)]
  [string]$Rollback,

  [switch]$Apply,
  [switch]$NoReboot,
  [string]$BaseDir = "$env:ProgramData\Atalaia"
)

$ErrorActionPreference = 'Stop'
$Stamp   = Get-Date -Format 'yyyyMMdd-HHmmss'
$LogDir  = Join-Path $BaseDir 'Logs'
$BakDir  = Join-Path $BaseDir 'Backup'
$LogFile = Join-Path $LogDir "patch-$Stamp.log"
$Mode    = if ($Apply) { 'APPLY' } else { 'SIMULACAO' }

function Write-Log([string]$Msg, [string]$Level = 'INFO') {
  $line = '{0} [{1}] [{2}] {3}' -f (Get-Date -Format 's'), $Level, $Mode, $Msg
  Write-Host $line
  if ($Apply) { Add-Content -Path $LogFile -Value $line -Encoding UTF8 }
}
if ($Apply) { New-Item -ItemType Directory -Force -Path $LogDir, $BakDir | Out-Null }
Write-Log "Equipamento: $env:COMPUTERNAME · Usuário: $([Security.Principal.WindowsIdentity]::GetCurrent().Name)"

# ---------- Rollback ----------
if ($PSCmdlet.ParameterSetName -eq 'Rollback') {
  if (-not (Test-Path $Rollback)) { Write-Log "Manifesto não encontrado: $Rollback" 'ERROR'; exit 2 }
  $m = Get-Content $Rollback -Raw | ConvertFrom-Json
  $fail = 0
  foreach ($k in $m.installed) {
    $num = ($k -replace '^KB', '')
    Write-Log "Comando: wusa.exe /uninstall /kb:$num /quiet /norestart"
    if (-not $Apply) { continue }
    $p = Start-Process -FilePath wusa.exe -ArgumentList "/uninstall /kb:$num /quiet /norestart" -Wait -PassThru
    Write-Log "wusa KB$num retornou $($p.ExitCode)"
    if ($p.ExitCode -notin 0, 3010) {
      $fail++
      Write-Log "KB$num não desinstalou por wusa. Se for cumulativa combinada, use: DISM /Online /Get-Packages | findstr $num  e depois DISM /Online /Remove-Package /PackageName:<nome>" 'ERROR'
    }
  }
  if (-not $Apply) { Write-Log 'Simulação: nada foi alterado. Use -Apply para executar.' 'WHATIF' }
  if ($fail) { exit 1 } else { exit 0 }
}

# ---------- Busca ----------
$session  = New-Object -ComObject Microsoft.Update.Session
$session.ClientApplicationID = 'Atalaia Endpoint'
$searcher = $session.CreateUpdateSearcher()
Write-Log 'Procurando atualizações pendentes (pode levar alguns minutos)...'
$result = $searcher.Search("IsInstalled=0 and Type='Software' and IsHidden=0")

$wanted = New-Object -ComObject Microsoft.Update.UpdateColl
$kbWanted = @()
if ($KB) { $kbWanted = $KB | ForEach-Object { $_ -split ',' } | ForEach-Object { 'KB' + ($_ -replace '^KB', '') } }

foreach ($u in $result.Updates) {
  $ids  = @($u.KBArticleIDs | ForEach-Object { "KB$_" })
  $cats = @($u.Categories | ForEach-Object { $_.Name })
  $isSec = ($cats -contains 'Security Updates') -or ($cats -contains 'Critical Updates') -or [bool]$u.MsrcSeverity
  $take = if ($kbWanted) { [bool]($ids | Where-Object { $kbWanted -contains $_ }) } else { $isSec }
  if ($take) {
    Write-Log ("Selecionada: {0} · {1} · severidade {2}" -f ($ids -join ','), $u.Title, $(if ($u.MsrcSeverity) { $u.MsrcSeverity } else { '-' }))
    if (-not $u.EulaAccepted) { $u.AcceptEula() }
    [void]$wanted.Add($u)
  }
}

if ($kbWanted) {
  $found = @(); foreach ($u in $wanted) { $found += @($u.KBArticleIDs | ForEach-Object { "KB$_" }) }
  $kbWanted | Where-Object { $found -notcontains $_ } | ForEach-Object { Write-Log "$_ não está pendente neste equipamento (já instalado, não aplicável ou não aprovado no WSUS)." 'WARN' }
}
if ($wanted.Count -eq 0) { Write-Log 'Nenhuma atualização selecionada; nada a fazer.' 'WARN'; exit 4 }
if (-not $Apply) { Write-Log "Simulação: $($wanted.Count) atualização(ões) seriam instaladas. Use -Apply para executar." 'WHATIF'; exit 0 }

# ---------- Manifesto, download e instalação ----------
$kbList = @(); foreach ($u in $wanted) { $kbList += @($u.KBArticleIDs | ForEach-Object { "KB$_" }) }
$manifest = Join-Path $BakDir "$Stamp-patch.json"
[ordered]@{ tool = 'Atalaia-Patch'; host = $env:COMPUTERNAME; installed = $kbList; time = (Get-Date -Format 's') } |
  ConvertTo-Json | Set-Content -Path $manifest -Encoding UTF8
Write-Log "Manifesto de rollback: $manifest"

$dl = $session.CreateUpdateDownloader(); $dl.Updates = $wanted
Write-Log 'Baixando...'; $dres = $dl.Download()
Write-Log "Download: código $($dres.ResultCode) (2 = sucesso)"

$inst = $session.CreateUpdateInstaller(); $inst.Updates = $wanted
Write-Log 'Instalando...'; $ires = $inst.Install()
for ($i = 0; $i -lt $wanted.Count; $i++) {
  $r = $ires.GetUpdateResult($i)
  Write-Log ("{0} → resultado {1} (2 = sucesso) · HRESULT 0x{2:X8}" -f $wanted.Item($i).Title, $r.ResultCode, $r.HResult)
}
if ($ires.ResultCode -notin 2, 3) { Write-Log 'Instalação com falha. Veja C:\Windows\Logs\WindowsUpdate (Get-WindowsUpdateLog).' 'ERROR'; exit 1 }

if ($ires.RebootRequired) {
  if ($NoReboot) { Write-Log 'Reinício pendente (não reiniciado por -NoReboot).' 'WARN'; exit 3010 }
  Write-Log 'Reiniciando em 5 minutos com aviso ao usuário.'
  shutdown.exe /r /t 300 /c "Atalaia Endpoint: reinício para concluir atualizações de segurança." /d p:2:17
  exit 3010
}
exit 0
