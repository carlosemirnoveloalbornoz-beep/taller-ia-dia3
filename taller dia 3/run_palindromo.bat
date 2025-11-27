@echo off
chcp 65001 >nul
REM Ejecuta Palíndromo.js con Node.js desde la carpeta del script
cd /d "%~dp0"
node "%~dp0Palíndromo.js"



pause >nulecho Pulsa una tecla para cerrar...necho.