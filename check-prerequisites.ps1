# ConvoiQ Prerequisites Checker for Windows
# This script checks if you have all required tools installed

Write-Host ""
Write-Host "ConvoiQ Prerequisites Checker" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    $nodeVersion = node --version
    Write-Host "  Node.js installed: $nodeVersion" -ForegroundColor Green
    
    # Check if version is 18+
    $versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($versionNumber -lt 18) {
        Write-Host "  Warning: Node.js 18+ recommended (you have $nodeVersion)" -ForegroundColor Yellow
        $allGood = $false
    }
} else {
    Write-Host "  Node.js not found!" -ForegroundColor Red
    Write-Host "  Download from: https://nodejs.org/" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
$npm = Get-Command npm -ErrorAction SilentlyContinue
if ($npm) {
    $npmVersion = npm --version
    Write-Host "  npm installed: v$npmVersion" -ForegroundColor Green
} else {
    Write-Host "  npm not found!" -ForegroundColor Red
    Write-Host "  npm comes with Node.js" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Check Git
Write-Host "Checking Git..." -ForegroundColor Yellow
$git = Get-Command git -ErrorAction SilentlyContinue
if ($git) {
    $gitVersion = git --version
    Write-Host "  Git installed: $gitVersion" -ForegroundColor Green
} else {
    Write-Host "  Git not found!" -ForegroundColor Red
    Write-Host "  Download from: https://git-scm.com/" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Check Supabase CLI
Write-Host "Checking Supabase CLI..." -ForegroundColor Yellow
$supabase = Get-Command supabase -ErrorAction SilentlyContinue
if ($supabase) {
    Write-Host "  Supabase CLI installed" -ForegroundColor Green
} else {
    Write-Host "  Supabase CLI not found" -ForegroundColor Yellow
    Write-Host "  Install with: npm install -g supabase" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Check if dependencies are installed
Write-Host "Checking project dependencies..." -ForegroundColor Yellow
if (Test-Path ".\node_modules") {
    Write-Host "  Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "  Dependencies not installed" -ForegroundColor Yellow
    Write-Host "  Run: npm install" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Check if .env exists
Write-Host "Checking environment configuration..." -ForegroundColor Yellow
if (Test-Path ".\.env") {
    Write-Host "  .env file exists" -ForegroundColor Green
} else {
    Write-Host "  .env file not found" -ForegroundColor Yellow
    Write-Host "  Run: cp .env.example .env" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Check if Supabase is linked
Write-Host "Checking Supabase project link..." -ForegroundColor Yellow
if (Test-Path ".\.supabase\config.toml") {
    Write-Host "  Supabase project linked" -ForegroundColor Green
} else {
    Write-Host "  Supabase project not linked" -ForegroundColor Yellow
    Write-Host "  Run: npx supabase link --project-ref your-project-ref" -ForegroundColor White
    $allGood = $false
}
Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor DarkGray
if ($allGood) {
    Write-Host "All prerequisites met!" -ForegroundColor Green
    Write-Host ""
    Write-Host "You are ready to deploy! Next steps:" -ForegroundColor Cyan
    Write-Host "1. Run: .\setup-secrets.ps1 to configure API keys" -ForegroundColor White
    Write-Host "2. Run: .\deploy-supabase.ps1 to deploy backend" -ForegroundColor White
    Write-Host "3. Deploy frontend to Vercel" -ForegroundColor White
} else {
    Write-Host "Some prerequisites are missing" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please install the missing items above, then run this script again." -ForegroundColor White
}
Write-Host ""
Write-Host "For detailed instructions, see DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
