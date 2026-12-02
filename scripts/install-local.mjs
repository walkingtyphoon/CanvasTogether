import {mkdir,writeFile,readFile} from 'node:fs/promises';import path from 'node:path';import {spawnSync} from 'node:child_process';
const root=process.cwd(),marketRoot=path.join(root,'dist'),name='canvas-together-dev';
await readFile(path.join(marketRoot,'plugin/server/server.mjs'));
await mkdir(path.join(marketRoot,'.agents/plugins'),{recursive:true});
await writeFile(path.join(marketRoot,'.agents/plugins/marketplace.json'),JSON.stringify({name,interface:{displayName:'Canvas Together Development'},plugins:[{name:'canvas-together',source:{source:'local',path:'./plugin'},policy:{installation:'AVAILABLE',authentication:'ON_INSTALL'},category:'Developer Tools'}]},null,2));
for(const args of [['plugin','marketplace','add',marketRoot,'--json'],['plugin','add',`canvas-together@${name}`,'--json']]){const result=spawnSync('codex',args,{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1)}
console.log('Local installation completed. Verify tool discovery and real host UI separately.');
