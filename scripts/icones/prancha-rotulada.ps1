# Monta uma prancha de conferência com o nome sob cada ícone. Uso: prancha-rotulada.ps1 -Dir <pasta com prefixo-01..16.png> -Prefixo c -Nomes "a|b|..." -Saida x.png
param([string]$Dir, [string]$Prefixo, [string]$Nomes, [string]$Saida)
Add-Type -AssemblyName System.Drawing
$lista = $Nomes -split '\|'
$cols = 4; $cell = 250; $lab = 34; $rows = [math]::Ceiling($lista.Count / $cols)
$bmp = New-Object System.Drawing.Bitmap ($cols * $cell), ($rows * ($cell + $lab))
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(30, 26, 22)); $g.InterpolationMode = 'HighQualityBicubic'
$f = New-Object System.Drawing.Font('Segoe UI', 10, [System.Drawing.FontStyle]::Bold)
$fmt = New-Object System.Drawing.StringFormat; $fmt.Alignment = 'Center'
for ($i = 0; $i -lt $lista.Count; $i++) {
  $x = ($i % $cols) * $cell; $y = [math]::Floor($i / $cols) * ($cell + $lab)
  $p = Join-Path $Dir ("{0}-{1:00}.png" -f $Prefixo, ($i + 1))
  if (Test-Path $p) { $im = [System.Drawing.Image]::FromFile($p); $g.DrawImage($im, $x + 8, $y + 2, $cell - 16, $cell - 16); $im.Dispose() }
  $rect = New-Object System.Drawing.RectangleF ($x + 2), ($y + $cell - 12), ($cell - 4), ($lab + 10)
  $g.DrawString(("{0}. {1}" -f ($i + 1), $lista[$i]), $f, [System.Drawing.Brushes]::Gold, $rect, $fmt)
}
$bmp.Save($Saida, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
