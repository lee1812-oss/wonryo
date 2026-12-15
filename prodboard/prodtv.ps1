# 생산실 관제판 TV 표시 v002 (2026-12-15 조조, 이혜영 상무님 요청 「키오스크 모니터에도 띄워줘」)
# v003: TV로 옮긴 뒤 창을 최대화(화면 배율이 다른 모니터로 옮기면 오른쪽이 비던 문제).
# v002: 창 제목을 「…관제판 · 키오스크 2번 화면 tv=1」로 바꿈(「TV 표시」는 방송 도우미 tv_mirror가 자기 창으로 알아서 쓰면 안 됨).
#       평소엔 관제판을 방송 게시판 위에 두고, 방송 중(제목 「방송중」)과 끝난 뒤 3분은 관제판을 맨 뒤로 내려 방송 화면이 보이게 함.
# 키오스크 2번 화면(가로 TV)에 생산실 HACCP 관제판(보기 전용)을 띄워 둔다. 세로 생산일지 화면은 건드리지 않는다.
# - 로그인 뒤 5분 기다림(생산실 앱 자동 실행 field_app_start가 끝난 뒤), 그 뒤 2분마다 확인
# - 창이 없으면 화면을 20초 이상 안 만질 때만 새로 엶. 열고 나면 생산실 앱을 다시 맨 앞으로
# - 관제판 창이 앞(포커스)에 30초 넘게 있으면 생산실 앱으로 포커스를 돌려줌(터치 입력 우선)
# - 창 제목에 「tv=1」이 있어 세로 화면 지키기(portrait_keep)가 옮기지 않음
# 끄기: C:\drawbread_print\prodtv_off.txt 만들기 (있으면 창도 열지 않음)
param([int]$Delay = 300, [switch]$Now)
$ErrorActionPreference = 'SilentlyContinue'
$mx = New-Object System.Threading.Mutex($false, 'Global\DrawbreadProdTV')
if (-not $mx.WaitOne(0)) { exit }
$D = 'C:\drawbread_print'; $logf = "$D\prodtv.log"; $off = "$D\prodtv_off.txt"
$URL = 'https://lee1812-oss.github.io/wonryo/prodboard/?tv=1'
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
if (-not (Test-Path $chrome)) { $chrome = 'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe' }
Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices; using System.Collections.Generic;
public class PT {
  public delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EP f, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr h, uint c);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int hh, uint f);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, IntPtr p);
  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint a, uint b, bool f);
  [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, UIntPtr e);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct LII { public uint cb; public uint t; }
  [DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref LII p);
  public static double Idle() { LII l = new LII(); l.cb = 8; GetLastInputInfo(ref l); return unchecked((uint)Environment.TickCount - l.t) / 1000.0; }
  public static List<KeyValuePair<IntPtr,string>> Wins() {
    var r = new List<KeyValuePair<IntPtr,string>>();
    EnumWindows(delegate(IntPtr h, IntPtr l) {
      if (IsWindowVisible(h) && GetWindow(h, 4) == IntPtr.Zero) { var s = new StringBuilder(512); GetWindowText(h, s, 512); var c = new StringBuilder(64); GetClassName(h, c, 64); r.Add(new KeyValuePair<IntPtr,string>(h, c.ToString() + "|" + s.ToString())); }
      return true;
    }, IntPtr.Zero);
    return r;
  }
  public static void Activate(IntPtr h) {
    IntPtr fg = GetForegroundWindow(); if (fg == h) return;
    uint ft = GetWindowThreadProcessId(fg, IntPtr.Zero), me = GetCurrentThreadId();
    bool at = (ft != 0 && ft != me) && AttachThreadInput(me, ft, true);
    keybd_event(0x12, 0, 0, UIntPtr.Zero); keybd_event(0x12, 0, 2, UIntPtr.Zero);
    BringWindowToTop(h); SetForegroundWindow(h);
    if (at) AttachThreadInput(me, ft, false);
  }
}
"@
[PT]::SetProcessDPIAware() | Out-Null
Add-Type -AssemblyName System.Windows.Forms
function Log($t) { try { if ((Test-Path $logf) -and (Get-Item $logf).Length -gt 200KB) { Remove-Item $logf }; Add-Content $logf ((Get-Date -Format 'MM-dd HH:mm:ss') + ' ' + $t) -Encoding UTF8 } catch {} }
function TV { [System.Windows.Forms.Screen]::AllScreens | Where-Object { $_.Bounds.Width -gt $_.Bounds.Height } | Select-Object -First 1 }
function Find($pat) { foreach ($w in [PT]::Wins()) { $p = $w.Value.Split('|', 2); if ($p[0] -like 'Chrome_WidgetWin*' -and $p[1] -like $pat) { return $w.Key } }; return [IntPtr]::Zero }
function FindPB { Find '*관제판*tv=1*' }
function OldPB { Find '*관제판*TV 표시*' }
function Bcast { foreach ($w in [PT]::Wins()) { $p = $w.Value.Split('|', 2); if ($p[0] -like 'Chrome_WidgetWin*' -and $p[1] -match '방송중') { return $true } }; return $false }
function FindField { Find '빵을그리다 생산실*' }
function OnTV($h, $b) { $r = New-Object PT+RECT; [PT]::GetWindowRect($h, [ref]$r) | Out-Null; $cx = [int](($r.L + $r.R) / 2); $cy = [int](($r.T + $r.B) / 2); return ($cx -ge $b.X -and $cx -lt ($b.X + $b.Width) -and $cy -ge $b.Y -and $cy -lt ($b.Y + $b.Height)) }
function Place($h, $tv) { $b = $tv.Bounds; if ([PT]::IsIconic($h)) { [PT]::ShowWindow($h, 4) | Out-Null }; [PT]::SetWindowPos($h, [IntPtr]::Zero, $b.X, $b.Y, $b.Width, $b.Height, 0x14) | Out-Null; Start-Sleep -Milliseconds 400; [PT]::ShowWindow($h, 3) | Out-Null }
function FieldFront { $f = FindField; if ($f -ne [IntPtr]::Zero) { [PT]::Activate($f); Log '생산실 앱으로 포커스 돌려줌' } }

Log ('start v001 (기다림 ' + $Delay + '초)')
Start-Sleep -Seconds $Delay
$fgSince = $null; $bcEnd = [datetime]::MinValue; $zTop = $null
$o = OldPB; if ($o -ne [IntPtr]::Zero) { [PT]::PostMessage($o, 0x10, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null; Log '옛 제목 관제판 창 닫음(v001)'; Start-Sleep -Seconds 2 }
while ($true) {
  if (-not (Test-Path $off)) {
    $tv = TV
    if ($tv) {
      $h = FindPB
      if ($h -eq [IntPtr]::Zero) {
        if ($Now -or [PT]::Idle() -ge 20) {
          $b = $tv.Bounds
          Start-Process -FilePath $chrome -ArgumentList ('--profile-directory=Default --new-window --app=' + $URL + ' --window-position=' + $b.X + ',' + $b.Y + ' --window-size=' + $b.Width + ',' + $b.Height)
          Log ('관제판 열기 (TV ' + $b.Width + 'x' + $b.Height + ' @' + $b.X + ',' + $b.Y + ')')
          for ($i = 0; $i -lt 30 -and $h -eq [IntPtr]::Zero; $i++) { Start-Sleep -Seconds 1; $h = FindPB }
          if ($h -ne [IntPtr]::Zero) { Place $h $tv; Start-Sleep -Milliseconds 500; FieldFront } else { Log '경고: 관제판 창을 못 찾음' }
          $Now = $false
        }
      } elseif (-not (OnTV $h $tv.Bounds) -or [PT]::IsIconic($h)) { Place $h $tv; Log 'TV 화면으로 다시 맞춤'; Start-Sleep -Milliseconds 500; FieldFront }
      if ($h -ne [IntPtr]::Zero) {
        if (Bcast) { $bcEnd = Get-Date }
        $wantTop = ((Get-Date) - $bcEnd).TotalSeconds -gt 180
        if ($wantTop) { [PT]::SetWindowPos($h, [IntPtr](-1), 0, 0, 0, 0, 0x13) | Out-Null } else { [PT]::SetWindowPos($h, [IntPtr](-2), 0, 0, 0, 0, 0x13) | Out-Null; [PT]::SetWindowPos($h, [IntPtr]1, 0, 0, 0, 0, 0x13) | Out-Null }
        if ($zTop -ne $wantTop) { Log ($(if ($wantTop) { '관제판을 위로(평소)' } else { '방송 중/직후: 관제판을 뒤로' })); $zTop = $wantTop }
      }
      if ($h -ne [IntPtr]::Zero -and [PT]::GetForegroundWindow() -eq $h) {
        if (-not $fgSince) { $fgSince = Get-Date } elseif (((Get-Date) - $fgSince).TotalSeconds -ge 30 -and [PT]::Idle() -ge 30) { FieldFront; $fgSince = $null }
      } else { $fgSince = $null }
    }
  }
  Start-Sleep -Seconds 3
}
