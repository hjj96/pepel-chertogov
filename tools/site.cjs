'use strict';
// Выпуск для статического сайта. Игру из исходников по-прежнему можно
// запускать прямо из распакованной папки. Никаких внешних зависимостей.
const fs=require('node:fs'),path=require('node:path');
const vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib');
const source=path.resolve(__dirname,'..');
const output=path.resolve(process.argv[2]||path.join(source,'dist'));
if(fs.existsSync(output)&&fs.readdirSync(output).length)throw Error('Для выпуска нужна новая или пустая папка');
const tag=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,14);
const strict=s=>/^(?:\s+|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*(['"])use strict\1\s*;/.test(s);
const zipped=s=>zlib.gzipSync(s).length;
const read=p=>fs.readFileSync(p,'utf8');
function emit(rel,content){
  const filename=path.join(output,rel);
  fs.mkdirSync(path.dirname(filename),{recursive:true});
  fs.writeFileSync(filename,content,{flag:'wx'});
}
// Постоянные границы: правка в кузнице не сбрасывает кэш рисунка неба.
// Каждый файл с иным режимом strict остаётся в отдельной группе.
const cuts=new Set([
  'js/px.js','js/giant.js','js/wilds.js','js/guests.js','js/song.js','js/steed.js',
  'js/hearth.js','js/arts2.js','js/skyspear.js','js/atlas.js','js/north-fields.js',
  'js/north-secrets.js','js/inn.js','js/crystal.js','js/boarding.js',
  'js/skyboat.js','js/vigil-king.js','js/main.js'
]);
function compile(base){
  const filename=path.join(source,base,'index.html'),html=read(filename);
  const scripts=[...html.matchAll(/<script\s+src="([\w./-]+\.js)"><\/script>/g)];
  const first=scripts[0]?.index,end=scripts.at(-1)?.index+scripts.at(-1)?.[0].length;
  if(!scripts.length||html.match(/<script\b/g).length!==scripts.length)throw Error('Неизвестный тег в '+filename);
  const groups=[];
  let pos=first,before=0,after=0;
  for(const entry of scripts){
    if(html.slice(pos,entry.index).trim())throw Error('Между скриптами есть разметка в '+filename);
    pos=entry.index+entry[0].length;
    const file=entry[1],code=read(path.join(source,base,file)),mode=strict(code);
    if(!groups.length||(!base&&cuts.has(file))||groups.at(-1).strict!==mode)
      groups.push({prefix:path.basename(file,'.js'),strict:mode,files:[]});
    groups.at(-1).files.push({file,code});before+=zipped(code);
  }
  const lines=groups.map(group=>{
    // Порядок исходных классических script сохранён. Каждый следующий
    // фрагмент отделён переводом строки и явным концом инструкции.
    const data=group.files.map(({file,code})=>'// '+file+'\n'+code+'\n').join(';\n');
    const target='assets/'+group.prefix+'-'+tag(data)+'.js';
    new vm.Script(data,{filename:target});
    emit(path.join(base,target),data);after+=zipped(data);
    return '<script src="'+target+'"></script>';
  });
  const dir=path.join(source,base,'css');
  fs.cpSync(dir,path.join(output,base,'css'),{recursive:true});
  const header=html.slice(0,first).replace(/href="(css\/[\w-]+\.css)"/g,
    (_,file)=>'href="'+file+'?v='+tag(read(path.join(source,base,file)))+'"');
  emit(path.join(base,'index.html'),header+lines.join('\n')+html.slice(end));
  console.log(base||'game',scripts.length+' → '+groups.length+' JS, gzip '+before+' → '+after+' B');
}
compile('');
compile('plan');
fs.cpSync(path.join(source,'docs'),path.join(output,'docs'),{recursive:true});
