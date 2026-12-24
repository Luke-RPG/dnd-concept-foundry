# Recorta um disco (centro cx,cy e raio r, em pixels da imagem) e salva quadrado com fundo preto fora do círculo.
param([string]$Src,[string]$Out,[int]$Cx,[int]$Cy,[int]$R,[int]$Lado=192)
Add-Type -AssemblyName System.Drawing
$img=[System.Drawing.Image]::FromFile($Src)
$bmp=New-Object System.Drawing.Bitmap $Lado,$Lado
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode='HighQualityBicubic'; $g.SmoothingMode='HighQuality'; $g.PixelOffsetMode='HighQuality'
$g.Clear([System.Drawing.Color]::Black)
$path=New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddEllipse(0,0,$Lado,$Lado)
$g.SetClip($path)
$dest=New-Object System.Drawing.Rectangle 0,0,$Lado,$Lado
$g.DrawImage($img,$dest,($Cx-$R),($Cy-$R),(2*$R),(2*$R),[System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save($Out,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bmp.Dispose();$img.Dispose()
