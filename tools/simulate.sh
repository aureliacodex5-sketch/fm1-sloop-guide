#!/bin/bash
set -eu
project="$(cd "$(dirname "$0")"/.. && pwd)"
cd "${1:?Indica il percorso del checkout di sloop-fm1}"
mkdir -p build/gen build/lesson
for h in font icons tables samples drumkits fm6_patches logo; do
    name="felucca_$h"
    if [ "$h" = logo ]; then name=sloop_logo; fi
    if [ "$h" = fm6_patches ]; then name=felucca_fm6; fi
    python3 "tools/gen_$h.py" "build/gen/$name.h" > "build/$h.log"
done
cc -O2 -fwrapv -fno-strict-aliasing -w -Ibuild/gen -Ifirmware/src -Ifirmware/hal -Itests "$project/tools/panel-test.c" -lm -o build/lesson/test
build/lesson/test build/lesson
if [ "${2:-}" = "--audio" ]; then
    for part in 1 2 3 4 5 6 7 8; do
        build/lesson/test build/lesson "$part"
    done
    python3 "$project/tools/pack-audio.py" build/lesson
fi
if [ "${2:-}" = "--screens" ]; then
    work="$(mktemp -d "$project/.screens.XXXXXXXX")"
    trap 'rm -rf -- "$work"' EXIT
    # In a local copy of the test fixture, allow section A to be empty
    # for the first save. Leave the firmware and its checkout untouched.
    sed -e 's/static uint32_t arrangement_ready(void) { return 3; }/static uint32_t occupied_sections = 3; static uint32_t arrangement_ready(void) { return occupied_sections; }/' \
        -e 's/fm1_ms += wdt_tick_ms;/extern void calibration_tick(void); if (wdt_tick_ms) calibration_tick(); fm1_ms += wdt_tick_ms;/' \
        tests/ui_pages_test.c > "$work/ui_pages_test.c"
    cc -O2 -fwrapv -fno-strict-aliasing -w -I"$work" -Ibuild/gen -Ifirmware/src -Ifirmware/hal -Itests "$project/tools/screens.c" -lm -o build/lesson/screens
    build/lesson/screens "$work"
    python3 "$project/tools/pack-screens.py" "$work"
fi
if [ "${2:-}" = "--dance" ] || [ "${2:-}" = "--lead" ] || [ "${2:-}" = "--night" ]; then
    work="$(mktemp -d "$project/.dance.XXXXXXXX")"
    trap 'rm -rf -- "$work"' EXIT
    # The beginner's loop occupies A. Show saving into an empty B.
    sed 's/static uint32_t arrangement_ready(void) { return 3; }/static uint32_t occupied_sections = 1; static uint32_t arrangement_ready(void) { return occupied_sections; }/' tests/ui_pages_test.c > "$work/ui_pages_test.c"
    if [ "$2" = "--night" ]; then
        python3 "$project/tools/night.py" "$work" setup
        cc -O2 -fwrapv -fno-strict-aliasing -w -DNIGHT_CAPTURE -I"$work" -Ibuild/gen -Ifirmware/src -Ifirmware/hal -Itests "$project/tools/dance.c" -lm -o "$work/night"
        "$work/night" "$work" < "$work/events"
        python3 "$project/tools/night.py" "$work" pack
        exit 0
    fi
    if [ "$2" = "--lead" ]; then
        mkdir -p "$work/frames"
        python3 "$project/tools/dance.py" "$work" setup --theme
        sed -i '/^mute /,$d' "$work/events"
        echo workshop >> "$work/events"
        cc -O2 -fwrapv -fno-strict-aliasing -w -DLEAD_CAPTURE -I"$work" -Ibuild/gen -Ifirmware/src -Ifirmware/hal -Itests "$project/tools/dance.c" -lm -o "$work/lead"
        "$work/lead" "$work/frames" --theme < "$work/events"
        python3 "$project/tools/lead.py" "$work/frames" "$PWD"
        exit 0
    fi
    cc -O2 -fwrapv -fno-strict-aliasing -w -I"$work" -Ibuild/gen -Ifirmware/src -Ifirmware/hal -Itests "$project/tools/dance.c" -lm -o build/lesson/dance
    for version in arpeggio intro tema; do
        variant=()
        if [ "$version" = "tema" ]; then variant=(--theme); fi
        if [ "$version" = "intro" ]; then variant=(--intro); fi
        part="$work/$version"
        mkdir -p "$part"
        python3 "$project/tools/dance.py" "$part" setup "${variant[@]}"
        build/lesson/dance "$part" "${variant[@]}" < "$part/events"
        python3 "$project/tools/dance.py" "$part" pack "${variant[@]}"
    done
fi
