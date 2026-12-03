# Genera una imagen con Flux 2 Klein (Cloudflare) usando una imagen de referencia.
# Uso: clic derecho -> "Ejecutar con PowerShell"
Add-Type -AssemblyName System.Windows.Forms
$cuenta = "4dde7e5ea25087d86b075a51c8500fc3"
$estilo = "anime screenshot, Korean webtoon manhwa style, slim elongated face, narrow chin, medium almond eyes, thin dark brown lineart, flat cel shading with one soft shadow tone, warm rim light on one side, heavily blurred background with bokeh, subtle film grain, no text, no watermark"

# 1) Token: se pide solo la primera vez y se guarda en tu usuario de Windows
$token = [Environment]::GetEnvironmentVariable("CF_TOKEN", "User")
if (-not $token) {
  $token = Read-Host "Pega tu token de Cloudflare (solo esta vez)"
  [Environment]::SetEnvironmentVariable("CF_TOKEN", $token, "User")
}

# 2) Escoger la imagen de referencia (Cancelar = sin referencia)
$dlg = New-Object System.Windows.Forms.OpenFileDialog
$dlg.Title = "Escoge la imagen de referencia (o Cancelar para ninguna)"
$dlg.Filter = "Imagenes|*.png;*.jpg;*.jpeg"
$ref = if ($dlg.ShowDialog() -eq "OK") { $dlg.FileName } else { $null }

# 3) Describir la escena
$escena = Read-Host "Describe la escena (en ingles es mejor)"
$prompt = "$escena. $estilo"

# 4) Llamar a Flux
$salida = Join-Path ([Environment]::GetFolderPath("Desktop")) ("flux_" + (Get-Date -Format "HHmmss") + ".png")
$json = Join-Path $env:TEMP "flux_respuesta.json"
$curlArgs = @("-s", "https://api.cloudflare.com/client/v4/accounts/$cuenta/ai/run/@cf/black-forest-labs/flux-2-klein-4b",
  "-H", "Authorization: Bearer $token", "--form-string", "prompt=$prompt", "-F", "width=768", "-F", "height=1344", "-o", $json)
if ($ref) { $curlArgs += @("-F", "input_image_0=@$ref") }
Write-Host "Generando... (unos segundos)"
curl.exe @curlArgs

# 5) Guardar la imagen en el Escritorio
$r = Get-Content $json -Raw | ConvertFrom-Json
if ($r.result.image) {
  [IO.File]::WriteAllBytes($salida, [Convert]::FromBase64String($r.result.image))
  Write-Host "Listo: $salida"
  Start-Process $salida
} else {
  Write-Host "Fallo:" ($r.errors | ConvertTo-Json -Compress)
}
Read-Host "Enter para cerrar"
