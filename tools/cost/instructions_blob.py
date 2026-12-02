import os
import sqlite3

db = os.environ.get("OPENCODE_DB") or os.path.expanduser("~/.local/share/opencode/opencode.db")
path = "file:" + db.replace("\\", "/") + "?mode=ro"
con = sqlite3.connect(path, uri=True)
cur = con.cursor()
row = cur.execute(
    "select length(value), substr(value, 1, 260) from instruction_blob where hash=?",
    ("a4a0dc335bf7ee9d525bb90f7cc14afdf02a91044db53300e89c32cb0eb630b0",),
).fetchone()
print(row)
