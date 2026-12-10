# MİHRA ikonlarını ve açılış ekranlarını icons\mihra-master.png'den (1024x1024, köşesiz tam kare) üretir.
# Kullanım: powershell -ExecutionPolicy Bypass -File scripts\icons.ps1
Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$BGHEX = '#12351F'   # ana görselin kenar rengi (açılış ekranı ve Android ikon zemini)
$BG = [System.Drawing.ColorTranslator]::FromHtml($BGHEX)
$master = [System.Drawing.Bitmap]::FromFile((Join-Path $root 'icons\mihra-master.png'))

# mode: full (görsel tüm alanı kaplar), round (yuvarlak köşe), circle, none (saydam zemin, ortada küçük görsel), splash (zemin + ortada görsel)
function Draw([int]$w, [int]$h, $file, [double]$scale, $mode, [switch]$opaque) {
  $fmt = if ($opaque) { [System.Drawing.Imaging.PixelFormat]::Format24bppRgb } else { [System.Drawing.Imaging.PixelFormat]::Format32bppArgb }
  $bmp = New-Object System.Drawing.Bitmap $w, $h, $fmt
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $g.Clear($(if ($opaque -or $mode -eq 'splash') { $BG } else { [System.Drawing.Color]::Transparent }))
  if ($mode -eq 'round' -or $mode -eq 'circle') {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    if ($mode -eq 'circle') { $p.AddEllipse(0, 0, $w, $h) } else {
      $r = $w * 0.22; $p.AddArc(0, 0, 2 * $r, 2 * $r, 180, 90); $p.AddArc($w - 2 * $r, 0, 2 * $r, 2 * $r, 270, 90)
      $p.AddArc($w - 2 * $r, $h - 2 * $r, 2 * $r, 2 * $r, 0, 90); $p.AddArc(0, $h - 2 * $r, 2 * $r, 2 * $r, 90, 90); $p.CloseFigure() }
    $g.SetClip($p)
  }
  $s = [int]([Math]::Min($w, $h) * $scale)
  if ($mode -eq 'splash') { $x0 = ($w - $s) / 2; $y0 = ($h - $s) / 2; $r = $s * 0.22; $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $p.AddArc($x0, $y0, 2 * $r, 2 * $r, 180, 90); $p.AddArc($x0 + $s - 2 * $r, $y0, 2 * $r, 2 * $r, 270, 90)
    $p.AddArc($x0 + $s - 2 * $r, $y0 + $s - 2 * $r, 2 * $r, 2 * $r, 0, 90); $p.AddArc($x0, $y0 + $s - 2 * $r, 2 * $r, 2 * $r, 90, 90); $p.CloseFigure(); $g.SetClip($p) }
  $g.DrawImage($master, [int](($w - $s) / 2), [int](($h - $s) / 2), $s, $s)
  $g.Dispose(); $bmp.Save((Join-Path $root $file), [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}

# iOS uygulama ikonu: tam kare, saydamlıksız (köşeleri iOS yuvarlar)
Draw 1024 1024 'ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png' 1 'full' -opaque
# Web / PWA
Draw 512 512 'icons\icon-512.png' 1 'round'
Draw 192 192 'icons\icon-192.png' 1 'round'
Draw 512 512 'icons\maskable-512.png' 1 'full' -opaque
Draw 180 180 'icons\apple-touch-icon.png' 1 'full' -opaque
Draw 32 32 'icons\favicon-32.png' 1 'round'
# Android (uyarlanabilir ikonda görsel güvenli alana sığsın diye küçültülür; zemin kenar rengiyle aynı)
$dens = @{ mdpi = 1; hdpi = 1.5; xhdpi = 2; xxhdpi = 3; xxxhdpi = 4 }
foreach ($k in $dens.Keys) { $d = $dens[$k]
  Draw (48 * $d) (48 * $d) "android\app\src\main\res\mipmap-$k\ic_launcher.png" 1 'round'
  Draw (48 * $d) (48 * $d) "android\app\src\main\res\mipmap-$k\ic_launcher_round.png" 1 'circle'
  Draw (108 * $d) (108 * $d) "android\app\src\main\res\mipmap-$k\ic_launcher_foreground.png" 0.70 'none' }
[IO.File]::WriteAllText((Join-Path $root 'android\app\src\main\res\values\ic_launcher_background.xml'),
  "<?xml version=`"1.0`" encoding=`"utf-8`"?>`n<resources>`n    <color name=`"ic_launcher_background`">$BGHEX</color>`n</resources>`n")
# Açılış ekranları (mevcut boyutlar korunur)
$splash = @(Get-ChildItem (Join-Path $root 'android\app\src\main\res') -Recurse -Filter splash.png) + @(Get-ChildItem (Join-Path $root 'ios\App\App\Assets.xcassets\Splash.imageset') -Filter *.png)
foreach ($f in $splash) { $i = [System.Drawing.Image]::FromFile($f.FullName); $w = $i.Width; $h = $i.Height; $i.Dispose()
  Draw $w $h ($f.FullName.Substring($root.Length + 1)) 0.45 'splash' -opaque }
$master.Dispose()
Write-Output 'ikonlar uretildi'
