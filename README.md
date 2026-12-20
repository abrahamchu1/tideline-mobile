# 环游 · 手机侧（摸鱼 / 路亚）

环游系列两款手机游戏的 Android 侧代码：一个极简 WebView 壳，把打包成单文件 HTML 的 HTML5 游戏跑在离线的 APK 里。

- 环游-摸鱼：`com.tideline.grab`
- 环游-路亚：`com.tideline.lure`
- 隐私政策：https://abrahamchu1.github.io/tideline-privacy

## 目录

- `src/` —— 最新版（1.34）游戏源码：`main.js` / `play.js` / `body.js` / `engine.js` 为主干，`species.json`、`samples.json`、`coast-views.json` 为数据，`atlases/`、`icons/`、`covers/`、`*.ogg` 为资源；`build34.cjs` 是单文件 HTML 的打包脚本；`qa*.js`、`check*.cjs`、`audit.js` 等是校验脚本。
- `android/` —— `Game.java`（WebView 容器）、`AndroidManifest.xml`（模板，打包时替换包名 / 标签 / 版本号）、`Sign.java`（APK v2/v3 签名）。
- `scripts/package.ps1` —— 打 APK：aapt2 编译图标与资源 → javac 编译壳 → d8 生成 dex → apksigner 签名并校验。

## 构建

1. **HTML**

   ```bash
   node src/build34.cjs [tools目录]
   ```

   需要 esbuild（`[tools目录]/node_modules/esbuild`）。脚本会读取旧版 `摸鱼-1.11.html` 作为前缀模板（不入库），可用环境变量 `TIDELINE_TEMPLATE` 指向该文件。

2. **APK**

   ```powershell
   pwsh scripts/package.ps1
   ```

   依赖的工具目录（不入库）：JDK 17、`aapt2.exe`、`android.jar`、`d8.jar`、`sign.jar`（apksigner）、签名证书 `tideline.p12`、证书口令 `tidekey.txt`。可用环境变量 `TIDELINE_TOOLS`、`TIDELINE_JDK` 指定路径，默认取 `scripts/tools/` 与 `tools/jdk17.0.21_1/bin`。

## 说明

- 签名证书与口令不在本仓库，构建需自备。
- `src/` 内的 `build32/33.cjs`、`lure31.cjs`、`package33.ps1` 等为旧版本构建脚本存档，路径按当时的目录写，未做适配。
- 音源自带署名（见打包脚本内 credits）：海鸥录音 *Chroicocephalus philadelphia* / *Larus atricilla* · Tony Phillips · CC BY 3.0；白头鹎 *Pycnonotus sinensis* · CC0；水花 gradha · 公有领域。录音经过剪辑、滤波及音量调整。
