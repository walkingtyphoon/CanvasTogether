import path from 'node:path';
import {readFile,readdir,stat} from 'node:fs/promises';
// Include notices only for packages actually incorporated in the built bundles.
export async function dependencyNotices(metafiles){
 const packages=new Map();
 for(const input of metafiles.flatMap(m=>Object.keys(m.inputs))){
  const absolute=path.resolve(input),marker=path.sep+'node_modules'+path.sep,index=absolute.lastIndexOf(marker);
  if(index<0)continue;
  const prefix=absolute.slice(0,index+marker.length),parts=absolute.slice(index+marker.length).split(path.sep);
  const dir=path.join(prefix,...parts.slice(0,parts[0].startsWith('@')?2:1));
  const pkg=JSON.parse(await readFile(path.join(dir,'package.json'),'utf8'));
  packages.set(pkg.name+'@'+pkg.version,{dir,pkg});
 }

 let output='# Third-party notices\n\nThese packages are bundled into Canvas Together. They retain their own licenses; the project noncommercial license does not replace them.\n';
 for(const [name,{dir,pkg}]of [...packages].sort(([a],[b])=>a.localeCompare(b))){output+=`\n## ${name}\n\nDeclared license: ${typeof pkg.license==='string'?pkg.license:'see package terms'}.\n`;let found=false;for(const filename of await readdir(dir)){if(!/^(licen[cs]e|copying|notice)(?:[._-].*)?$/i.test(filename))continue;const file=path.join(dir,filename);if(!(await stat(file)).isFile())continue;output+=`\n### ${filename}\n\n\`\`\`text\n${await readFile(file,'utf8')}\n\`\`\`\n`;found=true}if(!found)throw Error('Missing license text for bundled dependency '+name)}
 return output;
}
