# Extract only the owner-authorized excerpts. Originals remain untouched.
$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$sourceDir = Join-Path $repoRoot 'assets/card/ae/source/video'
New-Item -ItemType Directory -Path $sourceDir -Force | Out-Null
$clips = @(
    @{ Name='city-mobile'; Input='D:/動画_作業用/mv_2/コンポ 1_1.mp4'; Start=7 },
    @{ Name='city-desktop'; Input='D:/動画_作業用/MVフォルダ/MV_18時/main_1.mp4'; Start=81 }
)
foreach ($clip in $clips) {
    $output = Join-Path $sourceDir ($clip.Name + '.mp4')
    if (Test-Path -LiteralPath $output) { Write-Output ('Already prepared: ' + $clip.Name); continue }
    if (-not (Test-Path -LiteralPath $clip.Input -PathType Leaf)) { throw ('Missing source: ' + $clip.Input) }
    & ffmpeg -hide_banner -loglevel error -ss $clip.Start -i $clip.Input -t 4 -map 0:v:0 -an -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p -movflags +faststart $output
    if ($LASTEXITCODE -ne 0) { throw ('Excerpt encoding failed: ' + $clip.Name) }
}
