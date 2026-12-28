@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (echo Drag index.html onto sign-content.cmd & pause & exit /b 1)
java ContentKey.java "%~f1"
if not errorlevel 1 echo Created %~f1.sig
pause
