#!/usr/bin/env python3
# Usage: python scripts/readability_check.py <file1.md> <file2.md> ...
# Exits with code 1 if any file fails thresholds.

import sys
from pathlib import Path
import re
try:
    import textstat
    import markdown
except Exception:
    print("Missing dependencies. Run: pip install textstat markdown")
    sys.exit(2)

# thresholds
MIN_FLESCH = 60.0
MAX_GRADE = 10.0

def md_to_text(md):
    # convert to HTML then strip tags for simple, robust plain text
    html = markdown.markdown(md)
    # remove HTML tags
    text = re.sub(r'<[^>]+>', '', html)
    # collapse whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def score_file(path: Path):
    md = path.read_text(encoding='utf-8')
    text = md_to_text(md)
    if len(text) < 50:
        # too little text to score reliably
        return None, None, "too_short"
    flesch = textstat.flesch_reading_ease(text)
    grade = textstat.flesch_kincaid_grade(text)
    return flesch, grade, None

def main():
    files = [Path(p) for p in sys.argv[1:]]
    if not files:
        print("No files provided.")
        sys.exit(0)

    failing = []
    results = []
    for f in files:
        if not f.exists():
            continue
        flesch, grade, reason = score_file(f)
        results.append((str(f), flesch, grade, reason))
        if reason == "too_short":
            # treat short files as neutral; not failing
            continue
        if flesch is None or grade is None:
            continue
        if flesch < MIN_FLESCH or grade > MAX_GRADE:
            failing.append((str(f), flesch, grade))
    # print summary
    print("Readability results:")
    for r in results:
        name, flesch, grade, reason = r
        if reason == "too_short":
            print(f"- {name}: too short to score")
        else:
            print(f"- {name}: Flesch={flesch:.1f}, Grade={grade:.1f}")
    if failing:
        print("\nFiles failing thresholds:")
        for f,flesch,grade in failing:
            print(f"- {f}: Flesch={flesch:.1f}, Grade={grade:.1f}")
        sys.exit(1)
    print("\nAll checked files meet thresholds.")
    sys.exit(0)

if __name__ == "__main__":
    main()