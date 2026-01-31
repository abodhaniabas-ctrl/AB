@echo off
echo Initializing Git...
git init

REM Check if git user is configured
git config user.email >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo Git user identity is not set. Please provide your details.
    set /p uemail="Enter your email: "
    set /p uname="Enter your name: "
    call git config user.email "%%uemail%%"
    call git config user.name "%%uname%%"
)

REM Ensure .gitignore exists to avoid large uploads
if not exist .gitignore (
    echo Creating .gitignore...
    echo node_modules/ > .gitignore
    echo .env >> .gitignore
    echo dist/ >> .gitignore
)

REM Add and commit
echo Adding files...
git add .
git commit -m "Initial commit"

REM Rename branch
git branch -M main

REM Handle remote origin
echo.
echo Please copy the repository URL from GitHub (e.g., https://github.com/username/repo.git)
set /p remote_url="Enter your GitHub repository URL: "

REM Remove origin if it exists to avoid errors on rerun
git remote remove origin >nul 2>&1
git remote add origin %remote_url%

echo Pushing to GitHub...
git push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo Error: Failed to push to GitHub.
    echo Please make sure the repository URL is correct and you have internet access.
) else (
    echo.
    echo Done! Successfully pushed to GitHub.
)

pause
