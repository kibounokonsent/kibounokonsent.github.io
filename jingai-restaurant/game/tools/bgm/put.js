/* 譜面（theme.js・pieces.js）と弾きかた（inst.js・play.js・orch.js）を、../../sound.js の印のあいだに入れる。使い方：node put.js */
const fs=require("fs"),p=__dirname+"/../../sound.js",rd=f=>fs.readFileSync(__dirname+"/"+f,"utf8").trimEnd()+"\n",ind=s=>s.replace(/^(?=.)/gm,"    ");
/* notes＝true なら、弾いた音を NOTES に、節のはじまりを SECT に書きとめる版（点検用） */
function build(s,notes){const fill=(a,b,body)=>{const i=s.indexOf(a),j=s.indexOf(b);if(i<0||j<i)throw a;s=s.slice(0,i)+a+"\n"+body+s.slice(j)},N=c=>notes?c:"";
  fill("    /*<譜面*/","    /*譜面>*/\n",rd("inst.js")+ind(rd("theme.js"))+ind(rd("pieces.js"))+rd("orch.js").replace("/*NOTE2*/",N("NOTES.push([+t.toFixed(3),+D.toFixed(3),y,main?1:0]);")).replace("/*SECT2*/",N("SECT.push(+B[0].toFixed(2));")));
  fill("    /*<テーマ*/","    /*テーマ>*/\n",rd("play.js").replace("/*SECT*/",N("SECT.push(+T.toFixed(2));")).replace(/ *\/\*NOTE\*\/\n/,N("NOTES.push([+t.toFixed(3),+D.toFixed(3),y,main?1:0]);")));return s}
if(require.main===module)fs.writeFileSync(p,build(fs.readFileSync(p,"utf8")));module.exports={build,p};
