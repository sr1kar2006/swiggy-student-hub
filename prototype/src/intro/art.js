import source from './paths.json';
const F=structuredClone(source);
for(const f of Object.values(F)) for(const ch of Object.values(f.chars))ch[1]=ch[1]?new Path2D(ch[1]):null;
const W=1920,H=1080,pi=Math.PI,tau=2*pi,OR='#ff5200',WH='#fff',uni=false;
let c;
const pin=new Path2D('M12.034 24c-.376-.411-2.075-2.584-3.95-5.513-.547-.916-.901-1.63-.833-1.814.178-.48 3.355-.743 4.333-.308.298.132.29.307.29.409 0 .44-.022 1.619-.022 1.619a.441.441 0 1 0 .883-.002l-.005-2.939c0-.255-.278-.319-.331-.329-.511-.002-1.548-.006-2.661-.006-2.457 0-3.006.101-3.423-.172-.904-.591-2.383-4.577-2.417-6.819C3.849 4.964 5.723 2.225 8.362.868A8.13 8.13 0 0 1 12.026 0c4.177 0 7.617 3.153 8.075 7.209l.001.011c.084.981-5.321 1.189-6.39.904-.164-.044-.206-.212-.206-.284L13.5 4.996a.442.442 0 0 0-.884.002l.009 3.866a.33.33 0 0 0 .268.32l3.354-.001c1.79 0 2.542.207 3.042.588.333.254.461.739.349 1.37C18.633 16.755 12.273 23.71 12.034 24z');
const sq=new Path2D("M 0 -50 C 24 -50 36 -50 43 -43 C 50 -36 50 -24 50 0 C 50 24 50 36 43 43 C 36 50 24 50 0 50 C -24 50 -36 50 -43 43 C -50 36 -50 24 -50 0 C -50 -24 -50 -36 -43 -43 C -36 -50 -24 -50 0 -50Z");
const cl=v=>Math.max(0,Math.min(1,v)),p=(t,a,b)=>cl((t-a)/(b-a)),lerp=(a,b,v)=>a+(b-a)*v;
const sm=v=>v*v*(3-2*v),smooth=(t,a,b)=>sm(p(t,a,b));
function bez(v,x1,y1,x2,y2){
 if(v<=0||v>=1)return v;
 const B=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
 let l=0,h=1;for(let i=0;i<15;i++){let m=(l+h)*.5;if(B(m,x1,x2)<v)l=m;else h=m}return B((l+h)*.5,y1,y2)
}
const glide=(t,a,b)=>bez(p(t,a,b),.65,0,.19,1),out=(t,a,b)=>bez(p(t,a,b),.18,.83,.25,1),back=(t,a,b)=>bez(p(t,a,b),.19,.92,.28,1.13);
function group(x,y,s=1,r=0,alpha=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.globalAlpha*=cl(alpha)}
const end=()=>c.restore();
function shape(d,col,stroke=0,stcol=col){let path=typeof d=='string'?new Path2D(d):d;if(col){c.fillStyle=col;c.fill(path)}if(stroke){c.strokeStyle=stcol;c.lineWidth=stroke;c.stroke(path)}}
function circle(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function gradient(x,y,X,Y,...cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((clr,i)=>g.addColorStop(i/(cols.length-1),clr));return g}
function square(x,y,w,col,angle=0,a=1){if(w<.1||a<=0)return;group(x,y,w*.01,angle,a);shape(sq,col);end()}
function spinner(x,y,h,col){if(h<.01)return;group(x,y,h/24);c.translate(-12,-12);shape(pin,col);end()}
function layout(str,font,px,ls){
 const f=F[font],s=px/f.em;let w=0;let letters=[];
 for(const ch of str){const [adv,path]=f.chars[ch],width=adv*s;letters.push({x:w,width,path,ch,s});w+=width+ls*px}w-=ls*px;
 return {w,letters}
}
function glyph(g,x,y,col,bold=0){if(!g.path)return;group(x,y,g.s);c.scale(1,-1);shape(g.path,col,bold/g.s);end()}
const word=layout("Swiggy",'pop',96,-.018),total=117+word.w;
function logo(x,y,h,q,reverse=false){
 group(x,y,h/100);
 const xx=-.5*(total-100)*q,col=reverse?WH:OR,bg=reverse?OR:WH;
 let offset=xx+67;
 c.save();c.beginPath();c.rect(xx+56,-100,(word.w+25)*q,210);c.clip();
 for(const g of word.letters){let k=sm(cl((q-.56*g.x/word.w)/.44));group(0,(1-k)*16,1,0,k);glyph(g,offset+g.x-(1-q)*26,25.2,col,2.6);end()}
 c.restore();
 square(xx,0,100,col);spinner(xx,-.3,68,bg);
 end()
}
function gradCap(t,x,y,size,rot,alpha){
 if(alpha<.001)return;
 group(x,y,size,rot,alpha);
 const band=gradient(-70,-20,64,-20,'#191923','#35364b','#222233','#0e101b');
 shape('M-69 -46 L-65 -3 Q-63 9 -7 14 Q17 16 62 1 L69 -46Z',band);
 shape('M-65 -9 Q-7 12 64 -9 L63 -5 Q0 17 -65 -6Z','#474458');
 shape('M-108 -52 Q-113 -58 -106 -61 L-4 -99 Q0 -101 6 -98 L107 -61 Q115 -58 109 -50 L4 -11 Q0 -9 -5 -11Z','#111220');
 shape('M-109 -58 Q-113 -61 -106 -64 L-4 -102 Q0 -104 6 -102 L107 -64 Q114 -61 108 -58 L4 -19 Q0 -17 -5 -19Z',gradient(-78,-100,79,-25,'#58566d','#37384c','#252535'));
 shape("M-108 -60 L-3 -21 Q0 -20 4 -21 L109 -60",null,1.8,'#757185');
 shape("M-1 -62 Q38 -60 82 -48 Q87 -46 87 -40",null,5,'#a15009');
 shape("M-1 -64 Q38 -62 82 -50 Q87 -48 87 -40",null,3.4,'#ffcc5c');
 circle(0,-62,6,'#e7821b');circle(-1,-64,4.5,'#ffdd78');
 let d=Math.max(0,t-3.83);
 group(87,-43,1,-rot+.52*Math.sin(d*13.2-.8)*Math.exp(-2.65*d));
 shape("M0 0 Q-1 30 1 54",null,4,'#ffca45');
 shape("M-2 53 Q-10 66 -10 90 Q0 95 11 90 Q10 66 3 54Z",gradient(-10,0,10,0,'#de6f00','#ffde69','#ffb21c'));
 circle(0,54,7,'#e88b12');circle(-1,52,5.4,'#ffe897');
 shape("M-7 61 L7 61",null,3,'#9c4c04');
 end();end()
}
const paths=[
'M6 29V13L12 7H26L33 13V29Q33 33 29 33H10Q6 33 6 29ZM6 14H33M19.5 8V14M15 21Q19.5 27 24 21',
'M5 12Q5 8 9 8H29Q33 8 33 12V30Q33 34 29 34H9Q5 34 5 30ZM12 5V11M26 5V11M6 16H32M13 24L17 28L25 21',
'M4 12H28V21Q28 30 16 30Q4 30 4 21ZM29 14Q36 13 35 19Q35 24 28 24M5 34H30M12 7L12 4M20 7L20 4',
'M4 11Q4 8 7 8H31Q34 8 34 11V16C28 16 28 24 34 24V29Q34 32 31 32H7Q4 32 4 29V24C10 24 10 16 4 16ZM15 20L18 23L24 17'
].map(d=>new Path2D(d));
if(!uni){
 paths[3]=paths[2];
 paths[2]=new Path2D('M5 8Q5 5 8 5H19L34 20Q36 22 34 24L24 34Q22 36 20 34L5 19ZM12 10A2 2 0 1 0 12 14A2 2 0 1 0 12 10Z');
}
const features=(uni?['SWOOL','Swiggy Ahead','Swiggy Spaces','Uni Pass']:['Batch','Ahead','Below Retail','Spaces']).map(txt=>layout(txt,'inter',34,-.021));
const gap=78,rowW=features.reduce((w,g)=>w+g.w+50,0)+3*gap;
function featureRow(t,y){
 let x=-rowW/2;
 for(let i=0;i<4;i++){
 let a=4.01+i*.112,q=out(t,a,a+.57),g=features[i];
 if(q>0){
 group(x,y+34*(1-q),1,0,smooth(t,a,a+.29));
 group(19,0,.86*back(t,a,a+.5));c.translate(-19,-19);shape(paths[i],null,2.95,WH);end();
 for(let v of g.letters)glyph(v,50+v.x,12,WH);end();
 }
 x+=g.w+50+gap;
 if(i<3){group(x-gap*.5,y,1,0,.54*smooth(t,a+.16,a+.42));circle(0,1,3.1,WH);end()}
 }
}
function accents(t,x,y){
 for(let i=0;i<3;i++){
 let a=3.89+.035*i,v=p(t,a,a+.58);if(v==0||v==1)continue;
 group(x,y,1,-1.28+.6*i,1-smooth(v,.5,1));const start=96+out(v,0,1)*60;
 shape('M'+start+' 0h'+(32*Math.sin(pi*v)),null,7,WH);end()
 }
}
let title=layout(uni?'Swiggy Uni':'Student Hub','pop',uni?218:197,-.026);
function reveal(t,part="all"){
 let baseline=uni?58:97;
 const start=-title.w/2;
 let delay;
 if(part!=="cap") for(let [i,g] of title.letters.entries()){
 if(!g.path)continue;
 delay=2.57+i*.054+(g.ch=='H'||i>7?.065:0);
 let v=p(t,delay,delay+.81);if(v<=0)continue;
 let k=bez(v,.18,.8,.23,1.045);
 let x=start+g.x;
 c.save();c.beginPath();c.rect(-950,-130,1900,baseline+(uni?207:158));c.clip();
 group(x+g.width/2+24*(1-k),baseline+226*(1-k),1,.115*(1-k),smooth(v,0,.33));
 glyph(g,-g.width/2,0,WH,3.7);end();c.restore();
 }
 if(part==="type")return;
 let x=title.w/2-(uni?28:78),y=baseline-(uni?182:135);
 let v=p(t,3.29,3.92);if(v>0){
 let d=Math.max(0,t-3.92);
 let yy=y-181*(1-v)+Math.sin(v*pi)*(-67)-15*Math.max(0,Math.sin(d*17))*Math.exp(-5*d);
 let rot=.28-.95*(1-v)**2+.105*Math.sin(d*17)*Math.exp(-4*d);
 gradCap(t,x-115*(1-v)**2,yy,.89*back(v,0,.79),rot,smooth(v,0,.38));
 accents(t,x+9,y-55);
 }
 if(part==="all")featureRow(t,uni?220:214)
}
export function stage(cv,t,backdrop=false,unitScale=null){
 c=cv.getContext("2d"); const scale=unitScale??(cv.width/W);
 const vw=cv.width/scale, vh=cv.height/scale, fullCover=Math.max(2470,Math.hypot(vw,vh)*1.12);
 c.resetTransform();c.scale(scale,scale);c.lineCap="round";c.lineJoin="round";
 c.fillStyle=WH;c.fillRect(0,0,vw,vh);c.translate(vw/2,vh/2);
 if(t<1.13){
 for(let j=3;j>=0;j--){
 let u=glide(t,.135+.09*j,.945+.058*j);
 let w=lerp(fullCover+210*j,243,u);
 if((j==0&&t<.945)||u<1)square(0,0,w,[OR,'#ff9054','#ffd1b5','#fff0e6'][j],.115*Math.sin(pi*u),j?1-smooth(u,.85,1):1);
 }
 let h=lerp(308,165.24,glide(t,.205,.945));
 let k=back(t,-.03,.53);
 if(t<.945)spinner(0,134*(1-k)-h*.004,h*(.59+.41*k),WH);
 }
 if(t>=.945&&t<2.015){
 let q=glide(t,.994,1.74);let h=243-53*q-7*smooth(t,1.74,2.015);
 let lift=glide(t,2.08,2.94);
 const ly=lerp(0,uni?-238:-204,lift);
 h=lerp(h,uni?81:92,lift);
 logo(0,ly,h,q);
 }
 if(t>=2.015){
 let rise=glide(t,2.08,2.94);logo(0,lerp(0,uni?-238:-204,rise),lerp(183,uni?81:92,rise),1);
 let ox=-.5*(total-100)*1.83;
 for(let j=2;j>=0;j--){
 const v=glide(t,2.015+.065*(2-j),2.92+.065*(2-j));
 if(v<=0)continue;
 let x=ox*(1-v),y=-115*v,w=lerp(158,fullCover,v),ang=-.22*Math.sin(v*pi);
 if(j>0){square(x,y,w,j==2?'#ffdac2':'#ff9c66',ang,smooth(v,0,.04));let lift=glide(t,2.08,2.94);logo(0,lerp(0,uni?-238:-204,lift),lerp(183,uni?81:92,lift),1)}
 else{
 c.save();c.translate(x,y);c.rotate(ang);c.scale(w/100,w/100);c.clip(sq);c.scale(100/w,100/w);c.rotate(-ang);c.translate(-x,-y);
 c.fillStyle=OR;c.fillRect(-vw/2,-vh/2,vw,vh);
 let lift=glide(t,2.08,2.94),u=out(t,2.6,6.3);
 if(t>2.35){
 for(let k=0;k<3;k++){
 let prog=out(t,2.42+k*.13,5.65+k*.13);
 for(let s of [-1,1]){
 let x=s*(Math.max(1230,vw*.64)+152*k+130*prog),y=s*Math.max(688,vh*.64);
 square(x,y,Math.max(1440,vh*1.34),-1===s?'#ff791c':'#e13c08',.15+.21*prog,.23*smooth(t,2.43,3.29));
 }
 }
 }
 let ly=lerp(0,uni?-238:-204,lift);
 let h=lerp(183,uni?81:92,lift);
 group(0,0,1+.013*u);
 if(!backdrop){logo(0,ly,h,1,true);reveal(t)} end();
 c.restore();
 }
 }
 }
}

export function plate(cv,part,side=false){
 c=cv.getContext('2d'); c.lineCap='round'; c.lineJoin='round';
 c.translate(cv.width/2,cv.height/2);
 c.scale(1.013,1.013);
 if(part==='logo'){c.translate(0,204);logo(0,-204,92,1,true)}
 if(part==='type'){c.translate(0,-22);reveal(6,'type')}
 if(part==='cap'){c.translate(0,-22);reveal(6,'cap')}
 if(part==='line'){featureRow(6,0)}
 if(side){
 c.resetTransform();c.globalCompositeOperation='source-in';
 c.fillStyle=gradient(0,0,0,cv.height,'#ffebcd','#ffba87','#de5719');
 c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='source-over'
 }
}
