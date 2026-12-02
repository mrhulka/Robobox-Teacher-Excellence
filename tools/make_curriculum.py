# Regenerates src/curriculum.ts from the lesson plan Excel:  python3 tools/make_curriculum.py Lesson_Plan.xlsx src/curriculum.ts
import openpyxl, sys, json, re
wb = openpyxl.load_workbook(sys.argv[1])
MONTHS = {'JUNE':'2026-06','JULY':'2026-07','AUGUST':'2026-08','SEPTEMBER':'2026-09','OCTOBER':'2026-10','NOVEMBER':'2026-11','DECEMBER':'2026-12','JANUARY':'2027-01','FEBRUARY':'2027-02','MARCH':'2027-03'}
clean = lambda v: re.sub(r'\s+', ' ', str(v or '')).strip()
out = []
for ws in wb.worksheets:
    m = MONTHS[ws.title.strip().upper()]
    merged = list(ws.merged_cells.ranges)
    def val(r, c):
        for mr in merged:
            if mr.min_row <= r <= mr.max_row and mr.min_col <= c <= mr.max_col:
                v = ws.cell(mr.min_row, mr.min_col).value
                return clean(v), (mr.min_row <= 3 and mr.max_row >= ws.max_row - 1)  # full-height = break week
        return clean(ws.cell(r, c).value), False
    for r in range(3, ws.max_row + 1):
        std = clean(ws.cell(r, 1).value)
        if not std or std == 'STD': continue
        weeks = []
        for w in range(4):
            t, tb = val(r + 1, 3 + 2 * w); a, ab = val(r + 1, 4 + 2 * w)
            if tb or ab: weeks.append({'brk': t or a})
            else: weeks.append({'t': t, 'a': a})
        out.append({'m': m, 'std': std, 'module': clean(ws.cell(r, 2).value).replace(' & ', ' & '), 'weeks': weeks})
src = ('// AUTO-GENERATED from Lesson_Plan_of_2026.xlsx (one sheet per month, standards I–X, 4 weeks of Theory + Activity).\n'
       '// Regenerate from the Excel; do not hand-edit. brk = a holiday/exam week across the whole sheet (no lessons).\n'
       '// Classic script: CURRICULUM is a global shared with the other scripts.\n'
       'const CURRICULUM: PlanRow[] = ' + json.dumps(out, ensure_ascii=False, indent=0).replace('\n', '') + ';\n')
open(sys.argv[2], 'w').write(src)
print(len(out), 'rows'); 
for x in out:
    if x['m'] in ('2026-11',) and x['std'] in ('I','VI'): print(x['std'], x['module'], json.dumps(x['weeks'], ensure_ascii=False)[:400])
print(set(w.get('brk') for x in out for w in x['weeks'] if 'brk' in w))
print('empty parts:', [(x['m'],x['std'],i) for x in out for i,w in enumerate(x['weeks']) if 'brk' not in w and (not w['t'] or not w['a'])])
