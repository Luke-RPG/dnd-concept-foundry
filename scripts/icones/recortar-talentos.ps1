# Recorta cada painel de talento por dentro do contorno escuro interno (tira anel externo de vidro e faixas pretas) e reduz para 128 px.
# Uso: recortar-talentos.ps1 -Src <pasta 192px> -Dst <pasta saida> [-Relatorio arquivo.txt]
param([Parameter(Mandatory)]$Src, [Parameter(Mandatory)]$Dst, $Relatorio = "")
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;using System.Drawing;using System.Drawing.Drawing2D;using System.Collections.Generic;using System.IO;
public static class RecT{
 static int Lum(Color c){return (c.R+c.G+c.B)/3;}
 // posição (em px a partir da borda) logo depois da última faixa escura dentro dos primeiros 28 px
 static int Fim(Bitmap bm,char lado){int W=bm.Width;var v=new List<int>();
  for(int k=W*36/100;k<=W*64/100;k+=5){int res=0;int run=0;int start=0;
   for(int d=0;d<24;d++){Color c=lado=='T'?bm.GetPixel(k,d):lado=='B'?bm.GetPixel(k,W-1-d):lado=='L'?bm.GetPixel(d,k):bm.GetPixel(W-1-d,k);
    if(Lum(c)<22){if(run==0)start=d;run++;}else{if(run>=2&&start>=5){res=d;break;}run=0;}}
   v.Add(res);}
  v.Sort();return v[v.Count/2];}
 public static string Run(string src,string dst){var rep=new List<string>();
  foreach(var f in Directory.GetFiles(src,"*.png")){using(var bm=new Bitmap(f)){int W=bm.Width;
   int T=Fim(bm,'T'),B=Fim(bm,'B'),L=Fim(bm,'L'),R=Fim(bm,'R');int m=Math.Max(Math.Max(T,B),Math.Max(L,R));if(m>16)m=16;if(m<10)m=10;
   using(var o=new Bitmap(128,128))using(var g=Graphics.FromImage(o)){g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.PixelOffsetMode=PixelOffsetMode.HighQuality;
    g.DrawImage(bm,new Rectangle(0,0,128,128),m,m,W-2*m,W-2*m,GraphicsUnit.Pixel);o.Save(Path.Combine(dst,Path.GetFileName(f)),System.Drawing.Imaging.ImageFormat.Png);}
   rep.Add(Path.GetFileNameWithoutExtension(f)+" "+T+" "+B+" "+L+" "+R+" => "+m);}}
  return string.Join("\n",rep);}
}
"@
New-Item -ItemType Directory -Force $Dst | Out-Null
$r = [RecT]::Run((Resolve-Path $Src).Path, (Resolve-Path $Dst).Path)
if ($Relatorio) { $r | Set-Content $Relatorio -Encoding utf8 } else { $r }
