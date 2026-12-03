# Barra de estado de Claude Code: límite de 5 h, semana y videos de hoy en n8n
$N8nUrl    = "http://localhost:5678"
$N8nApiKey = "PEGA_AQUI_TU_API_KEY_DE_N8N"
$WorkflowId = ""   # opcional

[Console]::OutputEncoding = [Text.Encoding]::UTF8
$d = $input | Out-String | ConvertFrom-Json
$E = [char]27

function Pct($nombre, $w) {
    if (-not $w) { return "$nombre --" }
    $p = [int][Math]::Round($w.used_percentage)
    $c = if ($p -ge 90) { 31 } elseif ($p -ge 70) { 33 } else { 32 }
    $faltan = [DateTimeOffset]::FromUnixTimeSeconds([int64]$w.resets_at).LocalDateTime - (Get-Date)
    $t = if ($faltan.TotalHours -ge 24) { "{0}d{1}h" -f $faltan.Days, $faltan.Hours } else { "{0}h{1:00}m" -f [int][Math]::Floor($faltan.TotalHours), $faltan.Minutes }
    "$nombre $E[${c}m$p%$E[0m ($t)"
}

$videos = "🎬 --"
try {
    $q = "$N8nUrl/api/v1/executions?limit=250&status=success"
    if ($WorkflowId) { $q += "&workflowId=$WorkflowId" }
    $hoy = (Get-Date).Date
    $n = @((Invoke-RestMethod $q -Headers @{ "X-N8N-API-KEY" = $N8nApiKey } -TimeoutSec 2).data |
        Where-Object { ([DateTime]$_.startedAt).ToLocalTime() -ge $hoy }).Count
    $videos = "🎬 $n hoy"
} catch {}

Write-Output ("{0} | {1} | {2}" -f (Pct "5h" $d.rate_limits.five_hour), (Pct "Semana" $d.rate_limits.seven_day), $videos)
