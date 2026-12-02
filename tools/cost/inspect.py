import os
import json
import sqlite3

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()
sid = "ses_dc8ba8bb9ffeopi23BSAEDm5fm"

row = cur.execute(
    "select id, type, seq, data from session_message where session_id=? and type='assistant'"
    " order by seq limit 1",
    (sid,),
).fetchone()
print("assistant message:", row[0], row[1], row[2])
print(row[3][:1200])

for part in cur.execute(
    "select type, count(*) from session_part where session_id=? group by type", (sid,)
).fetchall():
    print("part", part)

sample = cur.execute(
    "select type, data from session_part where session_id=? and type='tool' limit 1", (sid,)
).fetchone()
if sample:
    print("tool part sample:", sample[0], sample[1][:600])
