import os
import json
import sqlite3
from datetime import datetime

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()

runs = [
    ("01 physics", "ses_dc8942e23ffeHeHjdDRPj5U4dJ"),
    ("01 feel", "ses_dc8942e21ffeENkeeXV4lAkcdo"),
    ("02 physics", "ses_dc88a893fffeat0A5HXLM06ZFb"),
    ("02 feel", "ses_dc88a892effewUvUW0IFA5Y68k"),
    ("05 physics", "ses_dc88a892effdjl9XUSMhZKg3ro"),
    ("05 feel", "ses_dc88a892effcLz0jVHJVHoTryA"),
    ("06 physics", "ses_dc88a892dffdYhZvnexfUKZMEe"),
    ("06 feel", "ses_dc88a8928ffeowX7uNteCrhd2n"),
    ("07 physics", "ses_dc88a8927ffeXnlcaFfbgw5DcD"),
    ("07 feel", "ses_dc88a8925ffemuDtV545jXRtHF"),
]

for label, sid in runs:
    rows = list(
        cur.execute(
            "select id, data from session_message where session_id=? and type='assistant' order by seq",
            (sid,),
        )
    )
    if not rows:
        print(label, "no messages")
        continue
    start = cur.execute(
        "select time_created from session_message where session_id=? and type='user' order by seq limit 1",
        (sid,),
    ).fetchone()[0]
    last = 0
    inp = out = rea = cache = 0
    context = 0
    for _, data in rows:
        m = json.loads(data)
        t = m.get("tokens") or {}
        i = t.get("input", 0)
        c = (t.get("cache") or {}).get("read", 0)
        inp += i
        out += t.get("output", 0)
        rea += t.get("reasoning", 0)
        cache += c
        context = i + c
        last = max(last, (m.get("time") or {}).get("completed") or 0)
    ids = [r[0] for r in rows]
    marks = ",".join("?" * len(ids))
    tools = cur.execute(
        f"select count(*) from session_part where message_id in ({marks}) and type='tool'",
        ids,
    ).fetchone()[0]
    secs = (last - start) // 1000
    print(
        f"{label}: {secs//60}m{secs%60:02d}s turns={len(rows)} tools={tools}"
        f" context={context} generated={out+rea}"
    )
