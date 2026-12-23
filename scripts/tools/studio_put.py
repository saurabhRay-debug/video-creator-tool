# PUT files to Studio presigned URLs: same token for all, signature per file. Usage: python3 put.py <folder> <sigs.json>
import sys, json, hashlib, base64, urllib.request
TPL = open(sys.argv[3]).read().strip()  # one full url: ...sha256/SHA?...&X-Amz-Signature=SIG&...
folder, sigs = sys.argv[1], json.load(open(sys.argv[2]))
import re
for path, sig in sigs.items():
    b = open(f'{folder}/{path}', 'rb').read(); h = hashlib.sha256(b)
    url = re.sub(r'sha256/[0-9a-f]{64}\?', f'sha256/{h.hexdigest()}?', TPL); url = re.sub(r'X-Amz-Signature=[0-9a-f]{64}', f'X-Amz-Signature={sig}', url)
    ct = {'js': 'text/javascript', 'json': 'application/json', 'm4a': 'audio/mp4', 'jpg': 'image/jpeg'}[path.rsplit('.', 1)[1]]
    req = urllib.request.Request(url, data=b, method='PUT', headers={'Content-Type': ct, 'x-amz-checksum-sha256': base64.b64encode(h.digest()).decode()})
    try: r = urllib.request.urlopen(req); print(path, r.status)
    except Exception as e: print(path, 'ERR', getattr(e, 'code', ''), e.read()[:200] if hasattr(e, 'read') else e)
