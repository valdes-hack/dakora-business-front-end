# Script pour retirer AdminLayout de toutes les pages admin
# Usage: .\remove-admin-layout.ps1

$files = @(
    "src\pages\admin\Products.jsx",
    "src\pages\admin\Orders.jsx",
    "src\pages\admin\CollectionsAdmin.jsx",
    "src\pages\admin\Categories.jsx",
    "src\pages\admin\Users.jsx",
    "src\pages\admin\Suppliers.jsx",
    "src\pages\admin\StockSupply.jsx",
    "src\pages\admin\Settings.jsx",
    "src\pages\admin\AboutAdmin.jsx",
    "src\pages\admin\Promotions.jsx",
    "src\pages\admin\HistoryPage.jsx",
    "src\pages\admin\StatsPage.jsx"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Traitement de $file..." -ForegroundColor Yellow
        
        $content = Get-Content $file -Raw
        
        # Retirer l'import AdminLayout
        $content = $content -replace "import AdminLayout from '../../components/admin/AdminLayout';`r?`n", ""
        
        # Retirer les balises <AdminLayout ...> et </AdminLayout>
        # Pattern 1: <AdminLayout theme={theme} filters={null}>
        $content = $content -replace "<AdminLayout[^>]*>", ""
        $content = $content -replace "</AdminLayout>", ""
        
        # Sauvegarder
        $content | Set-Content $file -NoNewline
        
        Write-Host "✓ $file modifié" -ForegroundColor Green
    } else {
        Write-Host "✗ $file introuvable" -ForegroundColor Red
    }
}

Write-Host "`n✅ Modification terminée ! Vérifiez les fichiers manuellement." -ForegroundColor Cyan
