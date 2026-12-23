"""每週檢查網站頁面、報名表單、照片連結。有問題時結束代碼為 1，GitHub 會寄信給管理者。"""
import concurrent.futures as cf, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from update_site_data import build
SITE = 'https://penghsaioting-beep.github.io/monmoreart/'

def get(url, body=False):
    e = None
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30) as r: return r.read().decode('utf-8', 'ignore') if body else r.read(2048) and ''
        except Exception as x: e = x; time.sleep(2 * (i + 1))
    raise e

def targets(d):
    t = {'首頁': SITE}
    for c in d['課程']: t['課程頁｜' + c['名稱']] = SITE + 'course.html?c=' + c['代號']
    for tab in ('課程', '報名方案', '場次'):
        for r in d[tab]:
            u = r.get('報名連結', '')
            if u: t.setdefault('報名表單｜' + u.split('?')[0], u.split('?')[0])
    pic = [(r.get('說明') or r['路徑'], r['路徑']) for r in d['素材']] + [(r['名稱'], r.get('封面圖', '')) for r in d['課程']] + [(r['名稱'], r.get('圖片', '')) for r in d['課程類型']] + [(r['欄位'], r['內容']) for r in d['品牌'] if re.match(r'照片 \S+$', r['欄位'])]
    for n, p in pic:
        if p: t['照片｜' + n + '｜' + p[-24:]] = p if p.startswith('http') else SITE + p
    return t

def check(kv):
    n, u = kv
    try:
        h = get(u, '表單' in n)
        if '表單' in n and 'FB_PUBLIC_LOAD_DATA_' not in h and 'closedform' not in h.lower(): return f'{n}：打開後不是報名表單'
    except Exception as x: return f'{n}：{x}（{u}）'

if __name__ == '__main__':
    try: _, d = build()
    except Exception as x: print('場次表讀不到：', x); sys.exit(1)
    t = targets(d)
    with cf.ThreadPoolExecutor(6) as p: bad = [x for x in p.map(check, t.items()) if x]
    print(f'檢查 {len(t)} 項，{len(bad)} 項有問題'); print('\n'.join(bad)); sys.exit(1 if bad else 0)
