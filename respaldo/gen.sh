#!/bin/bash
# uso: gen.sh salida.png "prompt" [ref1.png ref2.png ...]
out=$1; prompt=$2; shift 2
args=(-F "prompt=$prompt" -F width=${W:-768} -F height=${H:-1344})
i=0; for r in "$@"; do args+=(-F "input_image_$i=@$r;type=image/png"); i=$((i+1)); done
curl -sS -m 120 "https://api.cloudflare.com/client/v4/accounts/4dde7e5ea25087d86b075a51c8500fc3/ai/run/@cf/black-forest-labs/flux-2-klein-4b" "${args[@]}" \
 | python3 -c "
import json,sys,base64
d=json.load(sys.stdin)
img=(d.get('result') or {}).get('image')
if not img: print('ERROR', json.dumps(d)[:400]); sys.exit(1)
open('$out','wb').write(base64.b64decode(img)); print('ok $out')"
