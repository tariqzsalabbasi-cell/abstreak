// Small stand-in for the parts of Google Apps Script that Code.gs uses.
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=function(){
 const tabs={},props={},logs=[];
 const sheet=()=>{const g=[];return{g,
  getLastRow:()=>{let n=0;g.forEach((r,i)=>{if(r&&r.some(v=>v!==''&&v!==undefined))n=i+1});return n},
  getLastColumn:()=>Math.max(1,...g.map(r=>r?r.length:0)),
  getRange:(r,c,nr=1,nc=1)=>({
   getValues:()=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>g[r-1+i]?.[c-1+j]??'')),
   setValues(v){v.forEach((row,i)=>row.forEach((x,j)=>{(g[r-1+i]??=[])[c-1+j]=x}));return this},
   setValue(v){(g[r-1]??=[])[c-1]=v;return this},setNumberFormat(){return this}})}};
 const ss={getSheetByName:n=>tabs[n]||null,insertSheet:n=>tabs[n]=sheet()};
 const env=vm.createContext({SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{props[k]=v}})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})},
  Utilities:{getUuid:()=>require('crypto').randomUUID()},Logger:{log:m=>logs.push(m)}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8'),env);
 return{env,tabs,props,post:b=>JSON.parse(env.doPost({postData:{contents:typeof b==='string'?b:JSON.stringify(b)}}).t)};
};
