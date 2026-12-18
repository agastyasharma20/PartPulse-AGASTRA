// PartPulse deterministic, explainable matching and transaction logic.
// All sample organisations, pricing, ETA and stock are fictional demonstration data.
export const zones = ['Hingna MIDC','Butibori MIDC','MIHAN','Kalmeshwar MIDC','Nagpur City'];
export const distances = [
 [2,24,13,18,12],[24,2,18,39,28],[13,18,2,30,10],[18,39,30,2,22],[12,28,10,22,2]
];
export const suppliers = [
 {id:'s1',name:'Vidarbha Precision Works',type:'Factory surplus',zone:zones[0],verified:true},
 {id:'s2',name:'Orange City Industrial Supply',type:'Dealer',zone:zones[4],verified:true},
 {id:'s3',name:'Delta Motion Systems',type:'Factory surplus',zone:zones[1],verified:true},
 {id:'s4',name:'Central Bearing & Repair',type:'Repair shop',zone:zones[0],verified:true},
 {id:'s5',name:'MIHAN Engineering Stores',type:'Factory surplus',zone:zones[2],verified:false},
 {id:'s6',name:'Westline Automation',type:'Dealer',zone:zones[3],verified:true},
];
const base = [
 ['s1','6205-2RS','Sealed deep-groove bearing','Bearing','25 × 52 × 15 mm • rubber seals',8,420,18,'New'],
 ['s4','6205-2RS','Sealed deep groove bearing','Bearing','25 × 52 × 15 mm • rubber seals',3,460,5,'New'],
 ['s2','6205-2RS','Deep groove ball bearing','Bearing','25 × 52 × 15 mm • rubber seals',16,385,50,'New'],
 ['s3','6205-ZZ','Shielded deep-groove bearing','Bearing','25 × 52 × 15 mm • metal shields',12,360,15,'New'],
 ['s5','6205-2RS','Sealed ball bearing','Bearing','25 × 52 × 15 mm • rubber seals',4,400,3000,'New'],
 ['s1','6204-2RS','Sealed ball bearing','Bearing','20 × 47 × 14 mm • rubber seals',7,320,10,'New'],
 ['s6','M12-PNP-NO','Inductive proximity sensor','Sensor','M12 • 10–30 V DC • PNP NO',6,980,25,'New'],
 ['s2','M12-PNP-NO','Inductive proximity sensor','Sensor','M12 • 10–30 V DC • PNP NO',9,1050,8,'New'],
 ['s3','M12-NPN-NO','Inductive sensor NPN','Sensor','M12 • 10–30 V DC • NPN NO',5,850,14,'New'],
 ['s1','A-42','A-section V belt','Belt','A profile • 42 inch',4,240,5,'New'],
 ['s4','A-42','V-belt A42','Belt','A profile • 42 inch',11,260,40,'New'],
 ['s2','A-43','V-belt A43','Belt','A profile • 43 inch',15,270,12,'New'],
 ['s3','5/2-24V-DC','Pneumatic solenoid valve','Valve','5/2 way • 24 V DC • 1/4 inch',4,2100,120,'New'],
 ['s5','5/2-24V-DC','Pneumatic solenoid valve','Valve','5/2 way • 24 V DC • 1/4 inch',2,1900,300,'New'],
 ['s6','S8VK-G12024','24 V DIN rail power supply','Electrical','100–240 VAC input • 24 V 5 A',3,3400,9,'New'],
 ['s2','S8VK-G12024','Industrial power supply','Electrical','100–240 VAC input • 24 V 5 A',5,3600,30,'New'],
 ['s4','6304-2RS','Deep groove bearing','Bearing','20 × 52 × 15 mm • rubber seals',4,490,45,'New'],
 ['s1','TC-25-47-7','Oil seal','Seal','25 × 47 × 7 mm • NBR',20,110,25,'New'],
 ['s3','TC-25-47-7','Rotary shaft oil seal','Seal','25 × 47 × 7 mm • NBR',8,100,7,'New'],
 ['s6','LC1D09','Contactor','Electrical','9 A • 3 pole • coil verify',3,1290,90,'New'],
 ['s2','608-2RS','Deep groove bearing','Bearing','8 × 22 × 7 mm • rubber seals',45,90,12,'New'],
 ['s5','A-42','V-belt A42','Belt','A profile • 42 inch',1,220,2200,'Used'],
 ['s1','M12-PNP-NO','Inductive proximity sensor','Sensor','M12 • 10–30 V DC • PNP NO',0,950,4,'New'],
 ['s6','6205-2RS','Sealed deep groove bearing','Bearing','25 × 52 × 15 mm • rubber seals',2,390,230,'New']
];
export const seed = () => ({inventory:base.map((r,i)=>({id:'p'+(i+1),supplier:r[0],mpn:r[1],name:r[2],category:r[3],spec:r[4],qty:r[5],price:r[6],updated:Date.now()-r[7]*60000,condition:r[8]})),orders:[],sos:[],plans:[],next:1});
export function norm(s='') {return String(s).toUpperCase().replace(/[^A-Z0-9]/g,'')}
function tokens(s=''){return String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>1)}
export function distance(a,b){const i=zones.indexOf(a),j=zones.indexOf(b);return i<0||j<0?null:distances[i][j]}
export function ageMinutes(p,now=Date.now()){return Math.max(0,Math.round((now-p.updated)/60000))}
export function freshness(p,now=Date.now()){const a=ageMinutes(p,now);return a<=120?'Fresh':a<=1440?'Reconfirm':'Stale'}
export function eta(p,zone,now=Date.now()){const s=suppliers.find(x=>x.id===p.supplier);return 8+Math.round((distance(zone,s?.zone)??40)*2.4)+(freshness(p,now)==='Fresh'?0:15)}
export function matchParts(query, inventory, now=Date.now()){
 const q=norm(query.text), words=tokens(query.text), qty=Number(query.qty)||1;
 if(!q)return [];
 return inventory.map(p=>{
   const s=suppliers.find(x=>x.id===p.supplier); const pn=norm(p.mpn), combined=tokens(p.name+' '+p.category+' '+p.spec+' '+p.mpn), exact=q===pn; // A code embedded in a longer identifier is not an exact match.
   const overlaps=words.filter(w=>combined.some(c=>c===w||c.startsWith(w))).length;
   const baseMatch=pn.length>=4 && q.length>=4 && (pn.startsWith(q)||q.startsWith(pn)||pn.slice(0,4)===q.slice(0,4));
   const textScore=words.length?overlaps/words.length:0;
   if(!exact&&!baseMatch&&textScore<0.34)return null;
   if(query.category&&query.category!=='All categories'&&query.category!==p.category)return null;
   const sufficient=Number(p.qty)>=qty, fresh=freshness(p,now), mins=eta(p,query.zone,now);
   const eligible=exact&&sufficient&&p.condition==='New'&&s?.verified&&fresh==='Fresh';
   const score=(exact?100:baseMatch?48:Math.round(textScore*55))+(sufficient?20:-40)+(s?.verified?8:0)+(fresh==='Fresh'?12:fresh==='Reconfirm'?0:-15)-mins/8;
   return {...p,supplierInfo:s,exact,sufficient,eligible,score,match:exact?'Exact part number':'Candidate — verify specs',freshness:fresh,eta:mins,km:distance(query.zone,s?.zone),reason:exact?'Normalized part number matches':'Related code or descriptive keywords'};
 }).filter(Boolean).sort((a,b)=>(b.eligible-a.eligible)||(b.score-a.score)||a.eta-b.eta);
}
export function parseCSV(text){
 const rows=[];let row=[],cell='',quote=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++}else quote=!quote;}else if(c===','&&!quote){row.push(cell.trim());cell=''}else if((c==='\n'||c==='\r')&&!quote){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell.trim());if(row.some(Boolean))rows.push(row);row=[];cell=''}else cell+=c}
 if(quote)throw Error('Unclosed quoted field.');row.push(cell.trim());if(row.some(Boolean))rows.push(row);return rows;
}
export function importCSV(text,supplier,now=Date.now()){
 const rows=parseCSV(text),head=rows.shift()?.map(x=>x.toLowerCase().replace(/[^a-z]/g,''))||[];
 const aliases={mpn:['mpn','partnumber','partno','partcode','code'],name:['name','description','partname','item'],category:['category','type'],spec:['spec','specification','specifications'],qty:['qty','quantity','stock'],price:['price','unitprice','rate']};
 const index=Object.fromEntries(Object.entries(aliases).map(([k,arr])=>[k,head.findIndex(x=>arr.includes(x))]));
 if(index.mpn<0||index.name<0||index.qty<0)throw Error('CSV must include part number, name/description and quantity.');
 let valid=[],errors=[];
 rows.forEach((r,i)=>{const get=k=>r[index[k]]??'',qty=Number(get('qty')),price=Number(get('price')||0);
 if(!get('mpn')||!get('name')||!get('qty').trim()||!Number.isInteger(qty)||qty<0||!Number.isFinite(price)||price<0){errors.push('Row '+(i+2)+': missing or invalid required value');return}
 valid.push({id:'import-'+now+'-'+i,supplier,mpn:get('mpn').slice(0,60),name:get('name').slice(0,100),category:get('category').slice(0,30)||'Other',spec:get('spec').slice(0,150)||'Specifications must be confirmed',qty,price,updated:now,condition:'Unconfirmed'});});
 return {valid,errors};
}
export const transitions = {'Awaiting confirmation':['Reserved','Declined'],'Reserved':['Dispatching','Cancelled'],'Dispatching':['Delivered'],'Delivered':['Recovered']};
export function advance(state,orderId,next,now=Date.now()){
 const o=state.orders.find(x=>x.id===orderId);if(!o||!transitions[o.status]?.includes(next))throw Error('Invalid request transition.');
 const p=state.inventory.find(x=>x.id===o.partId);
 if(next==='Reserved'){if(!p||p.qty<o.qty)throw Error('Insufficient current stock.');p.qty-=o.qty;p.updated=now;}
 if(next==='Cancelled'&&p){p.qty+=o.qty;p.updated=now;}
 o.status=next;o.timeline.push({status:next,at:now});if(next==='Recovered')o.completed=now;return o;
}
export function createOrder(state,part,query,now=Date.now()){
 if(!part.sufficient)throw Error('Insufficient available stock.');
 const p=state.inventory.find(x=>x.id===part.id);if(!p||p.qty<Number(query.qty))throw Error('Stock changed.');
 const o={id:'PP-'+String(state.next++).padStart(3,'0'),partId:p.id,mpn:p.mpn,name:p.name,supplier:p.supplier,qty:Number(query.qty),zone:query.zone,rate:Number(query.rate)||0,baseline:Number(query.baseline)||24,eta:part.eta,exact:part.exact,verified:false,status:'Awaiting confirmation',created:now,timeline:[{status:'Awaiting confirmation',at:now}]};state.orders.unshift(o);return o;
}
export function impact(o){const saved=Math.max(0,o.baseline-o.eta/60);return {hours:saved,value:Math.round(saved*o.rate)}}

// Duplicate SKU/spec rows must be updated, not silently added to free stock.
export const stockKey=p=>[p.supplier,norm(p.mpn),String(p.spec??'').toLowerCase().replace(/×/g,'x').replace(/\s+/g,'').replace(/[–—]/g,'-')].join('|');
export function mergeInventory(state,rows){
 const keys=new Set(state.inventory.map(stockKey)), added=[], duplicates=[];
 for(const p of rows){const key=stockKey(p);if(keys.has(key)){duplicates.push(p);continue}keys.add(key);added.push(p)}
 state.inventory.push(...added);return {added,duplicates};
}
export function stockIsCommitted(state,id){
 return state.orders.some(o=>o.partId===id&&['Reserved','Dispatching','Delivered'].includes(o.status))||
  (state.plans||[]).some(plan=>!['Aborted','Recovered'].includes(plan.status)&&plan.legs.some(l=>['Held','In transit','Delivered'].includes(l.status)&&l.items.some(i=>i.id===id)));
}
export function storeListing(state,row,id=null){
 const p=id?state.inventory.find(p=>p.id===id):null;
 if(id&&!p)throw Error('Listing no longer exists.');
 if(p&&stockIsCommitted(state,p.id))throw Error('Stock is held in an active recovery. Release or complete it before editing.');
 if(state.inventory.some(x=>x.id!==id&&stockKey(x)===stockKey(row)))throw Error('A listing for this supplier, code and spec already exists. Update it instead.');
 if(p)Object.assign(p,row);else state.inventory.unshift({...row,id:'manual-'+globalThis.crypto.randomUUID()});
}
