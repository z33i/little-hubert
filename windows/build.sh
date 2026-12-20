#!/bin/zsh
# Builds the Windows version on this Mac. The files to share land in "For Windows" next to this folder.
# Everything it downloads stays inside this folder.
set -euo pipefail
cd "${0:a:h}"
export npm_config_cache="$PWD/.cache/npm" electron_config_cache="$PWD/.cache/electron" ELECTRON_BUILDER_CACHE="$PWD/.cache/builder" CSC_IDENTITY_AUTO_DISCOVERY=false
[[ -d node_modules ]] || npm install --no-audit --no-fund

# A copy of the game, with a round font, because Windows has none of its own
rm -rf web out; cp -R ../web web; rm -f web/.DS_Store
cp node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2 web/nunito.woff2
cp node_modules/@fontsource-variable/nunito/LICENSE web/nunito-LICENSE.txt
sed -i '' 's/ui-rounded/Nunito/g; s/"SF Pro Rounded", //g' web/*.js web/style.css
printf '%s\n' '@font-face { font-family: Nunito; src: url(nunito.woff2) format("woff2"); font-weight: 200 1000; }' | cat - web/style.css > web/style.tmp && mv web/style.tmp web/style.css
# Full screen is F11 on Windows; the key list in the menu should say so
python3 - <<'PY'
s = open('web/ui.js').read(); a = '<span><kbd>E</kbd></span>'; assert s.count(a) == 1
open('web/ui.js', 'w').write(s.replace(a, '<span><kbd>F11</kbd></span><span>Full screen on or off</span>' + a))
PY
mkdir -p res; sips -s format png -Z 512 ../app/AppIcon.icns --out res/icon.png >/dev/null

[[ "${1:-}" == prepare ]] && exit 0
npx electron-builder --win --publish never
mkdir -p "../For Windows"
mv -f "out/Little Hubert Setup.exe" "out/Little Hubert Windows.zip" "../For Windows/"
