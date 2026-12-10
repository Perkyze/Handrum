# Tiny static file server for local preview — no installs needed.
# Usage:  powershell -ExecutionPolicy Bypass -File serve.ps1   then open http://localhost:8140
#         -Root Test serves one folder only, e.g. -Port 8150 -Root Test (the default root already serves it at /Test/)
param([int]$Port = 8140, [string]$Root = '')

$root = if ($Root) { (Resolve-Path $Root).Path } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.json' = 'application/json'; '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.ico' = 'image/x-icon'; '.wav' = 'audio/wav'; '.webmanifest' = 'application/manifest+json'
}
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "handrumApp is running at http://localhost:$Port  (Ctrl+C to stop)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ($rel -eq '') { $rel = 'index.html' }
      $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
      # a folder serves its index.html, like GitHub Pages (Test/ -> Test/index.html; Test -> redirect to Test/)
      if ($full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $full -PathType Container)) {
        if (-not $ctx.Request.Url.AbsolutePath.EndsWith('/')) {
          $ctx.Response.Redirect($ctx.Request.Url.AbsolutePath + '/')
          continue
        }
        $full = Join-Path $full 'index.html'
      }
      if ($full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $full -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($full)
        $ext = [IO.Path]::GetExtension($full).ToLower()
        $ctx.Response.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
        $ctx.Response.Headers.Add('Cache-Control', 'no-store')
        $ctx.Response.ContentLength64 = $bytes.Length
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $ctx.Response.StatusCode = 404
      }
    } catch {
      $ctx.Response.StatusCode = 500
    } finally {
      $ctx.Response.Close()
    }
  }
} finally {
  $listener.Stop()
}
