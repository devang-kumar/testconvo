# WhatsApp Chatbot Test Script for Windows PowerShell
# This script helps diagnose WhatsApp integration issues

Write-Host "🔍 WhatsApp Chatbot Diagnostic Tool" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

function Print-Success {
    param($message)
    Write-Host "✓ $message" -ForegroundColor Green
}

function Print-Error {
    param($message)
    Write-Host "✗ $message" -ForegroundColor Red
}

function Print-Warning {
    param($message)
    Write-Host "⚠ $message" -ForegroundColor Yellow
}

function Print-Info {
    param($message)
    Write-Host "ℹ $message" -ForegroundColor Cyan
}

# Check if .env exists
if (-not (Test-Path .env)) {
    Print-Error ".env file not found!"
    Print-Info "Please create .env file with your Supabase credentials"
    exit 1
}

Print-Success ".env file found"

# Load environment variables
Get-Content .env | ForEach-Object {
    if ($_ -match '^([^#][^=]+)=(.*)$') {
        $key = $matches[1].Trim()
        $value = $matches[2].Trim()
        Set-Variable -Name $key -Value $value -Scope Global
    }
}

if (-not $VITE_SUPABASE_URL) {
    Print-Error "VITE_SUPABASE_URL not set in .env"
    exit 1
}

Print-Success "Supabase URL: $VITE_SUPABASE_URL"

# Extract project ref from URL
$PROJECT_REF = $VITE_SUPABASE_URL -replace 'https://', '' -replace '.supabase.co', ''
Print-Info "Project Ref: $PROJECT_REF"

Write-Host ""
Write-Host "📋 Running Diagnostics..." -ForegroundColor Cyan
Write-Host ""

# Test 1: Check if Edge Functions are deployed
Write-Host "1️⃣  Checking Edge Functions..."
$FUNCTIONS = npx supabase functions list 2>&1 | Out-String

if ($FUNCTIONS -match "twilio-whatsapp-webhook") {
    Print-Success "twilio-whatsapp-webhook is deployed"
} else {
    Print-Error "twilio-whatsapp-webhook NOT deployed"
    Print-Info "Run: npx supabase functions deploy twilio-whatsapp-webhook"
}

if ($FUNCTIONS -match "ai-chat-response") {
    Print-Success "ai-chat-response is deployed"
} else {
    Print-Error "ai-chat-response NOT deployed"
    Print-Info "Run: npx supabase functions deploy ai-chat-response"
}

if ($FUNCTIONS -match "translate-message") {
    Print-Success "translate-message is deployed"
} else {
    Print-Error "translate-message NOT deployed"
    Print-Info "Run: npx supabase functions deploy translate-message"
}

Write-Host ""

# Test 2: Check database schema
Write-Host "2️⃣  Checking Database Schema..."

$SCHEMA_CHECK = npx supabase db query "SELECT column_name FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'business_id';" 2>&1 | Out-String

if ($SCHEMA_CHECK -match "business_id") {
    Print-Success "customers.business_id column exists"
} else {
    Print-Error "customers.business_id column MISSING"
    Print-Info "Run: npx supabase db push"
}

Write-Host ""

# Test 3: Check business configuration
Write-Host "3️⃣  Checking Business Configuration..."
Print-Info "Run this query in Supabase SQL Editor:"
Write-Host ""
Write-Host "SELECT "
Write-Host "  name,"
Write-Host "  whatsapp_provider,"
Write-Host "  twilio_whatsapp_number,"
Write-Host "  CASE WHEN twilio_account_sid IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as twilio_sid,"
Write-Host "  CASE WHEN twilio_auth_token IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as twilio_token,"
Write-Host "  CASE WHEN openrouter_api_key IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as ai_key"
Write-Host "FROM businesses"
Write-Host "WHERE user_id = auth.uid();"
Write-Host ""

# Test 4: Show webhook URL
Write-Host "4️⃣  Webhook Configuration..."
$WEBHOOK_URL = "https://$PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook"
Print-Info "Your Webhook URL:"
Write-Host ""
Write-Host "  $WEBHOOK_URL"
Write-Host ""
Print-Info "Configure this in Twilio Console:"
Write-Host "  1. Go to: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox"
Write-Host "  2. Set 'WHEN A MESSAGE COMES IN' to the URL above"
Write-Host "  3. Method: POST"
Write-Host "  4. Save"
Write-Host ""

# Test 5: Test webhook endpoint
Write-Host "5️⃣  Testing Webhook Endpoint..."
Print-Info "Sending test request to webhook..."

try {
    $body = "MessageSid=TEST123&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Test"
    $response = Invoke-WebRequest -Uri $WEBHOOK_URL -Method POST -ContentType "application/x-www-form-urlencoded" -Body $body -UseBasicParsing
    
    if ($response.StatusCode -eq 200) {
        Print-Success "Webhook endpoint is accessible (HTTP 200)"
    } else {
        Print-Warning "Webhook returned HTTP $($response.StatusCode)"
    }
} catch {
    Print-Warning "Could not reach webhook endpoint"
    Print-Info "This might be OK if business is not configured yet"
}

Write-Host ""

# Test 6: Check recent logs
Write-Host "6️⃣  Recent Edge Function Logs..."
Print-Info "Fetching last 5 log entries..."
Write-Host ""
try {
    npx supabase functions logs twilio-whatsapp-webhook --limit 5
} catch {
    Print-Warning "Could not fetch logs"
}

Write-Host ""
Write-Host "====================================" -ForegroundColor Cyan
Write-Host "📊 Diagnostic Summary" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""
Print-Info "Next Steps:"
Write-Host ""
Write-Host "1. Verify all Edge Functions are deployed"
Write-Host "2. Configure Twilio credentials in Dashboard → Settings"
Write-Host "3. Configure OpenRouter API key in Dashboard → Settings"
Write-Host "4. Set webhook URL in Twilio Console"
Write-Host "5. Send test WhatsApp message"
Write-Host "6. Check logs: npx supabase functions logs twilio-whatsapp-webhook --follow"
Write-Host ""
Print-Info "For detailed debugging, see: WHATSAPP_DEBUGGING_GUIDE.md"
Write-Host ""
