# Civi AI end-to-end smoke: boots a temporary dev server on an isolated port,
# verifies the admin auth gate and a real Groq-backed chat + describe round
# trip, prints results and tears the server down. Not part of the build gate.
#
# Usage:
#   .\scripts\smoke-ai.ps1
#   .\scripts\smoke-ai.ps1 -AdminUser sushant -AdminPass 'Sushant@2025' -Port 3010
param(
  [string]$AdminUser = "sushant",
  [string]$AdminPass = "Sushant@2025",
  [int]$Port = 3010
)
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$base = "http://localhost:$Port"

$npx = (Get-Command npx.cmd -ErrorAction SilentlyContinue).Source
if (-not $npx) { $npx = (Get-Command npx -ErrorAction SilentlyContinue).Source }
if (-not $npx) { Write-Output "npx not found - aborting"; exit 1 }

$hasKey = Select-String -Path .env -Pattern '^\s*GRO[QK]_API_KEY\s*=\s*\S' -ErrorAction SilentlyContinue
$proc = Start-Process -FilePath $npx -ArgumentList @("next", "dev", "-p", "$Port", "--turbopack") -WorkingDirectory $root -PassThru -WindowStyle Hidden
$ProgressPreference = "SilentlyContinue"
try {
  $ready = $false
  for ($i = 0; $i -lt 120; $i++) {
    Start-Sleep -Seconds 1
    if ($proc.HasExited) { Write-Output "dev server exited early"; break }
    try {
      $null = Invoke-WebRequest -Uri "$base/api/admin/login" -Method Post -Body '{}' -ContentType 'application/json' -UseBasicParsing -TimeoutSec 5
      $ready = $true; break
    } catch {
      if ($_.Exception.Response) { $ready = $true; break }
    }
  }
  if (-not $ready) { Write-Output "FAIL: dev server did not become ready"; exit 1 }
  Write-Output "server ready on port $Port"

  function Read-Body($res) {
    $s = [string]$res.reply
    if (-not $s) { return "" }
    return $s.Substring(0, [Math]::Min(120, $s.Length))
  }

  # 1) AI route must be admin-gated
  try {
    $null = Invoke-WebRequest -Uri "$base/api/admin/ai" -Method Post -ContentType 'application/json' -Body '{"mode":"chat","message":"hi"}' -UseBasicParsing -TimeoutSec 20
    Write-Output "FAIL: unauthenticated AI call returned 2xx"
  } catch {
    $code = [int]$_.Exception.Response.StatusCode
    if ($code -eq 401) { Write-Output "unauthenticated AI call -> 401: OK" }
    else { Write-Output "FAIL: unauthenticated AI call -> $code (expected 401)" }
  }

  if (-not $hasKey) {
    Write-Output "SKIP: no GROQ/GROK API key in .env - authenticated AI tests skipped"
    exit 0
  }

  # 2) login with real credentials
  $loginBody = @{ username = $AdminUser; password = $AdminPass } | ConvertTo-Json -Compress
  try {
    $login = Invoke-WebRequest -Uri "$base/api/admin/login" -Method Post -ContentType 'application/json' -Body $loginBody -UseBasicParsing -TimeoutSec 30 -SessionVariable webSession
    Write-Output "login -> $($login.StatusCode): OK"
  } catch {
    $code = [int]$_.Exception.Response.StatusCode
    Write-Output "FAIL: login -> $code - reseed admins first: node --env-file=.env scripts/seed-admins.mjs"
    exit 1
  }

  # 3) real chat round trip must return a non-empty reply
  $chatBody = @{ mode = "chat"; message = "Reply with the single word: HEALTHY"; messages = @() } | ConvertTo-Json -Compress
  $chat = Invoke-RestMethod -Uri "$base/api/admin/ai" -Method Post -ContentType 'application/json' -Body $chatBody -WebSession $webSession -TimeoutSec 90
  if ($chat.reply) { Write-Output ("chat reply non-empty: OK - " + (Read-Body $chat)) }
  else { Write-Output ("FAIL: chat returned error: " + $chat.error) }

  # 4) describe mode round trip
  $descBody = @{ mode = "describe"; title = "Road repair in Ward 13 Talegaon Dabhade" } | ConvertTo-Json -Compress
  $desc = Invoke-RestMethod -Uri "$base/api/admin/ai" -Method Post -ContentType 'application/json' -Body $descBody -WebSession $webSession -TimeoutSec 90
  if ($desc.reply) { Write-Output ("describe reply non-empty: OK - " + (Read-Body $desc)) }
  else { Write-Output ("FAIL: describe returned error: " + $desc.error) }
}
finally {
  if ($proc -and -not $proc.HasExited) { taskkill /PID $proc.Id /T /F | Out-Null }
}
Write-Output "smoke-ai complete"
