# Folha de contato rotulada: contato.ps1 -Dir pasta -Lista arquivo.txt(slugs) -Saida out.png [-Cols 5] [-Cel 190]
param([string]$Dir,[string]$Lista,[string]$Saida,[int]$Cols=5,[int]$Cel=190)
Add-Type -AssemblyName System.Drawing
$nomes = Get-Content $Lista -Encoding UTF8 | ? { $_ }
$rows = [math]::Ceiling($nomes.Count / $Cols); $lab = 34
$bmp = New-Object System.Drawing.Bitmap ($Cols*$Cel), ($rows*($Cel+$lab))
$g = [System.Drawing.Graphics]::FromImage($bmp); $g.Clear([System.Drawing.Color]::FromArgb(28,26,22))
$g.InterpolationMode='HighQualityBicubic'; $g.TextRenderingHint='AntiAlias'
$f = New-Object System.Drawing.Font 'Segoe UI', 9, ([System.Drawing.FontStyle]::Bold); $br = [System.Drawing.Brushes]::Gold
$i=0
foreach ($n in $nomes) {
  $x = ($i % $Cols)*$Cel; $y = [math]::Floor($i/$Cols)*($Cel+$lab)
  $p = Join-Path $Dir "$n.png"
  if (Test-Path $p) { $im=[System.Drawing.Image]::FromFile($p); $g.DrawImage($im,$x+4,$y+4,$Cel-8,$Cel-8); $im.Dispose() }
  $rect = New-Object System.Drawing.RectangleF ($x+2), ($y+$Cel-2), ($Cel-4), $lab
  $sf = New-Object System.Drawing.StringFormat; $sf.Alignment='Center'
  $g.DrawString(("{0}. {1}" -f ($i+1), $n), $f, $br, $rect, $sf); $i++
}
$bmp.Save($Saida,[System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
