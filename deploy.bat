@echo off
echo ========================================================
echo   Alawi GAT - Production Deployment to Vercel
echo ========================================================
echo.
echo Checking Vercel CLI...
npx vercel --version
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Vercel CLI could not be loaded. Please ensure Node.js is installed.
    pause
    exit /b 1
)
echo.
echo Deploying AlawiGAT to Vercel Production (--prod)...
echo.
call npx vercel --prod
echo.
if %ERRORLEVEL% EQU 0 (
    echo ========================================================
    echo   Deployment Succeeded!
    echo   You can now attach your custom domain in the
    echo   Vercel Dashboard under Settings -> Domains.
    echo ========================================================
) else (
    echo [ERROR] Deployment failed. Check the output above.
)
pause
