set -e
# Okna drugih aplikacij (npr. neodziven začetni zaslon) ne smejo prestreči gumba Nazaj.
adb shell settings put global hide_error_dialogs 1
adb shell pm disable-user --user 0 com.google.android.googlesdksetup || true
# Tik po zagonu je telefon preobremenjen; počaka, da se umiri.
timeout 90 adb shell am wait-for-broadcast-idle > /dev/null || true
A=android/app/build/outputs/apk
adb install -r $A/debug/app-debug.apk
adb install -r $A/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w io.github.matejbojoglitch.trening.test/androidx.test.runner.AndroidJUnitRunner | tee zapis.txt
grep -q '^OK (1 test)' zapis.txt
napaka() { adb exec-out screencap -p > slike/napaka.png; adb logcat -d -t 300 | grep -iE 'capacitor|health|AndroidRuntime' | tail -60; exit 1; }
node test/android.mjs || napaka
# Samodejna posodobitev: dobra vsebina (900) in vsebina, ki se ne zažene (901).
rm -rf paketi && mkdir -p paketi && cp -r dist paketi/a && cp -r dist paketi/b
sed -i 's/<html/<html data-vsebina="900"/' paketi/a/index.html
sed -i 's/<script[^>]*><\/script>//' paketi/b/index.html
(cd paketi/a && zip -qr ../900.zip .); (cd paketi/b && zip -qr ../901.zip .)
adb reverse tcp:8099 tcp:8099
node test/posodobitev.mjs || napaka
