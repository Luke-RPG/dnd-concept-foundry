# Corta uma folha 4x4 de painéis de vitral: acha a caixa de cada painel (fora do preto), recorta quadrado e salva 192 px.
# Uso: cortar-paineis.ps1 -Src folha.png -OutDir pasta -Prefix p   → imprime "paineis: N"
param([string]$Src, [string]$OutDir, [string]$Prefix, [int]$Saida = 192)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null
$bmp = New-Object System.Drawing.Bitmap $Src
$cw = [int]($bmp.Width / 4); $ch = [int]($bmp.Height / 4); $achados = 0
for ($i = 0; $i -lt 16; $i++) {
  $cx = ($i % 4) * $cw; $cy = [math]::Floor($i / 4) * $ch
  $x0 = $cw; $y0 = $ch; $x1 = -1; $y1 = -1; $n = 0
  for ($y = 0; $y -lt $ch; $y += 2) { for ($x = 0; $x -lt $cw; $x += 2) {
    $c = $bmp.GetPixel($cx + $x, $cy + $y)
    if (($c.R + $c.G + $c.B) -gt 60) { $n++; if ($x -lt $x0) { $x0 = $x }; if ($x -gt $x1) { $x1 = $x }; if ($y -lt $y0) { $y0 = $y }; if ($y -gt $y1) { $y1 = $y } }
  } }
  if ($n -lt 1500 -or ($x1 - $x0) -lt 80) { continue }
  $asp = ($x1 - $x0) / [double]([math]::Max(1, $y1 - $y0)); if ($asp -lt 0.88 -or $asp -gt 1.14) { continue }
  $achados++
  $w = $x1 - $x0; $h = $y1 - $y0; $lado = [math]::Max($w, $h); $in = [int]($lado * 0.025); $lado = $lado - 2 * $in
  $sx = $cx + [int](($x0 + $x1) / 2 - $lado / 2); $sy = $cy + [int](($y0 + $y1) / 2 - $lado / 2)
  $out = New-Object System.Drawing.Bitmap $Saida, $Saida
  $g = [System.Drawing.Graphics]::FromImage($out); $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'
  $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle 0, 0, $Saida, $Saida), $sx, $sy, $lado, $lado, [System.Drawing.GraphicsUnit]::Pixel)
  $out.Save((Join-Path $OutDir ("{0}-{1:00}.png" -f $Prefix, ($i + 1))), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $out.Dispose()
}
$bmp.Dispose(); "paineis: $achados"
