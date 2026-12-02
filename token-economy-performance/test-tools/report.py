#!/usr/bin/env python3
"""Token economy report over the OpenCode session database.

Reads test-tools/sessions.csv, which names one test set per row group, and
rewrites token-economy-report-run-1-3.md. Fill on one assistant message is input plus
cache read plus cache write. The peak is the largest call in a run. Per-call
counters are not summed: a sum measures billing, not context.

A test group needs one row with run=baseline; it carries the fixed cost every
other run pays. Runs without a session id are listed as pending.

Usage:
  python test-tools/report.py
  python test-tools/report.py --db PATH --csv PATH --out PATH
"""

import argparse
import csv
import json
import os
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DEFAULT_DB = os.path.join(
    os.environ.get("XDG_DATA_HOME") or os.path.expanduser("~/.local/share"),
    "opencode", "opencode.db",
)
DEFAULT_CSV = os.path.join(HERE, "sessions.csv")
DEFAULT_OUT = os.path.join(ROOT, "token-economy-report-run-1-3.md")


def connect(path):
    if not os.path.exists(path):
        sys.exit("database not found: " + path)
    uri = "file:" + os.path.abspath(path).replace("\\", "/") + "?mode=ro"
    return sqlite3.connect(uri, uri=True)


def fills(db, sid):
    """Fill and completion time per assistant message.

    Fill is input plus cache read plus cache write. The completion time is what
    the message record carries; the created time is the fallback.
    """
    rows = []
    for created, data in db.execute(
        """select time_created, data from session_message
           where session_id = ? and type = 'assistant' order by time_created""",
        (sid,),
    ):
        msg = json.loads(data)
        tok = msg.get("tokens")
        if not tok:
            continue
        cache = tok.get("cache") or {}
        end = (msg.get("time") or {}).get("completed") or created
        rows.append((created, tok.get("input", 0) + cache.get("read", 0)
                     + cache.get("write", 0), end))
    return rows


def model_name(raw):
    names = {"deepseek-v4.1-flash": "DeepSeek V4.1 Flash"}
    try:
        info = json.loads(raw or "")
    except ValueError:
        return raw or ""
    mid = info.get("id", "") if isinstance(info, dict) else str(info)
    return names.get(mid, mid)


def span(ms):
    if ms is None:
        return "-"
    sec = int(round(ms / 1000.0))
    if sec < 60:
        return "%ds" % sec
    return "%dm %02ds" % (sec // 60, sec % 60)


def load(csv_path, db):
    with open(csv_path, newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    for row in rows:
        row["model"] = ""
        row["calls"] = 0
        row["duration"] = None
        values = []
        if row["session"]:
            meta = db.execute(
                "select time_created, model from session_v2 where id = ?",
                (row["session"],),
            ).fetchone()
            if meta:
                row["model"] = model_name(meta[1])
                values = fills(db, row["session"])
                if values:
                    row["duration"] = max(v[2] for v in values) - meta[0]
        row["calls"] = len(values)
        row["peak"] = max((v[1] for v in values), default=None)
        row["animations"] = int(row.get("animations") or 1)
    return rows


def groups(rows):
    order = []
    for row in rows:
        if row["test"] not in order:
            order.append(row["test"])
    return [(name, [r for r in rows if r["test"] == name]) for name in order]


def write_report(rows):
    valid = [r for r in rows if r["status"] == "valid" and r["peak"]]
    models = []
    for r in valid:
        if r["model"] and r["model"] not in models:
            models.append(r["model"])

    out = []
    out.append("# Token economy")
    out.append("")
    if models:
        out.append("Model: {}.".format(", ".join(models)))
        out.append("")
    out.append(
        "Each run is one brief in a fresh session with the anikit skill "
        "installed. The briefs ask for animations drawn from scratch: one small "
        "GIF in blank context, three animations in one session in agent rounds."
    )
    out.append("")
    out.append(
        "Colour and kinetic are full jobs: one run each that makes three "
        "animations from scratch. Their calls, time and context tokens are the "
        "totals for all three together, not for one animation."
    )
    out.append("")
    out.append(
        "Context token cost is the largest call of a run, input plus cache read "
        "plus cache write. The baseline run only replies OK, so its cost is what "
        "every session pays before the work starts."
    )
    out.append("")

    for name, runs in groups(rows):
        valid = [r for r in runs if r["status"] == "valid" and r["peak"]]
        out.append("## " + name.replace("-", " ").capitalize())
        out.append("")
        if not valid:
            out.append("No valid runs yet.")
            out.append("")
            continue
        per = any(int(r.get("animations") or 1) > 1 for r in valid)
        head = "| run | brief | calls | time | context tokens |"
        rule = "|---|---|---:|---:|---:|"
        if per:
            head += " per animation |"
            rule += "---:|"
        out.append(head)
        out.append(rule)
        for r in valid:
            line = "| {} | {} | {} | {} | {:,} |".format(
                r["run"], r.get("brief", ""), r["calls"],
                span(r["duration"]), r["peak"])
            if per:
                line += " {:,} |".format(round(r["peak"] / int(r.get("animations") or 1)))
            out.append(line)
        out.append("")

    out.append("## Method")
    out.append("")
    out.append("The figures are the provider's own counters, read from `session_message.data` in the OpenCode database in read-only mode. The window size is not recorded in the local configuration, so the report prints tokens, not a share. Session ids and run status are in `test-tools/sessions.csv`; the briefs are the files in `test-tools/prompts`.")
    out.append("")
    out.append("Generated by `test-tools/report.py` from `test-tools/sessions.csv`.")
    out.append("")
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--db", default=DEFAULT_DB)
    ap.add_argument("--csv", default=DEFAULT_CSV)
    ap.add_argument("--out", default=DEFAULT_OUT)
    args = ap.parse_args()

    db = connect(os.path.expandvars(os.path.expanduser(args.db)))
    rows = load(args.csv, db)
    text = write_report(rows)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, "w", newline="\n", encoding="utf-8") as fh:
        fh.write(text)
    print("wrote " + args.out)


if __name__ == "__main__":
    main()
