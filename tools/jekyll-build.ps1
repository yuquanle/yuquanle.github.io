$ErrorActionPreference = "Stop"

$missing = @()
foreach ($commandName in @("ruby", "bundle")) {
    if (-not (Get-Command -Name $commandName -ErrorAction SilentlyContinue)) {
        $missing += $commandName
    }
}
if ($missing.Count -gt 0) {
    throw "Jekyll build requires Ruby and Bundler. Missing: $($missing -join ', ')"
}

$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot
try {
    bundle exec jekyll build --trace --destination _site
} finally {
    Pop-Location
}
