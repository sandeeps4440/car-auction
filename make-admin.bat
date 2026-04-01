@echo off
REM Windows script to make a user admin
REM Usage: make-admin.bat username

if "%1"=="" (
    echo Error: Usage: make-admin.bat username
    echo Example: make-admin.bat admin
    pause
    exit /b 1
)

cd /d %~dp0backend

echo Updating user '%1' to admin...
sqlite3 auction.db "UPDATE users SET is_admin = 1 WHERE username = '%1';"

if %errorlevel% equ 0 (
    echo ✓ User '%1' is now an admin!
) else (
    echo ✗ Error updating user. Make sure the username exists.
)

pause
