#!/bin/bash
# Checks the Google Sheet script without waiting 5 minutes.
# Sends visits for a fake TEST customer with past times, as the app would.
# Usage: copy the /exec link, then run:  bash apps-script/test-sheet.sh
# The link is read from the clipboard only, and never printed.

LINK_RE='^https://script\.google\.com/(a/macros/[A-Za-z0-9.-]+|macros)/s/[A-Za-z0-9_-]+/exec$'
URL="$(pbpaste 2>/dev/null | tr -d '[:space:]')"
if ! [[ "$URL" =~ $LINK_RE ]]; then
  echo "Clipboard mein Sheet ka link nahi mila."
  echo "Apps Script mein Deploy → Manage deployments → Web app URL copy karo,"
  echo "phir yeh command dobara chalao. Terminal mein kuch paste mat karna."
  exit 1
fi

NUM=911234500000
NOW=$(( $(date +%s) * 1000 ))
MIN=60000
RUN=$(date +%s)

send() {  # id, minutes ago
  local body="{\"contacts\":[{\"id\":\"test-$RUN-$1\",\"num\":\"$NUM\",\"name\":\"TEST Visit\",\"at\":$(( NOW - $2 * MIN )),\"typed\":true}]}"
  curl -sL --max-time 60 -H 'Content-Type: text/plain' --data "$body" "$URL"
}
check() {  # label, reply
  if [[ "$2" == *'"ok":true'* ]]; then echo "  ✅ $1"; else echo "  ❌ $1 — jawab: ${2:0:120}"; FAIL=1; fi
}

echo "Sheet se baat ho rahi hai…"
check "Link chal raha hai"                         "$(curl -sL --max-time 60 "$URL")"
check "Visit 1 (20 minute pehle)"                  "$(send 1 20)"
check "Dobara tap (18 minute pehle, 5 min ke andar)" "$(send 2 18)"
check "Visit 2 (abhi)"                             "$(send 3 0)"
check "Visit 1 dobara bheja (retry)"               "$(send 1 20)"

echo
if [ -n "$FAIL" ]; then echo "Kuch gadbad hai. Upar ❌ wali line dekho."; exit 1; fi
echo "Ab Google Sheet kholo aur dekho:"
echo "  • Customers tab: 'TEST Visit' (+$NUM) ka Total Visits = 2"
echo "  • Visits tab: 'TEST Visit' ki 2 rows (20 minute pehle aur abhi)"
echo "Dikh gaya to sab theek hai. Phir dono tab se TEST Visit wali rows delete kar do."
