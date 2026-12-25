#!/bin/zsh
# Builds "Little Hubert.app" in this folder. Needs only Apple's Command Line Tools.
set -euo pipefail
cd "${0:a:h}"

APP="Little Hubert.app"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

NEW="$WORK/$APP"
mkdir -p "$NEW/Contents/MacOS" "$NEW/Contents/Resources"
swiftc -O -swift-version 5 app/main.swift -o "$NEW/Contents/MacOS/LittleHubert" -framework Cocoa -framework WebKit
cp -R web "$NEW/Contents/Resources/web"
[[ -f app/AppIcon.icns ]] && cp app/AppIcon.icns "$NEW/Contents/Resources/AppIcon.icns"

cat > "$NEW/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Little Hubert</string>
  <key>CFBundleDisplayName</key><string>Little Hubert</string>
  <key>CFBundleIdentifier</key><string>local.littlehubert.game</string>
  <key>CFBundleExecutable</key><string>LittleHubert</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.4.1</string>
  <key>CFBundleVersion</key><string>4</string>
  <key>LSMinimumSystemVersion</key><string>14.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.games</string>
  <key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST

codesign --force --sign - "$NEW"
rm -rf "$APP"
mv "$NEW" "$APP"
echo "Built: $PWD/$APP"
