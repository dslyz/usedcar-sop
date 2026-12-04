import io, json, os, subprocess
def _find_base():
    """原始工作目录（含 Data/ 与原视频）。可用环境变量 SOP_SRC 覆盖。"""
    env = os.environ.get('SOP_SRC')
    if env:
        return os.path.abspath(env)
    d = os.path.dirname(os.path.abspath(__file__))
    for _ in range(6):
        sib = os.path.join(d, '二手车项目')
        if os.path.isdir(os.path.join(sib, 'Data')):
            return sib
        if os.path.isdir(os.path.join(d, 'Data', 'photos')):
            return d
        d = os.path.dirname(d)
    raise SystemExit('找不到原始工作目录（含 Data/ 与原视频），请设置环境变量 SOP_SRC')

base = _find_base()
chunks = [json.load(open(base + '/Data/transcript/aud_%02d.json' % i))['transcription'] for i in range(5)]
starts = [0,265,530,795,1060,1325]
full = ''; offsets = []
for c,t in zip(chunks, starts):
    offsets.append((len(full), t)); full += c
def t_of(phrase):
    idx = full.find(phrase)
    if idx < 0: return None
    bo, st = 0, 0
    for off, t in offsets:
        if idx >= off: bo, st = off, t
    ci = [o for o,_ in offsets].index(bo)
    return st + (idx-bo)/max(1,len(chunks[ci]))*265
FIX = [
 ('02','rail','纵梁是车身最重要的部件之一'),
 ('07','quarter','切割之后一定是过不了检测'),
 ('08','airbag-belt','安全带的日期'),
 ('14','headlight','大灯的话它会有日期'),
 ('28','insurance','另一辆是确实没什么事故'),
]
V = os.path.join(base, [f for f in os.listdir(base) if f.endswith('.mp4')][0])
outdir = base + '/Data/photos'
idx = json.load(open(base + '/Data/photos/index.json'))
have = {r['num'] for r in idx}
for num, sid, phrase in FIX:
    t = t_of(phrase)
    if t is None:
        print('STILL MISS', num); continue
    for tag, off in (('a',0.0),('b',2.5)):
        tt = max(0, min(1311, t+off))
        subprocess.run(['ffmpeg','-y','-v','error','-ss','%.2f' % tt,'-i',V,'-frames:v','1','-q:v','3',
                        '%s/raw_%s_%s.jpg' % (outdir,num,tag)], check=True)
    if num not in have:
        idx.append({'num': num, 'id': sid, 't': round(t,1)})
idx.sort(key=lambda r: r['num'])
json.dump(idx, open(base+'/Data/photos/index.json','w'), ensure_ascii=False, indent=1)
print('total steps with frames:', len(idx))
print([ (r['num'], r['t']) for r in idx ])