import os
import json
import sqlite3
from datetime import datetime

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()

sessions = {
    "01repair": "ses_dc8ba8bb9ffeopi23BSAEDm5fm",
    "02repro": "ses_dc8f80121ffeh6cHA6Zjg6OGXF",
    "05repro": "ses_dc8f80116ffe9Rp8jjlPvTR9c1",
    "06repro": "ses_dc8f80114ffeV7TeNGSatqcvLP",
    "07repro": "ses_dc8f80112ffeiV4r73mYy9Hp5R",
}


def totals(sid, lo=None, hi=None):
    q = "select data from session_message where session_id=? and type='assistant'"
    args = [sid]
    if lo is not None:
        q += " and time_created>=?"
        args.append(lo)
    if hi is not None:
        q += " and time_created<?"
        args.append(hi)
    inp = out = rea = cache = 0
    calls = 0
    for (data,) in cur.execute(q, args):
        m = json.loads(data)
        t = m.get("tokens") or {}
        inp += t.get("input", 0)
        out += t.get("output", 0)
        rea += t.get("reasoning", 0)
        cache += (t.get("cache") or {}).get("read", 0)
        calls += 1
    tools = cur.execute(
        "select count(*) from session_part where session_id=? and type='tool'", (sid,)
    ).fetchone()[0]
    return calls, tools, inp, out, rea, cache


def when(ms):
    return datetime.fromtimestamp(ms / 1000).strftime("%H:%M:%S")


for name, sid in sessions.items():
    print("==", name)
    for row in cur.execute(
        "select type, seq, time_created from session_message where session_id=?"
        " and type in ('user','idle') order by seq",
        (sid,),
    ):
        print("  ", row[0], row[1], when(row[2]))
    c, t, i, o, r, ca = totals(sid)
    print("   calls", c, "tools", t, "input", i, "output", o, "reasoning", r, "cache", ca)

print("== 01 split")
for label, lo, hi in (
    ("v1", 1796223628435, 1796225064588),
    ("v2", 1796225064588, None),
):
    c, t, i, o, r, ca = totals(sessions["01repair"], lo, hi)
    print(label, "calls", c, "tools", t, "input", i, "output", o, "reasoning", r, "cache", ca)
