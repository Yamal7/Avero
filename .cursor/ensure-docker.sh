#!/usr/bin/env bash
# Wychodzi 0, gdy daemon Dockera odpowiada. Najpierw service (systemd), potem dockerd w tle
# (w VM Cursora PID 1 nie jest systemd i `service docker` nie istnieje).
set -euo pipefail

docker_ok() {
  if docker info >/dev/null 2>&1; then
    return 0
  fi
  if sudo docker info >/dev/null 2>&1; then
    # Grupa docker zaczyna działać dopiero w nowej sesji. Gniazdo tylko na czas tej VM.
    sudo chmod 666 /var/run/docker.sock 2>/dev/null || true
    docker info >/dev/null 2>&1
    return
  fi
  return 1
}

if docker_ok; then
  exit 0
fi

sudo service docker start >/dev/null 2>&1 || true
if docker_ok; then
  exit 0
fi

if command -v dockerd >/dev/null 2>&1 && ! pgrep -x dockerd >/dev/null 2>&1; then
  sudo sh -c 'dockerd >/tmp/dockerd.log 2>&1 &'
fi

for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
  if docker_ok; then
    exit 0
  fi
  sleep 1
done

echo "Docker daemon nie wstał. Lokalny Supabase (schemat auth) wymaga kontenerów — sam Postgres z apt nie wystarczy." >&2
exit 1
