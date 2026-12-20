const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=['data','engine','room','online','ui'].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n')
const cache={},jobs=new Map(),elements={};let task=0;
function element(id){return elements[id]??={style:{},paused:true,play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},addEventListener(){},setAttribute(){},scrollLeft:0,innerHTML:'',insertAdjacentHTML(_,a){this.innerHTML+=a},querySelector(){return null},querySelectorAll(){return []},classList:{toggle(){},add(){},remove(){}}}}
let context={assert,console,jobs,document:{getElementById:element,body:element('body'),addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:k=>cache[k]||null,setItem:(k,v)=>cache[k]=v},pictures:new Proxy({},{get:(_,k)=>'image-'+k}),scrollTo(){},setTimeout(fn){jobs.set(++task,fn);return task},clearTimeout:i=>jobs.delete(i)}
function run(file) {
 vm.runInNewContext(src+'\n'+fs.readFileSync(__dirname+'/'+file,'utf8'),{...context},{filename:file})
}
run('cards.js')
run('missions.js');run('awards.js');run('changes.js')
require('./matches.cjs')
require('./rooms.cjs')
