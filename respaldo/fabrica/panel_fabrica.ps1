# Panel de la Fábrica TikTok: videos de n8n + límites de Claude (5 horas y semana)
# Uso:  powershell -ExecutionPolicy Bypass -File .\panel_fabrica.ps1

# ====== CONFIGURA AQUÍ ======
$N8nUrl      = "http://localhost:5678"
$N8nApiKey   = "PEGA_AQUI_TU_API_KEY_DE_N8N"   # n8n > Settings > n8n API > Create an API key
$WorkflowId  = ""                               # opcional: el ID que sale en la URL del flujo (/workflow/ESTE_ID)
$MetaDiaria  = 10                               # videos que quieres al día (para la barra)
$RefrescoSeg = 30
# ============================

[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

function Barra([double]$pct, [int]$ancho = 30) {
    $pct = [Math]::Max(0, [Math]::Min(100, $pct))
    $llenos = [int][Math]::Round($pct / 100 * $ancho)
    $color = if ($pct -ge 90) { "Red" } elseif ($pct -ge 70) { "Yellow" } else { "Green" }
    Write-Host ("  [") -NoNewline
    Write-Host ("█" * $llenos) -NoNewline -ForegroundColor $color
    Write-Host ("░" * ($ancho - $llenos)) -NoNewline -ForegroundColor DarkGray
    Write-Host ("] {0,5:N1}%" -f $pct) -NoNewline -ForegroundColor $color
}

function Falta([string]$iso) {
    if (-not $iso) { return "" }
    $t = ([DateTimeOffset]::Parse($iso)).LocalDateTime - (Get-Date)
    if ($t.TotalSeconds -le 0) { return "  (ya se reinició)" }
    if ($t.TotalDays -ge 1) { return "  reinicia en {0}d {1}h ({2:ddd HH:mm})" -f $t.Days, $t.Hours, ([DateTimeOffset]::Parse($iso)).LocalDateTime }
    return "  reinicia en {0}h {1:00}m ({2:HH:mm})" -f [int][Math]::Floor($t.TotalHours), $t.Minutes, ([DateTimeOffset]::Parse($iso)).LocalDateTime
}

function Ejecuciones([string]$estado) {
    $q = "$N8nUrl/api/v1/executions?limit=250&status=$estado"
    if ($WorkflowId) { $q += "&workflowId=$WorkflowId" }
    # shortcut: solo mira las últimas 250 ejecuciones de cada estado; si generas más de 250 al día, paginar con nextCursor
    (Invoke-RestMethod $q -Headers @{ "X-N8N-API-KEY" = $N8nApiKey }).data
}

function Uso-Claude {
    $cred = Join-Path $env:USERPROFILE ".claude\.credentials.json"
    if (-not (Test-Path $cred)) { throw "No encontré $cred (inicia sesión en Claude Code en esta PC)" }
    $token = (Get-Content $cred -Raw | ConvertFrom-Json).claudeAiOauth.accessToken
    # Endpoint no oficial (el mismo que usa /usage de Claude Code); puede cambiar sin aviso
    Invoke-RestMethod "https://api.anthropic.com/api/oauth/usage" -Headers @{
        "Authorization" = "Bearer $token"; "anthropic-beta" = "oauth-2025-04-20" }
}

while ($true) {
    Clear-Host
    $hoy = (Get-Date).Date
    Write-Host ""
    Write-Host "  ╔══════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "  ║        FÁBRICA TIKTOK  ·  PANEL EN VIVO       ║" -ForegroundColor Cyan
    Write-Host "  ╚══════════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ("  Actualizado: {0:HH:mm:ss}   (Ctrl+C para salir)" -f (Get-Date)) -ForegroundColor DarkGray
    Write-Host ""

    # ---------- n8n ----------
    Write-Host "  🎬 VIDEOS (n8n)" -ForegroundColor White
    try {
        $ok      = @(Ejecuciones "success")
        $errores = @(Ejecuciones "error")
        $enCurso = @(Ejecuciones "running")
        $okHoy   = @($ok      | Where-Object { ([DateTime]$_.startedAt).ToLocalTime() -ge $hoy })
        $errHoy  = @($errores | Where-Object { ([DateTime]$_.startedAt).ToLocalTime() -ge $hoy })

        Write-Host ("  Generados hoy:   {0} de {1}" -f $okHoy.Count, $MetaDiaria) -ForegroundColor Green
        Barra ($okHoy.Count / [Math]::Max(1, $MetaDiaria) * 100); Write-Host ""
        Write-Host ("  En proceso ahora: {0}" -f $enCurso.Count) -ForegroundColor $(if ($enCurso.Count) { "Yellow" } else { "DarkGray" })
        foreach ($e in $enCurso) {
            $min = ((Get-Date) - ([DateTime]$e.startedAt).ToLocalTime()).TotalMinutes
            Write-Host ("     ⏳ ejecución #{0} lleva {1:N1} min" -f $e.id, $min) -ForegroundColor Yellow
        }
        Write-Host ("  Fallidos hoy:    {0}" -f $errHoy.Count) -ForegroundColor $(if ($errHoy.Count) { "Red" } else { "DarkGray" })
        Write-Host ("  Total generados: {0}" -f $ok.Count) -ForegroundColor DarkGray
        if ($ok.Count) {
            Write-Host ("  Último video:    {0:dd/MM HH:mm}" -f ([DateTime]$ok[0].stoppedAt).ToLocalTime()) -ForegroundColor DarkGray
        }
    } catch {
        Write-Host "  ⚠ No pude leer n8n: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "    Revisa que n8n esté abierto en $N8nUrl y que la API key sea correcta." -ForegroundColor DarkGray
    }
    Write-Host ""

    # ---------- Claude ----------
    Write-Host "  🤖 CLAUDE (límites del plan)" -ForegroundColor White
    try {
        $u = Uso-Claude
        Write-Host "  Sesión de 5 horas:" -ForegroundColor Gray
        Barra $u.five_hour.utilization; Write-Host (Falta $u.five_hour.resets_at) -ForegroundColor DarkGray
        Write-Host "  Semana (7 días):" -ForegroundColor Gray
        Barra $u.seven_day.utilization; Write-Host (Falta $u.seven_day.resets_at) -ForegroundColor DarkGray
    } catch {
        $msg = $_.Exception.Message
        if ($msg -match "401") { $msg = "token vencido: abre Claude Code una vez para renovarlo" }
        Write-Host "  ⚠ No pude leer el uso de Claude: $msg" -ForegroundColor Red
    }

    Start-Sleep -Seconds $RefrescoSeg
}
