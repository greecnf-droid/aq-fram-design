# Build two separate single-file apps from one source file.
#   VI build: Vietnamese only (no English dictionary, no English sample data, no language switch).
#   EN build: English UI (runtime dictionary kept; no switch; separate saved-data key).
# Usage: python build_bilingual_01.py <source.html> <out_dir>
import re, sys, os

src_path, out_dir = sys.argv[1], sys.argv[2]
SRC = open(src_path, encoding="utf-8").read()


def must_once(text, old, new, label):
    n = text.count(old)
    assert n == 1, f"{label}: expected 1 match, got {n}"
    return text.replace(old, new)


def common(text):
    # UI language switch removed: each file has exactly one language
    text, n = re.subn(r"        h\('select', \{ class: 'btn ghost', 'aria-label': .*?'English'\)\),\n", "", text, flags=re.S)
    assert n == 1, f"select block matches: {n}"
    # Saved project key is separate per build, so the two files never share data
    return text


def build_vi(text):
    text = common(text)
    text = must_once(text, "  let language = 'vi';\n  try { if (localStorage.getItem(storageKey) === 'en') language = 'en'; } catch {}",
                     "  let language = 'vi';", "lang init")
    # Remove the English dictionary (labels) and English patterns
    start = text.index("  const labels = new Map(`")
    end_marker = ".map(line => line.split('|')));"
    end = text.index(end_marker, start) + len(end_marker)
    text = text[:start] + "  const labels = new Map();" + text[end:]
    ps = text.index("  // Câu \"Không bố trí")
    pe_marker = "  ];\n"
    pe = text.index(pe_marker, ps) + len(pe_marker)
    text = text[:ps] + "  const patterns = [];\n" + text[pe:]
    text, n = re.subn(r"^const SAMPLE_PAIRS = \[.*\];$", "const SAMPLE_PAIRS = [];", text, flags=re.M)
    assert n == 1, f"sample pairs: {n}"
    text = must_once(text, "const KEY = 'aqfram.state.v1';", "const KEY = 'aqfram.vi.state.v1';", "state key")
    return text


def build_en(text):
    text = common(text)
    text = must_once(text, "window.UI_LANG = 'vi';", "window.UI_LANG = 'en';", "ui lang")
    text = must_once(text, "  let language = 'vi';\n  try { if (localStorage.getItem(storageKey) === 'en') language = 'en'; } catch {}",
                     "  let language = 'en';", "lang init")
    text = must_once(text, "const KEY = 'aqfram.state.v1';", "const KEY = 'aqfram.en.state.v1';", "state key")
    i = text.index('<html lang="vi">')  # first occurrence = the document itself
    text = text[:i] + '<html lang="en">' + text[i + len('<html lang="vi">'):]
    return text


# ---- Static UI text for the EN build -------------------------------------
# Interface strings that exactly match a dictionary key (quoted or as HTML text) are
# replaced at build time, so the EN file carries English there, not Vietnamese.
# Literals used in comparisons/lookups are left alone (the runtime dictionary still covers display).
GUARD = re.compile(r"(===|!==|==|!=|\bcase\s*|includes\(|\.get\(|\.has\(|\.startsWith\(|\.endsWith\(|indexOf\(|\.find\(|\.filter\(|\.some\(|\.findIndex\()[^;\n]{0,40}$")


def ui_pairs(text):
    start = text.index("  const labels = new Map(`") + len("  const labels = new Map(`")
    end = text.index("`", start)
    out = {}
    for line in text[start:end].split("\n"):
        if "|" in line:
            vi, en = line.split("|", 1)
            if vi.strip() and en.strip() and "\\" not in vi and vi != en:
                out[vi] = en
    return out


def static_en(text, pairs):
    keys = sorted(pairs, key=len, reverse=True)
    pat = re.compile(r"(?<=['\"`>])(" + "|".join(re.escape(k) for k in keys) + r")(?=['\"`<])")
    count = [0]

    def repl(m):
        vi = m.group(1)
        before = text[max(0, m.start() - 60):m.start()]
        line_start = before.rfind("\n") + 1
        if GUARD.search(before[line_start if line_start else 0:]):
            return vi
        quote = text[m.start() - 1]
        en = pairs[vi]
        if quote in "'\"":
            en = en.replace("\\", "\\\\").replace(quote, "\\" + quote)
        elif quote == "`":
            en = en.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
        else:
            en = en.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        count[0] += 1
        return en

    new = pat.sub(repl, text)
    return new, count[0]


os.makedirs(out_dir, exist_ok=True)
vi_out = os.path.join(out_dir, "AQ-FRAM-DESIGN-offline-v2.4.0-VI_01.html")
en_out = os.path.join(out_dir, "AQ-FRAM-DESIGN-offline-v2.4.0-EN_01.html")
open(vi_out, "w", encoding="utf-8", newline="").write(build_vi(SRC))
import json
en_text = build_en(SRC)
dict_json = json.dumps(ui_pairs(SRC), ensure_ascii=False).replace("</", "<\\/")
en_text = must_once(en_text, "/*@@DICT*/{}/*DICT@@*/", "/*@@DICT*/" + dict_json + "/*DICT@@*/", "dictionary")
open(en_out, "w", encoding="utf-8", newline="").write(en_text)

# Audit (FARM STUDIO --i18n style): quoted Vietnamese text in code that the EN file cannot translate
VI_RE = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)
lit = re.compile(r"(['\"`])([^'\"`\n]{1,200})\1")
left = []
for m in lit.finditer(en_text):
    t = m.group(2)
    if VI_RE.search(t) and t not in ui_pairs(SRC) and "_L" not in en_text[max(0, m.start()-4):m.start()]:
        left.append(t)
left = sorted(set(left))
print("untranslated quoted Vietnamese literals in EN build:", len(left))
for t in left[:40]:
    print("   ", t[:110])
print("VI:", vi_out)
print("EN:", en_out)
