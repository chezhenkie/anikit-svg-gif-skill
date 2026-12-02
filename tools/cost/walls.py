import os
import json
import sqlite3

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
    start = cur.execute(
        "select time_created from session_message where session_id=? and seq=?",
        (sid, lo),
    ).fetchone()[0]
    last = 0
    for (data,) in cur.execute(
        "select data from session_message where session_id=? and type='assistant'"
        " and seq>=? and seq<=? order by seq",
        (sid, lo, hi),
    ):
        t = (json.loads(data).get("time") or {}).get("completed") or 0
        last = max(last, t)
    secs = (last - start) // 1000
    print(f"{label}: {secs//60}m{secs%60:02d}s")
