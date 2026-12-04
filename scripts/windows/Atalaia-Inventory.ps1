<#
.SYNOPSIS
  Atalaia Endpoint · Inventário somente leitura do Windows em JSON (hardware, SO, software, patches).
  Atalaia Endpoint · Read-only Windows inventory as JSON.

.DESCRIPTION
  PT: Não altera nada. Gera um JSON no mesmo formato de endpoint usado pelo painel, para alimentar
      um backend, planilha ou o Fleet/osquery. Padrão: imprime na tela; -OutFile grava em arquivo.
  EN: Changes nothing. Emits a JSON in the same endpoint shape used by the dashboard.

.EXAMPLE
  .\Atalaia-Inventory.ps1
  .\Atalaia-Inventory.ps1 -OutFile "\\servidor\inventario$\$env:COMPUTERNAME.json"
#>
[CmdletBinding()]
param([string]$OutFile)

$ErrorActionPreference = 'Stop'
$os   = Get-CimInstance Win32_OperatingSystem
$cs   = Get-CimInstance Win32_ComputerSystem
$bios = Get-CimInstance Win32_BIOS
$cpu  = Get-CimInstance Win32_Processor | Select-Object -First 1
$disk = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$env:SystemDrive'"
$ip   = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '169.254*' -and $_.IPAddress -ne '127.0.0.1' } | Select-Object -First 1).IPAddress

$keys = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
$software = Get-ItemProperty $keys -ErrorAction SilentlyContinue |
  Where-Object { $_.DisplayName -and -not $_.SystemComponent } |
  Sort-Object DisplayName -Unique |
  ForEach-Object { [ordered]@{ name = $_.DisplayName; version = $_.DisplayVersion; vendor = $_.Publisher } }

$hotfix = Get-HotFix -ErrorAction SilentlyContinue |
  ForEach-Object { $d = $null; try { if ($_.InstalledOn) { $d = $_.InstalledOn.ToString('yyyy-MM-dd') } } catch { }; [ordered]@{ id = $_.HotFixID; installed = $d } }

$data = [ordered]@{
  schema    = 'atalaia.endpoint/1'
  collected = (Get-Date).ToString('s')
  name      = $env:COMPUTERNAME
  fam       = 'win'
  os        = "$($os.Caption) $($os.Version)"
  user      = $cs.UserName
  ip        = $ip
  model     = "$($cs.Manufacturer) $($cs.Model)"
  serial    = $bios.SerialNumber
  cpu       = $cpu.Name
  ramGB     = [math]::Round($cs.TotalPhysicalMemory / 1GB)
  diskGB    = [math]::Round($disk.Size / 1GB)
  freeGB    = [math]::Round($disk.FreeSpace / 1GB)
  lastBoot  = $os.LastBootUpTime.ToString('s')
  software  = @($software)
  patches   = @($hotfix)
}
$json = $data | ConvertTo-Json -Depth 5
if ($OutFile) { $json | Set-Content -Path $OutFile -Encoding UTF8; Write-Host "Inventário gravado em $OutFile" } else { $json }
