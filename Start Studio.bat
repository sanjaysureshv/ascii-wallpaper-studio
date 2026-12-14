@echo off
rem Double-click to open ASCII Wallpaper Studio in your browser. Close this window to stop it.
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python is not installed. Get it free from the Microsoft Store ^(search "Python"^), then run this again.
  pause
  exit /b 1
)
python serve.py --open
