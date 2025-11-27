# PowerShell helper para ejecutar Palíndromo.js sin compilar .exe
# Uso: ejecutar desde PowerShell en la carpeta del proyecto o doble-clic en el archivo

Set-Location -Path $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "No se encontró Node.js. Instala Node.js desde https://nodejs.org/ y vuelve a intentar."
    exit 1
}

Write-Host "Ejecutando Palíndromo.js con Node..." -ForegroundColor Cyan
node "${PSScriptRoot}\Palíndromo.js"

Write-Host "Ejecución finalizada. Pulsa Enter para cerrar..."
Read-Host | Out-Null
