#!/usr/bin/env bash
# Browser und Systempakete für die Browsertests: install.sh npx playwright -- chromium webkit
# Liegt alles im Zwischenspeicher (action.yml), wird der Paketserver nicht gebraucht; der tröpfelte am 31.12.2026 bis zu 15 Minuten.
set -u
pw=(); while [ "$1" != -- ]; do pw+=("$1"); shift; done; shift
debs="$HOME/.cache/vc-debs"; archiv=/var/cache/apt/archives
sudo rm -f /var/lib/man-db/auto-update # Handbuchseiten braucht hier niemand
echo force-unsafe-io | sudo tee /etc/dpkg/dpkg.cfg.d/99vc > /dev/null # Wegwerf-Rechner: nicht nach jeder Datei auf die Platte warten
printf 'path-exclude=/usr/share/doc/*\npath-exclude=/usr/share/man/*\npath-exclude=/usr/share/locale/*\n' | sudo tee -a /etc/dpkg/dpkg.cfg.d/99vc > /dev/null
if [ -f "$debs/fertig" ]; then
  shopt -s nullglob; pakete=("$debs"/*.deb)
  einspielen(){ # erst alles auspacken (Reihenfolge egal), dann einrichten
    [ ${#pakete[@]} = 0 ] && return 0
    local d="sudo DEBIAN_FRONTEND=noninteractive timeout -k 10 150 dpkg --force-confold --abort-after=9999"
    $d --unpack "${pakete[@]}" || $d --unpack "${pakete[@]}" || return 1
    $d --configure -a
  }
  if einspielen > /tmp/vc-dpkg.log 2>&1 && timeout -k 10 150 "${pw[@]}" install "$@"; then
    echo "Browser aus dem Zwischenspeicher, ${#pakete[@]} Systempakete"; exit 0
  fi
  echo "Zwischenspeicher passt nicht, lade neu"; grep -iE "error|however|version of" /tmp/vc-dpkg.log | head -20 || true
  sudo dpkg --configure -a || true; sudo apt-get -y --fix-broken install || true
fi
sudo tee /etc/apt/apt.conf.d/99vc > /dev/null <<'K'
Acquire::Retries "3";
Acquire::http::Timeout "20";
APT::Keep-Downloaded-Packages "true";
K
sudo find "$archiv" -maxdepth 1 -name '*.deb' -delete
vorher=$(wc -l < /var/log/dpkg.log)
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
sudo chown -R "$(id -u):$(id -g)" "$debs"
# Nur ein vollständiger Satz taugt: Jedes Paket, das hier installiert oder erneuert wurde, muss dabei sein.
fehlt=0
while read -r paket fassung; do
  name="${paket%%:*}_${fassung//:/%3a}_"
  compgen -G "$debs/$name*" > /dev/null || { echo "fehlt: $paket $fassung"; fehlt=1; }
done < <(tail -n "+$((vorher+1))" /var/log/dpkg.log | awk '$3=="install"{print $4,$6} $3=="upgrade"{print $4,$6}' | sort -u)
[ $fehlt = 0 ] && touch "$debs/fertig"
echo "Browser neu geladen, $(ls "$debs" | grep -c '\.deb$' || true) Systempakete für den Zwischenspeicher"
