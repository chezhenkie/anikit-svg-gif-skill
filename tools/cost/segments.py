import os
import json
import sqlite3
from datetime import datetime

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()

segments = [
    ("01 v1", "ses_dc8ba8bb9ffeopi23BSAEDm5fm", 4, 525),
    ("01 v2", "ses_dc8ba8bb9ffeopi23BSAEDm5fm", 528, 713),
    ("02", "ses_dc8f80121ffeh6cHA6Zjg6OGXF", 4, 305),
    ("05", "ses_dc8f80116ffe9Rp8jjlPvTR9c1", 4, 171),
    ("06 v1", "ses_dc8f80114ffeV7TeNGSatqcvLP", 4, 276),
    ("06 v2", "ses_dc8f80114ffeV7TeNGSatqcvLP", 276, 715),
    ("06 debrief", "ses_dc8f80114ffeV7TeNGSatqcvLP", 718, 775),
    ("07", "ses_dc8f80112ffeiV4r73mYy9Hp5R", 4, 225),
]

for label, sid, lo, hi in segments:
    rows = list(
        cur.execute(
            "select id, seq, time_created, data from session_message"
            " where session_id=? and type='assistant' and seq>=? and seq<=? order by seq",
            (sid, lo, hi),
        )
    )
    if not rows:
        print(label, "no assistant messages")
        continue
    inp = out = rea = cache = 0
    last_context = 0
    for _, _, _, data in rows:
        t = json.loads(data).get("tokens") or {}
        i = t.get("input", 0)
        c = (t.get("cache") or {}).get("read", 0)
        inp += i
        out += t.get("output", 0)
        rea += t.get("reasoning", 0)
        cache += c
        last_context = i + c
    ids = [r[0] for r in rows]
    marks = ",".join("?" * len(ids))
    tools = cur.execute(
        f"select count(*) from session_part where message_id in ({marks}) and type='tool'",
        ids,
    ).fetchone()[0]
    start = cur.execute(
        "select time_created from session_message where session_id=? and seq=?",
        (sid, lo),
    ).fetchone()[0]
    end = cur.execute(
        "select time_created from session_message where session_id=? and seq=?",
        (sid, hi),
    ).fetchone()[0]
    secs = (end - start) // 1000
    print(
        f"{label}: {secs//60}m{secs%60:02d}s calls={len(rows)} tools={tools}"
        f" input={inp} output={out} reasoning={rea} cache={cache} last_context={last_context}"
    )
