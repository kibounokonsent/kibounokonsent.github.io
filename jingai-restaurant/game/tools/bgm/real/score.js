/* ../theme.js と ../pieces.js の譜面を、orch.py が読む pieces.json に書き出す。使い方：node score.js 出力先 */
const fs=require("fs"),rd=f=>fs.readFileSync(__dirname+"/../"+f,"utf8"),J=eval("(function(){"+rd("theme.js")+rd("pieces.js")+";return{CHD,PIECES,SCORE}})()");delete J.PIECES.satan;fs.writeFileSync(process.argv[2]+"/pieces.json",JSON.stringify(J));
