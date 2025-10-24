import re
import sys
from pathlib import Path

# Pattern for all-caps acronyms (2–6 letters)
ACRONYM_PATTERN = re.compile(r"\b([A-Z]{2,6})\b")
# Pattern for definitions like "Full Acronym Here (FAH)"
DEFINITION_PATTERN = re.compile(r"\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,})\s+\(([A-Z]{2,6})\)")

def check_file(path: Path):
    text = path.read_text(encoding="utf-8", errors="ignore")
    # Collect defined acronyms from patterns like "Full Acronym Here (FAH)"
    defined = {m.group(2) for m in DEFINITION_PATTERN.finditer(text)}
    # Collect all acronyms used
    used = {m.group(1) for m in ACRONYM_PATTERN.finditer(text)}
    # Exclude defined ones from used
    undefined = used - defined
    # Allow common exceptions
    exceptions = {"API", "CPU", "HTML", "CSS", "JSON"}
    undefined -= exceptions
    if undefined:
        print(f"{path}: Undefined acronyms found: {', '.join(sorted(undefined))}")
        return 1
    return 0

if __name__ == "__main__":
    files = [Path(p) for p in sys.argv[1:] if Path(p).suffix in {".md", ".rst", ".txt"}]
    if not files:
        files = list(Path(".").rglob("*.md"))
    exit_code = 0
    for f in files:
        exit_code |= check_file(f)
    sys.exit(exit_code)
