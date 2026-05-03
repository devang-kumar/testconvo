# ConvoiQ Supabase Deployment Script for Windows
# This script automates the deployment of Edge Functions and database migrations

Write-Host "🚀 ConvoiQ Supabase Deployment Script" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check if Supabase CLI is installed
Write-Host "Checking for Supabase CLI..." -ForegroundColor Yellow
$supabaseCli = Get-Command supabase -ErrorAction SilentlyContinue
if (-not $supabaseCli) {
    Write-Host "❌ Supabase CLI not found!" -ForegroundColor Red
    Write-Host "Install it with: npm install -g supabase" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Supabase CLI found" -ForegroundColor Green
Write-Host ""

# Check if project is linked
Write-Host "Checking Supabase project link..." -ForegroundColor Yellow
if (-not (Test-Path ".\.supabase\config.toml")) {
    Write-Host "❌ Project not linked to Supabase!" -ForegroundColor Red
    Write-Host "Run: npx supabase link --project-ref your-project-ref" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Project is linked" -ForegroundColor Green
Write-Host ""

# Push database migrations
Write-Host "📊 Pushing database migrations..." -ForegroundColor Cyan
npx supabase db push
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Database migration failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Database migrations completed" -ForegroundColor Green
Write-Host ""

# Deploy Edge Functions
Write-Host "🔧 Deploying Edge Functions..." -ForegroundColor Cyan
Write-Host ""

$functions = @(
    "ai-chat-response",
    "translate-message",
    "twilio-whatsapp-webhook",
    "unipile-webhook",
    "green-api-webhook",
    "unipile-whatsapp-connect",
    "unipile-whatsapp-callback",
    "unipile-whatsapp-hosted-auth",
    "unipile-instagram-connect",
    "unipile-list-accounts",
    "green-api-setup"
)

$successCount = 0
$failCount = 0

foreach ($func in $functions) {
    Write-Host "Deploying $func..." -ForegroundColor Yellow
    npx supabase functions deploy $func --no-verify-jwt
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ $func deployed successfully" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host "  ❌ $func deployment failed" -ForegroundColor Red
        $failCount++
    }
    Write-Host ""
}

# Summary
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "📊 Deployment Summary" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "✅ Successful: $successCount" -ForegroundColor Green
Write-Host "❌ Failed: $failCount" -ForegroundColor Red
Write-Host ""

if ($failCount -eq 0) {
    Write-Host "🎉 All deployments completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Set your secrets with: npx supabase secrets set KEY=value" -ForegroundColor White
    Write-Host "2. Deploy your frontend to Vercel" -ForegroundColor White
    Write-Host "3. Configure webhooks in your integration platforms" -ForegroundColor White
} else {
    Write-Host "⚠️  Some deployments failed. Check the errors above." -ForegroundColor Yellow
    Write-Host "You can retry individual functions with:" -ForegroundColor White
    Write-Host "npx supabase functions deploy <function-name>" -ForegroundColor White
}

Write-Host ""
Write-Host "📚 For more help, see DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
