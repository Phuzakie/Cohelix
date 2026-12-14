param(
  [string]$SourcePath = '',

  [string]$ForegroundPath = '',

  [string]$BackgroundPath = '',

  [string]$MonochromePath = '',

  [Parameter(Mandatory = $true)]
  [string]$OutputRoot,

  [Parameter(Mandatory = $true)]
  [string]$Targets,

  [string]$WebOutDir = '',

  [string]$StagingDir = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$targetList = @($Targets.Split(',') | ForEach-Object { $_.Trim().ToLowerInvariant() } | Where-Object { $_ -ne '' })
if ($targetList.Count -eq 0) {
  throw "No targets specified. Pass a comma-separated list of: steam, web, ios, android, desktop"
}

$validTargets = @('steam', 'web', 'ios', 'android', 'desktop')
foreach ($t in $targetList) {
  if ($validTargets -notcontains $t) {
    throw "Unknown target '$t'. Valid targets: $($validTargets -join ', ')"
  }
}

$wantSteam   = $targetList -contains 'steam'
$wantWeb     = $targetList -contains 'web'
$wantIos     = $targetList -contains 'ios'
$wantAndroid = $targetList -contains 'android'
$wantDesktop = $targetList -contains 'desktop'

if (-not $WebOutDir) {
  if ((Test-Path (Join-Path $OutputRoot 'index.html')) -or (Test-Path (Join-Path $OutputRoot 'public'))) {
    $WebOutDir = Join-Path $OutputRoot 'public'
  } else {
    $WebOutDir = Join-Path $OutputRoot 'web'
  }
} elseif (-not [System.IO.Path]::IsPathRooted($WebOutDir)) {
  $WebOutDir = Join-Path $OutputRoot $WebOutDir
}

if (-not $StagingDir) {
  $StagingDir = Join-Path $OutputRoot '_workbench\icon-staging'
} elseif (-not [System.IO.Path]::IsPathRooted($StagingDir)) {
  $StagingDir = Join-Path $OutputRoot $StagingDir
}

function Ensure-Dir([string]$path) {
  if (-not (Test-Path $path)) { New-Item -ItemType Directory -Path $path -Force | Out-Null }
}

function Resize-SquareBitmap([System.Drawing.Bitmap]$src, [int]$size, [bool]$opaque = $false) {
  $fmt = if ($opaque) {
    [System.Drawing.Imaging.PixelFormat]::Format24bppRgb
  } else {
    [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
  }
  $dst = New-Object System.Drawing.Bitmap($size, $size, $fmt)
  $g = [System.Drawing.Graphics]::FromImage($dst)
  try {
    if ($opaque) {
      $g.Clear([System.Drawing.Color]::Black)
    } else {
      $g.Clear([System.Drawing.Color]::Transparent)
    }
    $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $wrapMode = New-Object System.Drawing.Imaging.ImageAttributes
    try {
      $wrapMode.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
      $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
      $g.DrawImage($src, $rect, 0, 0, $src.Width, $src.Height, [System.Drawing.GraphicsUnit]::Pixel, $wrapMode)
    } finally {
      $wrapMode.Dispose()
    }
  } finally {
    $g.Dispose()
  }
  return $dst
}

function Save-Jpeg([System.Drawing.Bitmap]$bmp, [string]$outPath, [long]$quality = 95) {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $quality)
  $bmp.Save($outPath, $codec, $encParams)
  $encParams.Dispose()
}

# C# helper for supersampled anti-aliased squircle (exponent=3.8 Apple-style) and circle (exponent=2.0) masks
Add-Type -ReferencedAssemblies 'System.Drawing' -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class IconShapeMask {
  public static void ApplySuperellipse(Bitmap bmp, double exponent, bool subtleRim = false) {
    int w = bmp.Width;
    int h = bmp.Height;
    double halfW = w * 0.5;
    double halfH = h * 0.5;

    var rect = new Rectangle(0, 0, w, h);
    var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    try {
      int byteCount = Math.Abs(data.Stride) * h;
      byte[] pixels = new byte[byteCount];
      Marshal.Copy(data.Scan0, pixels, 0, byteCount);

      const int samples = 4;
      const double invSamples = 1.0 / samples;
      const double invTotal = 1.0 / (samples * samples);
      double rimInner = (w >= 48) ? Math.Pow(1.0 - Math.Max(1.5 / halfW, 0.012), exponent) : 1.0;

      for (int y = 0; y < h; y++) {
        int rowOffset = y * data.Stride;
        for (int x = 0; x < w; x++) {
          double cx = Math.Abs((x + 0.5 - halfW) / halfW);
          double cy = Math.Abs((y + 0.5 - halfH) / halfH);
          double centerVal = Math.Pow(cx, exponent) + Math.Pow(cy, exponent);

          int idx = rowOffset + x * 4;
          if (centerVal < 0.65) {
            continue;
          }
          if (centerVal > 1.45) {
            pixels[idx + 3] = 0;
            pixels[idx + 2] = 0;
            pixels[idx + 1] = 0;
            pixels[idx + 0] = 0;
            continue;
          }

          int inside = 0;
          for (int sy = 0; sy < samples; sy++) {
            double py = y + (sy + 0.5) * invSamples;
            double ny = Math.Abs((py - halfH) / halfH);
            double nyPow = Math.Pow(ny, exponent);
            for (int sx = 0; sx < samples; sx++) {
              double px = x + (sx + 0.5) * invSamples;
              double nx = Math.Abs((px - halfW) / halfW);
              if (Math.Pow(nx, exponent) + nyPow <= 1.0) {
                inside++;
              }
            }
          }

          if (inside == 0) {
            pixels[idx + 3] = 0;
            pixels[idx + 2] = 0;
            pixels[idx + 1] = 0;
            pixels[idx + 0] = 0;
          } else {
            if (subtleRim && w >= 48 && centerVal >= rimInner && centerVal <= 1.0) {
              double blend = 0.14;
              pixels[idx + 0] = (byte)Math.Min(255, Math.Round(pixels[idx + 0] * (1.0 - blend) + 255.0 * blend));
              pixels[idx + 1] = (byte)Math.Min(255, Math.Round(pixels[idx + 1] * (1.0 - blend) + 255.0 * blend));
              pixels[idx + 2] = (byte)Math.Min(255, Math.Round(pixels[idx + 2] * (1.0 - blend) + 255.0 * blend));
            }
            if (inside < samples * samples) {
              double cov = inside * invTotal;
              pixels[idx + 3] = (byte)Math.Round(pixels[idx + 3] * cov);
            }
          }
        }
      }

      Marshal.Copy(pixels, 0, data.Scan0, byteCount);
    } finally {
      bmp.UnlockBits(data);
    }
  }
}
'@

if ($SourcePath) {
  $srcImg = [System.Drawing.Bitmap]::new($SourcePath)
} elseif ($ForegroundPath -and $BackgroundPath) {
  $bgTmp = [System.Drawing.Bitmap]::new($BackgroundPath)
  $fgTmp = [System.Drawing.Bitmap]::new($ForegroundPath)
  try {
    $srcImg = New-Object System.Drawing.Bitmap(1024, 1024, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $gComp = [System.Drawing.Graphics]::FromImage($srcImg)
    try {
      $gComp.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
      $gComp.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $gComp.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $gComp.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $gComp.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $gComp.DrawImage($bgTmp, 0, 0, 1024, 1024)
      $gComp.DrawImage($fgTmp, 0, 0, 1024, 1024)
    } finally {
      $gComp.Dispose()
    }
  } finally {
    $bgTmp.Dispose()
    $fgTmp.Dispose()
  }
} else {
  throw "Provide either -SourcePath or both -ForegroundPath and -BackgroundPath."
}
try {
  Write-Output ("Source dimensions: {0}x{1}" -f $srcImg.Width, $srcImg.Height)
  Write-Output ("Selected targets:  {0}" -f ($targetList -join ', '))

  # Steam: Full-bleed opaque square sizes (Steam flattens alpha to black)
  if ($wantSteam) {
    $squareStage = Join-Path $StagingDir 'square'
    Ensure-Dir $squareStage
    Ensure-Dir (Join-Path $OutputRoot 'steam\icons')

    $squareSizes = @(16, 24, 32, 48, 64, 128, 184, 256, 512, 1024)
    foreach ($s in $squareSizes) {
      $bmp = Resize-SquareBitmap $srcImg $s $false
      try {
        $bmp.Save((Join-Path $squareStage ("square-{0}.png" -f $s)), [System.Drawing.Imaging.ImageFormat]::Png)
        if ($s -eq 184)  { Save-Jpeg $bmp (Join-Path $OutputRoot 'steam\icons\community-icon-184.jpg') 95 }
        if ($s -eq 256)  { $bmp.Save((Join-Path $OutputRoot 'steam\icons\shortcut-icon-256.png'), [System.Drawing.Imaging.ImageFormat]::Png) }
        if ($s -eq 512)  { $bmp.Save((Join-Path $OutputRoot 'steam\icons\shortcut-icon-512.png'), [System.Drawing.Imaging.ImageFormat]::Png) }
        if ($s -eq 1024) { $bmp.Save((Join-Path $OutputRoot 'steam\icons\master-1024.png'), [System.Drawing.Imaging.ImageFormat]::Png) }
      } finally {
        $bmp.Dispose()
      }
    }
  }

  # Desktop / Electron: Apple-style squircle rounded corners with transparent background
  if ($wantDesktop) {
    $desktopStage = Join-Path $StagingDir 'desktop-squircle'
    Ensure-Dir $desktopStage
    Ensure-Dir (Join-Path $OutputRoot 'build')

    $desktopSizes = @(16, 24, 32, 48, 64, 128, 256, 512, 1024)
    foreach ($s in $desktopSizes) {
      $bmp = Resize-SquareBitmap $srcImg $s $false
      try {
        [IconShapeMask]::ApplySuperellipse($bmp, 3.8, $true)
        $bmp.Save((Join-Path $desktopStage ("squircle-{0}.png" -f $s)), [System.Drawing.Imaging.ImageFormat]::Png)
        if ($s -eq 512) {
          $bmp.Save((Join-Path $OutputRoot 'build\icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
        }
      } finally {
        $bmp.Dispose()
      }
    }
  }

  # Web: Apple-style squircle rounded corners with transparent background
  if ($wantWeb) {
    $webIconsDir = Join-Path $WebOutDir 'icons'
    Ensure-Dir $WebOutDir
    Ensure-Dir $webIconsDir

    $webSizes = @(16, 32, 48, 64, 128, 180, 192, 256, 512, 1024)
    foreach ($s in $webSizes) {
      $bmp = Resize-SquareBitmap $srcImg $s $false
      try {
        [IconShapeMask]::ApplySuperellipse($bmp, 3.8, $true)
        $bmp.Save((Join-Path $webIconsDir ("icon-{0}.png" -f $s)), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $bmp.Dispose()
      }
    }

    # iOS home-screen touch icon must be opaque (alpha=255) so iOS never renders black corners
    $appleBmp = Resize-SquareBitmap $srcImg 180 $true
    try {
      $appleBmp.Save((Join-Path $WebOutDir 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $appleBmp.Dispose()
    }
  }

  # iOS: Strictly opaque full-bleed squares (App Store rejects alpha channel)
  if ($wantIos) {
    $iosDir = Join-Path $OutputRoot 'ios\AppIcon.appiconset'
    Ensure-Dir $iosDir

    $iosSizes = @(20, 29, 40, 58, 60, 76, 80, 87, 120, 152, 167, 180, 1024)
    foreach ($s in $iosSizes) {
      $bmp = Resize-SquareBitmap $srcImg $s $true
      try {
        $bmp.Save((Join-Path $iosDir ("icon-{0}.png" -f $s)), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $bmp.Dispose()
      }
    }
  }

  # Android: 512 Play Store opaque PNG + mipmap squircle/circle launchers + 432 adaptive foreground
  if ($wantAndroid) {
    $androidDir = Join-Path $OutputRoot 'android'
    Ensure-Dir $androidDir

    $playBmp = Resize-SquareBitmap $srcImg 512 $true
    try {
      $playBmp.Save((Join-Path $androidDir 'play-store-512.png'), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $playBmp.Dispose()
    }

    $mipmaps = @(
      @{ dir = 'mipmap-mdpi';    size = 48  },
      @{ dir = 'mipmap-hdpi';    size = 72  },
      @{ dir = 'mipmap-xhdpi';   size = 96  },
      @{ dir = 'mipmap-xxhdpi';  size = 144 },
      @{ dir = 'mipmap-xxxhdpi'; size = 192 }
    )
    foreach ($m in $mipmaps) {
      $mDir = Join-Path $androidDir ("res\" + $m.dir)
      Ensure-Dir $mDir

      $sqBmp = Resize-SquareBitmap $srcImg $m.size $false
      try {
        [IconShapeMask]::ApplySuperellipse($sqBmp, 5.0)
        $sqBmp.Save((Join-Path $mDir 'ic_launcher.png'), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $sqBmp.Dispose()
      }

      $rndBmp = Resize-SquareBitmap $srcImg $m.size $false
      try {
        [IconShapeMask]::ApplySuperellipse($rndBmp, 2.0)
        $rndBmp.Save((Join-Path $mDir 'ic_launcher_round.png'), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $rndBmp.Dispose()
      }
    }

    $fgDir = Join-Path $androidDir 'res\mipmap-xxxhdpi'
    Ensure-Dir $fgDir

    if ($ForegroundPath) {
      $fgSrc = [System.Drawing.Bitmap]::new($ForegroundPath)
      try {
        $fgBmp = Resize-SquareBitmap $fgSrc 432 $false
      } finally {
        $fgSrc.Dispose()
      }
    } else {
      $fgBmp = Resize-SquareBitmap $srcImg 432 $false
    }
    try {
      $fgBmp.Save((Join-Path $fgDir 'ic_launcher_foreground.png'), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $fgBmp.Dispose()
    }

    if ($BackgroundPath) {
      $bgSrc = [System.Drawing.Bitmap]::new($BackgroundPath)
      try {
        $bgBmp = Resize-SquareBitmap $bgSrc 432 $true
      } finally {
        $bgSrc.Dispose()
      }
      try {
        $bgBmp.Save((Join-Path $fgDir 'ic_launcher_background.png'), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $bgBmp.Dispose()
      }
    }

    if ($MonochromePath) {
      $monoSrc = [System.Drawing.Bitmap]::new($MonochromePath)
      try {
        $monoBmp = Resize-SquareBitmap $monoSrc 432 $false
      } finally {
        $monoSrc.Dispose()
      }
      try {
        $monoBmp.Save((Join-Path $fgDir 'ic_launcher_monochrome.png'), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $monoBmp.Dispose()
      }
    }
  }
} finally {
  $srcImg.Dispose()
}

Write-Output "Exported all requested PNG/JPG icon assets successfully."
