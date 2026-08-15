# Rebuild Metronoma AVD into a sane phone profile (no punch-hole, real size, audio on).
#   powershell -ExecutionPolicy Bypass -File D:\FTP\node\metronoma-app\scripts\tune-emulator.ps1

$ErrorActionPreference = "Continue"
$env:ANDROID_HOME = "D:\Personal\AndroidSDK"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:ANDROID_AVD_HOME = "D:\Personal\AndroidAVD"
$adb = Join-Path $env:ANDROID_HOME "platform-tools\adb.exe"
$emu = Join-Path $env:ANDROID_HOME "emulator\emulator.exe"
$avdName = "Metronoma_API35"
$cfg = Join-Path $env:ANDROID_AVD_HOME "$avdName.avd\config.ini"

Write-Host "Stopping emulator..."
& $adb emu kill 2>$null
Start-Sleep -Seconds 2
Get-Process qemu-system-x86_64,emulator -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

if (-not (Test-Path $cfg)) { throw "AVD config missing: $cfg" }

$content = Get-Content $cfg -Raw
function Set-Ini([string]$key, [string]$value) {
  $script:content = [regex]::Replace(
    $script:content,
    "(?m)^$([regex]::Escape($key))\s*=.*$",
    "$key = $value"
  )
  if ($script:content -notmatch "(?m)^$([regex]::Escape($key))\s*=") {
    $script:content = $script:content.TrimEnd() + "`r`n$key = $value`r`n"
  }
}

# Pixel 7 punch-hole cutout is what drew the black half-circle — use Pixel 4 (no hole).
Set-Ini "hw.device.name" "pixel_4"
Set-Ini "hw.device.manufacturer" "Google"
# Normal phone canvas (faster than 1080x2400, still looks like a phone)
Set-Ini "hw.lcd.width" "1080"
Set-Ini "hw.lcd.height" "1920"
Set-Ini "hw.lcd.density" "320"
Set-Ini "hw.lcd.vsync" "60"
Set-Ini "hw.ramSize" "4096"
Set-Ini "hw.cpu.ncore" "4"
Set-Ini "hw.gpu.enabled" "yes"
Set-Ini "hw.gpu.mode" "host"
Set-Ini "showDeviceFrame" "no"
Set-Ini "skin.name" "no_skin"
Set-Ini "skin.path" "_no_skin"
Set-Ini "skin.dynamic" "yes"
Set-Ini "disk.cachePartition" "yes"
Set-Ini "vm.heapSize" "256M"
# Cameras off — and no cutout chrome
Set-Ini "hw.camera.back" "none"
Set-Ini "hw.camera.front" "none"
Set-Ini "hw.gps" "no"
Set-Ini "hw.accelerometer" "yes"
Set-Ini "hw.gyroscope" "yes"
Set-Ini "hw.battery" "yes"
# Audio REQUIRED for metronome clicks
Set-Ini "hw.audioInput" "yes"
Set-Ini "hw.audioOutput" "yes"
Set-Ini "fastboot.forceColdBoot" "no"
Set-Ini "fastboot.forceFastBoot" "yes"

Set-Content -Path $cfg -Value $content -Encoding ASCII
Write-Host "Updated $cfg (pixel_4, 1080x1920@320, audio on, no skin)"

# Wipe quickboot so cutout/skin changes actually apply
$snap = Join-Path $env:ANDROID_AVD_HOME "$avdName.avd\snapshots"
if (Test-Path $snap) {
  Remove-Item -Recurse -Force $snap -ErrorAction SilentlyContinue
  Write-Host "Cleared quickboot snapshots"
}

Write-Host "Cold-booting $avdName..."
$args = @(
  "-avd", $avdName,
  "-gpu", "host",
  "-skin", "1080x1920",
  "-no-boot-anim",
  "-no-snapshot-load",
  "-accel", "on",
  "-memory", "4096",
  "-cores", "4"
)
Start-Process -FilePath $emu -ArgumentList $args -WindowStyle Normal

Write-Host "Waiting for device (up to 4 min)..."
$deadline = (Get-Date).AddMinutes(4)
$booted = $false
do {
  Start-Sleep -Seconds 5
  $devs = & $adb devices 2>$null | Out-String
  if ($devs -match "emulator-\d+\s+device") {
    $boot = (& $adb shell getprop sys.boot_completed 2>$null | Out-String).Trim()
    Write-Host ("boot_completed=" + $boot)
    if ($boot -eq "1") { $booted = $true; break }
  } else {
    Write-Host "waiting for emulator in adb..."
  }
} while ((Get-Date) -lt $deadline)

if (-not $booted) {
  Write-Host "WARNING: boot not confirmed. Check emulator window."
  exit 1
}

Write-Host "Applying runtime display/audio/perf settings..."
& $adb shell wm size reset
& $adb shell wm density 320
& $adb shell settings put global window_animation_scale 0
& $adb shell settings put global transition_animation_scale 0
& $adb shell settings put global animator_duration_scale 0.5
& $adb shell settings put system screen_off_timeout 600000
# Raise media volume (stream 3) so clicks are audible
& $adb shell media volume --show 2>$null
& $adb shell cmd media_session volume --stream 3 --set 12 2>$null
& $adb shell settings put system volume_music_speaker 12 2>$null
& $adb reverse tcp:8081 tcp:8081

$size = & $adb shell wm size 2>$null | Out-String
$dens = & $adb shell wm density 2>$null | Out-String
Write-Host $size.Trim()
Write-Host $dens.Trim()
Write-Host "Done. Profile: Pixel 4 / 1080x1920@320 / no punch-hole / audio on."
Write-Host "Then: cd D:\FTP\node\metronoma-app && npm start"
