#!/bin/bash
set -euo pipefail

dmg=${1:?Specify a notarized DMG}
xcrun stapler validate "$dmg"
spctl --assess --type open --context context:primary-signature --verbose=2 "$dmg"
mount_dir=$(mktemp -d)
trap 'hdiutil detach "$mount_dir" >/dev/null 2>&1 || true; rmdir "$mount_dir" 2>/dev/null || true' EXIT
hdiutil attach -readonly -nobrowse -mountpoint "$mount_dir" "$dmg" >/dev/null
app="$mount_dir/SysMocap.app"
codesign --verify --deep --strict --check-notarization "$app"
spctl --assess --type execute --verbose=2 "$app"
