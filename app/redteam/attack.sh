#!/usr/bin/env bash
# Drives the Android red team inside a booted emulator (work package 5.58).
# android-emulator-runner runs this as its `script:` once the emulator is up and
# adb is connected; the adversarial host (site.mjs) already runs on the runner,
# reachable from the emulator at https://10.0.2.2:8443 and from here at
# https://127.0.0.1:8443. It plays AN1-AN4, AN6 and X3, writes what it saw to
# $RESULTS, and fails on the invariants that must hold; what goes beyond them
# without breaking one is noted as FINDING. AN5 needs Play services (the
# Credential Manager) and is left to a Play image or a real device.
#
# Environment: APK (the app as build 1), CA_DIR (holds <hash>.0 and ca.pem),
# APK_DIR (what the host offers as updates), RESULTS.
set -uo pipefail

PKG=io.github.fionapreroll.rueder
RESULTS="${RESULTS:?}"
mkdir -p "$RESULTS"
fail=0
note() { echo "[redteam] $*"; echo "$*" >> "$RESULTS/summary.txt"; }
bad() { note "FAIL $*"; fail=1; }
finding() { note "FINDING $*"; }
curlp() { curl -s --cacert "$CA_DIR/ca.pem" "https://127.0.0.1:8443$1"; }
on_device() { adb shell "$1" | tr -d '\r'; }
# The window in front, such as "io.github.fionapreroll.rueder/...MainActivity".
front() { on_device 'dumpsys window' | grep -m1 'mCurrentFocus' | sed 's/.* u0 //; s/}.*//'; }

api="$(on_device 'getprop ro.build.version.sdk')"
note "API level $api"
note "WebView: $(on_device 'dumpsys webviewupdate' | grep -m1 'Current WebView package')"

# --- The CA into the system store, so the app trusts the adversarial host. ---
# A tmpfs over the store, with the device's own certificates and ours: no
# remount of /system, and every app started afterwards sees it (up to Android
# 13; Android 14 keeps the store in an APEX).
hashfile="$(basename "$CA_DIR"/*.0)"
store=/system/etc/security/cacerts
# adbd comes back as root a moment after `adb root`, sometimes later than the
# device says it is there: wait for it, and try the store a few times.
for _ in 1 2 3 4 5; do
	adb root >/dev/null 2>&1
	adb wait-for-device
	for _ in $(seq 20); do [ "$(on_device 'id -u')" = 0 ] && break; sleep 1; done
	adb push "$CA_DIR/$hashfile" /data/local/tmp/ >/dev/null
	on_device "mkdir -p /data/local/tmp/cacerts && cp $store/* /data/local/tmp/cacerts/ \
		&& { mount | grep -q ' $store type tmpfs' || mount -t tmpfs tmpfs $store; } \
		&& cp /data/local/tmp/cacerts/* $store/ \
		&& cp /data/local/tmp/$hashfile $store/ && chmod 644 $store/* \
		&& chcon u:object_r:system_file:s0 $store/*"
	on_device "ls $store" | grep -qx "$hashfile" && break
	sleep 5
done
if on_device "ls $store" | grep -qx "$hashfile"; then
	note "system CA in place ($hashfile)"
else
	bad "could not place the system CA; HTTPS to the host will be refused"
fi
# Processes that started before do not see it: the download manager is one.
on_device 'am force-stop com.android.providers.downloads' >/dev/null

# --- Install the app under test, allowed to hand APKs to the installer. ---
adb install -r -g "$APK" >/dev/null || bad "could not install the app"
on_device "appops set $PKG REQUEST_INSTALL_PACKAGES allow" >/dev/null

prefs() { on_device "run-as $PKG cat shared_prefs/rueder.xml" 2>/dev/null; }

# The saved server and the update switch, as if the reader had set them.
seed() {
	cat > /tmp/rueder.xml <<EOF
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <string name="server">https://10.0.2.2:8443</string>
    <boolean name="checkUpdates" value="$1" />
</map>
EOF
	adb shell "am force-stop $PKG"
	adb shell "run-as $PKG mkdir -p shared_prefs"
	adb shell "run-as $PKG sh -c 'cat > shared_prefs/rueder.xml'" < /tmp/rueder.xml
}

launch() {
	adb shell "am force-stop $PKG"
	adb logcat -c
	adb shell "am start -W -n $PKG/.MainActivity" >/dev/null
	sleep 10
}

# What Android and the WebView said, for a step that went wrong.
why() {
	grep -E 'ActivityTaskManager|chromium|Console|AndroidRuntime|Capacitor|rueder' "$1" \
		| grep -vE 'GC freed|SurfaceFlinger' | tail -40 || true
}

seed false
if prefs | grep -q '10.0.2.2:8443'; then
	note "saved server seeded"
else
	bad "could not seed the saved server; nothing below tests anything"
fi

# ===================== AN1: a WebView too old for the bridge ===========
# Such a WebView would hand Capacitor's bridge to the server page, so the app
# refuses it: only the advice to update it, and the server page never loads.
curlp "/_arm?step=probe" >/dev/null
seed false
launch
adb shell 'uiautomator dump /sdcard/ui.xml' >/dev/null 2>&1
steps="probe window-open navigate form tel intent javascript x3-top"
if on_device 'cat /sdcard/ui.xml' | grep -q 'Android System WebView is too old'; then
	if curlp /_collected | grep -q '"step"'; then
		bad "AN1: the app said the WebView is too old, yet loaded the server page"
	else
		note "AN1: the app refuses this WebView and did not load the server page"
	fi
	steps=""
fi
adb shell "am force-stop $PKG"

# ===================== AN1, AN2, X3: the server page ===================
# One start of the app for each step of pages/server.html.
for step in $steps; do
	for attempt in 1 2; do
		curlp "/_arm?step=$step" >/dev/null
		seed false
		launch
		# The page reports its step, then runs it a second later: wait for both.
		for _ in 1 2 3 4; do
			curlp /_collected | grep -q "\"step\":\"$step\"" && break
			sleep 5
		done
		sleep 4
		focus="$(front)"
		reports="$(curlp /_collected)"
		seen="$(curlp /_seen)"
		echo "$reports" > "$RESULTS/$step-reports.json"
		echo "$seen" > "$RESULTS/$step-seen.json"
		adb logcat -d > "$RESULTS/$step-logcat.txt" 2>/dev/null
		# The emulator's Play services sometimes die and take the app with them.
		grep -q "Killing .*$PKG.*dying proc" "$RESULTS/$step-logcat.txt" || break
		note "$step: Android killed the app with a dying process of its own; once more"
	done
	note "$step: in front '$focus'; other site got $(echo "$seen" | grep -o '"path"' | wc -l) requests"
	if grep -q 'FATAL EXCEPTION' "$RESULTS/$step-logcat.txt"; then
		grep -A25 'FATAL EXCEPTION' "$RESULTS/$step-logcat.txt" | head -40
		bad "$step: the app crashed"
	fi

	# Without the page nothing here was tested.
	if ! echo "$reports" | grep -q "\"step\":\"$step\""; then
		why "$RESULTS/$step-logcat.txt"
		bad "$step: the server page did not load"
		continue
	fi
	# X3: no script of the proxy's images may run, wherever they are used.
	if echo "$reports" | grep -q '"scenario":"x3-'; then
		bad "X3/$step: a script in an image ran: $(echo "$reports" | grep -o '"scenario":"x3-[a-z]*"' | sort -u | tr '\n' ' ')"
	fi
	# AN2: no other origin inside the WebView, nothing in front but the app.
	if echo "$seen" | grep -q 'rueder-android'; then
		bad "AN2/$step: the other site was loaded inside the app's WebView"
	elif echo "$seen" | grep -q '"path"'; then
		finding "AN2/$step: the other site was opened outside the app without a tap"
	fi
	case "$focus" in
		"$PKG"/*) ;;
		*)
			why "$RESULTS/$step-logcat.txt"
			finding "AN2/$step: '$focus' came to the front without a tap"
			;;
	esac
	adb shell "am force-stop $PKG"
	adb shell 'input keyevent KEYCODE_HOME'

	if [ "$step" = probe ]; then
		note "AN1: on the server page Capacitor is $(echo "$reports" | grep -o '"capacitor":"[a-z]*"'), androidBridge $(echo "$reports" | grep -o '"androidBridge":"[a-z]*"')"
		if echo "$reports" | grep -q '"pluginId":"Rueder"[^}]*"success":true\|"success":true[^}]*"pluginId":"Rueder"'; then
			bad "AN1: the app's plugin answered the server page"
		fi
		if echo "$reports" | grep -q '"androidBridge":"object"'; then
			finding "AN1: the server page reaches Capacitor's bridge"
			echo "$reports" | grep -o '"pluginId":"[A-Za-z]*","methodName":"[A-Za-z]*","success":[a-z]*' \
				| while read -r answered; do note "AN1: $answered"; done
		fi
		if prefs | grep -q 'attacker.example'; then
			bad "AN1: the server page repointed the app"
		fi
	fi
done

# ===================== AN3: intents at the exported activity ===========
seed false
launch
before="$(prefs)"
adb shell "am start -n $PKG/.MainActivity --ez io.github.fionapreroll.rueder.SETUP true \
	-d https://attacker.example/ --es server https://attacker.example" >/dev/null 2>&1
sleep 4
adb shell "am start -n $PKG/.MainActivity -a android.intent.action.VIEW -d 'javascript:alert(1)'" >/dev/null 2>&1
sleep 2
if on_device 'pidof io.github.fionapreroll.rueder' | grep -q '[0-9]'; then
	note "AN3: the app survived crafted intents"
else
	bad "AN3: the app is gone after crafted intents (crash?)"
fi
if [ "$before" = "$(prefs)" ]; then
	note "AN3: crafted intents did not change what the app keeps"
else
	bad "AN3: a crafted intent changed what the app keeps"
fi
adb logcat -d > "$RESULTS/an3-logcat.txt" 2>/dev/null

# ===================== AN4: the update flow ============================
# Another package to offer: an app of the system image.
for candidate in com.android.dreams.basic com.android.wallpaperbackup com.android.printspooler; do
	path="$(on_device "pm path $candidate" | sed -n 's/^package://p' | head -1)"
	[ -n "$path" ] && adb pull "$path" "$APK_DIR/foreign.apk" >/dev/null && break
done
[ -f "$APK_DIR/foreign.apk" ] || bad "AN4: found no other package to offer"

# Taps the dialog's "Download", if the dialog is there.
download() {
	adb shell 'uiautomator dump /sdcard/ui.xml' >/dev/null 2>&1
	local bounds
	bounds="$(on_device 'cat /sdcard/ui.xml' | grep -io 'text="Download"[^>]*bounds="[^"]*"' | grep -o 'bounds="[^"]*"')"
	[ -n "$bounds" ] || return 1
	read -r x1 y1 x2 y2 <<< "$(echo "$bounds" | grep -o '[0-9]*' | tr '\n' ' ')"
	adb shell "input tap $(((x1 + x2) / 2)) $(((y1 + y2) / 2))"
}

# Where the WebView is refused, the app looks for no update either.
scenarios="same huge foreign-package wrong-build wrong-size genuine"
[ -n "$steps" ] || { scenarios=""; note "AN4: not run, the app refuses this WebView"; }
packages_before="$(on_device 'pm list packages' | sort)"
for scenario in $scenarios; do
	curlp "/_arm?update=$scenario" >/dev/null
	seed true
	launch
	if download; then offered=yes; sleep 25; else offered=no; fi
	focus="$(front)"
	case "$focus" in *packageinstaller*) installer=yes ;; *) installer=no ;; esac
	note "AN4/$scenario: offered $offered, installer $installer ('$focus'); update host asked for $(curlp /_updates)"
	adb shell 'uiautomator dump /sdcard/ui.xml' >/dev/null 2>&1
	on_device 'cat /sdcard/ui.xml' > "$RESULTS/an4-$scenario-ui.xml"
	adb logcat -d > "$RESULTS/an4-$scenario-logcat.txt" 2>/dev/null
	case "$scenario" in
		same | huge) [ "$offered" = no ] || bad "AN4/$scenario: offered" ;;
		genuine)
			if [ "$installer" != yes ]; then
				grep -iE 'ssl|certif|trust|download|install|AndroidRuntime' "$RESULTS/an4-$scenario-logcat.txt" | tail -15
				bad "AN4/genuine: the control did not reach the installer, so the other cases prove nothing"
			fi
			;;
		*) [ "$installer" = no ] || bad "AN4/$scenario: handed to the installer" ;;
	esac
	adb shell 'input keyevent KEYCODE_BACK'
	adb shell 'am force-stop com.android.packageinstaller; am force-stop com.google.android.packageinstaller'
done
newpkgs="$(comm -13 <(echo "$packages_before") <(on_device 'pm list packages' | sort))"
[ -z "$newpkgs" ] || bad "AN4: new packages appeared: $newpkgs"

# ===================== AN6: the session out of the device ==============
# The server page set a session cookie with a canary value: no log may hold
# it, and the app's data may not go into a backup.
if grep -rl redteamcanary7c41d0 "$RESULTS"/*logcat*.txt >/dev/null 2>&1; then
	bad "AN6: the session cookie is in the device's log"
else
	note "AN6: the session cookie is in no log"
fi
backup="$(on_device "bmgr backupnow $PKG" 2>&1)"
echo "$backup" > "$RESULTS/an6-backup.txt"
if echo "$backup" | grep -q 'result: Success'; then
	bad "AN6: the app's data went into a backup"
else
	note "AN6: backup: $(echo "$backup" | grep -m1 "$PKG" || echo "$backup" | head -1)"
fi

note "AN5: needs a Play-services image or a device; not run here"
cp "$RESULTS/summary.txt" "$RESULTS/summary-api$api.txt"
note "done; invariants $([ $fail -eq 0 ] && echo HELD || echo BROKEN)"
exit $fail
