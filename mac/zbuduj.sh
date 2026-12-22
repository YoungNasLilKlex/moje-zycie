#!/bin/bash
# Buduje „Moje Życie.app” w ~/Applications. Wymaga swiftc (Xcode Command Line Tools).
set -euo pipefail
cd "$(dirname "$0")"
CEL="$HOME/Applications/Moje Życie.app"
T="$(mktemp -d)"
trap 'rm -rf "$T"' EXIT
A="$T/app/Contents"
mkdir -p "$A/MacOS" "$A/Resources" "$T/i.iconset" "$HOME/Applications"
swiftc -O -target "$(uname -m)-apple-macosx12.0" -o "$A/MacOS/MojeZycie" main.swift -framework Cocoa -framework EventKit -framework WebKit
for s in 16 32 128 256 512; do
  sips -z $s $s ikona-mac.png --out "$T/i.iconset/icon_${s}x${s}.png" >/dev/null
  d=$((s*2)); sips -z $d $d ikona-mac.png --out "$T/i.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$T/i.iconset" -o "$A/Resources/ikona.icns"
cat > "$A/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Moje Życie</string>
<key>CFBundleDisplayName</key><string>Moje Życie</string>
<key>CFBundleIdentifier</key><string>io.github.youngnaslilklex.mojezycie</string>
<key>CFBundleExecutable</key><string>MojeZycie</string>
<key>CFBundleIconFile</key><string>ikona</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSCalendarsFullAccessUsageDescription</key><string>Moje Życie pokazuje w planie wydarzenia z Twojego kalendarza. Niczego w nim nie zmienia.</string>
<key>NSCalendarsUsageDescription</key><string>Moje Życie pokazuje w planie wydarzenia z Twojego kalendarza. Niczego w nim nie zmienia.</string>
</dict></plist>
P
codesign --force --sign - "$T/app"
if [ -e "$CEL" ]; then
  [ "$(defaults read "$CEL/Contents/Info" CFBundleIdentifier 2>/dev/null)" = "io.github.youngnaslilklex.mojezycie" ] || { echo "Pod $CEL jest inna aplikacja, nie ruszam jej."; exit 1; }
  rm -rf "$CEL"
fi
mv "$T/app" "$CEL"
# Pobieranie kalendarza codziennie o 21:00 (i rano o 7:00). Gdy Mac wtedy śpi, rusza po obudzeniu.
ID=io.github.youngnaslilklex.mojezycie.kalendarz
AG="$HOME/Library/LaunchAgents/$ID.plist"
mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
cat > "$AG" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$ID</string>
<key>ProgramArguments</key><array><string>$CEL/Contents/MacOS/MojeZycie</string><string>--kalendarz</string></array>
<key>StartCalendarInterval</key><array>
<dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>0</integer></dict>
<dict><key>Hour</key><integer>21</integer><key>Minute</key><integer>0</integer></dict>
</array>
<key>StandardErrorPath</key><string>$HOME/Library/Logs/MojeZycie-kalendarz.log</string>
</dict></plist>
P
plutil -lint "$AG" >/dev/null
launchctl bootout "gui/$(id -u)/$ID" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$AG"
echo "Gotowe: $CEL"
