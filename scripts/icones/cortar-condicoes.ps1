# Corta uma folha 4x4 de objetos sobre fundo preto (condições): acha a caixa de cada objeto, centra com margem igual e salva quadrado 256 px (fundo preto).
# Uso: cortar-condicoes.ps1 -Src folha.png -OutDir pasta -Prefix p [-Margem 1.28]   → imprime "paineis: N"
param([string]$Src, [string]$OutDir, [string]$Prefix, [int]$Saida = 256, [double]$Margem = 1.28)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null
$bmp = New-Object System.Drawing.Bitmap $Src
$cw = [int]($bmp.Width / 4); $ch = [int]($bmp.Height / 4); $achados = 0
for ($i = 0; $i -lt 16; $i++) {
  $cx = ($i % 4) * $cw; $cy = [math]::Floor($i / 4) * $ch
  $x0 = $cw; $y0 = $ch; $x1 = -1; $y1 = -1; $n = 0
  for ($y = 0; $y -lt $ch; $y += 2) { for ($x = 0; $x -lt $cw; $x += 2) {
    $c = $bmp.GetPixel($cx + $x, $cy + $y)
    if (($c.R + $c.G + $c.B) -gt 90) { $n++; if ($x -lt $x0) { $x0 = $x }; if ($x -gt $x1) { $x1 = $x }; if ($y -lt $y0) { $y0 = $y }; if ($y -gt $y1) { $y1 = $y } }
  } }
  if ($n -lt 400 -or ($x1 - $x0) -lt 40) { continue }
  $achados++
  $lado = [int]([math]::Max($x1 - $x0, $y1 - $y0) * $Margem)
  $mx = $cx + ($x0 + $x1) / 2.0; $my = $cy + ($y0 + $y1) / 2.0
  $out = New-Object System.Drawing.Bitmap $Saida, $Saida
  $g = [System.Drawing.Graphics]::FromImage($out); $g.Clear([System.Drawing.Color]::Black); $g.InterpolationMode = 'HighQualityBicubic'
  # parte do quadrado que cai dentro da célula (o resto fica preto, sem pegar o vizinho)
  $sx0 = [math]::Max($cx, $mx - $lado / 2.0); $sy0 = [math]::Max($cy, $my - $lado / 2.0); $sx1 = [math]::Min($cx + $cw, $mx + $lado / 2.0); $sy1 = [math]::Min($cy + $ch, $my + $lado / 2.0)
  $k = $Saida / [double]$lado
  $dest = New-Object System.Drawing.RectangleF ([single](($sx0 - ($mx - $lado / 2.0)) * $k)), ([single](($sy0 - ($my - $lado / 2.0)) * $k)), ([single](($sx1 - $sx0) * $k)), ([single](($sy1 - $sy0) * $k))
  $g.DrawImage($bmp, $dest, (New-Object System.Drawing.RectangleF ([single]$sx0), ([single]$sy0), ([single]($sx1 - $sx0)), ([single]($sy1 - $sy0))), [System.Drawing.GraphicsUnit]::Pixel)
  $out.Save((Join-Path $OutDir ("{0}-{1:00}.png" -f $Prefix, ($i + 1))), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $out.Dispose()
}
$bmp.Dispose(); "paineis: $achados"
