const concept=[
 ['原理与选型','客户端与服务端','客户端负责画面和输入，服务端维护所有人共享的世界状态。',1,1],
 ['原理与选型','公网、私网和端口','地址指向主机，端口区分这台主机上的服务。Java 版游戏默认走 TCP 25565。',1,3],
 ['原理与选型','选购与计费','区分共享核心、单核性能、出站带宽、月流量和续费。',3,1],
 ['原理与选型','插件、模组、数据包','根据玩法选择 Vanilla、Paper、Fabric、Forge 或 NeoForge。',4,1],
 ['环境与网络','SSH 密钥与指纹','公钥用于授权，私钥只放在本机。首次登录需要核对云主机身份。',5,1],
 ['环境与网络','安全组和 UFW','连接先经过云防火墙，再经过主机规则。管理入口和玩家入口分别设置。',5,6],
 ['环境与网络','MCSManager 面板与节点','面板处理登录，节点控制实例。浏览器需要同时连通这两个服务。',7,7],
 ['环境与网络','DNS 和 SRV','用自有域名指向主机，给 Java 版声明非默认服务端口。',16,2],
 ['模组与配置','JVM 和 Java 堆','Xms 控制初始堆，Xmx 控制上限。系统和非堆内存也需要空间。',6,3],
 ['模组与配置','机械动力与双端同步','检查 Create、MC、NeoForge 和前置依赖，最后用传动装置验证同步。',8,1],
 ['模组与配置','模组兼容性','区分仅服务端、仅客户端和双端模组，分组验证可选项。',9,2],
 ['模组与配置','server.properties 配置表','对照白名单、视距、难度和世界名称，了解哪些改动需要重启。',10,3],
 ['运维与安全','OP 与白名单','白名单控制准入，OP 赋予管理权限。普通玩家只需前者。',12,3],
 ['运维与安全','TPS、MSPT 与 FPS','游戏刻耗时与客户端帧率反映不同环节的性能。',13,1],
 ['运维与安全','备份、校验与恢复','用停服副本保留模组、配置和存档，在独立目录做恢复演练。',14,1],
 ['运维与安全','Docker、代理和群组服','容器要持久化，群组服要隔离后端，跨版本协议有适用范围。',16,1]
];
const commands=[
 ['Linux','当前路径与文件','pwd\nls -lah','云服务器终端'],['Linux','磁盘与内存','df -h /srv/mc\nfree -h','云服务器终端'],['Linux','检查游戏用户的 Java','sudo -u mc java -version','云服务器终端'],['Linux','检查监听和防火墙','sudo ss -lntp\nsudo ufw status numbered','云服务器终端'],['Linux','查看最新游戏日志','sudo -u mc tail -n 80 /srv/mc/server/logs/latest.log','云服务器终端'],
 ['游戏','在线玩家名单','list'],['游戏','查看和开启白名单','whitelist on\nwhitelist list'],['游戏','添加玩家，替换 PlayerName','whitelist add PlayerName'],['游戏','撤销准入，替换 PlayerName','whitelist remove PlayerName'],['游戏','撤销管理员权限，替换 PlayerName','deop PlayerName'],['游戏','查看当前游戏刻耗时','tick query'],['游戏','查看死亡保留物品规则','gamerule keepInventory'],['游戏','保存所有世界数据','save-all flush'],['游戏','通知维护','say 服务器将在 5 分钟后维护，请安全下线。'],['游戏','正常停止服务端','stop'],
 ['系统服务','查看游戏状态','sudo systemctl status mc --no-pager','云服务器终端 · 命令行路线'],['系统服务','开启已配置好的游戏服务','sudo systemctl start mc','云服务器终端 · 命令行路线'],['系统服务','维护前正常停服','sudo systemctl stop mc','云服务器终端 · 命令行路线'],['系统服务','查看游戏服务日志','sudo journalctl -u mc -n 80 --no-pager','云服务器终端 · 命令行路线'],['系统服务','面板和节点状态','sudo systemctl status mcsm-web mcsm-daemon --no-pager','云服务器终端 · 面板路线'],['系统服务','面板和节点日志','sudo journalctl -u mcsm-web -u mcsm-daemon -n 60 --no-pager','云服务器终端 · 面板路线']
];
const tasks=[
 ['环境与版本','云主机月费和流量上限已确认',3],['环境与版本','服务端使用对应版本的 Java，实例由普通用户运行',6],['环境与版本','所有玩家的 MC、加载器和双端模组版本一致',8],['环境与版本','日志显示 Done，只有一个游戏进程在运行',7],
 ['安全与联机','保留正版验证，白名单中只有受邀玩家，OP 已最小化',10],['安全与联机','只按需开放游戏端口，SSH 限制来源，面板和 RCON 未公开',5],['安全与联机','另一条网络的朋友已加入，未获授权的普通账号无法进入',11],['安全与联机','两位玩家都看到齿轮转动，重启后机器和背包保留',8],
 ['日常维护','断开 SSH 后仍能联机，已测试正常关服和自启',12],['日常维护','多人跑图和开机器时的游戏刻耗时可接受',13],['日常维护','定时备份已运行，异地副本通过校验',14],['日常维护','已在独立目录恢复存档并复查玩家数据',14]
];
function knowledgeIndex(){return [
 ...concept.map(([k,t,d,n,i])=>[t,d,'#guide/'+n+'/'+i,k]),
 ...commands.map(([k,t,d])=>[t,d,'#tools/commands/'+encodeURIComponent(k),'命令速查 · '+k]),
 ...issues.map(([id,t,...d])=>[t,d.join(' '),'#trouble/'+id,'故障排查']),
 ...tasks.map(([k,t])=>[t,k,'#tools/checklist','开服检查清单']),
 ...Object.values(ref).map(([t,url])=>[t,url,'#ref/sources','资料来源'])
]}
const pageTop=(title,description,crumb='')=>`<div class="crumb"><a href="#home">首页</a> / ${crumb}${title}</div><h1 class="page-title">${title}</h1><p class="lead">${description}</p>`
function library(sub){
 let cats=[...new Set(concept.map(x=>x[0]))],index=sub==='sources'?5:+sub||0;
 return `<div class="wrap plain">${pageTop('知识库','按主题查找开服概念、配置说明与原始资料。')}<nav class="chips">${['全部主题',...cats,'资料来源'].map((c,i)=>`<a class="tag ${index===i?'chosen':''}" href="#ref/${i===5?'sources':i}">${c}</a>`).join('')}</nav>
 ${index===5?`<section class="box sources"><h2>资料与下载入口</h2><p class="lead">核对日期为 2026 年 12 月 14 日。教程固定使用 Minecraft 1.21.1，进入下载页后请复核目标版本。案例整理自发布资料，尚未在真实云主机上联机验证。</p><div>${Object.keys(ref).map(sourceLink).join('')}</div></section>`:
 `<div class="reference-grid">${concept.filter(c=>!index||index===cats.indexOf(c[0])+1).map(([k,t,d,n,i])=>`<a class="box entry" href="#guide/${n}/${i}"><small>${k}　·　第 ${num(n)} 章</small><h2>${t}</h2><p>${d}</p></a>`).join('')}</div>`}
 </div>`
}
function toolPage(item,sub){
 if(!item)return `<div class="wrap plain">${pageTop('实用工具','按你的服务器调整参数，准备开服清单。所有计算都在浏览器内完成。')}<div class="tool-cards">${toolDefs.map(([id,img,t,d])=>`<a class="box" href="#tools/${id}">${pixel(img,40)}<h2>${t}</h2><p>${d}</p></a>`).join('')}</div></div>`;
 let [id,img,t,d]=item;
 return `<div class="wrap util"><aside class="sticky tool-links"><h2>实用工具</h2>${toolDefs.map(([k,im,title])=>`<a href="#tools/${k}" class="${k===id?'here':''}">${pixel(im,22)}${title}</a>`).join('')}</aside>
 <section class="box toolbox" data-tool="${id}" data-sub="${esc(sub||'')}">${pageTop(id==='diagnose'?'故障排查':t,d,'<a href="#tools">实用工具</a> / ')}<div id="work"></div></section></div>`
}
const input=(key,title,val,min=0,max=999999,step=1)=>`<label>${title}<input type="number" name="${key}" value="${val}" min="${min}" max="${max}" step="${step}" required></label>`
const select=(key,title,options)=>`<label>${title}<select name="${key}">${options.map(o=>`<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('')}</select></label>`
const typed=(key,title,val,limit=64,attrs='')=>`<label>${title}<input name="${key}" value="${esc(val)}" maxlength="${limit}" ${attrs}></label>`;
const callout=(txt,warn=false)=>renderBlock(tip(txt,warn));
const metrics=(...pairs)=>'<div class="metrics">'+pairs.map(([t,val])=>`<div><span>${t}</span><b>${val}</b></div>`).join('')+'</div>';
const toolState={};
function calculator(id,fields,calculate){
 const root=$('#work');root.innerHTML=`<form id="compute" autocomplete="off"><div class="fields">${fields}</div><div class="end"><button type="reset" class="flat">恢复默认值</button></div></form><div id="out" class="out" aria-live="polite"></div>`;
 const form=$('#compute'),output=$('#out');
 const refresh=()=>{
 const data=Object.fromEntries(new FormData(form));toolState[id]=data;
 if(!form.checkValidity()){
 const bad=$(':invalid',form);
 output.innerHTML=callout(bad.type==='number'?`请输入 ${bad.min} 到 ${bad.max} 之间的数值${bad.step==='1'?'（整数）':'（最多两位小数）'}。`:'请检查输入。世界目录只允许字母、数字、下划线与短横线。',true);return}
 for(const f of form.elements)if(f.type==='number')data[f.name]=String(f.valueAsNumber);
 output.innerHTML=calculate(data)
 };
 for(const f of form.elements)if(f.name&&toolState[id]?.[f.name]!=null)f.value=toolState[id][f.name];
 form.oninput=refresh;form.onreset=()=>setTimeout(refresh);form.onsubmit=e=>e.preventDefault();refresh()
}
const recommendedHeap=(ram,over=0)=>Math.max(1,Math.min(ram-2-over,Math.floor(ram*.6)-over));
function hardwareTool(){
 calculator('hardware',input('players','最高同时在线人数',5,1,50)+select('mods','模组规模',[['1','中型 · 机械动力和少量扩展'],['0','轻量 · 原版或少数辅助模组'],['2','重型 · 大型科技整合包']])+select('load','主要活动',[['0','日常生存与小型工厂'],['1','分散探索与频繁跑图'],['2','常加载区块与大型产线']])+select('other','运行方式',[['0','仅游戏服务'],['1','游戏和管理面板']]),d=>{
 const n=+d.players,m=+d.mods,l=+d.load;const tier=Math.ceil(Math.max(n-5,0)/5),core=2+m*2+(l?2:0)+Math.min(6,2*Math.ceil(tier/2));
 const mem=4+m*4+tier*2+2*l+(+d.other&&m===0?2:0);
 return metrics(['CPU',core+' vCPU'],['主机内存',mem+' GiB'],['SSD',40+20*m+20*tier+30*(l===1)+' GiB'],['出站带宽',Math.max(5,2*n+(l===1?10:0))+' Mbps'],['初始 Xmx',recommendedHeap(mem)+' GiB'])+
 callout('这些是经验试跑值，优先保证持续单核性能。人数超过 10 或模组特别多时，先按实际包做小规模压测；机器实体、加载区块数与线路会改变结果。')+
 '<p class="explain">建议把系统、面板、原生内存与磁盘缓存一起考虑。'+(l===1?'跑图时关注新区块生成和出站峰值。':l===2?'单独观察满载工厂的 MSPT 与实体数量。':'记录一次多人活动时的资源峰值。')+'参考<a href="#guide/3">选购指南</a>或<a href="#tools/start">生成启动参数</a>。</p>'
 })
}
function costTool(){
 calculator('cost',['云主机月费','额外带宽月费','额外磁盘月费','备份月费','月均超额流量费','一次性开通费'].map((t,i)=>input('c'+i,t+'（元）',0,0,999999,.01)).join(''),d=>{
 const money=n=>new Intl.NumberFormat('zh-CN',{style:'currency',currency:'CNY'}).format(n/100);
 const cents=Object.values(d).map(v=>Math.round(+v*100));const first=cents.pop(),monthly=cents.reduce((a,b)=>a+b,0);
 return metrics(['月度成本',money(monthly)],['首年总计',money(monthly*12+first)],['常规年费',money(monthly*12)])+callout('按月费不变估算，首年加入一次性开通费。套餐已包含的项目填 0。首购有折扣时，用折后和续费价格分别计算。')
 })
}
function javaTool(){
 calculator('java',select('version','Minecraft Java 版本',[['21','1.20.5 至 1.21.11（含 1.21.1）'],['25','26.1 系列'],['17','1.18 至 1.20.4'],['16','1.17 至 1.17.1'],['8','1.12 至 1.16.5'],['other','其他版本或特殊整合包']]),d=>{
 const v=d.version;
 if(v==='other')return callout('请按对应版本的发布说明和整合包作者要求核实。不要跨版本套用安装命令。')+sourceLink('java')+'　'+sourceLink('j25');
 return metrics(['常用运行环境','Java '+v],['架构','64 位'])+renderBlock(cloud('java -version'))+
 (v==='21'?renderBlock(cloud('sudo apt update\nsudo apt install openjdk-21-jre-headless')):'')+
 callout('游戏启动器与云端运行环境分开检查。'+(+v<17?'旧版本的依赖可能已停止安全维护，避免直接暴露到公网。':'模组或整合包如有额外要求，按目标发布说明核对。'),+v<17)+sourceLink(v==='25'?'j25':'java')+'　<a href="#guide/6">安装和切换 Java</a>'
 })
}
function startupTool(){
 calculator('start',select('core','服务端类型',[['neo','NeoForge 1.21.1'],['forge','Forge · 已生成 run.sh'],['vanilla','Vanilla · 单个 jar'],['paper','Paper · 单个 jar'],['fabric','Fabric · 可执行服务端启动器']])+input('ram','整机内存（GiB）',8,4,128)+input('reserve','额外预留给其他服务（GiB）',0,0,120),d=>{
 let available=+d.ram - +d.reserve;
 if(available<4)return callout('扣除额外预留后不足 4 GiB，请减少其他服务或增加主机内存。',true);
 let hi=recommendedHeap(available),lo=Math.min(2,hi),jvm='-Xms'+lo+'G\n-Xmx'+hi+'G';
 let wrapper=['neo','forge'].includes(d.core),run=wrapper?'bash ./run.sh nogui':'java '+jvm.replace('\n',' ')+' -jar server.jar nogui';
 return metrics(['初始堆',lo+' GiB'],['最大堆',hi+' GiB'],['留给堆外和系统',(available-hi)+' GiB'])+
 (wrapper?'<p class="explain">在安装器生成的文件里改写这两项。已有相同参数时请替换，保留其他行。</p>'+renderBlock(cfg('user_jvm_args.txt',jvm)):'<p class="explain">将可执行的'+({fabric:' Fabric 服务端启动器',paper:' Paper 服务端',vanilla:'原版服务端'}[d.core])+'文件命名为 server.jar，先校验文件来源与版本。</p>')+
 renderBlock(code('云端游戏工作目录 · mc 用户或面板启动命令',run))+
 callout('按可用内存约六成向下取整。给出的命令在 Linux 游戏目录内使用。确保没有旧实例运行，再选择前台、systemd 或面板中的一种启动方式。')+'<a href="#guide/7">查看开服教程</a>'
 })
}
function propText(t){return [...t.split('')].map((c,i)=>{let u=c.charCodeAt(0);return u<32||u>126?'\\u'+u.toString(16).padStart(4,'0'):c==='\\'||(i===0&&c===' ')?'\\'+c:c}).join('')}
function generateProps(d){return [
 '# Minecraft Java 1.21.1 - Workshop','motd='+propText(d.motd),'server-ip=','server-port='+d.port,'online-mode=true','white-list=true','enforce-whitelist=true','enable-rcon=false','enable-query=false','max-players='+d.players,'gamemode='+d.mode,'difficulty='+d.difficulty,'pvp='+d.pvp,'view-distance='+d.view,'simulation-distance='+d.sim,'level-name='+d.world,'level-seed='+propText(d.seed),'spawn-protection='+d.spawn,'allow-flight=false','enable-command-block=false',''
 ].join('\n')}
function propertiesTool(){
 calculator('properties',typed('motd','服务器简介','Workshop Survival',90)+input('players','人数上限',5,1,500)+input('port','游戏端口（TCP）',25565,1024,65535)+
 select('mode','默认模式',[['survival','生存'],['creative','创造'],['adventure','冒险'],['spectator','旁观']])+
 select('difficulty','难度',[['normal','普通'],['easy','简单'],['hard','困难'],['peaceful','和平']])+select('pvp','玩家互相伤害',[['false','关闭'],['true','允许']])+
 input('view','视距（区块）',8,3,32)+input('sim','模拟距离（区块）',6,3,32)+typed('world','存档目录名','world',32,'pattern="[a-zA-Z0-9_\\-]+" required')+typed('seed','世界种子（新世界可留空）','',64)+input('spawn','出生点保护半径',16,0,1000),d=>{
 if(+d.sim>+d.view)return callout('建议将模拟距离调到不大于视距，再生成文件。',true);
 if([23333,24444].includes(+d.port))return callout('此端口与面板默认管理端口冲突，请换用其他游戏端口。',true);
 if(/^(mods|config|logs|libraries|backups|defaultconfigs|crash-reports)$/i.test(d.world))return callout('该目录名用于其他服务端文件，请更换存档目录名。',true);
 const data=generateProps(d);
 return callout('固定保留正版验证、白名单，关闭 RCON 和查询。中文会转换为 Java 属性文件可读的 Unicode 转义。已有存档请先停服备份，只合并需要修改的行。')+renderBlock(cfg('server.properties',data))+'<div class="flex"><button class="btn primary" id="download">'+ico('save')+'下载 server.properties</button><a href="#guide/10">了解各项参数</a></div>'
 });
 $('#work').onclick=e=>{
 if(!e.target.closest('#download'))return;
 const data=$('#out pre').textContent, url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='server.properties';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)
 }
}
function cmdTool(sub){
 let group='Linux';
 try{if(['Linux','游戏','系统服务'].includes(decodeURIComponent(sub)))group=decodeURIComponent(sub)}catch{}
 let slash=false,root=$('#work');
 root.innerHTML=`<input type="search" placeholder="按用途或命令过滤" aria-label="过滤命令"><div class="chips" id="cmdgroups"></div><div id="cmdlist"></div>`;
 function paint(){
 const query=$('input',root).value.toLowerCase().trim();
 $('#cmdgroups').innerHTML=['Linux','游戏','系统服务','全部'].map(t=>`<button data-scope="${t}" class="tag ${group===t?'chosen':''}">${t}</button>`).join('');
 const rows=commands.filter(r=>(group==='全部'||r[0]===group)&&r.join(' ').toLowerCase().includes(query));
 $('#cmdlist').innerHTML=(rows.some(r=>r[0]==='游戏')?`<div class="switch cmdtabs"><button data-slash="0" aria-pressed="${!slash}">服务端控制台</button><button data-slash="1" aria-pressed="${slash}">游戏聊天框</button></div>`+callout('有多行时逐行输入，游戏内的管理指令需要相应权限。stop 会让所有人下线。'):'')+(rows.length?rows.map(([g,t,cmd,place])=>`<p>${t}</p>`+renderBlock(code(place||(slash?'游戏内 · 聊天框':'服务端控制台 · 命令行或面板'),!place&&slash?cmd.split('\n').map(l=>'/'+l).join('\n'):cmd))).join(''):'<p class="lead">该分类下没有匹配命令，试试「全部」。</p>')
 }
 $('input',root).oninput=()=>{if($('input',root).value)group='全部';paint()};
 root.onclick=e=>{let b=e.target.closest('button');if(b?.dataset.scope){group=b.dataset.scope;paint()}else if(b?.dataset.slash){slash=b.dataset.slash==='1';paint()}};paint()
}
function diagnose(sub){
 let issue=issues.find(x=>x[0]===sub),root=$('#work');
 root.innerHTML=`<input type="search" aria-label="搜索故障" placeholder="输入报错或现象，如超时、OOM、Mixin"><div class="issues"></div><div class="case"></div>`;
 const panel=$('.case',root),query=$('input',root);
 function showIssues(){
 const q=query.value.trim().toLowerCase();
 const list=issues.filter(x=>x.slice(0,7).join(' ').toLowerCase().includes(q)||x[2].toLowerCase().split(' / ').some(err=>q.includes(err.toLowerCase())));
 $('.issues',root).innerHTML=list.length?list.map(([k,t])=>`<button data-issue="${k}" aria-pressed="${k===issue?.[0]}">${ico('help',17)}${t}</button>`).join(''):'<p class="lead">未匹配到结果。试试截取报错中的关键词，或阅读<a href="#guide/15">完整排查手册</a>。</p>'
 }
 function showCase(answer){
 if(!issue){panel.innerHTML=callout('先选最接近的症状。操作前保留现场和最近可用的备份；输入只在本机匹配，不要粘贴密钥、口令或完整隐私日志。');return}
 let [id,title,sym,q,yes,no,expected,n]=issue;
 panel.innerHTML=`<small>${esc(sym)}</small><h2>${q}</h2><div class="flex"><button class="btn ${answer===true?'primary':''}" data-answer="yes">是</button><button class="btn ${answer===false?'primary':''}" data-answer="no">否</button><a class="link" href="#guide/15/${issues.indexOf(issue)+2}">不确定，查看详细步骤</a></div>${answer==null?'':`<div class="fix"><h3>建议操作</h3><p class="explain">${answer?yes:no}</p><h3>如何验证</h3><p class="explain">${expected}</p><div class="flex"><a class="btn primary" href="#guide/${n}">查看第 ${n} 章</a><a class="btn" href="#trouble">换一个症状</a></div></div>`}`
 }
 query.oninput=()=>{issue=null;showIssues();showCase()};
 root.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.issue){issue=issues.find(x=>x[0]===b.dataset.issue);if(location.hash!=='#trouble/'+issue[0])history.pushState(null,'','#trouble/'+issue[0]);showIssues();showCase();panel.scrollIntoView({block:'nearest'})}
 if(b.dataset.answer){showCase(b.dataset.answer==='yes');panel.scrollIntoView({block:'nearest'})}
 };showIssues();showCase()
}
function checklistTool(){
 const root=$('#work');let cats=[...new Set(tasks.map(t=>t[0]))];
 function paint(){
 let n=tasks.filter((_,i)=>state.checks[i]).length;
 root.innerHTML=`<div class="progress"><span>已检查 <b>${n}</b> / ${tasks.length} 项</span><span class="track"><i style="width:${n/tasks.length*100}%"></i></span></div>${n===tasks.length?callout('所有项目均已勾选。每次大版本更新或更换主机后，请重新走一遍清单。'):''}
 ${cats.map(cat=>`<h2>${cat}</h2>${tasks.map(([k,t,id],i)=>k===cat?`<div class="todo"><button data-task="${i}" class="checkline" aria-pressed="${!!state.checks[i]}">${tick(state.checks[i])}${t}</button><a href="#guide/${id}">第 ${id} 章</a></div>`:'').join('')}`).join('')}
 <p class="flat" style="margin-top:22px">检查记录独立于章节进度，仅保存在本浏览器。</p>`
 }
 root.onclick=e=>{const b=e.target.closest('[data-task]');if(!b)return;let i=b.dataset.task;state.checks[i]=!state.checks[i];save();paint();$('[data-task="'+i+'"]').focus({preventScroll:true})};paint()
}
function mountTool(){
 const page=$('[data-tool]');if(page)({hardware:hardwareTool,cost:costTool,java:javaTool,start:startupTool,properties:propertiesTool,commands:cmdTool,diagnose,checklist:checklistTool})[page.dataset.tool](page.dataset.sub)
}
