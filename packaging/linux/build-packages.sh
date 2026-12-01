#!/usr/bin/env bash
# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
# Makes Kalliope's Linux x86_64 packages from a release build:
#   kalliope-VERSION-linux-x86_64.tar.gz, kalliope-VERSION-amd64.deb, kalliope-VERSION-x86_64.rpm
#   and kalliope-bin.PKGBUILD (packaging/aur/PKGBUILD with the tarball's checksum).
#
#   packaging/linux/build-packages.sh VERSION BIN_DIR ORT_LIB MODEL_DIR POCKET_DIR PREDICT_DIR OUT_DIR
#
# VERSION is what people see: 0.1 (0.0-test.N for a test of the release workflow). BIN_DIR holds kalliope and
# kalliope-cli (target/release). ORT_LIB is libonnxruntime.so.X.Y.Z, MODEL_DIR the Klein model and
# POCKET_DIR the Pocket TTS model, PREDICT_DIR the files of the proposed words (one per language), as
# tools/fetch_assets.py unpacks them (each with its LICENSE and notices). Everything goes inside the
# packages: once installed, Kalliope downloads nothing.
# Needs dpkg-deb, dpkg-shlibdeps (dpkg-dev) and rpmbuild (rpm).
set -euo pipefail

if [ $# -ne 7 ]; then
    sed -n '3,14p' "$0" >&2
    exit 2
fi
version=$1 bin_dir=$2 ort_lib=$3 model_dir=$4 pocket_dir=$5 predict_dir=$6 out=$7
root=$(cd "$(dirname "$0")/../.." && pwd)
id=io.github.sansevieria_ou.kalliope
# Debian and RPM sort a tilde before everything else, so a test of the workflow, 0.0~test.N, comes before any version.
package_version=${version/-/\~}

for program in kalliope kalliope-cli; do
    if [ ! -x "$bin_dir/$program" ]; then
        echo "build-packages.sh: $bin_dir/$program is missing; build it with cargo build --release" >&2
        exit 1
    fi
done
ort_dir=$(dirname "$(dirname "$ort_lib")")
ort_name=$(basename "$ort_lib")
if [[ ! -f $ort_lib || $ort_name != libonnxruntime.so.*.*.* || ! -f $ort_dir/LICENSE ]]; then
    echo "build-packages.sh: $ort_lib is not an ONNX Runtime library from its release archive" >&2
    exit 1
fi
# The folders the programs look for under share/kalliope/ (crates/voice: KLEIN_FOLDER, POCKET_FOLDER).
klein_folder=klein-tts-x1.5-pro pocket_folder=pocket-tts-italian
for f in "$model_dir"/{encoder.onnx,decoder.onnx,model.json,LICENSE,NOTICE.txt} \
    "$pocket_dir"/{flow_lm.onnx,mimi_decoder.onnx,mimi_encoder.onnx,tokenizer.json,pocket.json,LICENSE,NOTICE.txt} \
    "$predict_dir"/{it.kpred,en.kpred,LICENSE,SOURCES.json}; do
    if [ ! -f "$f" ]; then
        echo "build-packages.sh: $f is missing; get the models with tools/fetch_assets.py model, pocket and predict" >&2
        exit 1
    fi
done

# The icons must be those the drawing and the tokens make: a stale one stops the build here, not in a user's menu.
(cd "$root" && python3 -I tools/marchio.py --check >/dev/null) || {
    echo "build-packages.sh: the icons do not match design-system/marchio; run python3 -I tools/marchio.py" >&2
    exit 1
}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out"
out=$(cd "$out" && pwd)
# Licence notices of the Rust crates compiled into the programs (MIT, Apache-2.0 and others
# require them next to the binaries).
(cd "$root" && python3 tools/third_party_licenses.py) > "$work/THIRD_PARTY_LICENSES.txt"
# Same input, same files: timestamps come from the last commit.
export SOURCE_DATE_EPOCH=${SOURCE_DATE_EPOCH:-$(git -C "$root" log -1 --format=%ct 2>/dev/null || date +%s)}

# A model folder: its files into share/kalliope/FOLDER, its licence and notices into share/doc/kalliope/DOC.
model() {
    local prefix=$1 from=$2 folder=$3 doc=$4 f
    install -d "$prefix/share/kalliope/$folder" "$prefix/share/doc/kalliope/$doc"
    for f in "$from"/*; do
        case $(basename "$f") in
        LICENSE | NOTICE.txt | SOURCES.json) install -m644 "$f" "$prefix/share/doc/kalliope/$doc/" ;;
        *) install -m644 "$f" "$prefix/share/kalliope/$folder/" ;;
        esac
    done
}

# The installed files, laid out under PREFIX as the .deb and .rpm install them into /usr.
# ONNX Runtime goes to PREFIX/LIBDIR: lib/kalliope for the packages, lib for the tarball. The
# programs look for it next to themselves in ../lib/kalliope, then ../lib, and for the models in
# ../share/kalliope.
stage() {
    local prefix=$1 libdir=$2
    install -Dm755 -t "$prefix/bin" "$bin_dir/kalliope" "$bin_dir/kalliope-cli"
    install -Dm755 "$ort_lib" "$prefix/$libdir/$ort_name"
    ln -s "$ort_name" "$prefix/$libdir/libonnxruntime.so.1"
    install -Dm644 -t "$prefix/share/applications" "$root/packaging/linux/$id.desktop"
    # The icons, all written by tools/marchio.py from design-system/marchio/disegno.json and the --segno-* tokens (python3 -I tools/marchio.py --check):
    # the free form, the symbolic one for GNOME (hicolor/symbolic/apps/NAME-symbolic.svg) and the PNGs freedesktop asks for (at least 48x48).
    install -Dm644 -t "$prefix/share/icons/hicolor/scalable/apps" "$root/packaging/linux/$id.svg"
    install -Dm644 -t "$prefix/share/icons/hicolor/symbolic/apps" "$root/packaging/linux/$id-symbolic.svg"
    for size in 48 256; do
        install -Dm644 "$root/packaging/linux/$id-$size.png" "$prefix/share/icons/hicolor/${size}x$size/apps/$id.png"
    done
    install -Dm644 -t "$prefix/share/metainfo" "$root/packaging/linux/$id.metainfo.xml"
    install -Dm644 -t "$prefix/share/doc/kalliope" \
        "$root/LICENSE" "$root/NOTICE" "$root/THIRD_PARTY_NOTICES.md" "$root/CHANGELOG.md" \
        "$work/THIRD_PARTY_LICENSES.txt"
    # ONNX Runtime is MIT-licensed and bundles other code: its notices travel with it.
    install -Dm644 -t "$prefix/share/doc/kalliope/onnxruntime" \
        "$ort_dir/LICENSE" "$ort_dir/ThirdPartyNotices.txt"
    # Skia, the window's renderer, is compiled into the program (BSD-3-Clause: a binary distribution reproduces its notice).
    install -Dm644 "$root/packaging/linux/third-party/Skia-LICENSE" "$prefix/share/doc/kalliope/skia/LICENSE"
    # Klein (Apache-2.0) and Pocket TTS by Kyutai (CC BY 4.0, converted by Kalliope: NOTICE.txt says how).
    model "$prefix" "$model_dir" "$klein_folder" klein-tts
    model "$prefix" "$pocket_dir" "$pocket_folder" pocket-tts
    # The proposed words (#35), counted from Tatoeba (CC BY 2.0 FR) and Wikipedia (CC BY-SA 4.0): LICENSE gives both.
    model "$prefix" "$predict_dir" predict predict
}

# Tarball, with ./install for ~/.local.
name=kalliope-$version-linux-x86_64
stage "$work/$name" lib
install -Dm755 "$root/packaging/linux/install" "$work/$name/install"
tar -C "$work" --sort=name --owner=0 --group=0 --numeric-owner --mtime="@$SOURCE_DATE_EPOCH" \
    -cf - "$name" | gzip -9n > "$out/$name.tar.gz"

# .deb, with dpkg-deb. Linked libraries come from dpkg-shlibdeps; the ones loaded at run time
# are listed by hand (see docs/releasing.md for how they were found).
deb=$work/debian/kalliope
stage "$deb/usr" lib/kalliope
mkdir -p "$deb/DEBIAN"
printf 'Source: kalliope\n\nPackage: kalliope\nArchitecture: amd64\n' > "$work/debian/control"
shlibs=$(cd "$work" && dpkg-shlibdeps -O -xkalliope \
    -e"$deb/usr/bin/kalliope" -e"$deb/usr/bin/kalliope-cli" -e"$deb/usr/lib/kalliope/$ort_name" \
    2> >(grep -v -e 'RPATH' -e 'diversion' >&2) | sed -n 's/^shlibs:Depends=//p')
if [ -z "$shlibs" ]; then
    echo "build-packages.sh: dpkg-shlibdeps found no dependencies" >&2
    exit 1
fi
(cd "$deb" && find usr -type f -print0 | sort -z | xargs -0 md5sum) > "$deb/DEBIAN/md5sums"
cat > "$deb/DEBIAN/control" <<EOF
Package: kalliope
Version: $package_version
Architecture: amd64
Maintainer: Kalliope contributors <https://github.com/SANSEVIERIA-OU/kalliope/issues>
Installed-Size: $(du -sk --exclude=DEBIAN "$deb" | cut -f1)
Depends: $shlibs, libxkbcommon0, libxkbcommon-x11-0, libwayland-client0, libx11-6, libx11-xcb1, libxcb1, libxcursor1, libxi6
Recommends: libpipewire-0.3-0t64 | libpipewire-0.3-0, libopus0, libdbus-1-3
Section: sound
Priority: optional
Homepage: https://github.com/SANSEVIERIA-OU/kalliope
Description: Type, and be heard in video calls
 Kalliope is for people who cannot speak, or find speaking hard. What you type
 during a video call is spoken aloud with a natural voice, through a virtual
 microphone that any call app can select. The voice is made on your computer,
 with the voice models that come in this package: nothing is downloaded.
EOF
dpkg-deb --root-owner-group -Zxz --build "$deb" "$out/kalliope-$version-amd64.deb" >/dev/null

# .rpm, with rpmbuild and packaging/linux/kalliope.spec.
stage "$work/rpm-root/usr" lib/kalliope
rpmbuild -bb --quiet --nodeps --target x86_64 \
    --define "_topdir $work/rpmbuild" \
    --define "pkg_version $package_version" \
    --define "staging $work/rpm-root" \
    --define "use_source_date_epoch_as_buildtime 1" \
    --define "clamp_mtime_to_source_date_epoch 1" \
    "$root/packaging/linux/kalliope.spec"
mv "$work"/rpmbuild/RPMS/x86_64/kalliope-*.rpm "$out/kalliope-$version-x86_64.rpm"

# The AUR recipe for this tarball. pkgver cannot contain "-": 0.0-test.N becomes 0.0_test.N.
sha=$(sha256sum "$out/$name.tar.gz" | cut -d' ' -f1)
sed -e "s/^pkgver=.*/pkgver=${version//-/_}/" -e "s/^sha256sums=.*/sha256sums=('$sha')/" \
    "$root/packaging/aur/PKGBUILD" > "$out/kalliope-bin.PKGBUILD"

ls -l "$out"
