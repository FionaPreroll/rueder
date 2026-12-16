#!/usr/bin/env bash
# A throwaway certificate authority for the Android red team, and a server
# certificate for the adversarial host (site.mjs) that the app will trust once
# the CA is in the emulator's system store. The app takes only HTTPS servers,
# so without a trusted certificate the WebView would refuse the connection and
# nothing could be tested. The key never leaves the runner.
#
#   make-ca.sh <out-dir>
#
# Writes ca.pem (the CA certificate), server.pem and server-key.pem (the host's
# chain and key). The host is reached at 10.0.2.2 from the emulator.
set -euo pipefail

out="${1:?out-dir}"
mkdir -p "$out"
cd "$out"

openssl req -x509 -newkey rsa:2048 -nodes -keyout ca-key.pem -out ca.pem \
	-days 2 -subj "/CN=rueder red team CA" \
	-addext "basicConstraints=critical,CA:TRUE" \
	-addext "keyUsage=critical,keyCertSign,cRLSign"

openssl req -newkey rsa:2048 -nodes -keyout server-key.pem -out server.csr \
	-subj "/CN=10.0.2.2"

cat > server.ext <<'EOF'
subjectAltName = IP:10.0.2.2, IP:127.0.0.1, DNS:localhost
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
EOF

openssl x509 -req -in server.csr -CA ca.pem -CAkey ca-key.pem -CAcreateserial \
	-out server.pem -days 2 -extfile server.ext

# The name a system CA file must have: the subject hash, ".0".
hash="$(openssl x509 -subject_hash_old -in ca.pem -noout)"
cp ca.pem "${hash}.0"
echo "$hash" > ca-hash.txt
echo "CA ready, system file name ${hash}.0"
