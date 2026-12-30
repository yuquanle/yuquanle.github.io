@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  python -X utf8 tools\preview.py --open
) else (
  py -3 -X utf8 tools\preview.py --open
)
if errorlevel 1 pause
