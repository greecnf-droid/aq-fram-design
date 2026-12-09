"""Đóng gói AQ FRAM DESIGN thành MỘT tệp HTML chạy offline (mở trực tiếp bằng trình duyệt, không cần máy chủ).

Cách dùng:  python tools/bundle.py            → dist/AQ-FRAM-DESIGN-offline.html
Chỉ dùng thư viện chuẩn Python. Mỗi mô-đun ES được bọc trong một hàm, import/export được đổi sang đối tượng __M.
"""
import os, re, sys, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRY = 'js/app.js'
OUT = os.path.join(ROOT, 'dist', 'AQ-FRAM-DESIGN-offline.html')

IMP_NAMED = re.compile(r"^import\s*\{([^}]*)\}\s*from\s*'([^']+)';\s*$", re.M)
IMP_NS = re.compile(r"^import\s*\*\s*as\s+(\w+)\s+from\s*'([^']+)';\s*$", re.M)
IMP_BARE = re.compile(r"^import\s*'([^']+)';\s*$", re.M)
EXP_DECL = re.compile(r"^export\s+(function\*?|class|const|let)\s+(\w+)", re.M)
EXP_LIST = re.compile(r"^export\s*\{([^}]*)\};?\s*$", re.M)


def resolve(base, spec):
    return os.path.normpath(os.path.join(os.path.dirname(base), spec)).replace('\\', '/')


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()


def deps(rel):
    src = read(rel)
    return [resolve(rel, m.group(2)) for m in IMP_NAMED.finditer(src)] + [resolve(rel, m.group(2)) for m in IMP_NS.finditer(src)] + [resolve(rel, m.group(1)) for m in IMP_BARE.finditer(src)]


def order(entry):
    seen, out = set(), []

    def visit(m, stack=()):
        if m in seen:
            return
        if m in stack:
            raise SystemExit('Vòng import: ' + ' -> '.join(stack + (m,)))
        for d in deps(m):
            visit(d, stack + (m,))
        seen.add(m)
        out.append(m)
    visit(entry)
    return out


def transform(rel):
    src = read(rel)
    names = []

    def named(m):
        parts = [p.strip() for p in m.group(1).split(',') if p.strip()]
        binds = [p.replace(' as ', ': ') for p in parts]
        return 'const { %s } = __M[%s];' % (', '.join(binds), json.dumps(resolve(rel, m.group(2))))
    src = IMP_NAMED.sub(named, src)
    src = IMP_NS.sub(lambda m: 'const %s = __M[%s];' % (m.group(1), json.dumps(resolve(rel, m.group(2)))), src)
    src = IMP_BARE.sub('', src)

    def decl(m):
        names.append(m.group(2))
        return m.group(1) + ' ' + m.group(2)
    src = EXP_DECL.sub(decl, src)

    def lst(m):
        for p in m.group(1).split(','):
            p = p.strip()
            if p:
                names.append(p.replace(' as ', ': ') if ' as ' in p else p)
        return ''
    src = EXP_LIST.sub(lst, src)
    if re.search(r'^\s*(import|export)\s', src, re.M):
        raise SystemExit('Còn import/export chưa xử lý trong ' + rel)
    # "a: b" trong export list nghĩa là xuất a dưới tên b → đảo lại thành b: a
    ret = []
    for n in names:
        if ':' in n:
            a, b = [x.strip() for x in n.split(':')]
            ret.append('%s: %s' % (b, a))
        else:
            ret.append(n)
    return '__M[%s] = (() => {\n%s\nreturn { %s };\n})();' % (json.dumps(rel), src, ', '.join(ret))


def main():
    mods = order(ENTRY)
    js = '\n'.join(transform(m) for m in mods)
    css = read('css/app.css')
    html = read('index.html')
    html = html.replace('<link rel="stylesheet" href="css/app.css">', '<style>\n' + css + '\n</style>')
    script = '<script>\n"use strict";\nconst __M = {};\n' + js.replace('</script', '<\\/script') + '\n</script>'
    html = html.replace('<script type="module" src="js/app.js"></script>', script)
    html = html.replace('<title>AQ FRAM DESIGN', '<title>AQ FRAM DESIGN (offline)', 1)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print('Đã tạo', os.path.relpath(OUT, ROOT), '-', len(mods), 'mô-đun,', round(len(html) / 1024), 'KB')


if __name__ == '__main__':
    sys.exit(main())
