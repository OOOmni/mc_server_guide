// Run with node verify.mjs. Only parse shell samples; never execute them.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const read=file=>fs.readFileSync(new URL('./dist/'+file,import.meta.url),'utf8');
const source=[...read('index.html').matchAll(/<script src="\.\/([^"]+)"/g)].map(m=>read(m[1])).join('\n');
const api=vm.runInNewContext(source.slice(0,source.lastIndexOf('render();'))+
 '\n;({chapters,partsOf,guide,home,library,searchIndex,toolDefs,toolPage,toolState,generateProps,recommendedHeap,ref,state,complete,finished,issues,commandCount:commands.length,tasks,renderBlock,knowledgeIndex})',
 {document:{querySelector:()=>null,addEventListener(){}},history:{},window:{addEventListener(){}}});
const {chapters,state,toolDefs,issues,ref}=api;
assert.equal(chapters.length,16);assert.equal(toolDefs.length,8);assert.equal(issues.length,10);
let fragments=0,commands=0;
const links=new Set();
function checkHtml(html){
 assert(!html.includes('[object Object]')&&!html.includes('undefined')&&!html.includes('NaN'));
 assert(!html.includes('](#guide')&&!html.includes('](https://'));
 for(const m of html.matchAll(/href="(#[^"]*)"/g))links.add(m[1]);
 fragments++;
}
for(const route of ['cmd','panel']){
 state.route=route;state.done={};checkHtml(api.home());assert.equal(api.finished(),0);
 for(const c of chapters){
  const parts=api.partsOf(c),html=api.guide(c);
  checkHtml(html);assert(parts.length>=3);
  assert.equal([...html.matchAll(/data-step="/g)].length,parts.length);
  assert(c.sources.every(key=>Object.hasOwn(ref,key)));
  for(const part of parts){
   assert(part.check&&part.blocks.length);
   state.done[part.key]=true;
   for(const b of part.blocks)if(b.type==='code'){
    assert(b.place&&b.body);
    if(/云服务器终端|本地电脑 · 终端|^面板 · .*命令$/.test(b.place)||b.body.startsWith('#!/')){
     const result=spawnSync('bash',['-n'],{input:b.body,encoding:'utf8'});
     assert.equal(result.status,0,result.stderr+' '+b.body);
     commands++;
    }
   }
  }
  assert(api.complete(c));
 }
 assert.equal(api.finished(),16);checkHtml(api.home());
 state.route=route==='cmd'?'panel':'cmd';assert(api.finished()<16);
}
for(const k of ['0','1','2','3','4','sources'])checkHtml(api.library(k));
checkHtml(api.toolPage());for(const item of toolDefs)checkHtml(api.toolPage(item));
const items=api.searchIndex();for(const [,d,u]of items){assert(d);links.add(u)}
for(const link of links){
 const [section,id,n]=link.slice(1).split('/');
 if(section==='guide'){const c=chapters[Number(id)-1];assert(c,link);if(n)assert(c.parts[Number(n)-1],link)}
 else if(section==='tools'&&id)assert(toolDefs.some(t=>t[0]===id),link);
 else if(section==='trouble'&&id)assert(issues.some(t=>t[0]===id),link);
 else assert(['home','trouble','tools','ref'].includes(section),link);
}
assert.equal(api.recommendedHeap(8),4);assert.equal(api.recommendedHeap(12),7);
let file=api.generateProps({motd:'工坊',port:25565,players:4,view:7,sim:6,world:'world',seed:'',spawn:16,difficulty:'normal',pvp:'false',mode:'survival'});
for(let prop of ['max-players=4','white-list=true','online-mode=true','enable-rcon=false','server-port=25565','motd=\\u5de5\\u574a'])assert(file.split('\n').includes(prop),prop);
assert(!file.includes('undefined'));
console.log({chapters:chapters.length,tools:toolDefs.length,scenarios:issues.length,commandsChecked:commands,htmlViews:fragments,internalLinks:links.size,searchEntries:items.length,checklist:api.tasks.length})
