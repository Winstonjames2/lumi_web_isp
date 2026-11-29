[CmdletBinding()]
param(
  [switch]$InstallOnly
)

$ErrorActionPreference = 'Stop'
$minimumNodeMajor = 22
$projectRoot = Split-Path -Parent $PSCommandPath
Set-Location -LiteralPath $projectRoot

function Update-SessionPath {
  $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
  $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
  $env:Path = @($env:Path, $machinePath, $userPath | Where-Object { $_ }) -join ';'
}

function Get-NodeExecutable {
  $command = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($command) { return $command.Source }

  $standardPath = Join-Path $env:ProgramFiles 'nodejs\node.exe'
  if (Test-Path -LiteralPath $standardPath) { return $standardPath }
  return $null
}

function Get-NodeDetails {
  $nodePath = Get-NodeExecutable
  if (-not $nodePath) { return $null }

  $version = (& $nodePath --version).Trim()
  if ($version -notmatch '^v?(\d+)\.(\d+)\.(\d+)$') {
    throw "Could not read a semantic Node.js version from '$version'."
  }

  return [PSCustomObject]@{
    Path = $nodePath
    Version = $version
    Major = [int]$Matches[1]
  }
}

function Install-Node22 {
  Write-Host "Installing Node.js $minimumNodeMajor LTS. Windows may ask for administrator approval." -ForegroundColor Yellow
  $winget = Get-Command winget.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($winget) {
    & $winget.Source install --id OpenJS.NodeJS.22 --exact --source winget --silent `
      --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) { throw 'Windows Package Manager could not install Node.js 22.' }
    return
  }

  # Fallback for PCs without Windows Package Manager. The checksum comes from Node.js itself.
  $architecture = if ([Environment]::Is64BitOperatingSystem) { 'x64' } else { 'x86' }
  if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { $architecture = 'arm64' }
  if ($architecture -eq 'x86') { throw 'This launcher supports 64-bit Windows only. Install Node.js 22 manually from https://nodejs.org/.' }

  $releaseUrl = 'https://nodejs.org/dist/latest-v22.x'
  Write-Host 'Windows Package Manager was not found. Downloading the official Node.js installer instead.' -ForegroundColor Yellow
  $checksumText = (Invoke-WebRequest -Uri "$releaseUrl/SHASUMS256.txt" -UseBasicParsing).Content
  $pattern = '^(?<hash>[A-Fa-f0-9]{64})\s+\*?(?<file>node-v22\.\d+\.\d+-' + $architecture + '\.msi)$'
  $checksumLine = $checksumText -split "`r?`n" | Where-Object { $_ -match $pattern } | Select-Object -First 1
  if (-not $checksumLine -or $checksumLine -notmatch $pattern) {
    throw "Could not find the current Node.js 22 $architecture installer checksum."
  }

  $installerName = $Matches.file
  $expectedHash = $Matches.hash.ToUpperInvariant()
  $installerPath = Join-Path ([System.IO.Path]::GetTempPath()) $installerName
  try {
    Invoke-WebRequest -Uri "$releaseUrl/$installerName" -OutFile $installerPath -UseBasicParsing
    $actualHash = (Get-FileHash -LiteralPath $installerPath -Algorithm SHA256).Hash.ToUpperInvariant()
    if ($actualHash -ne $expectedHash) { throw 'The downloaded Node.js installer did not match its published SHA-256 checksum.' }

    $process = Start-Process -FilePath 'msiexec.exe' -ArgumentList "/i `"$installerPath`" /passive /norestart" -Wait -PassThru
    if ($process.ExitCode -ne 0) { throw "Node.js installer failed with exit code $($process.ExitCode)." }
  } finally {
    if (Test-Path -LiteralPath $installerPath) { Remove-Item -LiteralPath $installerPath -Force }
  }
}

function Get-NpmExecutable([string]$nodePath) {
  $nextToNode = Join-Path (Split-Path -Parent $nodePath) 'npm.cmd'
  if (Test-Path -LiteralPath $nextToNode) { return $nextToNode }
  $command = Get-Command npm.cmd -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($command) { return $command.Source }
  throw 'npm was not found alongside Node.js. Reinstall Node.js 22 LTS and run this script again.'
}

function Ensure-EnvironmentFile {
  $environmentFile = Join-Path $projectRoot '.env'
  if (Test-Path -LiteralPath $environmentFile) { return }

  $exampleFile = Join-Path $projectRoot '.env.example'
  if (-not (Test-Path -LiteralPath $exampleFile)) { throw '.env.example is missing.' }

  Write-Host "No .env file was found. Enter your Supabase project values to create one." -ForegroundColor Yellow
  $supabaseUrl = Read-Host 'Supabase project URL (for example, https://abc.supabase.co; leave blank to configure manually)'
  if ([string]::IsNullOrWhiteSpace($supabaseUrl)) {
    Copy-Item -LiteralPath $exampleFile -Destination $environmentFile
    Write-Host 'Created .env from .env.example. Set the Supabase URL and publishable key, then run this script again.' -ForegroundColor Yellow
    return $false
  }

  $publishableKey = Read-Host 'Supabase publishable key'
  if ([string]::IsNullOrWhiteSpace($publishableKey)) {
    Copy-Item -LiteralPath $exampleFile -Destination $environmentFile
    Write-Host 'Created .env from .env.example. Set the publishable key, then run this script again.' -ForegroundColor Yellow
    return $false
  }

  @(
    'LUMI_SITE_URL=http://localhost:3001'
    "NEXT_PUBLIC_SUPABASE_URL=$($supabaseUrl.Trim())"
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$($publishableKey.Trim())"
  ) | Set-Content -LiteralPath $environmentFile -Encoding utf8
  Write-Host 'Created .env.' -ForegroundColor Green
  return $true
}

Write-Host 'Lumi Compass setup' -ForegroundColor Cyan
$node = Get-NodeDetails
if (-not $node -or $node.Major -lt $minimumNodeMajor) {
  if ($node) {
    Write-Host "Node.js $($node.Version) is below the required major version $minimumNodeMajor." -ForegroundColor Yellow
  } else {
    Write-Host 'Node.js was not found.' -ForegroundColor Yellow
  }
  Install-Node22
  Update-SessionPath
  $node = Get-NodeDetails
}

if (-not $node -or $node.Major -lt $minimumNodeMajor) {
  throw "Node.js $minimumNodeMajor or newer is required. Close and reopen PowerShell, then run this script again."
}

Write-Host "Using Node.js $($node.Version) at $($node.Path)" -ForegroundColor Green
$npm = Get-NpmExecutable $node.Path
Write-Host 'Installing the exact dependencies from package-lock.json...' -ForegroundColor Cyan
& $npm ci
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }

if ($InstallOnly) {
  Write-Host 'Dependencies installed. Skipping environment setup and server start because -InstallOnly was specified.' -ForegroundColor Green
  exit 0
}

if (-not (Ensure-EnvironmentFile)) { exit 0 }

Write-Host 'Starting the development server at http://localhost:3001' -ForegroundColor Green
Write-Host 'Press Ctrl+C in this window to stop it.' -ForegroundColor DarkGray
& $npm run dev
exit $LASTEXITCODE
