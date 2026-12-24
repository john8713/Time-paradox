// 게임 화면이 쓰는 규칙 파일을 서버용으로 묶고, 영상과 음악 파일의 크기를 적어 둔다. 배포할 때 자동으로 실행된다.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
const at=f=>new URL('../'+f,import.meta.url);
const code=['data.js','engine.js','room.js'].map(f=>readFileSync(at('public/'+f),'utf8')).join('\n');
const media=Object.fromEntries(readdirSync(at('public')).filter(f=>/\.(mp4|mp3)$/.test(f)).map(f=>['/'+f,statSync(at('public/'+f)).size]));
const out='// 자동으로 만들어진 파일입니다. 고치려면 public 폴더의 data.js, engine.js, room.js를 고치세요.\n'+code+'\nexport{TimeRoom,roomText,EDITION};\nexport const MEDIA='+JSON.stringify(media)+';\n';
let old='';try{old=readFileSync(at('src/rules.js'),'utf8')}catch{}
if(out!==old)writeFileSync(at('src/rules.js'),out);
