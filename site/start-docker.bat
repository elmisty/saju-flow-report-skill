@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-docker.ps1" -OpenBrowser
if errorlevel 1 pause
