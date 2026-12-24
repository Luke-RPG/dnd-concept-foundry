# Fatia uma folha de ícones: remove o fundo pela cor medida na própria folha e recorta cada objeto pelo contorno
# (componentes conectados), sem depender de grade fixa. Saída: <Prefix>-01..16.png (256 px) + pranchas de conferência.
param([string]$SrcPath,[string]$OutDir,[string]$Prefix='ic',[int]$Size=256,[double]$Lo=38,[double]$Hi=95,[int]$Esperados=16)
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @"
using System; using System.Collections.Generic; using System.Drawing; using System.Drawing.Drawing2D; using System.Drawing.Imaging;
public static class Soft {
  public static int[] Fundo(Bitmap src) {
    var r=new List<int>(); var g=new List<int>(); var b=new List<int>();
    int[] xs={4,src.Width-12}, ys={4,src.Height-12};
    foreach(int x in xs) foreach(int y in ys) for(int i=0;i<8;i++) for(int j=0;j<8;j++){ var c=src.GetPixel(x+i,y+j); r.Add(c.R); g.Add(c.G); b.Add(c.B); }
    r.Sort(); g.Sort(); b.Sort(); return new int[]{ r[r.Count/2], g[g.Count/2], b[b.Count/2] };
  }
  // chave por distância à cor de fundo + desmistura nas bordas; devolve bitmap ARGB da folha inteira
  public static Bitmap Chave(Bitmap src, int[] bg, double lo, double hi) {
    int w=src.Width, h=src.Height; var b=new Bitmap(w,h,PixelFormat.Format32bppArgb);
    using (var gr=Graphics.FromImage(b)) gr.DrawImage(src,new Rectangle(0,0,w,h));
    var bd=b.LockBits(new Rectangle(0,0,w,h),ImageLockMode.ReadWrite,PixelFormat.Format32bppArgb);
    int n=w*h; var px=new byte[n*4]; System.Runtime.InteropServices.Marshal.Copy(bd.Scan0,px,0,n*4);
    for(int i=0;i<n;i++){
      double B=px[i*4],G=px[i*4+1],R=px[i*4+2];
      double d=Math.Sqrt((R-bg[0])*(R-bg[0])+(G-bg[1])*(G-bg[1])+(B-bg[2])*(B-bg[2]));
      double a=(d-lo)/(hi-lo); if(a<0)a=0; if(a>1)a=1;
      if(a>0&&a<1){ R=Math.Max(0,Math.Min(255,(R-(1-a)*bg[0])/a)); G=Math.Max(0,Math.Min(255,(G-(1-a)*bg[1])/a)); B=Math.Max(0,Math.Min(255,(B-(1-a)*bg[2])/a));
        px[i*4]=(byte)B; px[i*4+1]=(byte)G; px[i*4+2]=(byte)R; }
      px[i*4+3]=(byte)Math.Round(a*255);
    }
    System.Runtime.InteropServices.Marshal.Copy(px,0,bd.Scan0,n*4); b.UnlockBits(bd); return b;
  }
  // componentes conectados em blocos de 4 px, com dilatação para unir peças soltas (cordas, correntes, pontas)
  public static List<int[]> Objetos(Bitmap k, int dil, int minBlocos) {
    int w=k.Width,h=k.Height,bs=4,bw=w/bs,bh=h/bs;
    var bd=k.LockBits(new Rectangle(0,0,w,h),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
    var px=new byte[w*h*4]; System.Runtime.InteropServices.Marshal.Copy(bd.Scan0,px,0,px.Length); k.UnlockBits(bd);
    var m=new bool[bw*bh];
    for(int by=0;by<bh;by++)for(int bx=0;bx<bw;bx++){ bool on=false; for(int y=0;y<bs&&!on;y++)for(int x=0;x<bs;x++){ if(px[((by*bs+y)*w+bx*bs+x)*4+3]>60){on=true;break;} } m[by*bw+bx]=on; }
    var d=new bool[bw*bh];
    for(int by=0;by<bh;by++)for(int bx=0;bx<bw;bx++) if(m[by*bw+bx]) for(int dy=-dil;dy<=dil;dy++)for(int dx=-dil;dx<=dil;dx++){ int x=bx+dx,y=by+dy; if(x>=0&&y>=0&&x<bw&&y<bh) d[y*bw+x]=true; }
    var lab=new int[bw*bh]; var res=new List<int[]>(); int id=0;
    for(int s=0;s<bw*bh;s++){ if(!d[s]||lab[s]!=0) continue; id++; var q=new Stack<int>(); q.Push(s); lab[s]=id; int x0=bw,y0=bh,x1=0,y1=0,cnt=0;
      while(q.Count>0){ int p=q.Pop(); int px_=p%bw,py=p/bw; if(m[p]){cnt++; if(px_<x0)x0=px_; if(px_>x1)x1=px_; if(py<y0)y0=py; if(py>y1)y1=py;}
        for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){ int x=px_+dx,y=py+dy; if(x<0||y<0||x>=bw||y>=bh) continue; int pp=y*bw+x; if(d[pp]&&lab[pp]==0){lab[pp]=id;q.Push(pp);} } }
      if(cnt>=minBlocos) res.Add(new int[]{x0*bs,y0*bs,(x1+1)*bs,(y1+1)*bs,cnt}); }
    return res;
  }
  public static Bitmap Recorte(Bitmap k, int[] bb, int size, int margem) {
    int w=bb[2]-bb[0], h=bb[3]-bb[1]; int lado=Math.Max(w,h); double esc=(size-2*margem)/(double)lado;
    var o=new Bitmap(size,size,PixelFormat.Format32bppArgb);
    using(var g=Graphics.FromImage(o)){ g.InterpolationMode=InterpolationMode.HighQualityBicubic; g.PixelOffsetMode=PixelOffsetMode.HighQuality; g.CompositingMode=CompositingMode.SourceCopy;
      int dw=(int)Math.Round(w*esc), dh=(int)Math.Round(h*esc);
      g.DrawImage(k,new Rectangle((size-dw)/2,(size-dh)/2,dw,dh),new Rectangle(bb[0],bb[1],w,h),GraphicsUnit.Pixel); }
    return o;
  }
}
"@ -ReferencedAssemblies ([System.Drawing.Bitmap].Assembly.Location)
New-Item -ItemType Directory -Force $OutDir | Out-Null
$sheet=New-Object System.Drawing.Bitmap($SrcPath)
$bg=[Soft]::Fundo($sheet); Write-Host ("fundo medido: "+($bg -join ","))
$key=[Soft]::Chave($sheet,$bg,$Lo,$Hi)
$objs=[Soft]::Objetos($key,2,40)
$objs=@($objs | Sort-Object { $_[4] } -Descending | Select-Object -First $Esperados)
Write-Host ("objetos encontrados: "+$objs.Count+" (esperados "+$Esperados+")")
# ordem de leitura: separa em linhas pelo centro vertical e ordena por x dentro da linha
$porY=@($objs | Sort-Object { ($_[1]+$_[3])/2 }); $ordem=@(); $linhas=[math]::Ceiling($objs.Count/4)
for($r=0;$r -lt $linhas;$r++){ $ordem+=@($porY | Select-Object -Skip ($r*4) -First 4 | Sort-Object { ($_[0]+$_[2])/2 }) }
$k=1; foreach($bb in $ordem){ $o=[Soft]::Recorte($key,$bb,$Size,10); $o.Save(("{0}\{1}-{2:00}.png" -f $OutDir,$Prefix,$k),[System.Drawing.Imaging.ImageFormat]::Png); $o.Dispose(); $k++ }
$key.Dispose(); $sheet.Dispose()
foreach($bgName in @('clara','escura')){
  $board=New-Object System.Drawing.Bitmap 1024,1024,([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g=[System.Drawing.Graphics]::FromImage($board)
  if($bgName -eq 'clara'){ $g.Clear([System.Drawing.Color]::FromArgb(214,205,184)) } else { $g.Clear([System.Drawing.Color]::FromArgb(38,32,26)) }
  $i=0; foreach($f in (Get-ChildItem $OutDir -Filter "$Prefix-??.png" | Sort-Object Name)){ $im=[System.Drawing.Image]::FromFile($f.FullName); $g.DrawImage($im,($i%4)*256,[math]::Floor($i/4)*256,256,256); $im.Dispose(); $i++ }
  $g.Dispose(); $board.Save("$OutDir\prancha-$Prefix-$bgName.png",[System.Drawing.Imaging.ImageFormat]::Png); $board.Dispose()
}
