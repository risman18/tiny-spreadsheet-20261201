import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const[eV,eA,eR,eM,eD,eC,eN]='#VALUE!|#N/A|#REF!|#NUM!|#DIV/0!|#CIRC!|#NAME?'.split('|').map(e=>({e}));
const F=v=>v&&typeof v=='object',Z=-25569*864e5;
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const K=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const N=/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?%?$/;
const n=v=>{if(typeof v!='string')return F(v)?v:+v;const s=v.trim();return N.test(s)?s.endsWith('%')?+s.slice(0,-1)/100:+s:eV};
const s=v=>typeof v=='string'?v:v==null?'':F(v)?v:typeof v=='number'?+v.toPrecision(15)+'':v?'TRUE':'FALSE';
const b=v=>typeof v=='string'?(v=v.toLowerCase())==='true'?true:v==='false'?false:eV:F(v)?v:!!v;
const V=(x,y)=>{if(typeof x=='string')x=x.toLowerCase(),y=y.toLowerCase();return typeof x!='boolean'?(x>y)-(x<y):x===y?0:x?1:-1};
const B=(v,w)=>v===null?(typeof w=='boolean'?false:typeof w=='number'?0:''):v;
const R=(o,a,c)=>{a=B(a,c);c=B(c,a);const r=a===+a?0:typeof a=='string'?1:2,t=c===+c?0:typeof c=='string'?1:2,d=r!==t?r<t?-1:1:V(a,c);return{'=':!d,'<>':!!d,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0}[o]};
const U=(v,w,t)=>{let d=-1;for(let k=0,x;k<w.length;k++){x=w[k];if(x==null||F(x)||typeof x!=typeof v)continue;const c=V(x,v);if(!c&&!t)return k;if(t&&(t>0?c>0:c<0))break;if(t)d=k}return d};
function parse(src,rs){const ts=[];let m;while((m=K.exec(src)))ts.push(m);let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(x,o)=>()=>{let a=x(),t;while((t=ts[i]?.[5])&&o.includes(t)){i++;a=['o',t,a,x()]}return a};
const prim=()=>{const t=ts[i++];if(!t)return eV;if(t[1])return+t[1];if(t[2])return['s',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[a,c=a]=t[3].replaceAll('$','').split(':').map(A),q=[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])];rs.push(q);return['g',q,a+''===c+'']}
if(t[4]){const w=t[4].toUpperCase(),r=[];if(!op('('))return({TRUE:true,FALSE:false})[w]??eN;i++;while(i<ts.length&&!op(')')){r.push(cmp());op(',')&&i++}i++;return['f',w,r]}
const e=cmp();return i++,e};
const un=()=>{let a=op('+')?(i++,un()):op('-')?(i++,['o','-',0,un()]):prim();for(;op('%');i++)a=['o','/',a,100];return a};
let cmp=un;for(const o of'^|*,/|+,-|&|=,<>,<,>,<=,>='.split('|'))cmp=bin(cmp,o.split(','));
return cmp()}
function workbook(text){const cells={},order=[];
for(const line of text.split('\n'))if(line){const[ref,x]=line.split('\t'),[c,r]=A(ref),o={},k=r*32+c;
if(x[0]==='='){o.rs=[];o.ast=parse(x.slice(1),o.rs);order.push([ref,k])}else o.v=x[0]==="'"?x.slice(1):/^-?\d+(\.\d+)?$/.test(x)?+x:({TRUE:true,FALSE:false})[x]??x;
cells[k]=o}
const tg=k=>{const e=[];for(const q of cells[k].rs)for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)cells[r*32+c]?.ast&&e.push(r*32+c);return e};
const cyc=new Set();
for(const[,k]of order){const d=new Set([k]),q=[k];while(q.length)for(const y of tg(q.pop()))y===k?cyc.add(k):d.has(y)||(d.add(y),q.push(y))}
const get=(c,r)=>{const k=r*32+c,x=cells[k];if(!x)return null;if('v' in x)return x.v;if(cyc.has(k))return eC;return x.v=ev(x.ast)};
const G=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const X=y=>y[0]==='g'?G(y[1]):[ev(y)];
const IA=(a,i)=>{const t=n(ev(a[i]));return F(t)?t:Math.trunc(t)};
const AR={IF:'23',VLOOKUP:'34',INDEX:'23',MATCH:'23',LEFT:'12',RIGHT:'12',LEN:'11',DATE:'33',YEAR:'11',MONTH:'11',DAY:'11',COUNT:'1',CONCAT:'1'};
const L=a=>{const v=ev(a[0]);if(F(v))return v;if(v===null)return eA;if(a[1][0]!=='g')return eV;return v};
function call(f,a){const g=AR[f];if(g&&(a.length<g[0]||g[1]&&a.length>g[1]))return eV;switch(f){
case 'SUM':case 'AVERAGE':case 'MIN':case 'MAX':{if(!a.length)return eV;const w=[];
for(const y of a)for(const v of X(y)){if(F(v))return v;const t=y[0]==='g'?(typeof v=='number'?v:null):n(v);if(F(t))return t;if(t!==null)w.push(t)}
let s=0;w.map(v=>s+=v);
return f==='SUM'?isFinite(s)?s:eM:f==='AVERAGE'?w.length?isFinite(s)?s/w.length:eM:eD:w.length?Math[f==='MIN'?'min':'max'](...w):0}
case 'COUNT':{let t=0;
for(const x of a)for(const v of X(x))x[0]==='g'?typeof v=='number'&&t++:v!==null&&!F(n(v))&&t++;return t}
case 'IF':{const t=b(ev(a[0]));if(F(t))return t;return t?ev(a[1]):a.length>2?ev(a[2]):false}
case 'VLOOKUP':{const v=L(a);if(F(v))return v;const q=a[1][1],c=IA(a,2);if(F(c))return c;let p=a.length>3?b(ev(a[3])):true;if(F(p))return p;if(c<1)return eV;if(q[0]+c-1>q[2])return eR;const k=U(v,G([q[0],q[1],q[0],q[3]]),p);return k<0?eA:get(q[0]+c-1,q[1]+k)}
case 'INDEX':{if(a[0][0]!=='g')return eV;const q=a[0][1];let r=IA(a,1);if(F(r))return r;let c;if(a.length>2){c=IA(a,2);if(F(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}else c=1;if(r<1||c<1)return eV;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return eR;return get(q[0]+c-1,q[1]+r-1)}
case 'MATCH':{const v=L(a);if(F(v))return v;const q=a[1][1];let t=a.length>2?IA(a,2):1;if(F(t))return t;t=Math.sign(t)||0;if(q[3]>q[1]&&q[2]>q[0])return eA;const k=U(v,G(q),t);return k<0?eA:k+1}
case 'CONCAT':{let t='';
for(const y of a)for(const v of X(y)){if(F(v))return v;t+=s(v)}return t}
case 'LEFT':case 'RIGHT':{const t=s(ev(a[0]));if(F(t))return t;let y=a.length>1?IA(a,1):1;if(F(y))return y;if(y<0)return eV;return f==='LEFT'?t.slice(0,y):t.slice(-y||1e9)}
case 'LEN':{const t=s(ev(a[0]));return F(t)?t:t.length}
case 'DATE':{const w=[IA(a,0),IA(a,1),IA(a,2)],e=w.find(F);if(e)return e;const[y,m,d]=w;if(y<1900||y>9999)return eM;const x=(Date.UTC(y,m-1,d)-Z)/864e5;return !isFinite(x)||x<61||x>2958465?eM:x}
case 'YEAR':case 'MONTH':case 'DAY':{const t=n(ev(a[0]));if(F(t))return t;const x=Math.floor(t);if(x<61||x>2958465)return eM;const g=new Date(Z+x*864e5);return[g.getUTCFullYear(),g.getUTCMonth()+1,g.getUTCDate()][{Y:0,M:1,D:2}[f[0]]]}
default:return eN}}
function ev(y){if(!y.map)return y;const k=y[0];
if(k!=='o')return k==='s'?y[1]:k==='g'?y[2]?get(y[1][0],y[1][1]):eV:call(y[1],y[2]);
const a=ev(y[2]);if(F(a))return a;const c=ev(y[3]);if(F(c))return c;const o=y[1];
if(o==='&')return s(a)+s(c);
if(o[0]>'/'&&o[0]!=='^')return R(o,a,c);
const x=n(a),w=n(c);if(F(x))return x;if(F(w))return w;
let r={'/':w===0?eD:x/w,'^':x===0?w===0?eM:w<0?eD:0:x**w,'+':x+w,'-':x-w,'*':x*w}[o];
return F(r)?r:!isFinite(r)?eM:r;}
return order.map(([ref])=>{const[c,r]=A(ref),v=get(c,r);return ref+'\t'+(v===null?'0':F(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='number'?(isFinite(v)?''+v:eM.e):v?'TRUE':'FALSE')+'\n'}).join('')}
fs.readdirSync(I).map(id=>(fs.mkdirSync(O+'/'+id,{recursive:true}),fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))));
