# Obraz agenta chmurowego. Node w /usr/local/bin, użytkownik ubuntu (jest w obrazie bazowym).
# Dockera nie kopiujemy z hosta: demon wstaje w start-db.sh (systemd albo dockerd bez systemd).
FROM ubuntu:24.04

ARG NODE_VERSION=22.23.5
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git xz-utils sudo docker.io \
 && rm -rf /var/lib/apt/lists/* \
 && curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-x64.tar.xz" \
    | tar -xJ -C /usr/local --strip-components=1 --no-same-owner \
 && corepack enable \
 && usermod -aG docker ubuntu

USER ubuntu
WORKDIR /home/ubuntu
