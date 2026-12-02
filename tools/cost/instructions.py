import os
import json
import sqlite3

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()

kids = [
    ("physics", "ses_dc8942e23ffeHeHjdDRPj5U4dJ"),
    ("feel", "ses_dc8942e21ffeENkeeXV4lAkcdo"),
]

for name, sid in kids:
    print("==", name, sid)
    for row in cur.execute(
        "select key, value, removed from instruction_entry where session_id=?",
        (sid,),
    ):
        value = row[1]
        print("entry", row[0], "removed", row[2], "value", value[:300])
    for row in cur.execute(
        "select epoch_start, through_seq, initial_values, current_values"
        " from instruction_state where session_id=?",
        (sid,),
    ):
        print("state epoch", row[0], "seq", row[1])
        print("initial", (row[2] or "")[:500])
        print("current", (row[3] or "")[:500])
