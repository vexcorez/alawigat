# AlawiGAT - Production Deployment PowerShell Script
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Alawi GAT - Production Deployment to Vercel" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

try {
    $version = npx vercel --version
    Write-Host "Vercel CLI detected: $version" -ForegroundColor DarkGray
} catch {
    Write-Host "[ERROR] Could not run Vercel CLI." -ForegroundColor Red
    exit 1
}

Write-Host "Deploying directly to Vercel Production (--prod)..." -ForegroundColor Yellow
npx vercel --prod

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] Deployed successfully to Vercel!" -ForegroundColor Green
    Write-Host "Go to https://vercel.com/dashboard to connect your domain under Settings -> Domains.`n" -ForegroundColor Cyan
} else {
    Write-Host "`n[ERROR] Deployment failed with exit code $LASTEXITCODE" -ForegroundColor Red
}
