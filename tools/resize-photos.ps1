param(
    [int]$Start = 1,
    [int]$Count = 200
)

Add-Type -AssemblyName System.Drawing

$src = 'D:\Backup_Folder\MA_Christmas\assets'
$dst = 'd:\Metamorphosis SlideShow\public\themes\christmas'
if (-not (Test-Path $dst)) { New-Item -ItemType Directory -Path $dst | Out-Null }

$maxDim = 1600
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$eps = New-Object System.Drawing.Imaging.EncoderParameters 1
$eps.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]85)

$files = Get-ChildItem $src -Filter *.jpg | Sort-Object Name
$i = 0
$written = 0

foreach ($f in $files) {
    $i++
    if ($i -lt $Start) { continue }
    if ($written -ge $Count) { break }

    $outName = 'foto-{0:d3}.jpg' -f $written
    $outPath = Join-Path $dst $outName
    if (Test-Path $outPath) { $written++; continue }

    $img = [System.Drawing.Image]::FromFile($f.FullName)
    try {
        $scale = [math]::Min(1.0, $maxDim / [math]::Max($img.Width, $img.Height))
        $w = [int]($img.Width * $scale)
        $h = [int]($img.Height * $scale)
        $bmp = New-Object System.Drawing.Bitmap $w, $h
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.DrawImage($img, 0, 0, $w, $h)
        $g.Dispose()
        $bmp.Save($outPath, $jpegCodec, $eps)
        $bmp.Dispose()
    } finally {
        $img.Dispose()
    }
    $written++
    Write-Host "$outName <- $($f.Name) ($($img.Width)x$($img.Height) -> ${w}x${h})"
}

Write-Host "Done. Written: $written"