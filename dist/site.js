const $=(q,root=document)=>root.querySelector(q);
const $$=(q,root=document)=>Array.from(root.querySelectorAll(q));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fmt(t){return esc(t).replace(/~([^~\n]+)~/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(((?:https:\/\/|#)[^)\s]+)\)/g,(_,label,url)=>`<a href="${url}"${url.startsWith('https')?' target="_blank" rel="noopener noreferrer"':''}>${label}</a>`).replaceAll('\n','<br>')}
const num=i=>String(i).padStart(2,'0');
const main=$('#main'), searchDlg=$('#search'), drawer=$('#drawer'), confirmDlg=$('#confirm');
const navs=[['home','首页'],['guide','开服教程'],['ref','知识库'],['tools','实用工具'],['trouble','故障排查']];
const toolDefs=[
 ['hardware','server','配置推荐器','估算 CPU、内存、硬盘和网络需求。'],['cost','cash','费用计算器','估算每月开销和首年总价。'],['java','java','Java 版本查询','根据游戏版本选择 Java 运行环境。'],['start','console','启动参数生成器','生成匹配服务端类型的启动配置。'],['properties','file','配置文件生成器','填写表单，下载 server.properties。'],['commands','book','命令速查表','按操作环境查找常用命令。'],['diagnose','wrench','故障诊断','按现象排查并定位下一步。'],['checklist','check','开服检查清单','开放服务器前逐项核对。']
];
let state={done:{},checks:{},route:'cmd',last:0,lastStep:0},storage=true;
try{Object.assign(state,JSON.parse(localStorage.getItem('workshop.v1')||'{}'))}catch{storage=false}
function save(){try{localStorage.setItem('workshop.v1',JSON.stringify(state))}catch{storage=false;toast('当前浏览器未允许本地保存，仅本次阅读有效')}}
let timer;
function toast(t){clearTimeout(timer);$('#notice').textContent=t;$('#notice').classList.add('show');timer=setTimeout(()=>$('#notice').classList.remove('show'),2300)}
const partsOf=c=>c.parts.filter(p=>!p.route||p.route===state.route);
const complete=c=>partsOf(c).every(p=>state.done[p.key]);
const finished=()=>chapters.filter(complete).length;
const resumelink=()=>`#guide/${state.last||1}${state.lastStep?'/'+state.lastStep:''}`;
function progress(){let n=finished();return `<div class="progress"><span>已完成 <b>${n}</b> / 16 章</span><span class="track"><i style="width:${n*6.25}%"></i></span></div>`}
function switcher(){return `<div class="switch" aria-label="操作路线"><button data-route="cmd" aria-pressed="${state.route==='cmd'}">${ico('terminal',17)}命令行</button><button data-route="panel" aria-pressed="${state.route==='panel'}">${ico('display',17)}面板</button></div>`}
function theme(){return document.documentElement.dataset.theme==='dark'?'sun':'moon'}
function header(page){
 const tab=page==='trouble'||page==='diagnose'?'trouble':page;
 $('#head').innerHTML=`<div class="wrap headbar"><a href="#home" class="brand">${pixel('cube',36)}开服工坊</a><nav class="nav">${navs.map(([id,t])=>`<a href="${id==='guide'?resumelink():'#'+id}" ${tab===id?'class="current" aria-current="page"':''}>${t}</a>`).join('')}</nav><div class="actions">
 <button class="search-btn" data-act="search" aria-label="全文搜索">${ico('search',18)}<span>搜索教程与命令</span><kbd>⌘ K</kbd></button>
 <button class="ico-btn" data-act="theme" title="切换明暗主题" aria-label="切换明暗主题">${ico(theme(),21)}</button>
 <button class="ico-btn menu-btn" data-act="menu" aria-label="打开目录">${ico('menu',23)}</button></div></div>`;
 $('#foot').innerHTML=`<div class="wrap"><span>开服工坊 · 非官方 Minecraft 学习指南</span><div class="flex"><span>${storage?'进度仅保存在本浏览器':'本地存储不可用'}</span><a href="#ref/sources">资料来源</a><button data-act="reset">重置进度</button></div></div>`
}
function tick(yes,part=false){return `<span class="tick ${yes?'yes':part?'part':''}">${ico('check',14)}</span>`}
const getGroup=i=>chapters.slice(i*4,i*4+4)
function home(){
 const began=state.last||Object.values(state.done).some(Boolean)
 let startId=state.last||chapters.find(x=>!complete(x))?.id||1;
 const faq=[['为什么朋友连不上我的服务器？','network'],['Java 版本不匹配怎么办？','java'],['装了模组后启动失败怎么办？','mods'],['服务器卡顿，应该先检查哪里？','lag']];
 return `<div class="wrap home">
 <section class="hero"><img src="./landscape.svg" alt="" class="hero-img"><div class="hero-copy">
 <div class="hero-tag">${pixel('sprout',25)} Java 版 1.21.1 <b>·</b> NeoForge</div>
 <h1><span>Minecraft</span> 开服指南</h1><p>从选购云服务器到安装机械动力模组，<br>一步步搭建属于你和朋友的生存服。</p>
 <div class="flex">${began?`<a class="btn primary" href="${state.last?resumelink():'#guide/'+startId}">${ico('pin')}继续上次学习</a><a class="btn" href="#guide/1">${ico('book')}从零开始搭建</a>`:`<a class="btn primary" href="#guide/1">${ico('book')}从零开始搭建</a><a class="btn" href="#tools/checklist">${ico('list')}开服检查清单</a>`}</div>
 </div></section>
 <div class="homegrid"><section><div class="section-head"><h2>学习路线</h2>${progress()}</div>
 ${groups.map(([name,img],i)=>{
 const g=getGroup(i);return `<details class="box group" ${Math.floor((startId-1)/4)===i?'open':''}><summary><span>${pixel(img,36)}</span>${name}<span class="count">${g.filter(complete).length} / 4</span>${ico('down',20)}</summary>
 <div class="chaplist">${g.map(c=>`<div class="chapter ${complete(c)?'done':''}"><button data-chapter="${c.id}" aria-label="切换第 ${c.id} 章完成状态" aria-pressed="${complete(c)}">${tick(complete(c),partsOf(c).some(p=>state.done[p.key]))}</button><a href="#guide/${c.id}"><span class="num">${num(c.id)}</span><span>${c.title}</span><span class="duration">${ico('time',15)}${c.time} 分钟</span></a></div>`).join('')}</div></details>`}).join('')}
 </section>
 <aside><div class="section-head"><h2>实用工具</h2><a class="link" href="#tools">${ico('grid',15)}查看全部</a></div>
 <div class="box quick">${toolDefs.slice(0,6).map(([id,img,t])=>`<a href="#tools/${id}"><span>${pixel(img,35)}</span>${t.replace('启动参数生成器','启动参数').replace('配置文件生成器','配置生成器')}</a>`).join('')}</div>
 <div class="section-head faqhead"><h2>常见问题</h2><a class="link" href="#trouble">故障排查</a></div>
 <div class="box faq">${faq.map(([t,id])=>`<a href="#trouble/${id}">${ico('help',17)}${t}</a>`).join('')}</div>
 </aside></div></div>`
}
function side(id){return `<div class="side"><h3>学习路线</h3>${progress()}${groups.map(([t],i)=>`<details ${(id-1)>>2===i?'open':''}><summary>${t}${ico('down',17)}</summary><div class="tiny">${getGroup(i).map(c=>`<a href="#guide/${c.id}" class="${id===c.id?'here':''}"><span class="num">${num(c.id)}</span>${c.title}${complete(c)?'<b>'+ico('check',16)+'</b>':''}</a>`).join('')}</div></details>`).join('')}</div>`}
function renderBlock(b){
 if(typeof b==='string')return '<p>'+fmt(b)+'</p>';
 switch(b.type){
 case 'code':return `<div class="codebox"><div class="codetop">${ico('terminal',16)}${esc(b.place)}<button data-act="copy">${ico('copy',15)}复制</button></div><pre tabindex="0">${esc(b.body)}</pre></div>`;
 case 'table':return `<div class="tablebox"><table>${b.rows.map((r,i)=>'<tr>'+r.map(txt=>i?'<td>'+fmt(txt)+'</td>':'<th>'+fmt(txt)+'</th>').join('')+'</tr>').join('')}</table></div>`;
 case 'fig':return diagram(b.name);
 case 'tip':return `<div class="note ${b.warn?'warn':''}">${ico('info',18)}<div>${fmt(b.body)}</div></div>`;
 }
}
function sourceLink(k){let [label,url]=ref[k];return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`}
function toc(c){return partsOf(c).map(p=>`<a href="#guide/${c.id}/${p.i}" data-sec="${p.i}">${p.title}</a>`).join('')}
function guide(c){
 let list=partsOf(c),n=c.id,finishedParts=list.filter(p=>state.done[p.key]).length;
 return `<div class="doc"><aside class="sticky left-nav">${side(n)}</aside>
 <article class="article"><div class="crumb"><a href="#home">首页</a> / ${groups[(n-1)>>2][0]} / 第 ${num(n)} 章</div>
 <h1>${c.title}</h1><p class="lead">${c.summary}</p>
 <div class="route-label"><span class="duration" style="margin-left:0">${ico('time',16)}约 ${c.time} 分钟</span><span>已完成 ${finishedParts} / ${list.length} 节</span>${switcher()}</div>
 <div class="require"><b>开始前</b>${fmt(c.pre)}</div>
 <details class="mobile-toc"><summary>本章目录 ${ico('down',16)}</summary>${toc(c)}</details>
 ${list.map((p,i)=>`<section class="part" id="part-${p.i}"><h2><span>${num(i+1)}</span>${p.title}</h2>${p.blocks.map(renderBlock).join('')}
 <button class="checkline" data-step="${p.key}" aria-pressed="${!!state.done[p.key]}">${tick(state.done[p.key])}${esc(p.check)}</button></section>`).join('')}
 <div class="source">参考资料 · 核对日期 2026-12-14<br>${c.sources.map(sourceLink).join('')}</div>
 <div class="end"><button class="btn primary" data-chapter="${n}">${ico('check',19)}${complete(c)?'已完成本章 · 撤销':'标记本章已完成'}</button><a class="link" href="#tools/checklist">开服检查清单</a></div>
 <div class="bottomnav"><a href="${n>1?'#guide/'+(n-1):'#home'}"><small>${n>1?'上一章':'返回'}</small>${chapters[n-2]?.title||'学习路线'}</a><a href="${n<16?'#guide/'+(n+1):'#tools/checklist'}"><small>${n<16?'下一章':'最终检查'}</small>${chapters[n]?.title||'开服检查清单'}</a></div></article>
 <aside class="rail sticky">${switcher()}<h3>本章目录</h3>${toc(c)}<h3>相关工具</h3>${[toolDefs[[7,0,1,2,5,2,3,6,6,4,7,5,0,7,6,5][n-1]],toolDefs[n===15?7:6]].filter((v,i,a)=>i===a.indexOf(v)).map(([id,,title])=>`<a href="#tools/${id}">${title}</a>`).join('')}<a href="#ref">术语与知识库</a><button class="flat" data-act="top">回到顶部</button></aside></div>`
}
let path,stage;
function updatePlace(){
 if(path?.[0]!=='guide')return;
 const parts=$$('.part');if(!parts.length)return;
 const cur=parts.filter(x=>x.getBoundingClientRect().top<=140).at(-1);
 const n=cur?Number(cur.id.split('-')[1]):0;
 $$('[data-sec]').forEach(a=>a.classList.toggle('here',+a.dataset.sec===(n||+parts[0].id.split('-')[1])));
 if(state.lastStep!==n){state.lastStep=n;save()}
}
window.addEventListener('scroll',()=>{if(!stage)stage=requestAnimationFrame(()=>{stage=0;updatePlace()})},{passive:true});
function render(keep=false){
 let oldY=window.scrollY,oldLeft=$('.left-nav')?.scrollTop||0;
 let opens=$$('.group,.left-nav details').map(d=>d.open);
 path=location.hash.slice(1).split('/');let [page,sub,section]=path,html,title;
 if(page==='guide'){
 const c=chapters[+sub-1]||chapters[0];const target=c.parts.find(p=>p.i===+section);
 if(!keep&&target?.route)state.route=target.route;
 state.last=c.id;if(!keep)state.lastStep=target?.i||0;save();
 html=guide(c);title=c.title
 }else if(page==='tools'||page==='trouble'){
 const item=page==='trouble'?toolDefs[6]:toolDefs.find(t=>t[0]===sub);
 title=item?.[2]||'实用工具';html=toolPage(item,page==='trouble'?sub:section)
 }else if(page==='ref'){html=library(sub);title='知识库'}
 else{page='home';title='Minecraft 服务器搭建指南';html=home()}
 header(page);main.innerHTML=html;document.title=title+' · 开服工坊';
 if(page==='tools'||page==='trouble')mountTool();
 if(keep){$$('.group,.left-nav details').forEach((d,i)=>d.open=opens[i]??d.open);if($('.left-nav'))$('.left-nav').scrollTop=oldLeft;window.scrollTo(0,oldY)}
 else{window.scrollTo(0,0);if(page==='guide'&&+section)$('#part-'+Number(section))?.scrollIntoView();if(page==='guide'&&$('.tiny a.here')){const el=$('.tiny a.here'),left=$('.left-nav');if(el.offsetTop>left.clientHeight-60)left.scrollTop=el.offsetTop-120}}
 updatePlace()
}
function closeMenus(){[drawer,searchDlg,confirmDlg].forEach(d=>{if(d.open)d.close()})}
function changeRoute(to){
 if(state.route===to)return;
 let old=state.lastStep;state.route=to;state.lastStep=0;save();
 if(path[0]==='guide'){
  const same=partsOf(chapters[state.last-1]).find(p=>p.i===old);
  history.replaceState(null,'','#guide/'+state.last);
  render();if(same)$('#part-'+old)?.scrollIntoView()
 }else render(true);
 toast(to==='cmd'?'已选择命令行路线':'已选择 MCSManager 面板路线')
}
function searchIndex(){
 let items=[];
 for(const c of chapters)for(const p of c.parts){
 const body=[c.summary,c.pre,p.check,...p.blocks.map(b=>typeof b==='string'?b:b.rows?.flat().join(' ')||[b.place,b.body].filter(Boolean).join(' '))].join(' ').replace(/[~*]/g,'').replace(/\]\([^)]+\)/g,']');
 items.push([p.title,body,'#guide/'+c.id+'/'+p.i,num(c.id)+' · '+c.title+(p.route?(p.route==='cmd'?' · 命令行':' · 面板'):'')])
 }
 return [...items,...toolDefs.map(([id,,t,d])=>[t,d,'#tools/'+id,'实用工具']),...knowledgeIndex()]
}
function searchPanel(){
 const records=searchIndex();
 searchDlg.innerHTML=`<div class="find">${ico('search',22)}<input type="search" aria-label="输入搜索关键词" placeholder="搜索章节、配置、命令或报错" maxlength="130"><button data-act="close" class="ico-btn" aria-label="关闭">${ico('x')}</button></div><div class="results"></div>`;
 const input=$('input',searchDlg),out=$('.results',searchDlg);
 function show(){
 const q=input.value.trim().toLowerCase(),words=q.split(/\s+/);
 if(!q){out.innerHTML='<div class="flat">常用搜索</div><div class="flex">'+['机械动力','SSH','MCSManager','Java 21','白名单','server.properties','备份','Connection timed out'].map(t=>`<button class="tag" data-q="${t}">${t}</button>`).join('')+'</div>';return}
 const hit=records.map(([t,d,u,c])=>{
 const a=t.toLowerCase(),b=d.toLowerCase(),z=c.toLowerCase(),all=a+' '+z+' '+b;
 const score=words.every(w=>all.includes(w))?20*(a.includes(q))+8*(b.includes(q))+3*(z.includes(q))+1:0;
 let pos=Math.max(0,b.indexOf(b.includes(q)?q:words[0])-22);
 return {score,t,u,c,desc:(pos?'…':'')+d.slice(pos,pos+104)}
 }).filter(h=>h.score).sort((a,b)=>b.score-a.score);
 out.innerHTML='<div class="flat">'+(hit.length?'找到 '+hit.length+' 处结果':'没有匹配内容，请试试更短的关键词')+'</div>'+hit.map(h=>`<a href="${h.u}" class="result"><small>${esc(h.c)}</small><b>${esc(h.t)}</b><span>${esc(h.desc)}</span></a>`).join('');out.scrollTop=0
 }
 show();input.oninput=show;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('.result',out)?.click()}};
 out.onclick=e=>{if(e.target.dataset.q){input.value=e.target.dataset.q;show();input.focus()}};
 searchDlg.showModal();input.focus()
}
function menu(){
 drawer.innerHTML=`<div class="section-head"><b>开服工坊</b><button class="ico-btn" data-act="close" aria-label="关闭目录">${ico('x')}</button></div><nav>${navs.map(([id,n])=>`<a href="${id==='guide'?resumelink():'#'+id}">${n}</a>`).join('')}</nav>${switcher()}${side(state.last||1)}`;drawer.showModal()
}
async function copyText(t){
 try{await navigator.clipboard.writeText(t);return true}catch{
 const el=document.createElement('textarea');el.value=t;el.style.cssText='position:fixed;top:-1000px';document.body.append(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();return ok}
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a');if(a){
 if(a.hash==='#main'){e.preventDefault();main.focus();return}
 if(a.getAttribute('href')?.startsWith('#')){closeMenus();if(a.hash===location.hash){e.preventDefault();render()}}
 return}
 if(e.target.tagName==='DIALOG'){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();return}
 const b=e.target.closest('button');if(!b)return;
 const {route,step,chapter,act}=b.dataset;
 if(route){closeMenus();changeRoute(route);return}
 if(step||chapter){
  let sel=step?'[data-step="'+step+'"]':'[data-chapter="'+chapter+'"]';
  if(step)state.done[step]=!state.done[step];else{const c=chapters[+chapter-1],flag=!complete(c);for(const p of partsOf(c))state.done[p.key]=flag}
  save();render(true);$(sel)?.focus({preventScroll:true});return
 }
 if(act==='close')closeMenus();
 if(act==='menu')menu();
 if(act==='search')searchPanel();
 if(act==='theme'){const m=theme()==='moon'?'dark':'light';document.documentElement.dataset.theme=m;try{localStorage.setItem('workshop.theme',m)}catch{}b.innerHTML=ico(theme(),21)}
 if(act==='top')window.scrollTo({top:0,behavior:'smooth'});
 if(act==='copy'){
 let ok=await copyText($('pre',b.closest('.codebox')).textContent);
 if(ok){b.innerHTML=ico('check',15)+'已复制';setTimeout(()=>b.innerHTML=ico('copy',15)+'复制',1600)}
 else toast('浏览器限制了复制，请选中文字后手动复制')
 }
 if(act==='reset'){
 confirmDlg.innerHTML='<h2 id="confirmTitle">重置学习进度？</h2><p>这会清除本浏览器的章节记录和开服检查清单。主题与路线选择会保留。</p><div class="flex"><button data-act="close" class="btn">取消</button><button data-act="clear" class="btn primary">确认重置</button></div>';confirmDlg.showModal()
 }
 if(act==='clear'){closeMenus();Object.assign(state,{done:{},last:0,lastStep:0,checks:{}});save();if(!location.hash||location.hash==='#home')render();else location.hash='home';toast('已重置进度')}
});
window.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();closeMenus();searchPanel()}});
window.addEventListener('hashchange',()=>{closeMenus();render()});
if('scrollRestoration' in history)history.scrollRestoration='manual';
render();
