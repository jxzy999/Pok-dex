#!/bin/bash
# Reload just this container and only when a new, valid certificate needs to go live.
set -euo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
cd /opt/niraya
exec 9>/run/lock/niraya-renew.lock
flock -n 9 || exit 0
docker run --rm --network host --cpus=0.45 --memory=180m --pids-limit=60 -v /opt/niraya/letsencrypt:/etc/letsencrypt -v /opt/niraya/acme:/webroot certbot/certbot@sha256:4f127fb6dd85678252f90895a50ff724508d0623f159c8c846fb4203a012b430 \
  renew --cert-name niraya.top --non-interactive --quiet
cert=letsencrypt/live/niraya.top
openssl x509 -in "$cert/cert.pem" -checkend 86400 -noout >/dev/null
openssl verify -verify_hostname niraya.top -untrusted "$cert/chain.pem" "$cert/cert.pem" >/dev/null
fingerprint() { openssl x509 -noout -fingerprint -sha256; }
live() { timeout 8 openssl s_client -connect 127.0.0.1:443 -servername niraya.top </dev/null 2>/dev/null | fingerprint; }
expected=$(fingerprint < "$cert/cert.pem")
if [[ "$(live)" != "$expected" ]]; then
    docker exec niraya-web nginx -t
    docker exec niraya-web nginx -s reload
    sleep 3
    [[ "$(live)" == "$expected" ]]
    curl -q --noproxy '*' --fail --max-time 8 --silent --show-error --resolve niraya.top:443:127.0.0.1 https://niraya.top/ -o /dev/null
fi
