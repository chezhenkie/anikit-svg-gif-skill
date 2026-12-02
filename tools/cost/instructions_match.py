import os
import json
import sqlite3

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()
(value,) = cur.execute(
    "select value from instruction_blob where hash=?",
    ("a4a0dc335bf7ee9d525bb90f7cc14afdf02a91044db53300e89c32cb0eb630b0",),
).fetchone()
entries = json.loads(value)
for entry in entries:
    content = entry.get("content", "")
    print(
        entry.get("path"),
        "len", len(content),
        "run3", "The peak is the run-3 authored motion" in content,
        "body", "The body route stays archived evidence" in content,
        "dot", "yellow dot in the red ball" in content,
    )
