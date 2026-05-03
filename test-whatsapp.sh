#!/bin/bash

# WhatsApp Chatbot Test Script
# This script helps diagnose WhatsApp integration issues

echo "🔍 WhatsApp Chatbot Diagnostic Tool"
echo "===================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo "ℹ $1"
}

# Check if .env exists
if [ ! -f .env ]; then
    print_error ".env file not found!"
    print_info "Please create .env file with your Supabase credentials"
    exit 1
fi

print_success ".env file found"

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

if [ -z "$VITE_SUPABASE_URL" ]; then
    print_error "VITE_SUPABASE_URL not set in .env"
    exit 1
fi

print_success "Supabase URL: $VITE_SUPABASE_URL"

# Extract project ref from URL
PROJECT_REF=$(echo $VITE_SUPABASE_URL | sed 's/https:\/\///' | sed 's/.supabase.co//')
print_info "Project Ref: $PROJECT_REF"

echo ""
echo "📋 Running Diagnostics..."
echo ""

# Test 1: Check if Edge Functions are deployed
echo "1️⃣  Checking Edge Functions..."
FUNCTIONS=$(npx supabase functions list 2>&1)

if echo "$FUNCTIONS" | grep -q "twilio-whatsapp-webhook"; then
    print_success "twilio-whatsapp-webhook is deployed"
else
    print_error "twilio-whatsapp-webhook NOT deployed"
    print_info "Run: npx supabase functions deploy twilio-whatsapp-webhook"
fi

if echo "$FUNCTIONS" | grep -q "ai-chat-response"; then
    print_success "ai-chat-response is deployed"
else
    print_error "ai-chat-response NOT deployed"
    print_info "Run: npx supabase functions deploy ai-chat-response"
fi

if echo "$FUNCTIONS" | grep -q "translate-message"; then
    print_success "translate-message is deployed"
else
    print_error "translate-message NOT deployed"
    print_info "Run: npx supabase functions deploy translate-message"
fi

echo ""

# Test 2: Check database schema
echo "2️⃣  Checking Database Schema..."

# Check if customers table has business_id
SCHEMA_CHECK=$(npx supabase db query "
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'customers' 
AND column_name = 'business_id';
" 2>&1)

if echo "$SCHEMA_CHECK" | grep -q "business_id"; then
    print_success "customers.business_id column exists"
else
    print_error "customers.business_id column MISSING"
    print_info "Run: npx supabase db push"
fi

echo ""

# Test 3: Check business configuration
echo "3️⃣  Checking Business Configuration..."
print_info "Run this query in Supabase SQL Editor:"
echo ""
echo "SELECT "
echo "  name,"
echo "  whatsapp_provider,"
echo "  twilio_whatsapp_number,"
echo "  CASE WHEN twilio_account_sid IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as twilio_sid,"
echo "  CASE WHEN twilio_auth_token IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as twilio_token,"
echo "  CASE WHEN openrouter_api_key IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as ai_key"
echo "FROM businesses"
echo "WHERE user_id = auth.uid();"
echo ""

# Test 4: Show webhook URL
echo "4️⃣  Webhook Configuration..."
WEBHOOK_URL="https://${PROJECT_REF}.supabase.co/functions/v1/twilio-whatsapp-webhook"
print_info "Your Webhook URL:"
echo ""
echo "  $WEBHOOK_URL"
echo ""
print_info "Configure this in Twilio Console:"
echo "  1. Go to: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox"
echo "  2. Set 'WHEN A MESSAGE COMES IN' to the URL above"
echo "  3. Method: POST"
echo "  4. Save"
echo ""

# Test 5: Test webhook endpoint
echo "5️⃣  Testing Webhook Endpoint..."
print_info "Sending test request to webhook..."

RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "MessageSid=TEST123&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Test" \
  2>&1)

if [ "$RESPONSE" = "200" ]; then
    print_success "Webhook endpoint is accessible (HTTP 200)"
else
    print_warning "Webhook returned HTTP $RESPONSE"
    print_info "This might be OK if business is not configured yet"
fi

echo ""

# Test 6: Check recent logs
echo "6️⃣  Recent Edge Function Logs..."
print_info "Fetching last 5 log entries..."
echo ""
npx supabase functions logs twilio-whatsapp-webhook --limit 5 2>&1 || print_warning "Could not fetch logs"

echo ""
echo "===================================="
echo "📊 Diagnostic Summary"
echo "===================================="
echo ""
print_info "Next Steps:"
echo ""
echo "1. Verify all Edge Functions are deployed"
echo "2. Configure Twilio credentials in Dashboard → Settings"
echo "3. Configure OpenRouter API key in Dashboard → Settings"
echo "4. Set webhook URL in Twilio Console"
echo "5. Send test WhatsApp message"
echo "6. Check logs: npx supabase functions logs twilio-whatsapp-webhook --follow"
echo ""
print_info "For detailed debugging, see: WHATSAPP_DEBUGGING_GUIDE.md"
echo ""
