# FEAT-004 dev smoke: boots next dev briefly, probes admin auth/upload
# behavior, prints results and tears the server down. Not part of the build
# gate; safe to delete after the feature lands.
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$env:DATABASE_URL = $null
$env:CLOUDINARY_CLOUD_NAME = $null
$env:CLOUDINARY_API_KEY = $null
$env:CLOUDINARY_API_SECRET = $null

$npmCmd = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source
if (-not $npmCmd) { $npmCmd = "npm" }
$proc = Start-Process -FilePath $npmCmd -ArgumentList @("run", "dev") -WorkingDirectory $root -PassThru -WindowStyle Hidden

$ProgressPreference = "SilentlyContinue"

$ready = $false
for ($i = 0; $i -lt 90; $i++) {
  Start-Sleep -Seconds 1
  try {
    $probe = Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing -TimeoutSec 5
    if ($probe.StatusCode -eq 200) { $ready = $true; break }
  } catch { }
}

if (-not $ready) {
  Write-Output "dev server did not become ready"
} else {
  Write-Output "home 200: OK"

  function Get-Status($path) {
    try {
      $res = Invoke-WebRequest -Uri "http://localhost:3000$path" -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 15
      return "$($res.StatusCode)"
    } catch {
      $resp = $_.Exception.Response
      if ($resp) { return "$([int]$resp.StatusCode)" }
      return "ERR"
    }
  }

  function Get-RedirectLocation($path) {
    try {
      Invoke-WebRequest -Uri "http://localhost:3000$path" -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 15 | Out-Null
    } catch {
      $resp = $_.Exception.Response
      if ($resp) { return "$($resp.Headers.Location)" }
    }
    return ""
  }

  function Get-Body($path) {
    try {
      $res = Invoke-WebRequest -Uri "http://localhost:3000$path" -UseBasicParsing -MaximumRedirection 5 -TimeoutSec 15
      return [System.Text.Encoding]::UTF8.GetString($res.RawContentStream.ToArray())
    } catch { return "" }
  }

  Write-Output ("GET /admin status: " + (Get-Status "/admin"))
  Write-Output ("GET /admin redirect location: " + (Get-RedirectLocation "/admin"))
  Write-Output ("GET /mr/admin status: " + (Get-Status "/mr/admin"))
  Write-Output ("GET /mr/admin redirect location: " + (Get-RedirectLocation "/mr/admin"))
  Write-Output ("GET /admin/login status: " + (Get-Status "/admin/login"))

  $loginBody = Get-Body "/admin/login"
  Write-Output ("en login page contains sign-in heading: " + $loginBody.Contains("Admin Sign In"))

  $mrBody = Get-Body "/mr/admin/login"
  $marathiHeading = -join @([char]0x092A, [char]0x094D, [char]0x0930, [char]0x0936, [char]0x093E, [char]0x0938, [char]0x0915)
  Write-Output ("mr login page contains Marathi heading: " + $mrBody.Contains($marathiHeading))

  try {
    Invoke-RestMethod -Uri "http://localhost:3000/api/admin/upload" -Method Post -TimeoutSec 15 | Out-Null
    Write-Output "upload unauthenticated: unexpected 2xx"
  } catch {
    $code = ""
    if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }
    Write-Output ("upload unauthenticated status: " + $code)
  }

  try {
    $oversize = "x" * (11 * 1024 * 1024)
    Invoke-RestMethod -Uri "http://localhost:3000/api/admin/upload" -Method Post -Body $oversize -TimeoutSec 15 | Out-Null
    Write-Output "oversized upload: unexpected 2xx"
  } catch {
    $code = ""
    if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }
    Write-Output ("oversized upload status: " + $code)
  }
}

taskkill /PID $proc.Id /T /F | Out-Null
Write-Output "smoke complete"
