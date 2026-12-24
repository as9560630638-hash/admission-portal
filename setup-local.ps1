#Requires -RunAsAdministrator
<#
.SYNOPSIS
  One-shot local setup: copies PHP API to XAMPP, creates MySQL database,
  builds Next.js, and wires up http://admissions.local
.NOTES
  Run from an elevated PowerShell prompt:
    cd "C:\pb projects\admisision protal"
    .\setup-local.ps1
#>

$ErrorActionPreference = "Stop"

$PROJECT  = $PSScriptRoot
$XAMPP    = "C:\xampp"
$SITE     = "admissions.local"
$HTDOCS   = "$XAMPP\htdocs\admissions-portal"
$DB_NAME  = "admissions_portal"
$MYSQL    = "$XAMPP\mysql\bin\mysql.exe"
$VHOSTS   = "$XAMPP\apache\conf\extra\httpd-vhosts.conf"
$HTTPD    = "$XAMPP\apache\conf\httpd.conf"
$HOSTS    = "C:\Windows\System32\drivers\etc\hosts"

function Step($msg) { Write-Host "`n>> $msg" -ForegroundColor Cyan }
function OK($msg)   { Write-Host "   OK: $msg" -ForegroundColor Green }
function WARN($msg) { Write-Host "   WARN: $msg" -ForegroundColor Yellow }
function FAIL($msg) { Write-Host "   FAIL: $msg" -ForegroundColor Red; exit 1 }

# ── 1. Verify XAMPP ──────────────────────────────────────────────────────────
Step "Checking XAMPP"
if (-not (Test-Path $XAMPP)) { FAIL "XAMPP not found at C:\xampp. Install from https://apachefriends.org" }
OK "XAMPP found"

# ── 2. Create htdocs folder ──────────────────────────────────────────────────
Step "Creating htdocs folder"
New-Item -ItemType Directory -Force -Path $HTDOCS | Out-Null
OK $HTDOCS

# ── 3. Copy PHP API ──────────────────────────────────────────────────────────
Step "Copying PHP backend"
$apiDst = "$HTDOCS\api"
if (Test-Path $apiDst) { Remove-Item $apiDst -Recurse -Force }
Copy-Item "$PROJECT\php-backend\api" $apiDst -Recurse
Copy-Item "$PROJECT\php-backend\.htaccess" "$HTDOCS\.htaccess" -Force
OK "PHP files copied to $HTDOCS"

# ── 4. Apache VirtualHost ────────────────────────────────────────────────────
Step "Configuring Apache VirtualHost"

# Enable vhosts Include if commented out
$httpdContent = Get-Content $HTTPD -Raw
if ($httpdContent -match "# *Include conf/extra/httpd-vhosts.conf") {
    $httpdContent = $httpdContent -replace "# *(Include conf/extra/httpd-vhosts.conf)", '$1'
    Set-Content $HTTPD $httpdContent -Encoding UTF8
    OK "Enabled vhosts Include in httpd.conf"
}

$htdocsEsc = $HTDOCS -replace '\\', '/'
$vhostBlock = @"

# --- Admissions Portal (added by setup-local.ps1) ---
<VirtualHost *:80>
    DocumentRoot "$XAMPP/htdocs"
    ServerName localhost
</VirtualHost>

<VirtualHost *:80>
    ServerName $SITE
    DocumentRoot "$htdocsEsc"
    <Directory "$htdocsEsc">
        AllowOverride All
        Options -Indexes
        Require all granted
    </Directory>
</VirtualHost>
"@

$vhostsContent = if (Test-Path $VHOSTS) { Get-Content $VHOSTS -Raw } else { "" }
if ($vhostsContent -match [regex]::Escape($SITE)) {
    WARN "VirtualHost for $SITE already in $VHOSTS — skipping"
} else {
    Add-Content $VHOSTS $vhostBlock -Encoding UTF8
    OK "VirtualHost added"
}

# ── 5. Hosts file ────────────────────────────────────────────────────────────
Step "Updating hosts file"
$hostsContent = Get-Content $HOSTS -Raw
if ($hostsContent -match [regex]::Escape($SITE)) {
    WARN "Hosts entry already exists"
} else {
    "`n127.0.0.1    $SITE" | Add-Content $HOSTS -Encoding ASCII
    OK "Added: 127.0.0.1 $SITE"
}

# ── 6. MySQL database ────────────────────────────────────────────────────────
Step "Creating MySQL database"
if (-not (Test-Path $MYSQL)) { FAIL "MySQL not found at $MYSQL. Is XAMPP installed correctly?" }

# Check if MySQL is running
$mysqlRunning = & $MYSQL -u root -e "SELECT 1" 2>&1
if ($LASTEXITCODE -ne 0) {
    WARN "MySQL doesn't seem to be running. Start XAMPP Control Panel and start MySQL, then re-run."
    WARN "Or run: & '$XAMPP\mysql\bin\mysqld.exe' --standalone"
} else {
    & $MYSQL -u root -e "CREATE DATABASE IF NOT EXISTS ``$DB_NAME`` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
    OK "Database '$DB_NAME' ready"

    Step "Importing schema"
    $schemaFile = "$PROJECT\php-backend\schema.sql"
    Get-Content $schemaFile | & $MYSQL -u root $DB_NAME
    OK "Schema imported"
}

# ── 7. Build Next.js ─────────────────────────────────────────────────────────
Step "Building Next.js (static export)"
Push-Location $PROJECT
try {
    if (-not (Test-Path "node_modules")) {
        Write-Host "   Running npm install..." -ForegroundColor DarkGray
        npm install --silent
    }
    $env:NODE_ENV = "production"
    npx next build
    if ($LASTEXITCODE -ne 0) { FAIL "Next.js build failed" }
    OK "Build complete"
} finally {
    Pop-Location
}

# ── 8. Copy static output ────────────────────────────────────────────────────
Step "Copying static files to htdocs"
$outDir = "$PROJECT\out"
if (-not (Test-Path $outDir)) { FAIL "'out' directory not found after build" }
Get-ChildItem $outDir | ForEach-Object {
    Copy-Item $_.FullName $HTDOCS -Recurse -Force
}
OK "Static files copied"

# ── 9. Restart Apache ────────────────────────────────────────────────────────
Step "Restarting Apache"
$apacheBin = "$XAMPP\apache\bin\httpd.exe"
$running = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
if ($running) {
    & $apacheBin -k restart
    OK "Apache restarted"
} else {
    & $apacheBin -k start
    OK "Apache started"
}

# ── Done ─────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "  Setup complete!" -ForegroundColor Green
Write-Host "  Open: http://$SITE" -ForegroundColor Cyan
Write-Host "  phpMyAdmin: http://localhost/phpmyadmin" -ForegroundColor DarkGray
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "For hot-reload dev mode (PHP API must be running in XAMPP):"
Write-Host "  cd ""C:\pb projects\admisision protal"""
Write-Host "  npm run dev   # visit http://localhost:3000"
