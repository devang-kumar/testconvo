# ConvoiQ Secrets Setup Script for Windows
# This script helps you set up all required secrets in Supabase

Write-Host "🔐 ConvoiQ Secrets Setup" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This script will help you configure all required API keys and secrets." -ForegroundColor White
Write-Host "Press Ctrl+C at any time to cancel." -ForegroundColor Yellow
Write-Host ""

# Check if Supabase CLI is installed
$supabaseCli = Get-Command supabase -ErrorAction SilentlyContinue
if (-not $supabaseCli) {
    Write-Host "❌ Supabase CLI not found!" -ForegroundColor Red
    Write-Host "Install it with: npm install -g supabase" -ForegroundColor Yellow
    exit 1
}

# Check if project is linked
if (-not (Test-Path ".\.supabase\config.toml")) {
    Write-Host "❌ Project not linked to Supabase!" -ForegroundColor Red
    Write-Host "Run: npx supabase link --project-ref your-project-ref" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Ready to configure secrets" -ForegroundColor Green
Write-Host ""

# Function to set a secret
function Set-Secret {
    param (
        [string]$Name,
        [string]$Description,
        [bool]$Required = $true
    )
    
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
    Write-Host "Setting: $Name" -ForegroundColor Cyan
    Write-Host "$Description" -ForegroundColor White
    
    if (-not $Required) {
        Write-Host "(Optional - press Enter to skip)" -ForegroundColor Yellow
    }
    
    $value = Read-Host "Enter value"
    
    if ($value -eq "" -and -not $Required) {
        Write-Host "⏭️  Skipped" -ForegroundColor Yellow
        Write-Host ""
        return
    }
    
    if ($value -eq "" -and $Required) {
        Write-Host "❌ This secret is required!" -ForegroundColor Red
        Write-Host ""
        return
    }
    
    npx supabase secrets set "$Name=$value"
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ $Name set successfully" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to set $Name" -ForegroundColor Red
    }
    Write-Host ""
}

# Required Secrets
Write-Host "📋 REQUIRED SECRETS" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host ""

Set-Secret -Name "OPENROUTER_API_KEY" -Description "Get from: https://openrouter.ai/keys`nStarts with: sk-or-v1-" -Required $true

# Optional Secrets - Twilio
Write-Host ""
Write-Host "📋 TWILIO WHATSAPP (Optional)" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan
Write-Host ""
$useTwilio = Read-Host "Do you want to configure Twilio WhatsApp? (y/n)"

if ($useTwilio -eq "y" -or $useTwilio -eq "Y") {
    Set-Secret -Name "TWILIO_ACCOUNT_SID" -Description "Get from: https://www.twilio.com/console`nStarts with: AC" -Required $false
    Set-Secret -Name "TWILIO_AUTH_TOKEN" -Description "Your Twilio Auth Token (click 'Show' in console)" -Required $false
    Set-Secret -Name "TWILIO_WHATSAPP_NUMBER" -Description "Format: whatsapp:+14155238886" -Required $false
}

# Optional Secrets - Unipile
Write-Host ""
Write-Host "📋 UNIPILE (Optional)" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan
Write-Host ""
$useUnipile = Read-Host "Do you want to configure Unipile? (y/n)"

if ($useUnipile -eq "y" -or $useUnipile -eq "Y") {
    Set-Secret -Name "UNIPILE_API_KEY" -Description "Get from: https://app.unipile.com" -Required $false
    Set-Secret -Name "UNIPILE_DSN" -Description "Format: https://your-dsn.unipile.com" -Required $false
}

# Optional Secrets - Green-API
Write-Host ""
Write-Host "📋 GREEN-API (Optional)" -ForegroundColor Cyan
Write-Host "=======================" -ForegroundColor Cyan
Write-Host ""
$useGreenApi = Read-Host "Do you want to configure Green-API? (y/n)"

if ($useGreenApi -eq "y" -or $useGreenApi -eq "Y") {
    Set-Secret -Name "GREEN_API_URL" -Description "Default: https://api.green-api.com" -Required $false
}

# Summary
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "✅ Secrets configuration complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To view all secrets, run:" -ForegroundColor Cyan
Write-Host "npx supabase secrets list" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: .\deploy-supabase.ps1 to deploy Edge Functions" -ForegroundColor White
Write-Host "2. Deploy frontend to Vercel" -ForegroundColor White
Write-Host "3. Configure webhooks in your integration platforms" -ForegroundColor White
Write-Host ""
Write-Host "📚 See DEPLOYMENT_GUIDE.md for detailed instructions" -ForegroundColor Cyan
