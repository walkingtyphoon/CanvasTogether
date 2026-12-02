import { dependencyNotices } from './third-party-notices.mjs';
import { build } from 'esbuild';
import { mkdir,readFile,writeFile,cp,rm } from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),destination=path.join(root,'dist/plugin');
await rm(destination,{recursive:true,force:true});await mkdir(path.join(destination,'server'),{recursive:true});
const bridge=await build({entryPoints:['ui/bridge.mjs'],bundle:true,format:'esm',platform:'browser',metafile:true,write:false,minify:true,target:'es2022'});
let html=await readFile('outputs/module-canvas.html','utf8');
// Preview remains separately usable; production UI never loads its browser scratch data.
html=html.replace('let state=seed(),',"let state={version:1,nodes:[],edges:[],comments:[]},");
html=html.replace(/try\{const saved=JSON\.parse\(localStorage\.getItem\('tongtu-flow-v2'\)\);[\s\S]*?catch\{\}/,'');
html=html.replace(/try\{const session=JSON\.parse\(localStorage\.getItem\('ctc-preview-session'\)\);[\s\S]*?catch\{\}/,'');
const extension=`
let mcpAdapter=null;
const previewSave=save;save=function(){if(mcpAdapter){mcpAdapter.save(window.CanvasTogether.snapshot());return}previewSave()};
window.CanvasTogether={
 attach(adapter){mcpAdapter=adapter;$('#submitAnnotations').onclick=async()=>{if($('#annotationText').value.trim()&&!queueAnnotation())return;const pending=state.comments.filter(c=>!c.resolved);if(!pending.length)return;$('#submitAnnotations').disabled=true;try{await adapter.submit(pending)}catch(e){notify(e.message)}finally{refreshAnnotations()}}},
 snapshot(){return {graph:structuredClone(state),view:{zoom,scrollLeft:$('#stage').scrollLeft,scrollTop:$('#stage').scrollTop},annotationDraft:{target:annotationTarget,text:$('#annotationText').value||''},aiRequest:preparedRequest}},
 hydrate(doc){if(!valid(doc.graph))throw Error('Invalid canvas received');history=[];const keepSelection=selected;state=structuredClone(doc.graph);selected=state.nodes.concat(state.edges).some(o=>o.id===keepSelection)?keepSelection:state.nodes[0]?.id;annotationTarget=doc.annotationDraft?.target||null;$('#annotationText').value=doc.annotationDraft?.text||'';preparedRequest=doc.aiRequest||null;zoom=doc.view?.zoom||1;$('#zoomLabel').textContent=Math.round(zoom*100)+'%';render();refreshAnnotations();$('#stage').scrollLeft=doc.view?.scrollLeft||0;$('#stage').scrollTop=doc.view?.scrollTop||0;applyUILanguage()},
 setBound(bound){$('#board').inert=!bound;$('#componentsPane').inert=!bound;for(const id of ['#selectTool','#connectTool','#undo','#annotateToggle'])$(id).disabled=!bound||(id==='#undo'&&!history.length);document.body.classList.toggle('ctc-unbound',!bound)},
 editing(){return !$('#inspector').hidden||document.activeElement?.id==='annotationText'},
 setTitle(title){$('.title').textContent=title},applyAppearance:applyHostAppearance,
 setAnnotationStatus(text){$('#annotationStatus').textContent=text},
 selection(){return {id:selected,name:obj()?.name||null,type:obj()?.type||null}}
};
$('#annotationStatus').textContent='批注将提交到当前 Codex 对话，由 AI 修改并保存项目图。';
uiDictionary['批注将提交到当前 Codex 对话，由 AI 修改并保存项目图。']='Annotations go to this Codex chat; AI updates and saves the project diagram.';
uiDictionary['保存中…']='Saving…';uiDictionary['已保存 workspace.ctc']='Saved workspace.ctc';
guides.zh.software='<h3>打开项目图</h3><p>在 Codex 对话中说“为当前项目创建模块图”。AI 会用明确的项目路径创建或读取 workspace.ctc，然后打开此画板。项目路径不会从插件安装目录推断。</p><h3>组件、大纲与批注</h3><p>组件用于添加节点；大纲用于定位节点。点击批注后选择对象、输入要求并提交，AI 会在当前对话中处理并保存修改。字段和布局改动自动保存，保存失败会保留画板内容并提示。</p><h3>冲突恢复</h3><p>其他写入会触发版本冲突。先下载未保存修改，再选择重新载入最新版本；不要强制覆盖。语言和主题跟随宿主。模块容器折叠和嵌套子图尚未实现。</p>';
guides.en.software='<h3>Open a project diagram</h3><p>Ask Codex to create a module diagram for the current project. AI passes the explicit project path to create or read workspace.ctc and open the canvas. The plugin install folder is never treated as the current project.</p><h3>Components, outline and annotations</h3><p>Add shapes with Components and locate nodes with Outline. Select Annotate, choose a target, describe the change and submit to this chat. AI applies and saves changes. Property and layout edits autosave; failures preserve the canvas and show recovery actions.</p><h3>Recover conflicts</h3><p>Concurrent writes trigger a revision conflict. Download your unsaved edits before reloading the latest version. Never force overwrite. Language and theme follow the host. Module containers and nested diagrams are not implemented.</p>';
`;
html=html.replace('</script></html>',()=>extension+'</script><script type="module">'+bridge.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></html>');
html=html.replace('</style>',`body{padding:var(--safe-top,0) var(--safe-right,0) var(--safe-bottom,0) var(--safe-left,0)}#unboundNotice{position:absolute;z-index:5;left:50%;top:45%;transform:translate(-50%,-50%);width:min(420px,85%);padding:28px;background:var(--surface);border:1px solid var(--line);border-radius:12px;text-align:center;box-shadow:var(--shadow)}#unboundNotice[hidden],#syncNotice[hidden]{display:none}#syncNotice{position:fixed;z-index:30;left:12px;right:12px;bottom:32px;padding:14px;background:var(--surface);border:1px solid #b5843b;border-radius:10px;font-size:12px}#syncNotice p{margin:0 0 8px}#syncNotice button{font-size:11px;margin-right:6px}.ctc-unbound #board{opacity:.3}</style>`);
html=html.replace('<div class="stage" id="stage">','<div class="stage" id="stage"><div id="unboundNotice"><h3>Canvas Together</h3><p class="sub">请在当前对话中让 AI 打开项目模块图。</p></div>');
html=html.replace('<div id="toast"','<section id="syncNotice" hidden role="alert"><p></p><button id="downloadRecovery">下载未保存修改</button><button id="reloadCanvas">放弃本地修改并重新载入</button></section><div id="toast"');
html=html.replace("'帮助':'Help',","'请在当前对话中让 AI 打开项目模块图。':'Ask AI in this chat to open the project diagram.','下载未保存修改':'Download unsaved edits','放弃本地修改并重新载入':'Discard local edits and reload','帮助':'Help',");
await writeFile(path.join(destination,'server/app.html'),html);
const serverBundle=await build({metafile:true,entryPoints:['src/server.mjs'],bundle:true,platform:'node',format:'esm',outfile:path.join(destination,'server/server.mjs'),target:'node22',banner:{js:"import { createRequire as ctcCreateRequire } from 'node:module';const require=ctcCreateRequire(import.meta.url);"}});
for(const file of ['plugin.json','mcp.json','LICENSE','NOTICE'])await cp(file,path.join(destination,file));await cp('.codex-plugin',path.join(destination,'.codex-plugin'),{recursive:true});await cp('skills',path.join(destination,'skills'),{recursive:true});await cp('README.md',path.join(destination,'README.md'));await cp('assets',path.join(destination,'assets'),{recursive:true});
await writeFile(path.join(destination,'THIRD_PARTY_NOTICES.md'),await dependencyNotices([bridge.metafile,serverBundle.metafile]));
console.log('Built self-contained local plugin at dist/plugin');
