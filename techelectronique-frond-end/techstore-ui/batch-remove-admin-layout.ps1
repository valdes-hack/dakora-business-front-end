# Script PowerShell pour retirer AdminLayout de tous les fichiers admin

$files = @(
    "src/pages/admin/AboutAdmin.jsx",
    "src/pages/admin/CollectionsAdmin.jsx",
    "src/pages/admin/Categories.jsx",
    "src/pages/admin/HistoryPage.jsx",
    "src/pages/admin/Orders.jsx",
    "src/pages/admin/Promotions.jsx",
    "src/pages/admin/Settings.jsx",
    "src/pages/admin/Users.jsx",
    "src/pages/admin/Suppliers.jsx",
    "src/pages/admin/StatsPage.jsx",
    "src/pages/admin/StockSupply.jsx"
)

foreach ($file in $files) {
    Write-Host "Processing: $file" -ForegroundColor Cyan
    
    if (Test-Path $file) {
        $content = Get-Content $file -Raw
        
        # Supprimer import AdminLayout
        $content = $content -replace "import\s+AdminLayout\s+from\s+['\x60\x22].*AdminLayout['\x60\x22];?\s*\r?\n", ""
        
        # Supprimer balises AdminLayout
        $content = $content -replace "<AdminLayout\s*>", ""
        $content = $content -replace "</AdminLayout\s*>", ""
        
        # Sauvegarder
        $content | Set-Content $file -NoNewline
        
        Write-Host "Done: $file" -ForegroundColor Green
    } else {
        Write-Host "File not found: $file" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "All files processed!" -ForegroundColor Yellow
