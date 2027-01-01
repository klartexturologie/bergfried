set -e
cd "$(dirname "$0")";A=/usr/lib/android-sdk/platforms/android-23/android.jar
cp ../pc/spiel/* assets/spiel/;cp ../app/icon-512.png res/mipmap-xxxhdpi/icon.png;rm -rf out;mkdir -p out/k
javac -nowarn -encoding UTF-8 -source 8 -target 8 -bootclasspath $A -d out/k src/de/bergfried/spiel/Spiel.java
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/k
aapt package -f -M AndroidManifest.xml -S res -A assets -I $A -F out/a.apk
python3 pack.py;zipalign -c 4 out/b.apk
[ -f ~/bergfried.jks ]||keytool -genkeypair -keystore ~/bergfried.jks -storepass "$BF_PASS" -alias b -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Bergfried"
apksigner sign --ks ~/bergfried.jks --ks-pass env:BF_PASS --out Bergfried.apk out/b.apk
