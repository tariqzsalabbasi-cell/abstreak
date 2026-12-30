const eq=require('assert').deepStrictEqual,g=require('./gas')();
eq(g.post({token:'x',action:'sync'}).ok,false);
g.env.setup();const token=g.props.API_TOKEN;g.env.setup();eq(g.props.API_TOKEN,token);eq(token.length,40);
eq(g.post({token:'x',action:'sync'}).code,'AUTH');eq(g.post({action:'sync'}).code,'AUTH');eq(g.post('{bad').ok,false);
const s=(...ops)=>g.post({token,action:'sync',ops}).done,rows=()=>g.tabs.Progress.g.length-1;
eq(s(),{b:[],i:[],a:[]});
eq(s({level:'b',day:1,done:true,first:true},{level:'i',day:2,done:true,at:'2026-12-30T10:00:00.000Z',on:'2026-12-30'}),{b:[1],i:[2],a:[]});
eq(g.tabs.Progress.g[2],['Intermediate',2,true,'2026-12-30','2026-12-30T10:00:00.000Z']);
s({level:'i',day:2,done:true,at:'2026-12-30T10:00:00.000Z',on:'2026-12-30'});eq(rows(),2); // sent twice, one row
eq(s({level:'i',day:2,done:false,at:'2026-12-30T09:00:00.000Z'}).i,[2]); // older change ignored
eq(s({level:'i',day:2,done:false,at:'2026-12-30T11:00:00.000Z'}).i,[]);
eq(s({level:'i',day:2,done:true,first:true}).i,[]); // first connect does not undo the sheet
eq(rows(),2);
s({level:'x',day:1,done:true},{level:'constructor',day:1,done:true},{level:'b',day:31,done:true},{level:'b',day:1.5,done:true},{level:'b',day:9,done:false});eq(rows(),2); // bad input ignored
console.log('Data API tests passed');
