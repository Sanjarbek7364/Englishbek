@echo off
setlocal
cd /d "%~dp0"
if not exist "%USERPROFILE%\.englishbek" mkdir "%USERPROFILE%\.englishbek"
if not exist "%USERPROFILE%\.englishbek\content.p12" (
 keytool -genkeypair -storetype PKCS12 -keystore "%USERPROFILE%\.englishbek\content.p12" -alias content -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Englishbek Content"
 if errorlevel 1 goto failed
)
java ContentKey.java export
if errorlevel 1 goto failed
echo Share ONLY content-public.der
pause
exit /b 0
:failed
echo Check JDK 17 and the password. No keys were overwritten.
pause
exit /b 1
