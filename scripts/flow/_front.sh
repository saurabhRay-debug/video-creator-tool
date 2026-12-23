#!/bin/zsh
# brings the Flow project tab to the front of the 9333 Chrome (mouse events time out on a background tab)
ID=$(curl -s -m 5 localhost:${FLOW_PORT:-9333}/json | python3 -c "import json,sys;l=[t['id'] for t in json.load(sys.stdin) if t['type']=='page' and 'flow.google.com' in t['url'] and '/project/' in t['url']];print(l[0] if l else '')")
[ -n "$ID" ] && curl -s -m 5 localhost:${FLOW_PORT:-9333}/json/activate/$ID >/dev/null
