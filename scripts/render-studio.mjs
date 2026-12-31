// Original pressure instrumentation artwork. Run with node scripts/render-studio.mjs.
import sharp from 'sharp'
let seed = 341
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const times=(count,render)=>Array.from({length:count},(_,i)=>render(i)).join('')
const gradient=(id,colors,attrs='',type='linearGradient')=>
  `<${type} id="${id}" ${attrs}>${colors.split(' ').map((s,i,a)=>{
    const [color,pos,opacity=1]=s.split(':')
    return `<stop offset="${pos??i/(a.length-1)}" stop-color="#${color}" stop-opacity="${opacity}"/>`
  }).join('')}</${type}>`
const vertical='x2="0" y2="1"'
const defs=`<defs>
${gradient('chrome','030b11 213949 9dbacc f0ffff 97b1c2 465869 253544 0a1825 040911 030810 07121c 102332 102131 234351 487782 b0edeb 29b49f 032126 090e14')}
${gradient('hex','060d16:0 93aec0:.08 3b5364:.09 101923:.41 f0ffff:.42 67899c:.43 233d4d:.81 080e17:.82 183041:.98 98e8db:1')}
${gradient('shell','c6f6ff:0 354c65:.03 67829f:.12 deffff:.16 778da4:.19 14293d:.32 091321:.38 020712:.48 051321:.63 173043:.72 4a9297:.82 86ffed:.838 134753:.86 030815:.98 b8fff9:1',vertical)}
${gradient('v','08101c:0 0b121b:.23 788c9d:.38 ffffff:.4 455d77:.44 1a2d3e:.6 060b13:.68 7894a5:.79 d9ffff:.80 091522:.85 07353a:1','x1="0" y1="0" x2=".9" y2=".5"')}
${gradient('rim','9db8ce:0 011524:.08 324f68:.18 ebffff:.33 455763:.40 112130:.49 030a10:.56 314f64:.66 aad2e2:.72 4b626c:.78 071520:.89 4bc2b7:.98 eaffff:1','x1=".13" y1=".9" x2=".78" y2=".08"')}
${gradient('glass','b9ffff:0:.52 80c3df:.18:.17 5c96d0:.38:.04 9fccff:.51:.04 010919:.515:.04 081523:.8:.12 69ffde:1:.32','x1=".3" y1="0" x2=".68" y2="1"')}
${gradient('face','1b3449:0 0a1f2e:.63 081723:.89 010710:1','cx=".4" cy=".4" r=".59"','radialGradient')}
${gradient('sky','54849e 17425c 071a2c 030916','cx=".69" cy=".38" r=".62"','radialGradient')}
${gradient('flare','ecffff:0 b8ffff:.06:.95 64e7ff:.23:.35 478dbf:1:0','','radialGradient')}
${gradient('light','80ffe9:0:.7 3be7bf:1:0','','radialGradient')}
${gradient('dark','000812:0:.8 030b14:1:0','','radialGradient')}
</defs>`
function joint(x,y,angle,k=1){
 let y0=-740
 const part=(w,h,id='chrome',shade=0)=>{
   const start=y0
   y0+=h
   return `<g transform="translate(0,${start})">
    <rect x="-${w/2}" width="${w}" height="${h+1}" rx="3" fill="url(#${id})"/>
    <rect x="-${w/2}" width="${w}" height="${h+1}" fill="#000613" opacity="${shade}"/>
    <path d="M-${w/2} 1h${w}" stroke="#cbf8ff" opacity=".47" stroke-width="2"/>
    <path d="M-${w/2} ${h-1}h${w}" stroke="#000914" opacity=".78" stroke-width="3"/></g>`
 }
 return `<g transform="translate(${x},${y}) rotate(${angle}) scale(${k})">
 ${part(76,545)}${part(95,7)}${part(106,17)}${part(115,9,'chrome',.4)}${part(148,89,'hex')}${part(146,12)}${part(116,11,'chrome',.5)}
 ${times(7,()=>part(122,7,'chrome',.2))}${part(166,6)}${part(170,53,'hex')}${part(166,8)}${part(149,85)}${part(172,16)}
 ${part(190,162,'hex')}${part(178,11)}${part(120,21)}${part(144,45,'hex')}${part(112,700)}
 </g>`
}
const circle=(r,fill,attr='')=>`<circle r="${r}" fill="${fill}" ${attr}/>`
const disc=(r,id,a=0)=>circle(r,'url(#'+id+')','transform="rotate('+a+')"')
const ring=(r,color,width=1,opacity=1)=>circle(r,'none',`stroke="${color}" stroke-width="${width}" opacity="${opacity}"`)
const dial=`
 ${circle(360,'#0c1922')}
 ${disc(359,'rim')}${disc(356,'v',55)}${disc(353,'rim',-45)}${disc(351,'rim')}${disc(344,'v',-8)}${disc(341,'rim',180)}
 ${disc(336,'rim',32)}${disc(315,'v',-15)}${disc(311,'rim',-64)}${disc(308,'v',198)}${disc(306,'shell')}${disc(301,'rim',180)}
 ${times(147,()=>ring(301+rnd()*57,rnd()<.5?'#ebfcff':'#030812',rnd()*.95,.13*rnd()))}
 ${circle(298,'#01060e')}${disc(292,'face')}${ring(282,'#7ed6ef',1,.4)}
 <g font-family="Arial" font-weight="bold" text-anchor="middle" fill="#f6ffff">
 ${times(101,i=>{
   const angle=i*2.7-135,rad=angle*Math.PI/180, major=i%10===0
   return `<path d="M0 -273v${major?34:i%5===0?24:14}" stroke="${major?'#f9ffff':'#d8f3ff'}" stroke-width="${major?5:2}" transform="rotate(${angle})"/>
   <path d="M0 -172v${major?13:6}" stroke="#65ebd3" stroke-width="${major?3:1.5}" transform="rotate(${angle})"/>
   ${major?`<text x="${205*Math.sin(rad)}" y="${-205*Math.cos(rad)+13}" font-size="40">${i/5}</text>`:''}`
 })}
 <path d="M-126 126A178 178 0 1 1 126 126" stroke="#75ffe5" stroke-width="1.8" fill="none"/>
 <text y="-78" font-size="20" letter-spacing="3.5">LITEHAI</text>
 <text y="111" font-size="27">MPa</text>
 <text y="204" font-size="11" letter-spacing="3" fill="#b2d4de">PRESSURE</text></g>
 ${[-1,1].map(d=>`<g transform="translate(${d*49} 156)">${circle(12,'#020816')}${disc(9,'v')}<path d="M-6 -4L6 4" stroke="#030812" stroke-width="3"/></g>`).join('')}
 <g transform="rotate(51)">
 <path d="M8 -255L23 79H-8Z" fill="#00050c" opacity=".8"/>
 <path d="M-2 -266H2L13 16L19 70Q0 80 -19 70L-13 16Z" fill="#33f6c3"/>
 <path d="M0 -263L-12 16L-19 70H0" fill="#aaffeb"/>
 </g>
 ${disc(36,'v')}${disc(33,'rim')}${disc(30,'face')}${disc(18,'v')}${disc(12,'rim',54)}
 ${disc(297,'glass')}${ring(296,'#8eb6cb',2,.55)}
`
function gauge(x,y,angle,scale){
 return `<g transform="translate(${x},${y}) rotate(${angle}) scale(${scale})">
 ${joint(55,493,0,1.06)}
 <g transform="scale(.85 1)">
 <g transform="translate(161 0)">${disc(345,'shell')}</g>
 <rect width="161" height="690" y="-345" fill="url(#shell)"/>
 ${[156,151,147,54,49,43,37,33,30,24,18].map((dx,i)=>`<g transform="translate(${dx},0)">${ring(345,i%2?'#cafaff':'#020910',i%2?2:5,i%2?.28:.83)}</g>`).join('')}
 <g transform="translate(23,0)">${disc(357,'shell')}</g>
 ${dial}
 </g></g>`
}
const layer=async (body,blur=0)=>{
 let s=sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2700" height="1650" viewBox="0 0 1800 1100">${defs}${body}</svg>`))
 if(blur)s=s.blur(blur*1.5)
 return {input:await s.png().toBuffer()}
}
async function render(name,front,middle){
 const layers=await Promise.all([
 layer('<rect width="1800" height="1100" fill="url(#sky)"/>'),
 layer(`<g opacity=".64">${times(13,i=>joint(100+i*156,90+rnd()*780,15,1.15))}${joint(1235,246,99,1.4)}</g>`,21),
 layer(times(43,()=>`<circle cx="${rnd()*1800}" cy="${rnd()*1050}" r="${4+rnd()*29}" fill="${rnd()>.5?'#67ffe8':'#cdedff'}" opacity="${rnd()*.58}"/>`),7),
 layer(middle,5),
 layer('<ellipse cx="1300" cy="720" rx="975" ry="580" fill="url(#dark)"/>'),
 layer(front),
 layer(joint(747,1104,71,2.2)+joint(1823,912,26,1.5),13),
 layer(`<ellipse cx="1130" cy="180" rx="530" ry="310" fill="url(#flare)" opacity=".26"/><ellipse cx="1694" cy="700" rx="480" ry="375" fill="url(#light)" opacity=".3"/>`)
 ])
 const {data,info}=await sharp({create:{width:2700,height:1650,channels:3,background:'#051120'}}).composite(layers).removeAlpha().raw().toBuffer({resolveWithObject:true})
 for(let i=0;i<data.length;i+=info.channels){
   const grain=(rnd()+rnd()-1)*Math.min(20,4+data[i+1]/7)
   for(let j=0;j<3;j++)data[i+j]=Math.max(0,Math.min(255,data[i+j]+grain))
 }
 await sharp(data,{raw:info}).resize(2400).webp({quality:91}).toFile('public/images/'+name+'.webp')
}
await render('instrument',gauge(1275,507,12,1.01),joint(802,573,21,1.27)+joint(1462,737,103,2.4)+joint(1642,395,24,1.42))
await render('pressure-line',joint(1372,511,42,2.4)+joint(1055,453,42,1.46),gauge(1630,214,-18,.8)+joint(728,436,42,1.3))
await render('test-bench',gauge(1580,741,-24,1.74),joint(907,557,-20,1.54)+gauge(751,221,-24,.83))
