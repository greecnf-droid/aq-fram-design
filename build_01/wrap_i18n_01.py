# Wrap every interface string that has an English entry in _L('...') (FARM STUDIO method).
# Usage: python wrap_i18n_01.py <source_in.html> <source_out.html>
# - Only quoted JS literals are wrapped ('x', "x", `x`); HTML text inside templates is left to the runtime.
# - Comparison / lookup literals (===, includes(, find(, …) are skipped, as before.
import re, sys

src_in, src_out = sys.argv[1], sys.argv[2]
text = open(src_in, encoding="utf-8").read()

# 1) helper, placed before the first module (after the L() helper used by the two dynamic labels)
HELPER_ANCHOR = "window.L = (vi, en) => (window.UI_LANG === 'en' ? en : vi);\n"
assert text.count(HELPER_ANCHOR) == 1, "L() helper anchor"
HELPER = HELPER_ANCHOR + (
    "// FARM STUDIO method: _L('vi text') returns the English entry of I18N_EN in the EN build, the same text in the VI build.\n"
    "window.I18N_EN = /*@@DICT*/{}/*DICT@@*/;\n"
    "window._L = s => (window.UI_LANG === 'en' && Object.prototype.hasOwnProperty.call(window.I18N_EN, s)) ? window.I18N_EN[s] : s;\n")
text = text.replace(HELPER_ANCHOR, HELPER)

# 2) dictionary keys = labels Map entries with an English value
start = text.index("  const labels = new Map(`") + len("  const labels = new Map(`")
end = text.index("`", start)
keys = {}
VI_CHARS = re.compile(r'[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]', re.I)
for line in text[start:end].split("\n"):
    if "|" in line:
        vi, en = line.split("|", 1)
        # only keys with Vietnamese diacritics: plain-ASCII words ('ga', 'Ao') also appear as data identifiers
        if vi.strip() and en.strip() and "\\" not in vi and "'" not in vi and '"' not in vi and vi != en and VI_CHARS.search(vi):
            keys[vi] = en

GUARD = re.compile(r"(===|!==|==|!=|\bcase\s*|includes\(|\.get\(|\.has\(|\.startsWith\(|\.endsWith\(|indexOf\(|\.find\(|\.filter\(|\.some\(|\.findIndex\()[^;\n]{0,40}$")
alt = "|".join(re.escape(k) for k in sorted(keys, key=len, reverse=True))
pat = re.compile(r"(?<![\w\\\\])(['\"`])(" + alt + r")\1")
n = [0]

def repl(m):
    src = m.string  # the segment being substituted (head or tail), positions are relative to it
    before = src[max(0, m.start() - 60):m.start()]
    line = before[before.rfind("\n") + 1:]
    if GUARD.search(line):
        return m.group(0)
    # only real JS literals: the character before must be an operator/bracket (or nothing), and the one after a delimiter
    prev = src[:m.start()].rstrip()[-1:]
    nxt = src[m.end():].lstrip()[:1]
    if prev and (prev.isalnum() or prev in "_$") or prev not in ("", "(", "[", "{", ",", ":", "=", "?", "+", "|", "&", "!", ";", ">", "`"):
        return m.group(0)  # quoted words inside sentences, e.g. Dùng công cụ "Đặt ao nuôi"
    if nxt and nxt not in ")]},;:+?|&`" and nxt not in "\n.":
        return m.group(0)
    after = src[m.end():m.end() + 3]
    if re.search(r"[{,]\s*$", before) and re.match(r"\s*:", after):
        return m.group(0)  # object key (data), not display text
    n[0] += 1
    return "_L(" + m.group(0) + ")"

# never touch the dictionary itself (labels Map) — it is a template literal of "vi|en" lines, not quoted keys
body_start = text.index("__M[\"js/ui/lang.js\"] = (() => {")
labels_start = text.index("  const labels = new Map(`")
labels_end = text.index("`", labels_start + len("  const labels = new Map(`")) + 1
head, mid, tail = text[:labels_start], text[labels_start:labels_end], text[labels_end:]
mid = mid  # unchanged
tail = pat.sub(repl, tail)
head = pat.sub(repl, head)
out = head + mid + tail
open(src_out, "w", encoding="utf-8", newline="").write(out)
print("wrapped literals:", n[0], "· dictionary keys:", len(keys))
