const fs=require('fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
let art={};
for(let f of fs.readdirSync('assets'))art[f.split('.')[0]]='data:image/webp;base64,'+fs.readFileSync('assets/'+f).toString('base64');
let page=read('layout.html').replace('/* STYLE */',()=>read('game.css')+read('panels.css')).replace('/* CODE */',()=>[
 'const ART='+JSON.stringify(art)+';',
 ...['battle','events','world','sound','ui','menus'].map(n=>read(n+'.js'))
].join('\n'));
fs.writeFileSync('../index.html',page);console.log(Math.ceil(page.length/1024)+' KiB');
