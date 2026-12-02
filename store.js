/* 考勤数据中心（连接 Supabase 线上数据库）。员工端(index.html)和后台(hr.html)共用。
   做法：登录后把"我有权限看的数据"一次读进内存，之后的计算（迟到、加班、出勤率…）都在内存里完成；
   所有修改都交给数据库，由数据库再检查一次权限。 */
const SUPA_URL='https://afrpwfmjrlarzqbzhsgc.supabase.co';
const SUPA_KEY='sb_publishable_5n2ZFRKNVgk20S2tiAn0rw_qyAH4mHz';
const DB=(()=>{
const sb=supabase.createClient(SUPA_URL,SUPA_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return ymd(d)};
const at=(date,t)=>new Date(date+'T'+t+':00');
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const dow=s=>new Date(s+'T12:00').getDay();
/* 休息日：星期日一定休息；星期六从 cfg.satFrom 这一天起算工作日（没设定 = 星期六休息） */
const isOffDay=d=>{const w=dow(d);return w===0||(w===6&&!(S.cfg.satFrom&&d>=S.cfg.satFrom))};
const prevWork=d=>{let x=addDays(d,-1);while(isOffDay(x))x=addDays(x,-1);return x};
const PRESENT=['正常','迟到','早退','迟到早退','漏打卡','上班中','休息日出勤'];
const stepName={pm:'待主管审批',hr:'待HR审批',ok:'已批准',no:'已拒绝'};
let S={employees:[],shifts:[],schedule:{},records:[],requests:[],claims:[],claimTypes:null,memos:[],memoReads:{},salary:{},stat:{},payslips:[],audit:[],office:null,cfg:{grace:5,otMin:30,otMult:1.5,satFrom:'',annualTiers:[8,12,16],medTiers:[14,18,22],payDivisor:26,deductAbsent:true,deductUnpaid:true,deductLate:false,otMultRest:2,otAuto:true,epfEe:11,epfEr:13,epfErSpecial:[],epfErSpecialPct:19}};
let idx={},meId=null;
const must=({data,error})=>{if(error){const m=error.message||String(error);throw new Error(/duplicate key/.test(m)&&/email/.test(m)?'这个邮箱已经注册过了':/duplicate key/.test(m)&&/emp_no/.test(m)?'这个工号已经有人用了':m)}return data};
const normT=t=>new Date(t).toISOString();

function reindex(){idx={};S.records.forEach(r=>{const k=r.empId+'|'+ymd(new Date(r.t));(idx[k]=idx[k]||[]).push(r)});Object.values(idx).forEach(a=>a.sort((x,y)=>x.t<y.t?-1:1))}
async function fetchAll(make){const out=[];for(let i=0;;i+=1000){const d=must(await make().range(i,i+999));out.push(...d);if(d.length<1000)break}return out}

/* 把线上数据读进内存 */
async function reload(){
  const since=addDays(ymd(new Date()),-100)+'T00:00:00';
  const [pr,co,sh,so,se,pu,rq,au,cl,mm,mr,sp,stt,ps]=await Promise.all([
    sb.from('profiles').select('*').then(must),
    sb.from('compensation').select('*').then(must),
    sb.from('shifts').select('*').order('id').then(must),
    fetchAll(()=>sb.from('schedule_overrides').select('*').order('work_date')),
    sb.from('settings').select('*').then(must),
    fetchAll(()=>sb.from('punches').select('id,emp_id,type,t,method,dist,face,has_photo,source,by_id,note,lat,lng').gte('t',since).order('t')),
    fetchAll(()=>sb.from('requests').select('id,type,emp_id,date,to_date,days,kind,hours,ptype,time,reason,status,history,created_at,attach_count').order('created_at',{ascending:false})),
    sb.from('audit').select('*').order('t',{ascending:false}).limit(300).then(r=>r.error?[]:r.data),
    fetchAll(()=>sb.from('claims').select('id,emp_id,group_name,claim_name,claim_date,receipt_no,receipt_amount,gst_amount,claim_amount,remarks,status,history,created_at,attach_count,paid_month').order('created_at',{ascending:false})),
    fetchAll(()=>sb.from('memos').select('id,title,body,audience_dept,pinned,attach_count,created_by,created_at').order('created_at',{ascending:false})),
    fetchAll(()=>sb.from('memo_reads').select('memo_id,emp_id,read_at')),
    sb.from('salary_profiles').select('*').then(r=>r.error?[]:r.data),
    sb.from('statutory_tables').select('*').then(r=>r.error?[]:r.data),
    fetchAll(()=>sb.from('payslips').select('id,emp_id,month,status,data,net,created_at,published_at').order('month',{ascending:false}))]);
  const rate={};co.forEach(c=>rate[c.emp_id]=+c.rate);
  S.employees=pr.map(p=>({id:p.id,name:p.name,dept:p.dept,role:p.role,managerId:p.manager_id,shiftId:p.shift_id,rate:rate[p.id]||0,email:p.email,active:p.active,avatar:p.avatar||null,clockMode:p.clock_mode||'office',empNo:p.emp_no||'',hireDate:p.hire_date||''}));
  S.shifts=sh.map(s=>({id:s.id,name:s.name,start:s.start_time,end:s.end_time,color:s.color}));
  S.schedule={};so.forEach(o=>{(S.schedule[o.emp_id]=S.schedule[o.emp_id]||{})[o.work_date]=o.code});
  const st={};se.forEach(x=>st[x.key]=x.value);
  S.office=st.office||null;S.cfg=Object.assign({grace:5,otMin:30,otMult:1.5,satFrom:'',annualTiers:[8,12,16],medTiers:[14,18,22],payDivisor:26,deductAbsent:true,deductUnpaid:true,deductLate:false,otMultRest:2,otAuto:true,epfEe:11,epfEr:13,epfErSpecial:[],epfErSpecialPct:19},st.cfg||{});if(!Array.isArray(S.cfg.annualTiers)||S.cfg.annualTiers.length<3)S.cfg.annualTiers=[8,12,16];if(!Array.isArray(S.cfg.medTiers)||S.cfg.medTiers.length<3)S.cfg.medTiers=[14,18,22];
  S.records=pu.map(r=>({id:r.id,empId:r.emp_id,type:r.type,t:normT(r.t),method:r.method,dist:r.dist,face:r.face,hasPhoto:r.has_photo,lat:r.lat==null?null:+r.lat,lng:r.lng==null?null:+r.lng,source:r.source,byId:r.by_id,note:r.note}));
  S.requests=rq.map(q=>({id:q.id,type:q.type,empId:q.emp_id,date:q.date,to:q.to_date||q.date,days:q.days,kind:q.kind,hours:q.hours==null?null:+q.hours,ptype:q.ptype,time:q.time,reason:q.reason,status:q.status,history:q.history||[],created:q.created_at,attachCount:q.attach_count||0}));
  S.audit=au.map(a=>({id:a.id,t:a.t,byId:a.by_id,action:a.action,detail:a.detail}));
  S.claims=cl.map(c=>({id:c.id,empId:c.emp_id,group:c.group_name,name:c.claim_name,date:c.claim_date,receiptNo:c.receipt_no,receipt:+c.receipt_amount,gst:+c.gst_amount,amount:+c.claim_amount,remarks:c.remarks||'',status:c.status,history:c.history||[],created:c.created_at,attachCount:c.attach_count||0,paidMonth:c.paid_month||''}));
  S.memos=mm.map(m=>({id:m.id,title:m.title,body:m.body||'',dept:m.audience_dept||'',pinned:!!m.pinned,attachCount:m.attach_count||0,by:m.created_by,created:m.created_at}));
  S.salary={};sp.forEach(x=>S.salary[x.emp_id]={basic:+x.basic,allowances:x.allowances||[],deductions:x.deductions||[],epfOn:x.epf_on,socsoOn:x.socso_on,eisOn:x.eis_on,pcb:+x.pcb});
  S.stat={};stt.forEach(x=>S.stat[x.kind]={rows:x.rows||[],updated:x.updated_at});
  S.payslips=ps.map(p=>({id:p.id,empId:p.emp_id,month:p.month,status:p.status,data:p.data||{},net:+p.net,created:p.created_at,published:p.published_at}));
  S.memoReads={};mr.forEach(r=>{S.memoReads[r.memo_id+'|'+r.emp_id]=r.read_at});
  S.claimTypes=Array.isArray(st.claim_types)&&st.claim_types.length?st.claim_types:null;
  reindex();
}

/* ---------- 基础查询 ---------- */
const emp=id=>S.employees.find(e=>e.id===id);
const me=()=>emp(meId);
function shiftCode(id,date){const o=S.schedule[id]&&S.schedule[id][date];if(o!==undefined)return o;const e=emp(id);return isOffDay(date)?'OFF':(e?e.shiftId:'OFF')}
function shiftOf(id,date){const c=shiftCode(id,date);return c==='OFF'?null:(S.shifts.find(x=>x.id===c)||null)}

/* 某人某天的考勤结果：迟到、早退、缺勤、加班等规则都在这里 */
function summary(id,date){
  const sh=shiftOf(id,date),recs=idx[id+'|'+date]||[],now=new Date(),today=ymd(now),cfg=S.cfg;
  const b={id,date,sh,recs,flags:[],late:0,early:0,workMin:0,otRaw:0,otOk:0,inT:null,outT:null,status:''};
  const inR=recs.find(r=>r.type==='in'),outR=[...recs].reverse().find(r=>r.type==='out'&&(!inR||r.t>inR.t));
  b.inT=inR?new Date(inR.t):null;b.outT=outR?new Date(outR.t):null;b.inR=inR;b.outR=outR;
  const lv=S.requests.find(q=>q.type==='leave'&&q.empId===id&&q.status==='ok'&&q.date<=date&&date<=q.to);
  if(lv){b.status='请假';b.leave=lv;return b}
  const otReq=S.requests.filter(q=>q.type==='overtime'&&q.empId===id&&q.date===date&&q.status==='ok').reduce((a,q)=>a+q.hours*60,0);
  if(!sh){
    b.status=recs.length?'休息日出勤':'休息';
    if(b.inT&&b.outT){b.workMin=Math.round((b.outT-b.inT)/6e4);b.otRaw=b.workMin;b.otOk=Math.min(b.otRaw,otReq)}
    return b}
  const st=at(date,sh.start),en=at(date,sh.end);
  if(!b.inT){
    if(b.outT){b.status='漏打卡';b.flags.push('缺上班卡')}
    else if(date<today)b.status='缺勤';
    else if(date>today)b.status='未开始';
    else b.status=now<st?'未上班':'未到岗';
    return b}
  b.late=Math.round((b.inT-st)/6e4);if(b.late<=cfg.grace)b.late=0;
  if(b.outT){b.early=Math.round((en-b.outT)/6e4);if(b.early<=cfg.grace)b.early=0;b.workMin=Math.round((b.outT-b.inT)/6e4)}
  else if(date===today)b.workMin=Math.max(0,Math.round((now-b.inT)/6e4));
  if(b.workMin>300)b.workMin-=60;
  if(b.outT){b.otRaw=Math.max(0,Math.round((b.outT-en)/6e4));if(b.otRaw<cfg.otMin)b.otRaw=0}
  b.otOk=Math.min(b.otRaw,otReq);
  if(!b.outT&&date<today){b.status='漏打卡';b.flags.push('缺下班卡')}
  else if(!b.outT)b.status='上班中';
  else b.status=b.late&&b.early?'迟到早退':b.late?'迟到':b.early?'早退':'正常';
  if(recs.some(r=>r.source==='assist'))b.flags.push('主管协助');
  if(recs.some(r=>r.source==='fix'||r.source==='edit'))b.flags.push('已更正');
  return b}

function stats(id,dates){
  const o={due:0,present:0,late:0,lateMin:0,early:0,absent:0,leave:0,miss:0,workMin:0,otRaw:0,otOk:0,rest:0};
  dates.forEach(d=>{const x=summary(id,d);
    if(x.status==='请假')o.leave++;
    if(['休息','未开始','未上班','请假'].includes(x.status)){if(x.status==='休息')o.rest++;}
    else if(x.sh)o.due++;
    if(PRESENT.includes(x.status))o.present++;
    if(x.late){o.late++;o.lateMin+=x.late}
    if(x.early)o.early++;
    if(x.status==='缺勤'||x.status==='未到岗')o.absent++;
    if(x.status==='漏打卡')o.miss++;
    o.workMin+=x.workMin;o.otRaw+=x.otRaw;o.otOk+=x.otOk});
  o.rate=o.due?Math.min(1,o.present/o.due):1;return o}

function nextType(id){const a=idx[id+'|'+ymd(new Date())]||[];return a.length&&a[a.length-1].type==='in'?'out':'in'}
function canDecide(q,m){if(!m)return false;if(q.status==='pm')return m.role==='hr'||(emp(q.empId)&&emp(q.empId).managerId===m.id);if(q.status==='hr')return m.role==='hr';return false}

/* ---------- 修改（都交给数据库，并由数据库再检查权限） ---------- */
async function punch(id,type,o){o=o||{};
  must(await sb.from('punches').insert({emp_id:id,type,method:o.method||'GPS定位',face:!!o.face,photo:o.photo||null,lat:o.lat,lng:o.lng,source:'self'}));
  await reload()}
async function photo(rid){const d=must(await sb.from('punches').select('photo').eq('id',rid).single());return d.photo}
async function addRecord(empId,type,t,byId,reason,source){must(await sb.rpc('add_punch',{p_emp:empId,p_type:type,p_t:t.toISOString(),p_source:source||'edit',p_reason:reason}));await reload()}
async function editRecord(rid,patch,byId,reason){const r=S.records.find(x=>x.id===rid);must(await sb.rpc('edit_punch',{p_id:rid,p_type:patch.type||r.type,p_t:(patch.t||new Date(r.t)).toISOString(),p_reason:reason}));await reload()}
async function deleteRecord(rid,byId,reason){must(await sb.rpc('delete_punch',{p_id:rid,p_reason:reason}));await reload()}
async function addRequest(o){
  const row={type:o.type,emp_id:o.empId,date:o.date,reason:o.reason};
  if(o.type==='leave'){row.to_date=o.to;row.days=o.days;row.kind=o.kind;if(o.attachments&&o.attachments.length)row.attachments=o.attachments}
  if(o.type==='overtime')row.hours=o.hours;
  if(o.type==='fix'){row.ptype=o.ptype;row.time=o.time}
  const d=must(await sb.from('requests').insert(row).select('status').single());await reload();return {status:d.status}}
async function decide(qid,byId,ok,comment){must(await sb.rpc('decide_request',{p_id:qid,p_ok:ok,p_comment:comment||''}));await reload();return true}
async function setShifts(changes){/* changes: [{id,date,code}] */
  const up=[],del=[];
  changes.forEach(({id,date,code})=>{const def=isOffDay(date)?'OFF':emp(id).shiftId;
    S.schedule[id]=S.schedule[id]||{};
    if(code===def){delete S.schedule[id][date];del.push({id,date})}else{S.schedule[id][date]=code;up.push({emp_id:id,work_date:date,code})}});
  if(up.length)must(await sb.from('schedule_overrides').upsert(up));
  for(const d of del)must(await sb.from('schedule_overrides').delete().eq('emp_id',d.id).eq('work_date',d.date))}
const setShift=(id,date,code)=>setShifts([{id,date,code}]);
async function saveShift(s){must(await sb.from('shifts').upsert({id:s.id,name:s.name,start_time:s.start,end_time:s.end,color:s.color}))}
async function addShift(){const id='S'+(S.shifts.length+1);const s={id,name:'新班次',start:'10:00',end:'19:00',color:'#e5484d'};await saveShift(s);S.shifts.push(s)}
async function setOffice(o){must(await sb.from('settings').upsert({key:'office',value:o}));S.office=o}
async function saveCfg(c){const v=Object.assign({},S.cfg,c);must(await sb.from('settings').upsert({key:'cfg',value:v}));S.cfg=v}
async function createUser(o){const uid=must(await sb.rpc('hr_create_user',{p_email:o.email,p_password:o.password,p_name:o.name,p_dept:o.dept,p_role:o.role,p_manager:o.managerId||null,p_shift:o.shiftId||'A',p_rate:o.rate||0}));await reload();return uid}
async function updateUser(id,o){
  must(await sb.from('profiles').update({name:o.name,dept:o.dept,role:o.role,manager_id:o.managerId||null,shift_id:o.shiftId,active:o.active,clock_mode:o.clockMode,emp_no:(o.empNo||'').trim()||null,hire_date:o.hireDate||null}).eq('id',id));
  must(await sb.from('compensation').upsert({emp_id:id,rate:o.rate||0}));await reload()}
/* ---------- 请假：余额、日历、附件 ---------- */
const LEAVE_KINDS=['年假','紧急年假','病假','事假','无薪假'];
const POOL={annual:['年假','紧急年假'],medical:['病假']};
/* 工龄 → 年假、病假天数（马来西亚法定标准：不满2年 / 满2年 / 满5年；天数可在后台「设置」里改） */
function serviceYears(e,onDate){if(!e||!e.hireDate)return null;const h=new Date(e.hireDate+'T12:00'),t=new Date((onDate||ymd(new Date()))+'T12:00');
  let y=t.getFullYear()-h.getFullYear();if(t.getMonth()<h.getMonth()||(t.getMonth()===h.getMonth()&&t.getDate()<h.getDate()))y--;return Math.max(0,y)}
function entitlement(e){const y=serviceYears(e),i=y==null||y<2?0:y<5?1:2;return {years:y,tier:i,annual:+S.cfg.annualTiers[i]||0,medical:+S.cfg.medTiers[i]||0}}
function leaveBalance(id,year){
  const y=String(year||new Date().getFullYear());
  const rs=S.requests.filter(q=>q.type==='leave'&&q.empId===id&&String(q.date).slice(0,4)===y&&q.status!=='no');
  const sum=(kinds,st)=>rs.filter(q=>kinds.includes(q.kind)&&st.includes(q.status)).reduce((a,q)=>a+(q.days||0),0);
  const mk=(kinds,total)=>{const used=sum(kinds,['ok']),pending=sum(kinds,['pm','hr']);return {total,used,pending,left:total-used-pending}};
  const other={};rs.filter(q=>![...POOL.annual,...POOL.medical].includes(q.kind)&&q.status==='ok').forEach(q=>other[q.kind]=(other[q.kind]||0)+(q.days||0));
  const en=entitlement(emp(id));return {annual:mk(POOL.annual,en.annual),medical:mk(POOL.medical,en.medical),other,years:en.years,tier:en.tier}}
async function leaveCalendar(from,to){const d=must(await sb.rpc('leave_calendar',{p_from:from,p_to:to}));
  return d.map(r=>({empId:r.emp_id,name:r.name,dept:r.dept,empNo:r.emp_no||'',kind:r.kind,date:r.date,to:r.to_date,days:r.days,status:r.status}))}
async function attachments(rid){const d=must(await sb.from('requests').select('attachments').eq('id',rid).single());return d.attachments||[]}
/* 附件照片：按比例缩小到长边 1000 像素，变成较小的图片再上传 */
function compressImage(file,maxSide,q){maxSide=maxSide||1000;q=q||.7;return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const s=Math.min(1,maxSide/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',q))};
  img.onerror=()=>no(new Error('图片打不开'));img.src=url})}
/* ---------- 工资单：计算 ---------- */
const r2=n=>Math.round((+n||0)*100)/100;
/* 在缴费表里查：工资落在哪一档，返回员工和公司各缴多少；表里没有就返回 null */
function statLookup(kind,wage){const t=S.stat[kind];if(!t||!t.rows||!t.rows.length)return {missing:true};
  const w=r2(wage);const row=t.rows.find(x=>w>=+x.from&&(x.to==null||x.to===''||w<=+x.to));
  return row?{employee:+row.employee||0,employer:+row.employer||0}:{outOfRange:true}}
function monthDays(month){const [y,m]=month.split('-').map(Number),last=month+'-'+pad(new Date(y,m,0).getDate()),today=ymd(new Date()),end=last>today?today:last,out=[];for(let d=month+'-01';d<=end;d=addDays(d,1))out.push(d);return out}
/* 算某个人某个月的工资单（草稿）。所有数字之后 HR 都可以手改。 */
function calcPayslip(empId,month){
  const e=emp(empId),sp=S.salary[empId]||{basic:0,allowances:[],deductions:[],epfOn:true,socsoOn:true,eisOn:true,pcb:0},cfg=S.cfg,div=+cfg.payDivisor||26;
  const days=monthDays(month),daily=sp.basic/div,hourly=(e&&e.rate>0)?e.rate:sp.basic/(div*8);
  let absent=0,unpaid=0,lateMin=0,otN=0,otR=0;
  days.forEach(d=>{const s=summary(empId,d);if(s.status==='缺勤')absent++;if(s.status==='请假'&&s.leave&&['无薪假','无薪缺席'].includes(s.leave.kind))unpaid++;if(s.late)lateMin+=s.late;
    const ot=cfg.otAuto===false?s.otOk:s.otRaw;if(ot){if(s.status==='休息日出勤')otR+=ot;else otN+=ot}});
  const notes=[],earn=[],ded=[],employer=[];
  if(!(sp.basic>0))notes.push('还没有设定基本月薪');
  earn.push({k:'basic',name:'基本薪水',amount:r2(sp.basic)});
  (sp.allowances||[]).forEach(a=>{if(+a.amount)earn.push({k:'allow',name:a.name||'津贴',amount:r2(a.amount)})});
  const otPay=r2(otN/60*hourly*(+cfg.otMult||1.5)+otR/60*hourly*(+cfg.otMultRest||2));
  if(otPay>0)earn.push({k:'ot',name:'加班费',amount:otPay,note:`${(otN/60).toFixed(1)} 小时 × ${cfg.otMult} 倍${otR?` + 休息日 ${(otR/60).toFixed(1)} 小时 × ${cfg.otMultRest} 倍`:''}`});
  const dAbs=cfg.deductAbsent?r2(absent*daily):0,dUnp=cfg.deductUnpaid?r2(unpaid*daily):0,dLate=cfg.deductLate?r2(lateMin*(daily/8/60)):0;
  if(dAbs>0)ded.push({k:'absent',name:'缺勤扣款',amount:dAbs,note:`${absent} 天`});
  if(dUnp>0)ded.push({k:'unpaid',name:'无薪假扣款',amount:dUnp,note:`${unpaid} 天`});
  if(dLate>0)ded.push({k:'late',name:'迟到扣款',amount:dLate,note:`${lateMin} 分钟`});
  const wage=r2(sp.basic+(sp.allowances||[]).reduce((a,x)=>a+(+x.amount||0),0)+otPay-dAbs-dUnp-dLate);
  [['epf','EPF',sp.epfOn],['socso','SOCSO',sp.socsoOn],['eis','EIS',sp.eisOn]].forEach(([k,name,on])=>{if(!on)return;
    if(k==='epf'){const erPct=(cfg.epfErSpecial||[]).includes(empId)?+cfg.epfErSpecialPct||0:+cfg.epfEr;const up=p=>Math.ceil(Math.round(wage*p)/100-1e-9);
      const ee=up(+cfg.epfEe),er=up(erPct);if(ee>0)ded.push({k,name:'EPF（员工）',amount:ee,note:`${cfg.epfEe}% × RM ${wage.toFixed(2)}，进位到整数`});if(er>0)employer.push({k,name:'EPF（公司缴纳）',amount:er,note:`${erPct}%`});return}
    const x=statLookup(k,wage);
    if(x.missing){notes.push(`还没有上传 ${name} 缴费表，${name} 暂时没有扣`);return}
    if(x.outOfRange){notes.push(`工资 RM ${wage.toFixed(2)} 超出 ${name} 缴费表的范围，请手动填写 ${name}`);return}
    if(x.employee)ded.push({k,name:`${name}（员工）`,amount:r2(x.employee)});if(x.employer)employer.push({k,name:`${name}（公司缴纳）`,amount:r2(x.employer)})});
  if(+sp.pcb)ded.push({k:'pcb',name:'PCB（所得税）',amount:r2(sp.pcb)});
  (sp.deductions||[]).forEach(d=>{if(+d.amount)ded.push({k:'other',name:d.name||'其他扣款',amount:r2(d.amount)})});
  const cl=S.claims.filter(c=>c.empId===empId&&c.status==='ok'&&!c.paidMonth);
  if(cl.length)earn.push({k:'claim',name:'报销',amount:r2(cl.reduce((a,c)=>a+c.amount,0)),note:cl.map(c=>`${c.group}-${c.name} RM${c.amount.toFixed(2)}`).join('；')});
  const data={month,name:e?e.name:'',empNo:e?e.empNo:'',dept:e?e.dept:'',earn,ded,employer,claimIds:cl.map(c=>c.id),wage,notes,stats:{absent,unpaid,lateMin,otNormalMin:otN,otRestMin:otR}};
  return {data,net:netOf(data)}}
const netOf=d=>r2(d.earn.reduce((a,x)=>a+(+x.amount||0),0)-d.ded.reduce((a,x)=>a+(+x.amount||0),0));
/* 为所有设定了月薪的在职员工生成这个月的草稿；已发布的不动 */
async function generatePayslips(month){let made=0,skipped=0;
  for(const e of S.employees.filter(x=>x.active)){const sp=S.salary[e.id];if(!sp||!(sp.basic>0)){skipped++;continue}
    const ex=S.payslips.find(p=>p.empId===e.id&&p.month===month);if(ex&&ex.status==='published'){skipped++;continue}
    const c=calcPayslip(e.id,month);
    must(await sb.from('payslips').upsert({emp_id:e.id,month,status:'draft',data:c.data,net:c.net},{onConflict:'emp_id,month'}));made++}
  await reload();return {made,skipped}}
async function savePayslipDraft(id,data){const net=netOf(data);const r=must(await sb.from('payslips').update({data,net}).eq('id',id).select('id'));if(!r||!r.length)throw new Error('这份工资单已经发布，不能再修改');await reload()}
async function deletePayslip(id){must(await sb.from('payslips').delete().eq('id',id));await reload()}
async function publishPayslips(month){const n=must(await sb.rpc('publish_payslips',{p_month:month}));await reload();return n}
async function saveSalary(empId,o){must(await sb.from('salary_profiles').upsert({emp_id:empId,basic:o.basic||0,allowances:o.allowances||[],deductions:o.deductions||[],epf_on:!!o.epfOn,socso_on:!!o.socsoOn,eis_on:!!o.eisOn,pcb:o.pcb||0,updated_at:new Date().toISOString()}));await reload()}
async function saveStatTable(kind,rows){must(await sb.from('statutory_tables').upsert({kind,rows,updated_at:new Date().toISOString(),updated_by:meId}));await reload()}

/* ---------- HR 通告 ---------- */
const memoSorted=()=>S.memos.slice().sort((a,b)=>(b.pinned-a.pinned)||(a.created<b.created?1:-1));
const memoIsRead=(id,empId)=>!!S.memoReads[id+'|'+empId];
const unreadMemos=empId=>S.memos.filter(m=>!memoIsRead(m.id,empId));
async function markMemoRead(id){const me_=meId;if(!me_||memoIsRead(id,me_))return;S.memoReads[id+'|'+me_]=new Date().toISOString();
  const r=await sb.from('memo_reads').upsert({memo_id:id,emp_id:me_},{onConflict:'memo_id,emp_id',ignoreDuplicates:true});if(r.error)delete S.memoReads[id+'|'+me_]}
async function addMemo(o){must(await sb.from('memos').insert({title:o.title,body:o.body||'',audience_dept:o.dept||null,pinned:!!o.pinned,attachments:o.attachments&&o.attachments.length?o.attachments:[]}));await reload()}
async function deleteMemo(id){must(await sb.from('memos').delete().eq('id',id));await reload()}
async function memoAttachments(id){const d=must(await sb.from('memos').select('attachments').eq('id',id).single());return d.attachments||[]}
/* 这条通告应该发给哪些在职员工（HR 看「谁还没读」用） */
const memoAudience=m=>S.employees.filter(e=>e.active&&(!m.dept||e.dept===m.dept));

/* ---------- 报销 ---------- */
const DEFAULT_CLAIM_TYPES=[{group:'交通费',names:['油费','停车费','过路费','公共交通','其他']},{group:'招待费',names:['客户招待','员工聚餐','其他']},{group:'医药费',names:['门诊','药费','其他']},{group:'办公费用',names:['文具','电话/网络','其他']},{group:'差旅费',names:['住宿','机票/车票','津贴','其他']},{group:'其他费用',names:['其他']}];
const claimTypes=()=>S.claimTypes||DEFAULT_CLAIM_TYPES;
async function saveClaimTypes(arr){must(await sb.from('settings').upsert({key:'claim_types',value:arr}));S.claimTypes=arr}
async function addClaim(o){const row={emp_id:o.empId,group_name:o.group,claim_name:o.name,claim_date:o.date,receipt_no:o.receiptNo,receipt_amount:o.receipt,gst_amount:o.gst||0,claim_amount:o.amount,remarks:o.remarks||''};
  if(o.attachments&&o.attachments.length)row.attachments=o.attachments;
  const r=await sb.from('claims').insert(row).select('status').single();
  if(r.error){const m=r.error.message||'';throw new Error(/claims_no_duplicate/.test(m)?'这张收据已经报销过了（同一个收据号码和金额）':/claims_check|claim_amount/.test(m)&&/check/.test(m)?'可报销金额不能超过收据金额加税额':m)}
  await reload();return {status:r.data.status}}
async function claimAttachments(id){const d=must(await sb.from('claims').select('attachments').eq('id',id).single());return d.attachments||[]}
async function decideClaims(ids,ok,comment){let n=0,err=null;for(const id of ids){const r=await sb.rpc('decide_claim',{p_id:id,p_ok:ok,p_comment:comment||''});if(r.error){err=r.error.message}else n++}
  await reload();if(err&&!n)throw new Error(err);return n}
/* 批量审批：一张张处理，最后只刷新一次；返回成功处理了几张 */
async function decideMany(ids,ok,comment){let n=0,err=null;for(const id of ids){const r=await sb.rpc('decide_request',{p_id:id,p_ok:ok,p_comment:comment||''});if(r.error){err=r.error.message}else n++}
  await reload();if(err&&!n)throw new Error(err);return n}
async function setAvatar(id,dataUrl){must(await sb.rpc('set_avatar',{p_user:id,p_avatar:dataUrl}));await reload()}
/* 把选好的照片裁成正方形、缩到 160 像素，变成很小的图片再保存 */
function resizeImage(file,size){size=size||160;return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=size;const s=Math.min(img.width,img.height);
    c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,size,size);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.82))};
  img.onerror=()=>no(new Error('图片打不开'));img.src=url})}
async function setClockMode(id,m){must(await sb.from('profiles').update({clock_mode:m}).eq('id',id));await reload()}
/* 这次打卡需不需要在公司范围内：true = 不限位置 */
const freePunch=(e,type)=>{const m=e&&e.clockMode;return m==='anywhere'||(m==='out_anywhere'&&type==='out')};
async function setPassword(id,pw){must(await sb.rpc('hr_set_password',{p_user:id,p_password:pw}))}
async function changeMyPassword(pw){const r=await sb.auth.updateUser({password:pw});if(r.error)throw new Error(r.error.message)}

/* ---------- 登录 ---------- */
const CSS=`#loginBox{position:fixed;inset:0;background:linear-gradient(180deg,#2f8cf0,#6bb6ff 60%,#f4f7fb);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",Segoe UI,Roboto,sans-serif}
#loginBox form{background:#fff;border-radius:20px;padding:26px 22px;width:min(380px,100%);box-shadow:0 20px 50px #0003;display:grid;gap:12px;color:#1d2433}
#loginBox .bn{text-align:center;font-weight:700;font-size:15px;letter-spacing:.6px;color:#2f8cf0}#loginBox h2{margin:0;font-size:22px}#loginBox p{margin:0;color:#7b8496;font-size:13px}
#loginBox label{display:grid;gap:4px;font-size:13px;color:#7b8496}
#loginBox input{font:inherit;font-size:16px;padding:12px;border:1px solid #d8dfeb;border-radius:10px;color:#1d2433}
#loginBox button{border:0;border-radius:12px;padding:13px;font-size:16px;font-weight:600;color:#fff;background:#2f8cf0;cursor:pointer}
#loginBox .lk{background:none;color:#2f8cf0;font-size:13px;font-weight:400;padding:2px}
#loginBox .er{color:#e5484d;font-size:13px;min-height:1em}`;
function loginScreen(setup){return new Promise(resolve=>{
  const box=document.createElement('div');box.id='loginBox';
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  let mode=setup?'setup':'login';
  const draw=()=>{box.innerHTML=`<form id="lf"><div class="bn">JW Attendance Record</div><h2>${mode==='setup'?'首次设置：创建管理员':'考勤系统登录'}</h2>
   <p>${mode==='setup'?'这是第一次使用。请输入设置码，并创建你自己的管理员（HR）账号。':'请用公司给你的邮箱和密码登录。'}</p>
   ${mode==='setup'?'<label>设置码<input id="lCode" autocomplete="off"></label><label>你的名字<input id="lName"></label>':''}
   <label>邮箱<input id="lMail" type="email" autocomplete="username" inputmode="email"></label>
   <label>密码${mode==='setup'?'（至少 8 位）':''}<input id="lPw" type="password" autocomplete="${mode==='setup'?'new-password':'current-password'}"></label>
   <div class="er" id="lErr"></div><button id="lGo" type="submit">${mode==='setup'?'创建并登录':'登录'}</button>
   ${setup?`<button type="button" class="lk" id="lSw">${mode==='setup'?'已经有账号？去登录':'第一次使用？去设置'}</button>`:''}<button type="button" class="lk" id="lLang">🌐 ${I18N.label()}</button></form>`;
   box.querySelector('#lLang').onclick=()=>I18N.toggle();
   const err=m=>box.querySelector('#lErr').textContent=m;
   if(setup)box.querySelector('#lSw').onclick=()=>{mode=mode==='setup'?'login':'setup';draw()};
   box.querySelector('#lf').onsubmit=async e=>{e.preventDefault();const go=box.querySelector('#lGo');go.disabled=true;err('');
     try{const em=box.querySelector('#lMail').value.trim(),pw=box.querySelector('#lPw').value;
       if(mode==='setup'){must(await sb.rpc('bootstrap_admin',{p_code:box.querySelector('#lCode').value.trim(),p_email:em,p_password:pw,p_name:box.querySelector('#lName').value.trim()||'管理员'}))}
       const r=await sb.auth.signInWithPassword({email:em,password:pw});if(r.error)throw new Error(r.error.message==='Invalid login credentials'?'邮箱或密码不对':r.error.message);
       box.remove();resolve(r.data.session)}catch(x){err(x.message);go.disabled=false}}};
  draw();document.body.appendChild(box)})}

/* 启动：没登录就先登录，登录后读入数据，再交给页面 */
async function boot(start){
  try{
    let {data:{session}}=await sb.auth.getSession();
    if(!session){let setup=false;try{const r=await sb.rpc('needs_setup');setup=r.data===true}catch(e){}
      session=await loginScreen(setup)}
    meId=session.user.id;
    await reload();
    if(!me()){await sb.auth.signOut();document.body.innerHTML='<p style="padding:30px;font-family:sans-serif">这个账号还没有开通权限，请联系 HR。 <a href="">重新登录</a></p>';return}
    await start(me());
  }catch(e){document.body.insertAdjacentHTML('afterbegin',`<p style="padding:20px;color:#e5484d;font-family:sans-serif">连接失败：${String(e.message).replace(/</g,'&lt;')} <a href="">重试</a></p>`)}}
async function logout(){await sb.auth.signOut();location.reload()}

return {boot,logout,reload,me,emp,isOffDay,employees:()=>S.employees.filter(e=>e.active),allEmployees:()=>S.employees,shifts:()=>S.shifts,S:()=>S,
  shiftOf,shiftCode,summary,stats,nextType,punch,photo,addRecord,editRecord,deleteRecord,addRequest,decide,canDecide,stepName,
  setShift,setShifts,saveShift,addShift,setOffice,saveCfg,createUser,updateUser,setPassword,changeMyPassword,setClockMode,freePunch,setAvatar,resizeImage,compressImage,decideMany,memos:memoSorted,memoIsRead,unreadMemos,markMemoRead,addMemo,deleteMemo,memoAttachments,memoAudience,claims:()=>S.claims,salary:()=>S.salary,statTables:()=>S.stat,payslips:()=>S.payslips,statLookup,calcPayslip,netOf,generatePayslips,savePayslipDraft,deletePayslip,publishPayslips,saveSalary,saveStatTable,claimTypes,saveClaimTypes,addClaim,claimAttachments,decideClaims,serviceYears,entitlement,leaveBalance,leaveCalendar,attachments,LEAVE_KINDS,
  records:()=>S.records,requests:()=>S.requests,cfg:()=>S.cfg,office:()=>S.office,PRESENT,
  util:{pad,ymd,addDays,at,hm,dow,prevWork}}})();
