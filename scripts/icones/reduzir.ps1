# Reduz PNGs de uma pasta para NxN (padrão 128), com interpolação de alta qualidade, no lugar.
param([Parameter(Mandatory)][string]$Dir, [int]$Lado = 128)
Add-Type -AssemblyName System.Drawing
$n = 0
foreach ($f in Get-ChildItem $Dir -Filter *.png) {
  $img = [System.Drawing.Image]::FromFile($f.FullName)
  if ($img.Width -le $Lado) { $img.Dispose(); continue }
  $bmp = New-Object System.Drawing.Bitmap $Lado, $Lado
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $g.DrawImage($img, 0, 0, $Lado, $Lado); $g.Dispose(); $img.Dispose()
  $bmp.Save($f.FullName + ".tmp", [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
  Move-Item -Force ($f.FullName + ".tmp") $f.FullName; $n++
}
"reduzidos: $n"
