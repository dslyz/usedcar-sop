import io, json, re, subprocess, os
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

STEPS = [
 ('01','prep','大家买这种几千块一两万的车，有哪些需要注意的点'),
 ('02','rail','我们打开机舱我们先看纵梁'),
 ('03','gauge','我现在来教大家一下这个漆膜仪该怎么用'),
 ('04','a-pillar','首先我们看A柱'),
 ('05','b-pillar','然后我们看B柱'),
 ('06','c-pillar','B柱看完我们再来看C柱'),
 ('07','quarter','有一些可能稍微严重一点的，就可能会切掉'),
 ('08','airbag-belt','然后我们来看安全带的日期'),
 ('09','airbag-dash','把这个侧面的，仪表台侧面这个饰板抠开'),
 ('10','flood','然后我们再来看泡水'),
 ('11','bodypaint','如果说有做过钣金的话'),
 ('12','hood','首先我们来看机盖'),
 ('13','fender','叶子板也是一样的'),
 ('14','headlight','然后就是看大灯有没有更换'),
 ('15','radframe','除了大灯以外，还有就是水箱框架'),
 ('16','door','我们再来看一下车门如果有更换怎么来看'),
 ('17','trunk','然后尾盖也是一样的'),
 ('18','warmup','首先第一件事，当然就是把车启动'),
 ('19','oil-leak','第一就是看发动机舱的状态'),
 ('20','knock','第二就是我们来听一听发动机有没有金属敲击声'),
 ('21','burn-oil','第三就是想看这个车有没有烧机油的情况'),
 ('22','gearbox','第二变速箱该怎么看'),
 ('23','testdrive','如果你去实地看车的话，一定要试车'),
 ('24','paint','第一个就是看漆面'),
 ('25','tire','第二就是看轮胎'),
 ('26','seat','一个是座椅，像这种座椅就很新'),
 ('27','headliner','第二就是内饰的话要看顶棚'),
 ('28','insurance','然后如果两辆车摆在面前'),
 ('29','owners','你可以看一下这个车是几手，可以打开大本看一下几个名字'),
 ('30','mileage','只要把行驶证上传上去'),
 ('31','wear','看调表第二看内饰的磨损'),
 ('32','claims','我们车看完了之后，我们还可以查一个出险记录'),
 ('33','final','之后我来总结一下，大家买这种几千块一两万的车'),
]

def t_of(phrase):
    idx = full.find(phrase)
    if idx < 0: return None
    bo, st = 0, 0
    for off, t in offsets:
        if idx >= off: bo, st = off, t
    ci = [o for o,_ in offsets].index(bo)
    return st + (idx-bo)/max(1,len(chunks[ci]))*265

V = [f for f in os.listdir(base) if f.endswith('.mp4')][0]
V = os.path.join(base, V)
outdir = base + '/Data/photos'
os.makedirs(outdir, exist_ok=True)
rows = []
for num, sid, phrase in STEPS:
    t = t_of(phrase)
    if t is None:
        print('MISS', num, sid, phrase); continue
    for tag, off in (('a', 0.0), ('b', 2.5)):
        tt = max(0, min(1311, t + off))
        dst = '%s/raw_%s_%s.jpg' % (outdir, num, tag)
        subprocess.run(['ffmpeg','-y','-v','error','-ss','%.2f' % tt,'-i',V,'-frames:v','1','-q:v','3',dst], check=True)
    rows.append({'num': num, 'id': sid, 't': round(t,1)})
json.dump(rows, open(base+'/Data/photos/index.json','w'), ensure_ascii=False, indent=1)
print('extracted', len(rows), 'steps')
for r in rows: print(r['num'], r['id'], r['t'])