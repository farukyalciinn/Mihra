# MİHRA ikonlarını ve açılış ekranlarını üretir: koyu yeşil zemin, cami silüeti önünde altın hilal.
# Kullanım: powershell -ExecutionPolicy Bypass -File scripts\icons.ps1
Add-Type -AssemblyName System.Drawing
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$BG = [System.Drawing.ColorTranslator]::FromHtml('#102D27')
$MOSQUE = [System.Drawing.ColorTranslator]::FromHtml('#2C6A55')
$GOLD = [System.Drawing.ColorTranslator]::FromHtml('#E7C98B')

# Çizim, kenarı $s olan ve ($ox,$oy)'den başlayan kutuya, 0..1 birimleriyle yapılır.
function Add-Art($g, [single]$ox, [single]$oy, [single]$s) {
  $P = { param($v) [single]$v * $s }
  $R = { param($x1, $y1, $x2, $y2) New-Object System.Drawing.RectangleF ([single]($ox + $x1 * $s)), ([single]($oy + $y1 * $s)), ([single](($x2 - $x1) * $s)), ([single](($y2 - $y1) * $s)) }
  $pt = { param($x, $y) New-Object System.Drawing.PointF ([single]($ox + $x * $s)), ([single]($oy + $y * $s)) }
  $m = New-Object System.Drawing.Drawing2D.GraphicsPath
  $m.FillMode = 'Winding'
  $m.AddRectangle((& $R 0.15 0.70 0.85 0.86))            # gövde
  $m.AddEllipse((& $R 0.29 0.46 0.71 0.84))              # ana kubbe
  $m.AddRectangle((& $R 0.492 0.38 0.508 0.47))          # alem
  $m.AddEllipse((& $R 0.17 0.60 0.33 0.78))              # yan kubbeler
  $m.AddEllipse((& $R 0.67 0.60 0.83 0.78))
  foreach ($x in 0.07, 0.88) {                            # minareler
    $m.AddRectangle((& $R $x 0.38 ($x + 0.05) 0.86))
    $m.AddRectangle((& $R ($x - 0.012) 0.52 ($x + 0.062) 0.545))
    $m.AddPolygon([System.Drawing.PointF[]]@((& $pt $x 0.38), (& $pt ($x + 0.025) 0.24), (& $pt ($x + 0.05) 0.38)))
  }
  $g.FillPath((New-Object System.Drawing.SolidBrush $MOSQUE), $m)
  # hilal (önde)
  $moon = New-Object System.Drawing.Drawing2D.GraphicsPath; $moon.AddEllipse((& $R 0.33 0.08 0.67 0.42))
  $cut = New-Object System.Drawing.Drawing2D.GraphicsPath; $cut.AddEllipse((& $R 0.43 0.06 0.725 0.355))
  $reg = New-Object System.Drawing.Region $moon; $reg.Exclude($cut)
  $g.FillRegion((New-Object System.Drawing.SolidBrush $GOLD), $reg)
}

# mode: full (dolu kare), round (yuvarlak köşe, saydam), circle, none (yalnız çizim)
function Draw([int]$w, [int]$h, $file, [double]$scale, $mode, [switch]$opaque) {
  $fmt = if ($opaque) { [System.Drawing.Imaging.PixelFormat]::Format24bppRgb } else { [System.Drawing.Imaging.PixelFormat]::Format32bppArgb }
  $bmp = New-Object System.Drawing.Bitmap $w, $h, $fmt
  $g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'
  $g.Clear($(if ($opaque) { $BG } else { [System.Drawing.Color]::Transparent }))
  $b = New-Object System.Drawing.SolidBrush $BG
  switch ($mode) {
    'full' { $g.FillRectangle($b, 0, 0, $w, $h) }
    'circle' { $g.FillEllipse($b, 0, 0, $w - 1, $h - 1) }
    'round' { $r = $w * 0.22; $p = New-Object System.Drawing.Drawing2D.GraphicsPath
      $p.AddArc(0, 0, 2 * $r, 2 * $r, 180, 90); $p.AddArc($w - 2 * $r, 0, 2 * $r, 2 * $r, 270, 90)
      $p.AddArc($w - 2 * $r, $h - 2 * $r, 2 * $r, 2 * $r, 0, 90); $p.AddArc(0, $h - 2 * $r, 2 * $r, 2 * $r, 90, 90); $p.CloseFigure(); $g.FillPath($b, $p) }
  }
  $s = [Math]::Min($w, $h) * $scale
  Add-Art $g (($w - $s) / 2) (($h - $s) / 2) $s
  $g.Dispose(); $bmp.Save((Join-Path $root $file), [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}

# iOS uygulama ikonu (saydamlık olmamalı)
Draw 1024 1024 'ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png' 0.80 'full' -opaque
# Web / PWA
Draw 512 512 'icons\icon-512.png' 0.80 'round'
Draw 192 192 'icons\icon-192.png' 0.80 'round'
Draw 512 512 'icons\maskable-512.png' 0.66 'full' -opaque
Draw 180 180 'icons\apple-touch-icon.png' 0.80 'full' -opaque
Draw 32 32 'icons\favicon-32.png' 0.86 'round'
# Android
$dens = @{ mdpi = 1; hdpi = 1.5; xhdpi = 2; xxhdpi = 3; xxxhdpi = 4 }
foreach ($k in $dens.Keys) { $d = $dens[$k]
  Draw (48 * $d) (48 * $d) "android\app\src\main\res\mipmap-$k\ic_launcher.png" 0.80 'round'
  Draw (48 * $d) (48 * $d) "android\app\src\main\res\mipmap-$k\ic_launcher_round.png" 0.66 'circle'
  Draw (108 * $d) (108 * $d) "android\app\src\main\res\mipmap-$k\ic_launcher_foreground.png" 0.56 'none' }
# Açılış ekranları (mevcut boyutlar korunur)
$splash = @(Get-ChildItem (Join-Path $root 'android\app\src\main\res') -Recurse -Filter splash.png) + @(Get-ChildItem (Join-Path $root 'ios\App\App\Assets.xcassets\Splash.imageset') -Filter *.png)
foreach ($f in $splash) { $i = [System.Drawing.Image]::FromFile($f.FullName); $w = $i.Width; $h = $i.Height; $i.Dispose()
  Draw $w $h ($f.FullName.Substring($root.Path.Length + 1)) 0.40 'full' -opaque }
Write-Output 'ikonlar uretildi'
