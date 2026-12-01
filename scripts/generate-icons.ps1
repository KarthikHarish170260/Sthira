# scripts/generate-icons.ps1
# Generates high-resolution branded application icons for Sthira (.png and .ico)
# Uses .NET System.Drawing for anti-aliased vector rendering

Add-Type -AssemblyName System.Drawing

$rootDir = Split-Path -Parent $PSScriptRoot
$resourcesDir = Join-Path $rootDir "resources"
$publicDir = Join-Path $rootDir "public"

if (-not (Test-Path $resourcesDir)) {
    New-Item -ItemType Directory -Path $resourcesDir -Force | Out-Null
}
if (-not (Test-Path $publicDir)) {
    New-Item -ItemType Directory -Path $publicDir -Force | Out-Null
}

function Render-SthiraBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $scale = $size / 256.0

    # 1. Background Rounded Octagon / Shield
    $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $radius = [int](36 * $scale)
    $diam = $radius * 2

    # Draw rounded rectangle background
    $path.AddArc([int](8 * $scale), [int](8 * $scale), $diam, $diam, 180, 90)
    $path.AddArc([int]($size - 8 * $scale - $diam), [int](8 * $scale), $diam, $diam, 270, 90)
    $path.AddArc([int]($size - 8 * $scale - $diam), [int]($size - 8 * $scale - $diam), $diam, $diam, 0, 90)
    $path.AddArc([int](8 * $scale), [int]($size - 8 * $scale - $diam), $diam, $diam, 90, 90)
    $path.CloseFigure()

    # Dark Slate Gradient Fill
    $pt1 = New-Object System.Drawing.PointF(0, 0)
    $pt2 = New-Object System.Drawing.PointF($size, $size)
    $c1 = [System.Drawing.Color]::FromArgb(255, 15, 23, 42)    # #0f172a
    $c2 = [System.Drawing.Color]::FromArgb(255, 7, 10, 15)     # #070a0f
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($pt1, $pt2, $c1, $c2)
    $g.FillPath($bgBrush, $path)

    # Cyan / Emerald Glowing Border
    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180, 6, 182, 212), [Math]::Max(1.5, (4 * $scale)))
    $g.DrawPath($borderPen, $path)

    # 2. Geometric Discrete Graph / Human Pose Nodes (Cyan & Emerald)
    # Head node
    $headX = 128 * $scale
    $headY = 56 * $scale
    $headR = 14 * $scale
    $headBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 16, 185, 129)) # #10b981
    $g.FillEllipse($headBrush, [float]($headX - $headR), [float]($headY - $headR), [float]($headR * 2), [float]($headR * 2))

    # Shoulders
    $lShoulder = New-Object System.Drawing.PointF([float](86 * $scale), [float](92 * $scale))
    $rShoulder = New-Object System.Drawing.PointF([float](170 * $scale), [float](92 * $scale))

    # Spine Center / Pelvis
    $spineMid = New-Object System.Drawing.PointF([float](128 * $scale), [float](132 * $scale))

    # Knees (in athletic stable stance)
    $lKnee = New-Object System.Drawing.PointF([float](76 * $scale), [float](184 * $scale))
    $rKnee = New-Object System.Drawing.PointF([float](180 * $scale), [float](184 * $scale))

    # Feet
    $lFoot = New-Object System.Drawing.PointF([float](64 * $scale), [float](224 * $scale))
    $rFoot = New-Object System.Drawing.PointF([float](192 * $scale), [float](224 * $scale))

    # Connect bones with vibrant glowing cyan pen
    $bonePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 6, 182, 212), [Math]::Max(2.0, (7 * $scale)))
    $bonePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $bonePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    # Draw Upper Body
    $g.DrawLine($bonePen, $lShoulder, $rShoulder)
    $g.DrawLine($bonePen, [System.Drawing.PointF]::new([float]($headX), [float]($headY + $headR)), $spineMid)
    $g.DrawLine($bonePen, $lShoulder, $spineMid)
    $g.DrawLine($bonePen, $rShoulder, $spineMid)

    # Draw Legs / Base Stability
    $g.DrawLine($bonePen, $spineMid, $lKnee)
    $g.DrawLine($bonePen, $spineMid, $rKnee)
    $g.DrawLine($bonePen, $lKnee, $lFoot)
    $g.DrawLine($bonePen, $rKnee, $rFoot)

    # 3. Discrete State Ring around Spine (Mathematical Automaton Invariant)
    $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(220, 139, 92, 246), [Math]::Max(1.5, (3 * $scale))) # Violet
    $ringPen.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dot
    $ringSize = 44 * $scale
    $g.DrawEllipse($ringPen, [float]($spineMid.X - $ringSize/2), [float]($spineMid.Y - $ringSize/2), [float]$ringSize, [float]$ringSize)

    # 4. Joint Keypoint Nodes (Golden / Emerald Nodes)
    $jointPoints = @($lShoulder, $rShoulder, $spineMid, $lKnee, $rKnee, $lFoot, $rFoot)
    $jointBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 245, 158, 11)) # Amber
    $jointRimPen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, [Math]::Max(1.0, (2 * $scale)))
    $jr = 6 * $scale

    foreach ($pt in $jointPoints) {
        $g.FillEllipse($jointBrush, [float]($pt.X - $jr), [float]($pt.Y - $jr), [float]($jr * 2), [float]($jr * 2))
        $g.DrawEllipse($jointRimPen, [float]($pt.X - $jr), [float]($pt.Y - $jr), [float]($jr * 2), [float]($jr * 2))
    }

    $g.Dispose()
    return $bmp
}

Write-Output "[Icons] Rendering Sthira 256x256 application logo..."
$bmp256 = Render-SthiraBitmap 256

$pngPath = Join-Path $resourcesDir "icon.png"
$bmp256.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output "[Icons] Saved: $pngPath"

$faviconPath = Join-Path $publicDir "favicon.png"
$bmp256.Save($faviconPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output "[Icons] Saved: $faviconPath"

# Build Windows multi-resolution .ico file
$icoPath = Join-Path $resourcesDir "icon.ico"
$iconSizes = @(16, 32, 48, 64, 128, 256)
$bitmaps = @()
foreach ($sz in $iconSizes) {
    $bitmaps += Render-SthiraBitmap $sz
}

# Write standard Windows ICO format
$fs = [System.IO.File]::Create($icoPath)
$bw = New-Object System.IO.BinaryWriter($fs)

# ICO Header
$bw.Write([int16]0) # Reserved
$bw.Write([int16]1) # Type: 1 = Icon
$bw.Write([int16]$iconSizes.Count) # Number of images

$pngBytesList = @()
$offset = 6 + (16 * $iconSizes.Count)

for ($i = 0; $i -lt $iconSizes.Count; $i++) {
    $ms = New-Object System.IO.MemoryStream
    $bitmaps[$i].Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $bytes = $ms.ToArray()
    $pngBytesList += ,$bytes
    $ms.Dispose()

    $sz = $iconSizes[$i]
    $wByte = if ($sz -ge 256) { [byte]0 } else { [byte]$sz }
    $hByte = if ($sz -ge 256) { [byte]0 } else { [byte]$sz }

    $bw.Write([byte]$wByte)        # Width
    $bw.Write([byte]$hByte)       # Height
    $bw.Write([byte]0)            # Color count (0 for 256+)
    $bw.Write([byte]0)            # Reserved
    $bw.Write([int16]1)           # Color planes
    $bw.Write([int16]32)          # Bits per pixel
    $bw.Write([int32]$bytes.Length) # Image data size
    $bw.Write([int32]$offset)     # Offset to image data

    $offset += $bytes.Length
}

# Write Image Data
for ($i = 0; $i -lt $pngBytesList.Count; $i++) {
    $bw.Write($pngBytesList[$i])
}

$bw.Flush()
$bw.Close()
$fs.Close()

Write-Output "[Icons] Saved Windows multi-res ICO: $icoPath"

# Cleanup bitmaps
foreach ($b in $bitmaps) { $b.Dispose() }
$bmp256.Dispose()

Write-Output "[Icons] Logo & icon generation complete!"
