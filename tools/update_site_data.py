"""每天把公開場次表存成 data/site-data.js（試算表讀不到時，網站會用這份）。
用法：python3 tools/update_site_data.py [輸出檔]。只讀公開資料，不需要密碼；隱藏的列不寫入。
任何一個分頁讀不到或內容不完整，就整份不更新，保留舊檔並回報錯誤。"""
import csv, io, json, re, sys, time, urllib.request
SHEET = '1-Tk4FvSnhMSJl_JKfNJLHHF1AN_P4InZO7qNlTrHf7U'
# 分頁：gid、必要欄位、最少列數
TABS = {'品牌': (101, '欄位', 10), '課程類型': (102, '模板', 1), '課程': (103, '代號', 1), '課程主題': (104, '主題', 0), '報名方案': (105, '方案', 1),
        '課程規範': (106, '標題', 1), '常見問題': (107, '問題', 1), '素材': (108, '路徑', 1), '場次': (0, '日期', 0), '成人班狀態': (109, '自動狀態', 0)}
HEAD = '/* MO 網站｜內建資料（自動產生，請勿手動修改）\n   每天從 Google 試算表更新。網站優先讀試算表，讀不到時才用這裡的內容。 */\n'

def read(gid):
    url = f'https://docs.google.com/spreadsheets/d/{SHEET}/export?format=csv&gid={gid}'
    for i in range(3):
        try:
            with urllib.request.urlopen(url, timeout=30) as r: return r.read().decode('utf-8')
        except Exception:
            if i == 2: raise
            time.sleep(3 * (i + 1))

def rows(text, name, key, least):
    if text.lstrip().startswith('<'): raise ValueError(f'{name}：讀到的不是資料')
    v = list(csv.reader(io.StringIO(text))); h = [x.strip() for x in v[0]] if v else []
    if key not in h: raise ValueError(f'{name}：找不到「{key}」欄位')
    out = [{k: (r[i].strip() if i < len(r) else '') for i, k in enumerate(h) if k} for r in v[1:]]
    out = [r for r in out if any(r.values()) and r.get('狀態') != '隱藏']
    if len(out) < least: raise ValueError(f'{name}：只有 {len(out)} 列')
    return out

def build(fetch=read):
    d = {n: rows(fetch(g), n, k, m) for n, (g, k, m) in TABS.items()}
    body = ',\n\n'.join(json.dumps(n, ensure_ascii=False) + ': [\n' + ',\n'.join(' ' + json.dumps(r, ensure_ascii=False) for r in v) + '\n]' for n, v in d.items())
    return HEAD + 'window.MO_DATA = {\n\n' + re.sub('[\u2028\u2029]', ' ', body) + '\n};\n', d

if __name__ == '__main__':
    path = sys.argv[1] if len(sys.argv) > 1 else 'data/site-data.js'; text, d = build()
    old = ''
    try: old = open(path, encoding='utf-8').read()
    except FileNotFoundError: pass
    if text == old: print('沒有變動')
    else: open(path, 'w', encoding='utf-8').write(text); print('已更新：' + '、'.join(f'{k} {len(v)}' for k, v in d.items()))
