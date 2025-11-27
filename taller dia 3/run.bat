@echo off
chcp 65001 >nul
REM Cambia al directorio del script y ejecuta con Node.js
cd /d "%~dp0"
node "%~dp0areas.js"



pause >nulecho Pulsa una tecla para cerrar...necho.