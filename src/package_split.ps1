$ErrorActionPreference='Stop'
$root='D:/Codex/Workspaces/汐线合辑'
$tools='C:/Users/abrah/Documents/Codex/2026-12-16/new-chat/work'
$java=Join-Path $tools 'jdk17.0.21_1/bin'
$apps=@(
 @{dir='build132_grab';pkg='com.tideline.grab';label='环游-摸鱼';html='摸鱼-1.32.html';icon='src31/icons/grab/res';apk='Tideline-Grab-1.32.apk';code='33';ver='1.32'},
 @{dir='build131_lure';pkg='com.tideline.lure';label='环游-路亚';html='路亚-1.31.html';icon='src31/icons/lure/res';apk='Tideline-Lure-1.31.apk';code='32';ver='1.31'}
)
foreach($app in $apps){
 $bd=Join-Path $root $app.dir
 New-Item -ItemType Directory -Path (Join-Path $bd 'assets'),(Join-Path $bd 'classes'),(Join-Path $bd 'dex') -Force | Out-Null
 Copy-Item -LiteralPath (Join-Path $root $app.html) -Destination (Join-Path $bd 'assets/index.html') -Force
 $mf=[IO.File]::ReadAllText((Join-Path $root 'build18/AndroidManifest.xml')).Replace('package="com.tideline.duo"',('package="'+$app.pkg+'"')).Replace('versionCode="12"',('versionCode="'+$app.code+'"')).Replace('versionName="1.11"',('versionName="'+$app.ver+'"')).Replace('android:label="汐线合辑"',('android:label="'+$app.label+'"'))
 [IO.File]::WriteAllText((Join-Path $bd 'AndroidManifest.xml'),$mf)
 $gj=[IO.File]::ReadAllText((Join-Path $root 'build18/Game.java')).Replace('package com.tideline.duo;',('package '+$app.pkg+';'))
 [IO.File]::WriteAllText((Join-Path $bd 'Game.java'),$gj)
 $sj=[IO.File]::ReadAllText((Join-Path $root 'build18/Sign.java')).Replace('Tideline-Duo-1.11.apk',$app.apk)
 [IO.File]::WriteAllText((Join-Path $bd 'Sign.java'),$sj)
 & (Join-Path $tools 'aapt2.exe') compile --dir (Join-Path $root $app.icon) -o (Join-Path $bd 'compiled.zip')
 if($LASTEXITCODE){throw ('icon compile failed '+$app.apk)}
 Push-Location $bd
 try{
  & (Join-Path $tools 'aapt2.exe') link -I (Join-Path $tools 'android.jar') --manifest AndroidManifest.xml -A assets -o unsigned.apk compiled.zip
  if($LASTEXITCODE){throw ('link failed '+$app.apk)}
  & (Join-Path $java 'javac.exe') --release 8 -classpath (Join-Path $tools 'android.jar') -d classes Game.java
  if($LASTEXITCODE){throw ('javac failed '+$app.apk)}
  & (Join-Path $java 'java.exe') -cp (Join-Path $tools 'd8.jar') com.android.tools.r8.D8 --min-api 24 --lib (Join-Path $tools 'android.jar') --output dex (Get-ChildItem -LiteralPath classes -Recurse -Filter *.class).FullName
  if($LASTEXITCODE){throw ('d8 failed '+$app.apk)}
  & (Join-Path $java 'jar.exe') uf unsigned.apk -C dex classes.dex
  if($LASTEXITCODE){throw ('jar failed '+$app.apk)}
  try{
   $env:TIDEKEY=[System.Net.NetworkCredential]::new('',(Get-Content -LiteralPath (Join-Path $tools 'tidekey.txt') | ConvertTo-SecureString)).Password
   & (Join-Path $java 'javac.exe') -cp (Join-Path $tools 'sign.jar') Sign.java
   if($LASTEXITCODE){throw ('Signer compile failed '+$app.apk)}
   & (Join-Path $java 'java.exe') -cp ".;$tools/sign.jar" Sign
   if($LASTEXITCODE){throw ('APK signing failed '+$app.apk)}
  }finally{Remove-Item Env:TIDEKEY -ErrorAction SilentlyContinue}
 }finally{Pop-Location}
 & (Join-Path $tools 'aapt2.exe') dump badging (Join-Path $root $app.apk) | Select-Object -First 5
}
