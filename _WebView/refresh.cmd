@echo off
rem Regenerates data.js for index.html. Double-click this after the framework changes.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0build-data.ps1"
pause
