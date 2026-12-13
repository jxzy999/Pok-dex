#!/bin/bash
# Run once on the server after uploading a verified first release and the TLS files.
set -euo pipefail
cd /opt/niraya
test -r releases/current/index.html
test -s releases/current/dex.json
test -s releases/current/forms.json
test -s releases/current/habitats.js
test "$(find releases/current/scenes -type f -name '*.webp' | wc -l)" = 45
test "$(find releases/current/art -type f -name '*.webp' | wc -l)" = 1347
test "$(find releases/current/shiny -type f -name '*.webp' | wc -l)" = 1340
test ! -e /etc/cron.d/niraya
! docker container inspect niraya-web >/dev/null 2>&1 || exit 1
test -z "$(ss -Hlnt '( sport = :80 or sport = :443 )')"
openssl verify -verify_hostname niraya.top -untrusted letsencrypt/live/niraya.top/chain.pem letsencrypt/live/niraya.top/cert.pem
openssl x509 -in letsencrypt/live/niraya.top/cert.pem -checkend 604800 -noout
opts=(
  --read-only --memory=64m --cpus=0.45 --pids-limit=40 --security-opt no-new-privileges --cap-drop ALL --cap-add NET_BIND_SERVICE --cap-add SETUID --cap-add SETGID --cap-add CHOWN --tmpfs /tmp:rw,noexec,nosuid,size=10m --entrypoint nginx
  --log-opt max-size=2m --log-opt max-file=2
  -v /opt/niraya/nginx.conf:/etc/nginx/nginx.conf:ro
  -v /opt/niraya/releases:/srv/releases:ro
  -v /opt/niraya/acme:/webroot:ro
  -v /opt/niraya/letsencrypt/live:/etc/letsencrypt/live:ro
  -v /opt/niraya/letsencrypt/archive:/etc/letsencrypt/archive:ro
  nginx@sha256:f0727776f9401cbf050049551a438f4a5343b007220b14c9432af54a0bb9a849
)
verify_http() {
    local client=("$@" curl -q --noproxy '*' --connect-timeout 3 --max-time 8 --resolve niraya.top:443:127.0.0.1 --resolve niraya.top:80:127.0.0.1 -sS)
    local item response
    response=$("${client[@]}" -o /dev/null -w '%{http_code} %{redirect_url}' http://niraya.top/dex.json)
    [[ "$response" == '308 https://niraya.top/dex.json' ]]
    for item in index.html style.css detail.css app.js habitats.js dex.json forms.json art/1.webp art/1025.webp art/10034.webp shiny/10034.webp valley.webp dial.webp scenes/volcano.webp; do
        "${client[@]}" -f "https://niraya.top/$item" | cmp "releases/current/$item" -
    done
    [[ "$("${client[@]}" -o /dev/null -w '%{http_code}' https://niraya.top/nginx.conf)" == 404 ]]
    [[ "$("${client[@]}" -o /dev/null -w '%{http_code}' http://niraya.top/.well-known/acme-challenge/missing)" == 404 ]]
    "${client[@]}" -f https://niraya.top/ | cmp releases/current/index.html -
}
docker run --rm --network none "${opts[@]}" -t
test_id=$(docker run --rm -d --network none "${opts[@]}" -g 'daemon off;')
trap 'docker stop -t 5 "$test_id" >/dev/null || true' EXIT
sleep 1
pid=$(docker inspect -f '{{.State.Pid}}' "$test_id")
[[ "$pid" -gt 1 ]]
verify_http nsenter -t "$pid" -n
echo 'Isolated HTTPS, redirect, ACME route, static files and 404 checks passed'
docker stop -t 5 "$test_id" >/dev/null
trap - EXIT
test -z "$(ss -Hlnt '( sport = :80 or sport = :443 )')"
docker run -d --network host --restart unless-stopped --name niraya-web "${opts[@]}" -g 'daemon off;' >/dev/null
trap 'docker rm -f niraya-web >/dev/null || true' ERR
sleep 1
verify_http
trap - ERR
echo 'Production HTTPS verified'
