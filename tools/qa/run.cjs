'use strict';
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
// Каждому сценарию — своя новая игра и отдельный набор растровых слоёв.
const all=fs.readdirSync(path.join(__dirname,'cases')).filter(n=>n.endsWith('.js')).sort();
const args=process.argv.slice(2), files=args.length?args.map(n=>n.endsWith('.js')?n:n+'.js'):all;
for(const file of files) {
  if(!all.includes(file))throw Error(file);
  console.log('▶ '+file);
  const c=spawnSync(process.execPath,[path.join(__dirname,'engine.cjs'),file],{stdio:'inherit'});
  if(c.status!==0)process.exit(c.status||1);
}
console.log('Проверено '+files.length+' из '+all.length);
