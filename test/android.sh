set -e
# Okna drugih aplikacij (npr. neodziven začetni zaslon) ne smejo prestreči gumba Nazaj.
adb shell settings put global hide_error_dialogs 1
A=android/app/build/outputs/apk
adb install -r $A/debug/app-debug.apk
adb install -r $A/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w io.github.matejbojoglitch.trening.test/androidx.test.runner.AndroidJUnitRunner | tee zapis.txt
grep -q '^OK (1 test)' zapis.txt
node test/android.mjs || { adb exec-out screencap -p > slike/napaka.png; adb logcat -d -t 300 | grep -iE 'capacitor|health|AndroidRuntime' | tail -60; exit 1; }
