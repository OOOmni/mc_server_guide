const paths={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 moon:'<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>',
 book:'<path d="M12 6c-2-2-6-2.5-10-1v14c4-1.5 8-1 10 1 2-2 6-2.5 10-1V5c-4-1.5-8-1-10 1Zm0 0v14"/>',
 list:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="var(--paper)"/><path d="m9 14 2 2 4-5"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m5 12 4 4L19 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 terminal:'<path d="m4 6 6 6-6 6m9 0h7"/>', display:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
 stack:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
 flag:'<path d="M5 21V4c6-4 8 4 15 0v10c-7 4-9-4-15 0"/>',
 pin:'<path d="M6 20V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16l-6-4Z"/>',
 rows:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 .8-2 1.6-2 2.6m0 3.4v.1"/>',
 save:'<path d="M4 3h13l4 4v14H3V3zm3 0v6h10V3M7 21v-8h10v8"/>'
};
function ico(id,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${paths[id]}</svg>`}
// Hand-drawn 16-unit inventory illustrations. Equal letters share one SVG path.
const sprites={
 sprout:['. . . . . . . . . . # # # # # .'.replaceAll(' ',''),'.........#lllG#.', '........#llggG#.','..####..#ggGG#..','.#lllg##gGG##...', '.#ggggG#g##.....','..##GGG#g#......','....####G#......','.......#G#......'],
 server:['..############..','.DwWWWWWWWWWWD#.','.DwSSSSSSSSSSD#.','.DS##GGGGG##SD#.','.DS##ggggg#ySD#.','.DSSSSSSSSSSSD#.','..############..','.DwWWWWWWWWWWD#.','.DSSSSSSSSSSSD#.','.DS##GGGGG##SD#.','.DS##ggggg#ySD#.','.DSSSSSSSSSSSD#.','.DDDDDDDDDDDDD#.','..############..'],
 cash:['......####......','.....#yyyo#.....','.....#byyb#.....','...###ooo##.....','..#wy#####y#....','..#yyyooyyo#....','.#yyyooyyooo#...','.#yyyy#yyooo#...','#wyyo###ooooo#..','#wyyo#yyooooo#..','#yyyo###ooooob#.','#yyooyy#oooobb#.','#oooo###ooobbb#.','.#oooo#oobbbb#..','..#bbboobbbb#...','...#########....'],
 java:['.......r..r.....','......r..r......','.....r..r.......','......r..r......','.......r........','..##########....','.#bOOOOOOOOb##..','.#wwbbbbbbww#w#.','.#wwwwwwwwSS#S#.','.#wwwwwwwSSS##..','..#wRwwwwSS#....','..#wRRwwwSS#....','...#wwwwwS#.....','.###SSSSSS###...','#wwwwwwwwwwSS#..','.############...'],
 console:['................','.##############.','#wwwwwwwwwwwwwS#','#SSSSSSSSSSSSSD#','#DDDDDDDDDDDDDD#','#DDlDDDDDDDDDDD#','#DDDlDDDDDDDDDD#','#DDDDlDDDDDDDDD#','#DDDlDDDDDDDDDD#','#DDlDDDlllldDDD#','#DDDDDDDDDDDDDD#','#DDDDDDDDDDDDDD#','#SSSSSSSSSSSSSS#','.##############.'],
 file:['...########.....','..#wwwwwwSD#....','..#wwwwwwSwD#...','..#wwwwwwSwwD#..','..#wwwwwwSSSS#..','..#wwwwwwwwWS#..','..#wDDDDDDDWS#..','..#wwwwwwwwWS#..','..#wDDDDDDwWS#..','..#wwwwwwwwWS#..','..#wDDDDwwwWS#..','..#wwwwwwwwWS#..','..#wwwwwwwwWS#..','..#WWWWWWWWSS#..','...##########...'],
 book:['...##########...','..#BuuuuuuuUB#..','.#BucuucucuUB#..','.#BuuuuuuuuUB#..','.#BuuwwwuuuUB#..','.#BuuwwwuuuUB#..','.#BuuwuwuuuUB#..','.#BuuwwwuuuUB#..','.#BuuuuuuuuUB#..','.#BuuuuuuuUB#...','.#BBBBBBBBB##...','.#wwwwwwwwSw#...','.#wSSSSSSSSw#...','.#wwwwwwwwww#...','..###########...'],
 gear:['......####......','..##..#yy#..##..','.#yo##oyyo##yy#.','.#yoyyyyyooyoo#.','..#yyyooooyoo#..','..#yyo####ooo#..','##oyo#....#ooo##','#yyyo#....#ooyo#','#yyyo#....#ooyo#','##oyo#....#ooo##','..#oyo####ooo#..','..#oyooooobbo#..','.#yoybbooobboo#.','.#yo##boob##bo#.','..##..#oo#..##..','......####......'],
 pick:['....######......','...#ccccct##....','....#ttttccc#.#.','.....####tccc#b#','.........#tcct#.','........#b#tct#.','.......#bo##tc#.', '......#bo#.#tc#.','.....#bo#..#tc#.','....#bo#....#t#.','...#bo#.....#c#.','..#bo#.......#..','.#bo#...........', '#bo#............','.#..............'],
 shield:['.....######.....','..###wwwwww###..','.#wwWSSSSSSWww#.','.#wStcccccttSw#.','.#wStcccttttSw#.','.#wStcccttttSw#.','.#wStcccttttSw#.','.#wStcccttttSw#.','.#wStcctttttSw#.','..#wSttttttSw#..','..#wSttttttSw#..','...#wSttttSw#...','....#wSttSw#....','.....#wSSw#.....','......#ww#......','.......##.......'],
 check:['.....######.....','..###SSwwSS###..','.#oo#wwwwww#oo#.','.#oy########oo#.','.#oywwwwwwwwbo#.','.#oywwwwwwGwbo#.','.#oywwwwwGgwbo#.','.#oywGwwGgwwbo#.','.#oywgGGgwwwbo#.','.#oywwggwwwwbo#.','.#oywwwwwwwwbo#.','.#oywSSSSSSwbo#.','.#oywwwwwwwwbo#.','.#oyoooooooobo#.','..############..'],
 wrench:['..........####..','.........#wSD#..','........#wSD#...','........#wSD#..#','........#wSS###S#','.......#wwSSSSS#','......#wSSDDD##.','.....#wSS###....','....#wSS#.......','...#wSS#........','..#wSS#.........','.#wSS#..........','#wSS#...........','#SSD#...........','.###............']
}
function pixel(id,n=36){
 if(id==='cube')return `<img src="./images/grass-block.svg" width="${n}" alt="">`;
 const ink={'#':'#283b3a',w:'#fffefa',W:'#e0e9e9',S:'#9cadb7',D:'#405363',g:'#74c946',G:'#338244',l:'#aeef65',y:'#ffda57',o:'#efa229',b:'#99592c',O:'#6f421e',r:'#d95528',R:'#fd7552',c:'#67ebde',t:'#20aaad',B:'#29598e',u:'#649bed',U:'#4080ca',d:'#38846f'}
 const lines=sprites[id]||sprites.gear, shapes={};
 lines.forEach((row,y)=>[...row].forEach((c,x)=>{if(ink[c])shapes[c]=(shapes[c]||'')+'M'+x+' '+y+'h1v1h-1z'}))
 return `<svg class="pixel" viewBox="0 0 16 ${lines.length}" width="${n}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(shapes).map(([c,d])=>' <path fill="'+ink[c]+'" d="'+d+'"/>').join('')}</svg>`
}
function diagram(id){
 if(id==='files')return fileTree();
 if(id==='panelMap')return panelMap();
 if(id==='blocks')return mechanism();
 const data={
  net:[['display','玩家电脑','NeoForge 客户端'],['shield','网络入口','安全组与防火墙'],['server','云服务器','存档与模组']],
  panel:[['display','你的电脑','本地浏览器'],['terminal','SSH 隧道','两个本地端口'],['stack','云端面板','Web 与节点']],
  versions:[['book','Minecraft','1.21.1'],['server','NeoForge','21.1.262'],['gear','Create','6.0.10']],
  backup:[['cube','关服存档','等待完全停止'],['file','打包校验','完整实例目录'],['shield','异地备份','新目录试恢复']]
 }[id];
 return `<div class="diagram">${data.map(([i,a,b])=>`<div>${sprites[i]||i==='cube'?pixel(i,32):ico(i,32)}<b>${a}</b><small>${b}</small></div>`).join('')}</div>`
}

// Static study diagrams. Text scales with the reader, connectors are SVG.
function fileTree(){
 const files=[['cube','world/','世界、玩家、维度'],['gear','mods/','服务端模组的 jar'],['file','config/','模组通用设置'],['book','logs/latest.log','本次运行日志'],['console','run.sh','游戏启动脚本'],['file','server.properties','游戏参数']];
 return `<figure class="treeview"><figcaption>${pixel('server',24)} /srv/mc/server</figcaption>${files.map(([pic,file,desc],i)=>`<div><svg viewBox="0 0 30 44" width="30" height="44" preserveAspectRatio="none" aria-hidden="true"><path d="M8 0V${i===files.length-1?22:44}M8 22H27" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>${pixel(pic,19)}<b>${file}</b><span>${desc}</span></div>`).join('')}</figure>`
}
function panelMap(){
 return `<figure class="mock"><figcaption>${ico('display',19)}面板设置示意图</figcaption><div class="mockbody">
 <div class="mocknav"><b>${ico('stack',16)} 应用实例</b><span>实例控制台</span><span>文件管理</span><span>计划任务</span></div>
 <div class="mockprops"><strong>Create · 实例设置</strong>${[['工作目录','/srv/mc/server'],['安装时','java -jar installer.jar --installServer'],['日常启动','bash ./run.sh nogui'],['正常关闭','stop']].map(([k,v])=>`<div><span>${k}</span><code>${v}</code></div>`).join('')}</div>
 </div><p>安装完成后，替换同一个启动命令栏里的内容。两个命令分开用。</p></figure>`
}
function mechanism(){
 return `<figure class="mechanism"><svg viewBox="0 0 420 106" role="img" aria-label="手摇曲柄接在传动杆的左端，齿轮和右端同轴。">
 <path d="M12 53h396" stroke="currentColor" opacity=".27" stroke-width="2" stroke-dasharray="6 4"/>
 <g stroke="#354542" stroke-width="3" stroke-linejoin="round">
 <path d="M72 44h272v18H72z" fill="#788995"/><path d="M73 48h269" stroke="#d0e3e8"/>
 <path d="M68 39h32v28H68z" fill="#566773"/><path d="M77 15h15v43H77z" fill="#b57839"/><path d="M35 12h49v15H35z" fill="#dfa653"/>
 <path d="M39 16h34" stroke="#ffd680"/>
 <path d="M184 41h14v24h-14zm38 0h14v24h-14z" fill="#a2b5c3"/>
 <g transform="translate(332 53)" fill="#ba792f"><path d="M-9-45H9v10l10 5 9-8 12 13-8 8 4 9h10V9H36l-4 9 8 8-12 12-8-7-11 4v10H-9V35l-10-4-8 7-12-12 8-9-4-8h-11V-8h11l4-9-8-9 12-12 8 8 10-5z"/>
 <circle r="30" fill="#f0b655"/><circle r="19" fill="#aa6f35"/><path fill="#768896" d="M-11-11h22v22h-22z"/></g>
 </g><path d="M91 80v14m118-19v19m123 3v3" stroke="currentColor" opacity=".5" stroke-width="2"/>
 </svg><div><b>手摇曲柄</b><b>传动杆</b><b>齿轮</b></div><figcaption>三件对准同一根轴，转动曲柄时观察另一端。</figcaption></figure>`
}
