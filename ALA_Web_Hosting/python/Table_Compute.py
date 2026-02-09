# ============================================================
# CTE APP DESIGN — DATA TABLES LAB (GOOG vs NFLX)
# Unit: Python Foundations (Functions + Using Existing Resources)
#
# STUDENT TEMPLATE (RUN LOCALLY IN VS CODE)
# - Prints answers to terminal
# - Exports a JSON file the website can display
#
# Name:
# Period:
# ============================================================

import json
import os
import pandas as pd

# ============================================================
# DO NOT EDIT — Dataset links (teacher-provided)
# ============================================================
GOOG_URL = "https://raw.githubusercontent.com/coltonsharp-dev/python-class-data-hub/main/GOOG.csv"
NFLX_URL = "https://raw.githubusercontent.com/coltonsharp-dev/python-class-data-hub/main/NFLX.csv"

goog = pd.read_csv(GOOG_URL)
nflx = pd.read_csv(NFLX_URL)

# ============================================================
# DO NOT EDIT — Helper functions (students CALL these)
# ============================================================

def preview(df, name, n=5):
    if not isinstance(n, int) or n <= 0:
        n = 5
    if not isinstance(name, str) or name.strip() == "":
        name = "DATASET"
    print(f"\n===== {name} PREVIEW =====")
    print("Columns:", list(df.columns))
    print(df.head(n).to_string(index=False))


def find_col(df, candidates, purpose):
    for c in candidates:
        if c in df.columns:
            return c
    raise KeyError(f"Missing column for {purpose}. Tried {candidates}. Found {list(df.columns)}")


def add_change_column(df):
    open_col = find_col(df, ["Open", "open"], "Open")
    close_col = find_col(df, ["Close", "close", "Adj Close", "AdjClose", "adj_close"], "Close")
    out = df.copy()
    out["CloseMinusOpen"] = out[close_col] - out[open_col]
    return out


def add_abs_change_column(df):
    out = add_change_column(df)
    out["AbsChange"] = out["CloseMinusOpen"].abs()
    return out


def top_n_by_volume(df, n=5):
    vol_col = find_col(df, ["Volume", "volume", "Vol", "vol"], "Volume")
    return df.sort_values(by=vol_col, ascending=False).head(n).copy()


def row_of_max(df, col_name):
    return df.loc[df[col_name].idxmax()].to_frame().T


def safe_mean(df, col_name):
    return float(df[col_name].mean())


def require_done(flag, q_label, what_to_type):
    if flag != "DONE":
        print(f"\n[{q_label}] NOT COMPLETED YET")
        print("To complete this question, type:")
        print(what_to_type)
        return False
    return True


def df_to_records(df):
    # JSON-safe conversion
    return df.fillna("").to_dict(orient="records")


# ============================================================
# Q1 — Column Discovery
# ============================================================

Q1_DONE = "DONE"

VAR_1 = goog
NAME_1 = "GOOG"
ROWS_1 = 5

VAR_2 = nflx
NAME_2 = "NFLX"
ROWS_2 = 5

preview(VAR_1, NAME_1, ROWS_1)
preview(VAR_2, NAME_2, ROWS_2)

# ============================================================
# Q2 — Highest Volume Week (GOOG)
# ============================================================

goog_vol_col = find_col(goog, ["Volume", "volume", "Vol", "vol"], "Volume")
Q2_DONE = "DONE"
q2_table = row_of_max(goog, goog_vol_col)

if require_done(Q2_DONE, "Q2", 'q2_table = row_of_max(goog, goog_vol_col)\nQ2_DONE = "DONE"'):
    print("\n--- Q2: GOOG Highest Volume Week ---")
    print(q2_table.to_string(index=False))

# ============================================================
# Q3 — Top 5 GOOG Volume Weeks
# ============================================================

Q3_DONE = "DONE"
q3_table = top_n_by_volume(goog, 5)

if require_done(Q3_DONE, "Q3", 'q3_table = top_n_by_volume(goog, 5)\nQ3_DONE = "DONE"'):
    print("\n--- Q3: GOOG Top 5 Volume Weeks ---")
    print(q3_table.to_string(index=False))

# ============================================================
# Q4 — Biggest Weekly Price Increase (GOOG)
# ============================================================

Q4_DONE = "DONE"
goog_change = add_change_column(goog)
q4_table = row_of_max(goog_change, "CloseMinusOpen")

if require_done(Q4_DONE, "Q4", 'goog_change = add_change_column(goog)\nq4_table = row_of_max(goog_change, "CloseMinusOpen")\nQ4_DONE = "DONE"'):
    print("\n--- Q4: GOOG Biggest Weekly Increase ---")
    print(q4_table.to_string(index=False))

# ============================================================
# Q5 — Highest Volume Week (NFLX)
# ============================================================

nflx_vol_col = find_col(nflx, ["Volume", "volume", "Vol", "vol"], "Volume")
Q5_DONE = "DONE"
q5_table = row_of_max(nflx, nflx_vol_col)

if require_done(Q5_DONE, "Q5", 'q5_table = row_of_max(nflx, nflx_vol_col)\nQ5_DONE = "DONE"'):
    print("\n--- Q5: NFLX Highest Volume Week ---")
    print(q5_table.to_string(index=False))

# ============================================================
# Q6 — Worst Week for NFLX (most negative CloseMinusOpen)
# ============================================================

Q6_DONE = "DONE"
nflx_change = add_change_column(nflx)
q6_table = nflx_change.sort_values(by="CloseMinusOpen", ascending=True).head(1)

if require_done(Q6_DONE, "Q6", 'nflx_change = add_change_column(nflx)\nq6_table = nflx_change.sort_values(by="CloseMinusOpen", ascending=True).head(1)\nQ6_DONE = "DONE"'):
    print("\n--- Q6: NFLX Worst Week ---")
    print(q6_table.to_string(index=False))

# ============================================================
# Q7 — Compare highest-volume weeks: GOOG vs NFLX
# ============================================================

Q7_DONE = "DONE"
goog_top1 = row_of_max(goog, goog_vol_col)
nflx_top1 = row_of_max(nflx, nflx_vol_col)
goog_max_vol = float(goog_top1[goog_vol_col].iloc[0])
nflx_max_vol = float(nflx_top1[nflx_vol_col].iloc[0])

if require_done(Q7_DONE, "Q7", "See exemplar variables"):
    bigger = "GOOG" if goog_max_vol > nflx_max_vol else "NFLX"
    diff = abs(goog_max_vol - nflx_max_vol)
    print("\n--- Q7: Highest Volume Comparison ---")
    print("GOOG max volume:", goog_max_vol)
    print("NFLX max volume:", nflx_max_vol)
    print("Higher:", bigger)
    print("Difference:", diff)

# ============================================================
# Q8 — Average Volume Comparison
# ============================================================

Q8_DONE = "DONE"
goog_avg_vol = safe_mean(goog, goog_vol_col)
nflx_avg_vol = safe_mean(nflx, nflx_vol_col)

if require_done(Q8_DONE, "Q8", "See exemplar variables"):
    bigger_avg = "GOOG" if goog_avg_vol > nflx_avg_vol else "NFLX"
    print("\n--- Q8: Average Volume Comparison ---")
    print("GOOG average volume:", goog_avg_vol)
    print("NFLX average volume:", nflx_avg_vol)
    print("Higher average:", bigger_avg)

# ============================================================
# Q9 — Volatility Proxy: abs(Close - Open)
# ============================================================

Q9_DONE = "DONE"
goog_abs = add_abs_change_column(goog)
nflx_abs = add_abs_change_column(nflx)
goog_avg_abs = safe_mean(goog_abs, "AbsChange")
nflx_avg_abs = safe_mean(nflx_abs, "AbsChange")

if require_done(Q9_DONE, "Q9", "See exemplar variables"):
    more_volatile = "GOOG" if goog_avg_abs > nflx_avg_abs else "NFLX"
    print("\n--- Q9: Volatility Comparison ---")
    print("GOOG mean AbsChange:", goog_avg_abs)
    print("NFLX mean AbsChange:", nflx_avg_abs)
    print("More volatile:", more_volatile)

# ============================================================
# EXPORT — results.json for the local website
# Canonical path: site/output_goog_nflx_week05/results.json
# Uses atomic write to prevent partial/empty JSON reads
# ============================================================

def atomic_json_write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp_path = path + ".tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp_path, path)  # atomic on Windows

# Build results payload (unchanged)
results = {
    "datasets": {
        "GOOG": {
            "columns": list(goog.columns),
            "preview": df_to_records(goog.head(5)),
        },
        "NFLX": {
            "columns": list(nflx.columns),
            "preview": df_to_records(nflx.head(5)),
        },
    },
    "answers": {
        "Q2_GOOG_highest_volume_row": df_to_records(q2_table),
        "Q3_GOOG_top5_volume": df_to_records(q3_table),
        "Q4_GOOG_biggest_increase": df_to_records(q4_table),
        "Q5_NFLX_highest_volume_row": df_to_records(q5_table),
        "Q6_NFLX_worst_week": df_to_records(q6_table),
        "Q7_compare_highest_volume": {
            "goog_max_vol": goog_max_vol,
            "nflx_max_vol": nflx_max_vol,
            "higher": "GOOG" if goog_max_vol > nflx_max_vol else "NFLX",
            "difference": abs(goog_max_vol - nflx_max_vol),
        },
        "Q8_compare_avg_volume": {
            "goog_avg_vol": goog_avg_vol,
            "nflx_avg_vol": nflx_avg_vol,
            "higher_avg": "GOOG" if goog_avg_vol > nflx_avg_vol else "NFLX",
        },
        "Q9_compare_volatility": {
            "goog_mean_abs_change": goog_avg_abs,
            "nflx_mean_abs_change": nflx_avg_abs,
            "more_volatile": "GOOG" if goog_avg_abs > nflx_avg_abs else "NFLX",
        },
    },
}

# Resolve paths relative to THIS file so it works regardless of run location
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SITE_DIR = os.path.join(BASE_DIR, "site")

# Canonical output the website should fetch
canonical_out = os.path.join(SITE_DIR, "output_goog_nflx_week05", "results.json")

# Optional: a convenient copy at site/results.json (keep if your site reads this)
secondary_out = os.path.join(SITE_DIR, "results.json")

# Optional: teacher/debug copy at output/results.json (keep if you want)
debug_out = os.path.join(BASE_DIR, "output", "results.json")

# Write (canonical first)
atomic_json_write(canonical_out, results)
print("WROTE:", canonical_out)

# Optional copies (uncomment if you actually want these files maintained)
atomic_json_write(secondary_out, results)
print("WROTE:", secondary_out)

atomic_json_write(debug_out, results)
print("WROTE:", debug_out)
