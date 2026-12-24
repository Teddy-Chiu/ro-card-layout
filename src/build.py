"""從紙娃娃配裝的 HTML 取出卡片資料與規則常數，產生獨立的卡片配置頁。
用法：python3 build.py <RO紙娃娃配裝.html> <輸出.html>   （page.html 放在同一個資料夾）"""
import json,re,sys,pathlib
src=pathlib.Path(sys.argv[1]).read_text('utf8');t=(pathlib.Path(__file__).parent/'page.html').read_text('utf8')
data=lambda k:json.loads(re.search(r'<script type="application/json" id="d-'+k+r'">(.*?)</script>',src,re.S)[1])
L=src.split('\n')
def lines(a,b):
    """從以 a 開頭的那行，到以 b 開頭的那行之前"""
    i=[k for k,x in enumerate(L) if x.startswith(a)];assert len(i)==1,(a,len(i))
    j=next(k for k in range(i[0]+1,len(L)) if L[k].startswith(b));return L[i[0]:j]
def one(a):return lines(a,'')[0]
def swap(t,*ab):
    for a,b in ab:
        assert a in t,a;t=t.replace(a,b)
    return t
consts='\n'.join([x for x in lines('const ATTR=','/* ---------- 狀態') if not x.startswith('const SLOTS=')]+[one('const hue='),*lines('const ICON=','const ico='),one('const ico=').replace('<svg viewBox','<svg class="ic" viewBox'),one('const IMG=')])
# 算法原封不動取自紙娃娃，只把「身上的裝備」換成 Q，雙持改看武器類型
engine=swap('\n'.join(lines('const lim2=','function calc(')),("bare=()=>!S.eq.shield","bare=()=>!Q.shield&&S.m!==2"),("const dual=()=>S.eq.shield&&I.get(S.eq.shield.i).s==='weapon';","const dual=()=>S.m===2;"),('S.eq','Q'))
ui='\n'.join([one('const ikey='),one('const opt='),one('const has='),one('const XK='),one('const num1=')])
ML=json.loads(re.search(r'const ML=(\[\[.*?\]\]);',src)[1]);cards=[]
for i,m,s,r,e,mu,rd,g,ab,sr,x in data('cards'):
    ver=[]  # 副本 +N：首領級（x=1）到 +5，小王級（x=2）遊戲只開到 +3
    for v in range(23):
        ok=x==1 or x==2 and v<21 if v>17 else bool(rd) if v>10 else rd!=2 and ML[mu][v]>0
        sc=[z[v] for z in g if v<len(z) and z[v] is not None]
        if ok and sc:ver.append(v)
    assert ver,i
    cards.append([i,m,s,r,e,mu,ab,re.sub(r'，(由[^，]*)?$','',sr),x,ver,g])  # 參考檔有些出處文字被截斷，去掉半句
demo={'m':0,'c':{}};used=set()
sets=data('cardsets');want={c for s in sets if s['n'] in('龜甲陣','南海三王') for c in s['m']}
for sl,n in dict(head_top=2,head_mid=1,head_low=1,weapon=4,shield=3,armor=3,garment=2,shoes=2,acc1=3,acc2=1).items():
    k='head' if sl[:4]=='head' else 'acc' if sl[:3]=='acc' else sl
    a=sorted((c for c in cards if c[2]==k and c[0] not in used and 5 in c[9]),key=lambda c:(c[0] not in want,-sum(z[5] or 0 for z in c[10])))[:n]
    used|={c[0] for c in a};demo['c'][sl]=[[c[0],5] for c in a]
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
for k,v in dict(CARDS=js(cards),SETS=js(sets),CONST=consts,ENGINE=engine,UI=ui,ITEMS=js(data('items')),GSETS=js(data('sets')),PETS=js(data('pets')),SPR=js(data('spr')),DEMO=js(demo)).items():
    assert t.count('@@'+k+'@@')==1;t=t.replace('@@'+k+'@@',v)
pathlib.Path(sys.argv[2]).write_text(t,'utf8');print(len(cards),len(sets),len(t.encode()))
