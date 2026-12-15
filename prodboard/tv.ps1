# 생산실 관제판 TV 표시 설치 (키오스크용, 2026-12-15 조조). 열쇠·비밀번호 없음.
# 실행: powershell -ep bypass -c "irm https://lee1812-oss.github.io/wonryo/prodboard/tv.ps1|iex"
$ErrorActionPreference = 'Continue'
$D = 'C:\drawbread_print'; New-Item -ItemType Directory -Force -Path $D | Out-Null
$src = 'https://lee1812-oss.github.io/wonryo/prodboard/prodtv.ps1?cb=' + [DateTime]::Now.Ticks
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$txt = [Text.Encoding]::UTF8.GetString((New-Object Net.WebClient).DownloadData($src))
if ($txt.Length -gt 0 -and $txt[0] -eq [char]0xFEFF) { $txt = $txt.Substring(1) }
if ($txt -notlike '*DrawbreadProdTV*') { Write-Host 'download failed'; return }
Add-Type -AssemblyName System.Windows.Forms
[IO.File]::WriteAllText("$D\prodtv.ps1", $txt, (New-Object Text.UTF8Encoding($true)))
$st = [Environment]::GetFolderPath('Startup')
$vbs = Join-Path $st 'drawbread_prodtv.vbs'
[IO.File]::WriteAllText($vbs, 'CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""C:\drawbread_print\prodtv.ps1""", 0, False', [Text.Encoding]::ASCII)
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { [string]$_.CommandLine -like '*prodtv.ps1*' -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Remove-Item "$D\prodtv_off.txt" -ErrorAction SilentlyContinue
Start-Process powershell.exe -WindowStyle Hidden -ArgumentList '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "C:\drawbread_print\prodtv.ps1" -Delay 2 -Now'
Write-Host ('설치 완료: ' + $vbs + ' / 화면 ' + (([System.Windows.Forms.Screen]::AllScreens | ForEach-Object { $_.Bounds.Width.ToString() + 'x' + $_.Bounds.Height }) -join ', '))
Start-Sleep -Seconds 4
