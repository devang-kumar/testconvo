# Test Instagram Webhook
# This script tests if the unipile-webhook is accessible and working

Write-Host "Testing Instagram Webhook..." -ForegroundColor Cyan
Write-Host ""

$webhookUrl = "https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/unipile-webhook"

# Test 1: Check if webhook is accessible
Write-Host "Test 1: Checking if webhook is accessible..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri $webhookUrl -Method POST -Headers @{
        "Content-Type" = "application/json"
    } -Body '{"test":"ping"}' -UseBasicParsing
    
    Write-Host "✅ Webhook is accessible!" -ForegroundColor Green
    Write-Host "Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response: $($response.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Webhook test failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "Test 2: Sending mock Instagram message..." -ForegroundColor Yellow

# Test 2: Send a mock Instagram message
$mockPayload = @{
    event = "MESSAGE.RECEIVED"
    account_type = "INSTAGRAM"
    account_id = "test_account_123"
    chat_id = "test_chat_456"
    message = @{
        text = "Hello from test script"
    }
    sender = @{
        attendee_provider_id = "test_user_789"
        attendee_name = "Test User"
    }
    is_sender = $false
    message_id = "test_msg_$(Get-Date -Format 'yyyyMMddHHmmss')"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri $webhookUrl -Method POST -Headers @{
        "Content-Type" = "application/json"
    } -Body $mockPayload -UseBasicParsing
    
    Write-Host "✅ Mock message sent successfully!" -ForegroundColor Green
    Write-Host "Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response: $($response.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Mock message failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Check Supabase function logs: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/functions" -ForegroundColor White
Write-Host "2. Run SQL queries from check_instagram_setup.sql" -ForegroundColor White
Write-Host "3. Check debug_logs table for the test payload" -ForegroundColor White
Write-Host "4. Verify unipile_instagram_account_id in businesses table" -ForegroundColor White
Write-Host ""
