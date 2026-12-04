# Script pour retirer AdminLayout multi-lignes dans les fichiers restants

$files = @(
    "src/pages/admin/Products.jsx",
    "src/pages/admin/Orders.jsx",
    "src/pages/admin/Users.jsx",
    "src/pages/admin/Suppliers.jsx",
    "src/pages/admin/StockSupply.jsx",
    "src/pages/admin/StatsPage.jsx",
    "src/pages/admin/Promotions.jsx",
    "src/pages/admin/Settings.jsx",
    "src/pages/admin/HistoryPage.jsx"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Processing: $file" -ForegroundColor Cyan
        
        $content = Get-Content $file -Raw
        
        # Pattern pour matcher <AdminLayout ...> (multi-ligne) jusqu'à >
        # On remplace par juste <> (vide, sera nettoyé après)
        $content = $content -replace '(?s)<AdminLayout[^>]*>', ''
        
        # Supprimer </AdminLayout>
        $content = $content -replace '</AdminLayout\s*>', ''
        
        $content | Set-Content $file -NoNewline
        Write-Host "Done: $file" -ForegroundColor Green
    } else {
        Write-Host "Not found: $file" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "All files processed!" -ForegroundColor Yellow
