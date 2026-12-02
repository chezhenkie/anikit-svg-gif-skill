import os
import json
import sqlite3

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()

sessions = {
    "01": "ses_dc8ba8bb9ffeopi23BSAEDm5fm",
    "02": "ses_dc8f80121ffeh6cHA6Zjg6OGXF",
    "05": "ses_dc8f80116ffe9Rp8jjlPvTR9c1",
    "06": "ses_dc8f80114ffeV7TeNGSatqcvLP",
    "07": "ses_dc8f80112ffeiV4r73mYy9Hp5R",
}

for name, sid in sessions.items():
    row = cur.execute(
        "select title, cost, tokens_input, tokens_output, tokens_reasoning,"
        " tokens_cache_read, tokens_cache_write, time_created, time_updated,"
        " time_idle, parent_id from session_v2 where id=?",
        (sid,),
    ).fetchone()
    print(name, sid, row)

print("--- 01 messages ---")
for row in cur.execute(
    "select id, type, seq, time_created, time_updated, length(data) from session_message"
    " where session_id=? order by seq",
    (sessions["01"],),
):
    print(row)
