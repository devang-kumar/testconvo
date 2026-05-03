#!/usr/bin/env pwsh
# WhatsApp Integration Diagnostic Script
# Run this to diagnose WhatsApp chatbot issues

Write-Host "🔍 ConvoiQ WhatsApp Diagnostic Tool" -ForegroundColor Cyan
Write-Host "====================================`n" -ForegroundColor Cyan

$hasErrors = $false

# ── Step 1: Check if Supabase CLI is available ──────────────────────────────
Write-Host "1️⃣  Checking Supabase CLI..." -ForegroundColor Yellow
try {
    $supabaseVersion = npx supabase --version 2>&1
    Write-Host "   ✓ Supabase CLI found: $supabaseVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Supabase CLI not found" -ForegroundColor Red
    $hasErrors = $true
}

# ── Step 2: Check Project Reference ─────────────────────────────────────────
Write-Host "`n2️⃣  Checking Project Reference..." -ForegroundColor Yellow
$projectRefPath = "ConvoiQ-main\supabase\.temp\project-ref"
if (Test-Path $projectRefPath) {
    $projectRef = Get-Content $projectRefPath -Raw
    $projectRef = $projectRef.Trim()
    Write-Host "   ✓ Project Ref: $projectRef" -ForegroundColor Green
    $webhookUrl = "https://$projectRef.supabase.co/functions/v1/twilio-whatsapp-webhook"
    Write-Host "   ✓ Webhook URL: $webhookUrl" -ForegroundColor Green
} else {
    Write-Host "   ✗ Project reference not found" -ForegroundColor Red
    Write-Host "   → Run: npx supabase link" -ForegroundColor Yellow
    $hasErrors = $true
    $webhookUrl = "https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook"
}

# ── Step 3: Check Edge Functions Deployment ─────────────────────────────────
Write-Host "`n3️⃣  Checking Edge Functions..." -ForegroundColor Yellow
try {
    $functions = npx supabase functions list 2>&1 | Out-String
    
    $requiredFunctions = @(
        "twilio-whatsapp-webhook",
        "ai-chat-response",
        "translate-message"
    )
    
    $allDeployed = $true
    foreach ($func in $requiredFunctions) {
        if ($functions -match $func) {
            Write-Host "   ✓ $func deployed" -ForegroundColor Green
        } else {
            Write-Host "   ✗ $func NOT deployed" -ForegroundColor Red
            $allDeployed = $false
            $hasErrors = $true
        }
    }
    
    if (-not $allDeployed) {
        Write-Host "`n   → Deploy missing functions:" -ForegroundColor Yellow
        Write-Host "     npx supabase functions deploy twilio-whatsapp-webhook" -ForegroundColor Cyan
        Write-Host "     npx supabase functions deploy ai-chat-response" -ForegroundColor Cyan
        Write-Host "     npx supabase functions deploy translate-message" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ✗ Failed to check functions" -ForegroundColor Red
    $hasErrors = $true
}

# ── Step 4: Check Database Configuration ────────────────────────────────────
Write-Host "`n4️⃣  Checking Database Configuration..." -ForegroundColor Yellow
Write-Host "   → Run this SQL in Supabase SQL Editor:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   SELECT " -ForegroundColor Cyan
Write-Host "     name," -ForegroundColor Cyan
Write-Host "     twilio_whatsapp_number," -ForegroundColor Cyan
Write-Host "     CASE WHEN twilio_account_sid IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as sid," -ForegroundColor Cyan
Write-Host "     CASE WHEN twilio_auth_token IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as token," -ForegroundColor Cyan
Write-Host "     CASE WHEN openrouter_api_key IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as ai_key" -ForegroundColor Cyan
Write-Host "   FROM businesses" -ForegroundColor Cyan
Write-Host "   WHERE user_id = auth.uid();" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Expected: All should show '✓ SET'" -ForegroundColor Gray

# ── Step 5: Twilio Webhook Configuration ────────────────────────────────────
Write-Host "`n5️⃣  Twilio Webhook Configuration" -ForegroundColor Yellow
Write-Host "   → Go to: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Configure 'WHEN A MESSAGE COMES IN':" -ForegroundColor White
Write-Host "   URL: $webhookUrl" -ForegroundColor Cyan
Write-Host "   Method: POST" -ForegroundColor Cyan
Write-Host ""

# ── Step 6: Test Webhook ────────────────────────────────────────────────────
Write-Host "6️⃣  Test Webhook" -ForegroundColor Yellow
Write-Host "   Option A: Send WhatsApp message to your Twilio number" -ForegroundColor White
Write-Host "   Option B: Test with cURL:" -ForegroundColor White
Write-Host ""
if ($projectRef) {
    Write-Host "   curl -X POST `"$webhookUrl`" \" -ForegroundColor Cyan
    Write-Host "     -H `"Content-Type: application/x-www-form-urlencoded`" \" -ForegroundColor Cyan
    Write-Host "     -d `"MessageSid=TEST&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Hello`"" -ForegroundColor Cyan
} else {
    Write-Host "   (Webhook URL not available - link project first)" -ForegroundColor Red
}
Write-Host ""

# ── Step 7: Watch Logs ──────────────────────────────────────────────────────
Write-Host "7️⃣  Watch Logs" -ForegroundColor Yellow
Write-Host "   Run this command to watch logs in real-time:" -ForegroundColor White
Write-Host "   npx supabase functions logs twilio-whatsapp-webhook --follow" -ForegroundColor Cyan
Write-Host ""

# ── Summary ─────────────────────────────────────────────────────────────────
Write-Host "`n" + "="*60 -ForegroundColor Cyan
Write-Host "📋 SUMMARY" -ForegroundColor Cyan
Write-Host "="*60 -ForegroundColor Cyan

if ($hasErrors) {
    Write-Host "`n⚠️  Issues Found - Follow the steps above to fix" -ForegroundColor Red
    Write-Host "`n📖 For detailed guide, see:" -ForegroundColor Yellow
    Write-Host "   - WHATSAPP_NO_LOGS_SOLUTION.md" -ForegroundColor Cyan
    Write-Host "   - QUICK_WHATSAPP_FIX.md" -ForegroundColor Cyan
    Write-Host "   - WHATSAPP_DEBUGGING_GUIDE.md" -ForegroundColor Cyan
} else {
    Write-Host "`n✅ All checks passed!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Yellow
    Write-Host "1. Configure webhook in Twilio Console (Step 5)" -ForegroundColor White
    Write-Host "2. Send test WhatsApp message" -ForegroundColor White
    Write-Host "3. Watch logs (Step 7)" -ForegroundColor White
}

Write-Host "`n" + "="*60 -ForegroundColor Cyan

# ── Quick Actions ───────────────────────────────────────────────────────────
Write-Host "`n🚀 QUICK ACTIONS" -ForegroundColor Cyan
Write-Host "="*60 -ForegroundColor Cyan
Write-Host ""
Write-Host "Deploy all functions:" -ForegroundColor Yellow
Write-Host "  npx supabase functions deploy twilio-whatsapp-webhook" -ForegroundColor Cyan
Write-Host "  npx supabase functions deploy ai-chat-response" -ForegroundColor Cyan
Write-Host "  npx supabase functions deploy translate-message" -ForegroundColor Cyan
Write-Host ""
Write-Host "Watch logs:" -ForegroundColor Yellow
Write-Host "  npx supabase functions logs twilio-whatsapp-webhook --follow" -ForegroundColor Cyan
Write-Host ""
Write-Host "Check recent logs:" -ForegroundColor Yellow
Write-Host "  npx supabase functions logs twilio-whatsapp-webhook --limit 50" -ForegroundColor Cyan
Write-Host ""

# ── Checklist ───────────────────────────────────────────────────────────────
Write-Host "✅ CHECKLIST" -ForegroundColor Cyan
Write-Host "="*60 -ForegroundColor Cyan
Write-Host "[ ] Edge Functions deployed" -ForegroundColor White
Write-Host "[ ] Webhook URL configured in Twilio Console" -ForegroundColor White
Write-Host "[ ] Method set to POST" -ForegroundColor White
Write-Host "[ ] Twilio credentials saved in Dashboard Settings" -ForegroundColor White
Write-Host "[ ] OpenRouter API key saved in Dashboard Settings" -ForegroundColor White
Write-Host "[ ] Twilio WhatsApp number configured (+14155238886)" -ForegroundColor White
Write-Host "[ ] Joined WhatsApp Sandbox (sent join code)" -ForegroundColor White
Write-Host "[ ] Test message sent" -ForegroundColor White
Write-Host "[ ] Logs appearing" -ForegroundColor White
Write-Host "[ ] AI reply received" -ForegroundColor White
Write-Host ""
