# Minimal HTTP server for local preview
$port = if ($env:PORT) { [int]$env:PORT } elseif ($args[0]) { [int]$args[0] } else { 8765 }
$root = (Get-Item (Join-Path $PSScriptRoot "..")).FullName
$prefix = "http://localhost:$port/"

$mimes = @{
  ".html"=  "text/html; charset=utf-8"
  ".htm"=   "text/html; charset=utf-8"
  ".css"=   "text/css; charset=utf-8"
  ".js"=    "application/javascript; charset=utf-8"
  ".mjs"=   "application/javascript; charset=utf-8"
  ".json"=  "application/json; charset=utf-8"
  ".webp"=  "image/webp"
  ".jpg"=   "image/jpeg"
  ".jpeg"=  "image/jpeg"
  ".png"=   "image/png"
  ".svg"=   "image/svg+xml"
  ".ico"=   "image/x-icon"
  ".woff"=  "font/woff"
  ".woff2"= "font/woff2"
  ".txt"=   "text/plain; charset=utf-8"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try { $listener.Start() } catch { Write-Output "Failed to start: $($_.Exception.Message)"; exit 1 }
Write-Output "Serving $root at $prefix"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    try {
      $path = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
      if ($path -eq "/") { $path = "/index.html" }
      $local = Join-Path $root ($path.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar))
      if ((Test-Path $local) -and (Get-Item $local).PSIsContainer) {
        $local = Join-Path $local "index.html"
      }
      if (Test-Path $local) {
        $ext = [System.IO.Path]::GetExtension($local).ToLower()
        $ct = $mimes[$ext]
        if (-not $ct) { $ct = "application/octet-stream" }
        $bytes = [System.IO.File]::ReadAllBytes($local)
        $res.ContentType = $ct
        $res.ContentLength64 = $bytes.Length
        $res.Headers.Add("Cache-Control","no-store")
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.StatusCode = 200
        Write-Output "200 $path"
      } else {
        $res.StatusCode = 404
        $body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $path")
        $res.OutputStream.Write($body, 0, $body.Length)
        Write-Output "404 $path"
      }
    } catch {
      try { $res.StatusCode = 500 } catch {}
      Write-Output "ERR: $($_.Exception.Message)"
    } finally {
      try { $res.OutputStream.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
