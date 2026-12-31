#!/usr/bin/env bash
# Browser und Systempakete für die Browsertests: install.sh npx playwright -- chromium webkit
# Liegt alles im Zwischenspeicher (action.yml), wird der Paketserver nicht gebraucht; der tröpfelte am 31.12.2026 bis zu 15 Minuten.
set -u
pw=(); while [ "$1" != -- ]; do pw+=("$1"); shift; done; shift
debs="$HOME/.cache/vc-debs"; archiv=/var/cache/apt/archives
sudo rm -f /var/lib/man-db/auto-update # Handbuchseiten braucht hier niemand
if [ -f "$debs/fertig" ]; then
  shopt -s nullglob; pakete=("$debs"/*.deb)
  if { [ ${#pakete[@]} = 0 ] || sudo DEBIAN_FRONTEND=noninteractive timeout -k 10 150 dpkg --force-confold -i "${pakete[@]}" > /tmp/vc-dpkg.log 2>&1; } && timeout -k 10 150 "${pw[@]}" install "$@"; then
    echo "Browser aus dem Zwischenspeicher, ${#pakete[@]} Systempakete"; exit 0
  fi
  echo "Zwischenspeicher passt nicht, lade neu"; tail -5 /tmp/vc-dpkg.log 2>/dev/null || true
  sudo dpkg --configure -a || true; sudo apt-get -y --fix-broken install || true
fi
sudo tee /etc/apt/apt.conf.d/99vc > /dev/null <<'K'
Acquire::Retries "3";
Acquire::http::Timeout "20";
APT::Keep-Downloaded-Packages "true";
K
sudo find "$archiv" -maxdepth 1 -name '*.deb' -delete
gut=
for grenze in 130 300 300; do
  if timeout -k 10 "$grenze" "${pw[@]}" install --with-deps "$@"; then gut=1; break; fi
  sudo pkill -9 apt-get || true; sudo dpkg --configure -a || true
  # Zu langsam: anderer Paketserver. Fertig geladene Pakete bleiben liegen.
  sudo sed -i 's#azure.archive.ubuntu.com#archive.ubuntu.com#g' /etc/apt/apt-mirrors.txt /etc/apt/sources.list /etc/apt/sources.list.d/* 2>/dev/null || true
  sleep 5
done
[ -n "$gut" ] || exit 1
rm -rf "$debs"; mkdir -p "$debs"
sudo find "$archiv" -maxdepth 1 -name '*.deb' -exec cp -t "$debs" {} +
sudo chown -R "$(id -u):$(id -g)" "$debs"; touch "$debs/fertig"
echo "Browser neu geladen, $(ls "$debs" | grep -c '\.deb$' || true) Systempakete für den Zwischenspeicher"
