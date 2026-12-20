$ErrorActionPreference='Stop'
$tideRoot='D:/Codex/Workspaces/汐线合辑'
$tideTools='C:/Users/abrah/Documents/Codex/2026-12-16/new-chat/work'
$tideJava=Join-Path $tideTools 'jdk17.0.21_1/bin'
Set-Location -LiteralPath (Join-Path $tideRoot 'build25')
New-Item -ItemType Directory -Path classes,dex -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $tideRoot 'build18/Game.java') -Destination Game.java
$tideManifest=[System.IO.File]::ReadAllText((Join-Path $tideRoot 'build18/AndroidManifest.xml')).Replace('versionCode="12"','versionCode="26"').Replace('versionName="1.11"','versionName="1.25"')
[System.IO.File]::WriteAllText((Join-Path $tideRoot 'build25/AndroidManifest.xml'),$tideManifest)
$tideSign=[System.IO.File]::ReadAllText((Join-Path $tideRoot 'build18/Sign.java')).Replace('Tideline-Duo-1.11.apk','Tideline-Duo-1.25.apk')
[System.IO.File]::WriteAllText((Join-Path $tideRoot 'build25/Sign.java'),$tideSign)
& (Join-Path $tideTools 'aapt2.exe') link -I (Join-Path $tideTools 'android.jar') --manifest AndroidManifest.xml -A assets -o unsigned.apk (Join-Path $tideTools 'compiled.zip')
if($LASTEXITCODE){throw 'APK resource link failed'}
& (Join-Path $tideJava 'javac.exe') --release 8 -classpath (Join-Path $tideTools 'android.jar') -d classes Game.java
if($LASTEXITCODE){throw 'Java compile failed'}
& (Join-Path $tideJava 'java.exe') -cp (Join-Path $tideTools 'd8.jar') com.android.tools.r8.D8 --min-api 24 --lib (Join-Path $tideTools 'android.jar') --output dex (Get-ChildItem -LiteralPath classes -Recurse -Filter *.class).FullName
if($LASTEXITCODE){throw 'Dex build failed'}
& (Join-Path $tideJava 'jar.exe') uf unsigned.apk -C dex classes.dex
try{
 $env:TIDEKEY=[System.Net.NetworkCredential]::new('',(Get-Content -LiteralPath (Join-Path $tideTools 'tidekey.txt') | ConvertTo-SecureString)).Password
 & (Join-Path $tideJava 'javac.exe') -cp (Join-Path $tideTools 'sign.jar') Sign.java
 if($LASTEXITCODE){throw 'Signer compile failed'}
 & (Join-Path $tideJava 'java.exe') -cp ".;$tideTools/sign.jar" Sign
 if($LASTEXITCODE){throw 'APK signing failed'}
}finally{Remove-Item Env:TIDEKEY -ErrorAction SilentlyContinue}
& (Join-Path $tideTools 'aapt2.exe') dump badging (Join-Path $tideRoot 'Tideline-Duo-1.25.apk') | Select-Object -First 6
