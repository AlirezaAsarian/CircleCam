@echo off
setlocal
set "DATA=%~dp0data"
if not exist "%DATA%" (
  echo No CircleCam data folder found.
  pause
  exit /b 0
)
echo This will permanently delete CircleCam settings, cache, logs and temporary data:
echo "%DATA%"
choice /M "Continue"
if errorlevel 2 exit /b 0
rmdir /s /q "%DATA%"
echo CircleCam portable data removed.
pause
