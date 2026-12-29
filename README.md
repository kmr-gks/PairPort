# ペアポート

## Macで遊ぶ

プロジェクトのルートで `open src/main/assets/index.html` を実行するとブラウザで遊べます。

## Android版

1. Android Studio でこのフォルダを開き、SDK Manager で Android SDK Platform 35 と Build-Tools 34.0.0 をインストールします。
2. Gradle JDK は Android Studio 内蔵の JDK 17 または 21 を使い、Gradle Sync を実行します。初回はネット接続が必要です。
3. Device Manager で仮想端末を作成します。Apple Silicon なら arm64-v8a、Intel なら x86_64 を選びます。最近の Android イメージを推奨します。
4. 端末を選び、Run ▶ で起動します。古い試作 APK と署名が異なる場合は新しい仮想端末で試せます。アンインストールすると進捗が消えます。

標準のインストール先を使う場合はターミナルからも実行できます。

```sh
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
./gradlew assembleDebug
# 起動済みの仮想端末または USB デバッグを許可した端末が1台ある場合
./gradlew installDebug
"$ANDROID_HOME/platform-tools/adb" shell am start -n jp.pairport.game/.MainActivity
```

APK は build/outputs/apk/debug/ に出力されます。ゲームのロジックは Node.js 20 以降で `node test.cjs` を実行して検証できます。
