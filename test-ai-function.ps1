# Test AI Function Directly
# This script calls the ai-chat-response function to see what error it returns

$projectRef = Get-Content "supabase\.temp\project-ref" -Raw
$projectRef = $projectRef.Trim()

Write-Host "Testing AI Function..." -ForegroundColor Cyan
Write-Host "Project: $projectRef" -ForegroundColor Gray
Write-Host ""

# Get anon key from .env
$envContent = Get-Content ".env" -Raw
if ($envContent -match 'VITE_SUPABASE_ANON_KEY=(.+)') {
    $anonKey = $matches[1].Trim()
} else {
    Write-Host "Error: Could not find VITE_SUPABASE_ANON_KEY in .env" -ForegroundColor Red
    exit 1
}

$url = "https://$projectRef.supabase.co/functions/v1/ai-chat-response"

$body = @{
    message = "ನಮಸ್ಕಾರ"
    customerLanguage = "Kannada"
    businessId = "YOUR_BUSINESS_ID"  # Replace with actual business ID
    conversationId = "test-conversation-id"
} | ConvertTo-Json

Write-Host "Calling: $url" -ForegroundColor Yellow
Write-Host "Body: $body" -ForegroundColor Gray
Write-Host ""

try {
    $response = Invoke-WebRequest -Uri $url `
        -Method POST `
        -Headers @{
            "Content-Type" = "application/json"
            "Authorization" = "Bearer $anonKey"
            "apikey" = $anonKey
        } `
        -Body $body `
        -UseBasicParsing

    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Green
    Write-Host $response.Content -ForegroundColor White
} catch {
    Write-Host "❌ Error!" -ForegroundColor Red
    Write-Host "Status: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response Body:" -ForegroundColor Red
        Write-Host $responseBody -ForegroundColor White
    }
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Check the error message above" -ForegroundColor White
Write-Host "2. Go to Supabase Dashboard → Edge Functions → ai-chat-response → Logs" -ForegroundColor White
Write-Host "3. Look for the error in the logs" -ForegroundColor White
