// PartPulse Recovery Optimizer: original deterministic, bounded subset enumeration.
// Demonstration model: concurrent independent supplier journeys, zone ETA and flat pickup cost.
import {norm, freshness, eta, distance, suppliers, zones} from './engine.mjs';
export const caseBook=[
 {id:'deadline',label:'Deadline rescue',description:'10 identical conveyor bearings; no nearby single supplier can deliver all 10 within 30 minutes.',text:'6205-2RS',spec:'25 × 52 × 15 mm • rubber seals',zone:zones[0],qty:10,rate:15000,baseline:24,deadline:30},
 {id:'capacity',label:'Network capacity rescue',description:'20 bearings; no individual supplier has 20 fresh units.',text:'6205-2RS',spec:'25 × 52 × 15 mm • rubber seals',zone:zones[0],qty:20,rate:15000,baseline:24,deadline:45},
 {id:'shortfall',label:'Shortage escalation',description:'30 bearings exceed the verified fresh network stock. Unsafe alternatives must stay excluded.',text:'6205-2RS',spec:'25 × 52 × 15 mm • rubber seals',zone:zones[0],qty:30,rate:15000,baseline:24,deadline:45},
];
const specKey=x=>String(x??'').toLowerCase().replace(/×/g,'x').replace(/\s+/g,'').replace(/[–—]/g,'-');
const currency=x=>Math.round(x*100)/100;
const safeInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validateIncident(q){
 if(!String(q?.text??'').trim()||!specKey(q.spec)||!zones.includes(q.zone))throw Error('Enter an exact part number, required specification and valid factory zone.');
 if(!safeInt(q.qty,1,10000)||!safeInt(q.deadline,1,1440)||!Number.isFinite(q.rate)||q.rate<0||q.rate>1e8||!Number.isFinite(q.baseline)||q.baseline<=0||q.baseline>1000)throw Error('Enter valid quantity, deadline, downtime rate and baseline.');
}
function getCandidates(q,inventory,now,excluded){
 const rows=[], blocked=[], seen=new Set();
 for(const p of inventory){
  const s=suppliers.find(x=>x.id===p.supplier), exact=norm(p.mpn)===norm(q.text);
  if(!exact)continue;
  let reason='';
  if(seen.has(p.id))reason='Duplicate listing ID';
  else if(excluded.includes(p.supplier))reason='Supplier declined / excluded';
  else if(!s?.verified)reason='Supplier not verified in demo';
  else if(p.condition!=='New')reason='Condition not confirmed new';
  else if(!safeInt(p.qty,1,1000000))reason='No valid free stock';
  else if(!Number.isFinite(p.price)||p.price<=0)reason='Price not confirmed';
  else if(!Number.isFinite(p.updated)||p.updated>now+60000||freshness(p,now)!=='Fresh')reason='Needs fresh stock confirmation';
  else if(specKey(p.spec)!==specKey(q.spec))reason='Required specification does not match';
  seen.add(p.id);
  if(reason){blocked.push({id:p.id,supplier:p.supplier,name:s?.name??'Unknown',qty:p.qty,reason});continue}
  const travel=eta(p,q.zone,now),km=distance(q.zone,s.zone);
  rows.push({...p,eta:travel,km,pickup:100+15*km,supplierInfo:s});
 }
 return {rows,blocked};
}
export function optimizeRecovery(q,inventory,{now=Date.now(),excluded=[]}={}){
 validateIncident(q);
 const {rows,blocked}=getCandidates(q,inventory,now,excluded);
 const groups=suppliers.map(s=>({id:s.id,name:s.name,lots:rows.filter(p=>p.supplier===s.id).sort((a,b)=>a.price-b.price||a.id.localeCompare(b.id))})).filter(g=>g.lots.length);
 groups.forEach(g=>{g.capacity=g.lots.reduce((n,p)=>n+p.qty,0);g.eta=g.lots[0].eta;g.pickup=g.lots[0].pickup});
 const eligibleUnits=groups.reduce((n,g)=>n+g.capacity,0),deadlineUnits=groups.filter(g=>g.eta<=q.deadline).reduce((n,g)=>n+g.capacity,0),plans=[];
 // The six-supplier pilot enumerates every nonempty supplier subset. For each,
 // pay fixed pickup per supplier; allocate one unit per selected supplier, then
 // greedily take cheapest remaining lots. Max concurrent ETA is independent of quantity.
 for(let mask=1;mask<(1<<groups.length);mask++){
  const chosen=groups.filter((g,i)=>mask&(1<<i));
  if(chosen.length>q.qty||chosen.reduce((n,g)=>n+g.capacity,0)<q.qty)continue;
  const lots=chosen.flatMap(g=>g.lots).sort((a,b)=>a.price-b.price||a.id.localeCompare(b.id)), counts=new Map();
  for(const g of chosen){counts.set(g.lots[0].id,1)}
  let left=q.qty-chosen.length;
  for(const p of lots){const already=counts.get(p.id)||0, take=Math.min(left,p.qty-already);if(take>0)counts.set(p.id,already+take);left-=take;if(!left)break}
  if(left)continue;
  const legs=chosen.map(g=>({supplier:g.id,name:g.name,eta:g.eta,pickup:g.pickup,items:g.lots.filter(p=>counts.has(p.id)).map(p=>({id:p.id,mpn:p.mpn,spec:p.spec,qty:counts.get(p.id),price:p.price}))})).map(g=>({...g,qty:g.items.reduce((n,i)=>n+i.qty,0),partsCost:currency(g.items.reduce((n,i)=>n+i.qty*i.price,0))}));
  const arrival=Math.max(...legs.map(l=>l.eta)),partsCost=currency(legs.reduce((n,l)=>n+l.partsCost,0)),transport=legs.reduce((n,l)=>n+l.pickup,0),downtime=currency(q.rate*arrival/60);
  plans.push({key:chosen.map(g=>g.id).join('+'),legs,qty:q.qty,eta:arrival,partsCost,transport,downtime,total:currency(partsCost+transport+downtime),onTime:arrival<=q.deadline});
 }
 plans.sort((a,b)=>a.total-b.total||a.eta-b.eta||a.legs.length-b.legs.length||a.key.localeCompare(b.key));
 const onTime=plans.filter(p=>p.onTime), best=onTime[0]??null, fastest=onTime.slice().sort((a,b)=>a.eta-b.eta||a.total-b.total)[0]??null;
 const single=plans.find(p=>p.legs.length===1)??null, late=plans.filter(p=>!p.onTime).sort((a,b)=>a.eta-b.eta||a.total-b.total)[0]??null;
 return {best,fastest,single,late,alternatives:onTime.filter(p=>p.key!==best?.key).slice(0,4),eligibleUnits,deadlineUnits,blocked,groups,combinations:Math.pow(2,groups.length)-1,feasible:plans.length,onTimeCount:onTime.length};
}
const log=(plan,event,now,detail='')=>plan.events.push({event,at:now,detail});
export function createRecoveryPlan(state,q,key,{now=Date.now(),excluded=[]}={}){
 const result=optimizeRecovery(q,state.inventory,{now,excluded});
 const p=[result.best,result.fastest,...result.alternatives].find(p=>p?.key===key);
 if(!p||!p.onTime)throw Error('The plan is no longer feasible. Recalculate.');
 state.plans??=[];
 const plan={...p,id:'RP-'+String(state.next++).padStart(3,'0'),query:{...q},excluded:[...excluded],status:'Awaiting confirmation',created:now,events:[],legs:p.legs.map(l=>({...l,status:'Pending'}))};
 log(plan,'Recovery plan opened',now,'Full allocation '+p.qty+' units; estimated arrival '+p.eta+' min');
 state.plans.unshift(plan);return plan;
}
function findPlan(state,id){const p=state.plans?.find(x=>x.id===id);if(!p)throw Error('Recovery plan not found.');return p}
function checkLeg(state,plan,leg,now){
 // Revalidate current free stock, code, specs, price, supplier, condition and freshness.
 const {rows}=getCandidates(plan.query,state.inventory,now,plan.excluded);
 const items=leg.items.map(i=>{const p=rows.find(p=>p.id===i.id);
 if(!p||p.supplier!==leg.supplier||p.qty<i.qty||p.price!==i.price)throw Error('Stock, price or eligibility changed. Decline and replan.');
 return {p:state.inventory.find(x=>x.id===i.id),qty:i.qty}});
 return items;
}
export function confirmLeg(state,id,supplierId,verified,now=Date.now()){
 const plan=findPlan(state,id),leg=plan.legs.find(l=>l.supplier===supplierId);
 if(plan.status!=='Awaiting confirmation'||leg?.status!=='Pending'||verified!==true)throw Error('Physical stock and technical verification required before hold.');
 const items=checkLeg(state,plan,leg,now); // validate every item before decrementing any.
 for(const {p,qty} of items){p.qty-=qty;p.updated=now}
 leg.status='Held';log(plan,'Confirmed and held',now,leg.name+' · '+leg.qty+' units');
 if(plan.legs.every(l=>l.status==='Held')){plan.status='Fully reserved';log(plan,'All quantities reserved',now,'Dispatch gate unlocked')}
 return plan;
}
export function abortPlan(state,id,supplierId=null,now=Date.now()){
 const plan=findPlan(state,id);
 if(!['Awaiting confirmation','Fully reserved'].includes(plan.status))throw Error('Cannot roll back after dispatch.');
 if(supplierId&&!plan.legs.some(l=>l.supplier===supplierId))throw Error('Supplier not in plan.');
 // Verify all held lots exist before releasing any.
 const releases=plan.legs.filter(l=>l.status==='Held').flatMap(l=>l.items.map(i=>({p:state.inventory.find(x=>x.id===i.id),qty:i.qty})));
 if(releases.some(x=>!x.p))throw Error('A held lot is missing. Manual reconciliation required.');
 for(const {p,qty} of releases){p.qty+=qty;p.updated=now}
 for(const l of plan.legs)l.status=l.supplier===supplierId?'Declined':'Released';
 if(supplierId&&!plan.excluded.includes(supplierId))plan.excluded.push(supplierId);
 plan.status='Aborted';log(plan,supplierId?'Supplier declined; all holds released':'Plan cancelled; all holds released',now,supplierId??'');
 return plan;
}
export function dispatchPlan(state,id,now=Date.now()){
 const p=findPlan(state,id);if(p.status!=='Fully reserved'||!p.legs.every(l=>l.status==='Held'))throw Error('All required units must be confirmed and held before dispatch.');
 p.status='Dispatching';for(const l of p.legs)l.status='In transit';log(p,'Parallel pickups dispatched',now);return p;
}
export function deliverLeg(state,id,supplierId,now=Date.now()){
 const p=findPlan(state,id), l=p.legs.find(l=>l.supplier===supplierId);
 if(p.status!=='Dispatching'||l?.status!=='In transit')throw Error('Leg must be in transit before delivery.');
 l.status='Delivered';log(p,'Delivery recorded',now,l.name+' · '+l.qty+' units');
 if(p.legs.every(l=>l.status==='Delivered')){p.status='All delivered';log(p,'Full quantity delivered',now,'Buyer can verify production recovery')}
 return p;
}
export function recoverPlan(state,id,verified,now=Date.now()){
 const p=findPlan(state,id);if(p.status!=='All delivered'||!p.legs.every(l=>l.status==='Delivered')||verified!==true)throw Error('Wait for every delivery and verify line restoration.');
 p.status='Recovered';p.completed=now;log(p,'Line recovery confirmed (demo)',now);return p;
}
export function planImpact(p){const hours=Math.max(0,p.query.baseline-p.eta/60);return {hours,value:Math.round(hours*p.query.rate),elapsedSeconds:p.completed?Math.max(0,Math.round((p.completed-p.created)/1000)):null}}
