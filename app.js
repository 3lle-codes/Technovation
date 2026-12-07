(()=>{'use strict';
/* ===== RESOURCE AND LESSON DATA (separate from the UI) ===== */
const RES=[
{id:'rights',s:'legal',org:'Immigrant Legal Resource Center (ILRC)',t:'Know your rights',d:'Educational guides on rights in encounters with immigration enforcement. Many are available in several languages — use the originals, not translations by Imminent.',u:'https://www.ilrc.org/community-resources/know-your-rights'},
{id:'red',s:'legal',org:'Immigrant Legal Resource Center (ILRC)',t:'Red Cards',d:'Printable cards summarizing rights, published in multiple languages. Preparedness materials for families are also listed there.',u:'https://www.ilrc.org/redcards'},
{id:'dir',s:'legal',org:'Immigration Advocates Network',t:'Legal Services Directory',d:'National directory of nonprofit immigration legal help. Search by state and county, then filter by the type of help you need.',u:'https://www.immigrationadvocates.org/legaldirectory/'},
{id:'doj',s:'legal',org:'U.S. Department of Justice (EOIR)',t:'Recognized organizations & accredited representatives',d:'Official rosters. Check whether a representative is recognized before paying for immigration help.',u:'https://www.justice.gov/eoir/recognition-accreditation-roster-reports'},
{id:'scam',s:'legal',org:'USCIS',t:'Avoid scams',d:'Official guidance on immigration scams and how to report them.',u:'https://www.uscis.gov/avoid-scams'},
{id:'jobs',s:'jobs',org:'CareerOneStop (U.S. Department of Labor)',t:'Jobs, training & American Job Centers',d:'Search careers and training, and use "Find Local Help" to locate an American Job Center. Imminent does not host job listings.',u:'https://www.careeronestop.org/'},
{id:'eng',s:'jobs',org:'USAHello',t:'Free English learning',d:'Nonprofit guide to learning English online and finding classes.',u:'https://usahello.org/education/learn-english-language/'}];
const LV=['A1','A2','B1','B2','C1','C2'];
// [title, phrase, question, choices, answerIndex, why, vocab, explanation]
const LS={'Everyday life':[
['At the store','Excuse me, how much is this?','You want the price. What do you say?',['How much is this?','Where is my résumé?','What time is the interview?'],0,'"How much" asks about price.','price: cost · excuse me: polite opener','Start with "Excuse me" to get attention politely.'],
['Taking the bus','Could you tell me which bus goes downtown?','Which is a polite way to ask for directions?',['Which bus goes downtown?','Could you tell me which bus goes downtown?','Bus downtown now.'],1,'"Could you tell me…" is polite and natural.','downtown: city center · route: bus path','"Could you" makes requests softer.'],
['Booking a visit','Could I reschedule my appointment for next week?','You cannot attend. What do you ask?',['Please send the menu.','Could I reschedule?','Where is the cashier?'],1,'Reschedule = choose a new time.','reschedule: change the time · appointment: planned visit','Use "Could I…" to ask permission.'],
['Reporting a problem','The product seems defective; could we discuss a replacement?','Which word means "not working properly"?',['Convenient','Defective','Optional'],1,'Defective means faulty.','defective: faulty · replacement: new item','"Seems" keeps the tone calm.'],
['Asking about a policy','I would appreciate clarification on the refund policy.','What is the tone?',['Professional and respectful','Angry','Very casual'],0,'It asks for information diplomatically.','clarification: explanation · policy: rule','"I would appreciate…" is formal and polite.'],
['Revisiting an agreement','We seem to have interpreted the agreement differently; might we revisit its terms?','What is proposed?',['Ignore the terms','Review it together','Cancel without talking'],1,'Revisit = look at again.','interpret: understand · terms: conditions','Hedging ("seem", "might we") lowers tension.']],
'Job interviews':[
['Introductions','Hello, my name is Mina. I am happy to meet you.','Which phrase is a greeting?',['I have two bags.','Happy to meet you.','I take the bus.'],1,'It is a polite greeting.','greeting: hello phrase · meet: see for the first time','Say your name, then a friendly phrase.'],
['Your skills','I have experience helping customers.','What does "experience" mean here?',['Past work or practice','A home address','A job posting'],0,'Experience = things you have done.','experience: past work · customer: buyer','Use "I have experience + -ing".'],
['Your strengths','One of my strengths is staying organized under pressure.','What is described?',['A work strength','A shopping list','A meeting time'],0,'Strengths are useful abilities.','strength: good ability · pressure: stress','"One of my strengths is…" opens an answer.'],
['Teamwork','I collaborate effectively with colleagues from different backgrounds.','"Collaborate" means…',['Work together','Work alone','Leave early'],0,'Collaborate = cooperate.','collaborate: work together · colleague: coworker','Add an adverb (effectively) for detail.'],
['Your impact','I streamlined our workflow, which reduced turnaround time.','What is the main claim?',['Improved efficiency','Moved offices','Cancelled a project'],0,'Streamlined = made simpler and faster.','streamline: simplify · turnaround: time to finish','"…, which + result" shows impact.'],
['Leadership','I prioritize alignment across stakeholders while staying responsive to change.','What quality is emphasized?',['Adaptable coordination','Refusing input','Avoiding duty'],0,'The speaker coordinates and adapts.','stakeholder: person affected · alignment: shared direction','Abstract nouns signal advanced fluency.']]};
const X=s=>s.split('|').map(r=>{const a=r.split('~'),c=a[3].split(';'),k=a[0].length%3,o=c.map((_,i)=>c[(i+k)%3]);return[a[0],a[1],a[2],o,o.indexOf(c[+a[4]]),a[5],a[6],a[7]]});
Object.assign(LS,{
'School & education':X(`Asking for help~Can you help me find my classroom?~Who could you say this to?~A teacher or staff member;A bank manager;A cashier~0~Ask school staff for directions.~classroom: room for lessons · staff: school workers~"Can you help me…?" is a simple request.|Explaining an absence~I could not attend class because I was sick.~What is the reason?~Illness;Travel;A job interview~0~"Was sick" explains the absence.~absence: not being there · attend: be present~Use "because" to give a reason.|Requesting support~I would like to discuss accommodations that would support my learning.~What is the speaker doing?~Asking for appropriate support;Refusing to join;Reporting attendance~0~Accommodations are changes that help you learn.~accommodation: support adjustment · discuss: talk about~"I would like to…" is a polite, formal opener.`),
'Social events':X(`Meeting people~Hi! My name is Ana. What is your name?~What is being asked?~A name;An address;A bill~0~It is a simple introduction.~introduce: present yourself · name: what you are called~Answer with "My name is…".|Joining in~That sounds interesting. Could you tell me more?~Why say this?~To show interest;To end the talk;To ask for money~0~Follow-up questions show interest.~interesting: holds attention · tell me more: explain further~Short reactions keep a conversation going.|Respecting differences~I appreciate that we may see this differently.~What attitude is shown?~Respect;Refusing to listen;Complete agreement~0~You can disagree respectfully.~perspective: point of view · appreciate: value~"We may…" softens a disagreement.`),
'Shopping':X(`Asking the price~Excuse me, how much is this?~What do you ask about?~Price;Time;Address~0~"How much" asks about cost.~price: cost · cashier: person who takes payment~Point to the item and ask.|Returning an item~I would like to return this. Here is my receipt.~What do you give the cashier?~A receipt;A passport;A map~0~A receipt proves you bought it.~return: give back · receipt: proof of payment~"I would like to…" is polite.|Refund policy~Could you explain the refund policy before I purchase this?~What does the speaker want?~Rules for refunds;A discount code;Store hours~0~Policy means rules.~refund: money back · purchase: buy~Ask before you buy.`),
'Transportation':X(`Finding a bus~Which bus goes downtown?~What is the question about?~A bus route;A restaurant;A job~0~"Which bus goes…" asks for a route.~bus stop: waiting place · fare: price of a ride~Name the place you want to reach.|Delays~Excuse me, is the train running late today?~What are you asking?~If the train is delayed;The price;The weather~0~"Running late" means delayed.~delay: late · schedule: planned times~"Is … running late?" is a common question.|Changing plans~Could you suggest an alternative route in case of a delay?~What is requested?~Another way to travel;A refund;A seat~0~Alternative = another option.~alternative: other option · route: path~"In case of…" explains why you ask.`),
'Healthcare':X(`Making an appointment~I would like to make an appointment, please.~What do you want?~A scheduled visit;A prescription;A map~0~An appointment is a planned visit.~appointment: planned visit · receptionist: front-desk person~Say "please" to be polite.|Describing symptoms~I have had a headache and a fever since yesterday.~What is described?~How you feel;A schedule;An address~0~Symptoms describe how you feel.~symptom: sign of illness · fever: high body temperature~Use "since" for when it began.|Understanding treatment~Could you explain how often I should take this medication?~What is asked?~How to take medicine;Where to park;The price~0~Always ask if instructions are unclear.~medication: medicine · dosage: amount to take~Ask a doctor or pharmacist if unsure.`),
'Housing & renting':X(`Asking about rent~How much is the rent per month?~What is asked?~The monthly cost;The bus time;The job~0~Rent is the housing payment.~rent: payment for housing · landlord: owner~"Per month" means each month.|Reporting a repair~The heater is not working. Could someone fix it this week?~What is the request?~A repair;A refund;A move-out~0~Fix means repair.~repair: fix · heater: warming device~State the problem, then ask politely.|Reading a lease~Could you clarify what the lease says about the security deposit?~What does the speaker want?~An explanation of a rule;A lower rent;A new key~0~Clarify means make clear.~lease: rental contract · deposit: money held~Ask before you sign; for legal questions, contact a tenant-rights organization.`),
'Workplace':X(`Greeting coworkers~Good morning! Could you show me where the break room is?~What do you ask?~A location;A salary;A schedule~0~"Where is…" asks for a place.~coworker: person you work with · break room: rest area~Start with a greeting.|Asking for clarity~Could you clarify what the deadline is for this task?~Why say this?~To confirm a due date;To refuse work;To end a shift~0~Clarify means make clear.~deadline: due date · task: piece of work~Asking questions is professional.|Giving feedback~I would suggest we prioritize the urgent requests first.~What is being done?~Making a suggestion;Complaining angrily;Cancelling~0~"I would suggest" is diplomatic.~prioritize: put first · urgent: needs action soon~Soften suggestions with "would".`)});
const CX=Object.keys(LS);
const TOPICS=['Everyday life','Immigration resources','Housing','Employment','Education','Language learning','Community events'];
const LANGS=['English','Spanish','Korean','Chinese','Other'];
const CULT=['Korean','Mexican','Chinese','Indian','Filipino','Vietnamese','Arab','African'];
/* ===== INTERFACE TRANSLATIONS (add languages here) ===== */
// Only the site chrome (menu, header, footer, language note) is translated; page content stays in English.
// Spanish, Korean and Chinese strings need review by native speakers.
const T={
en:{n:'English',menu:'Menu',close:'Close menu',explore:'Explore',quick:'Quick help',more:'More',account:'Account',language:'Language',proto:'Imminent is an educational prototype, not immigration or legal advice.',untr:''},
es:{n:'Español',menu:'Menú',close:'Cerrar menú',explore:'Explorar',quick:'Ayuda rápida',more:'Más',account:'Cuenta',language:'Idioma',proto:'Imminent es un prototipo educativo, no asesoría legal ni migratoria.',untr:'Los menús están traducidos. El contenido de las páginas está en inglés. Para información sobre sus derechos, use las fuentes oficiales en su idioma.'},
ko:{n:'한국어',menu:'메뉴',close:'메뉴 닫기',explore:'둘러보기',quick:'빠른 도움',more:'더 보기',account:'계정',language:'언어',proto:'Imminent는 교육용 시제품이며 이민 또는 법률 자문을 제공하지 않습니다.',untr:'메뉴는 번역되어 있지만 페이지 내용은 영어로 제공됩니다. 권리에 관한 정보는 공식 출처의 한국어 자료를 이용하세요.'},
zh:{n:'中文',menu:'菜单',close:'关闭菜单',explore:'浏览',quick:'快速帮助',more:'更多',account:'账户',language:'语言',proto:'Imminent 是一个教育用原型，不提供移民或法律建议。',untr:'菜单已翻译，页面内容为英文。有关您的权利信息，请使用官方来源提供的中文资料。'}};
const X2={en:{ih:'Trusted information, one step at a time.',s1:'Immigration information & ICE resources',s2:'Local immigration support',s3:'Job opportunities',s4:'Cultural shops & restaurants',lh:'English for real life.',ch:'Your culture. Your community.',fh:'Community forum',hello:'Hello',rec:'Recommended resources',cont:'Continue learning'},
es:{ih:'Información confiable, paso a paso.',s1:'Información migratoria y recursos sobre ICE',s2:'Apoyo migratorio local',s3:'Oportunidades de empleo',s4:'Tiendas y restaurantes culturales',lh:'Inglés para la vida real.',ch:'Tu cultura. Tu comunidad.',fh:'Foro comunitario',hello:'Hola',rec:'Recursos recomendados',cont:'Sigue aprendiendo'},
ko:{ih:'믿을 수 있는 정보를 한 걸음씩.',s1:'이민 정보 및 ICE 관련 자료',s2:'지역 이민 지원',s3:'일자리 기회',s4:'문화 상점과 식당',lh:'실생활 영어',ch:'당신의 문화, 당신의 커뮤니티',fh:'커뮤니티 포럼',hello:'안녕하세요',rec:'추천 자료',cont:'계속 학습하기'},
zh:{ih:'可靠的信息，一步一步来。',s1:'移民信息与 ICE 资源',s2:'本地移民支持',s3:'就业机会',s4:'文化商店与餐厅',lh:'现实生活中的英语',ch:'你的文化，你的社区',fh:'社区论坛',hello:'你好',rec:'推荐资源',cont:'继续学习'}};
for(const k in X2)Object.assign(T[k],X2[k]);
/* ===== APP STATE =====
   S.page selects the top tab; S.langView selects the Language Support subpage.
   User-selected goals, county, and learning progress personalize My Timeline.
*/
const pageFromDocument=document.body.dataset.page||'home';
const S={plan:null,bq:0,bqDraft:null,page:pageFromDocument==='pron'?'lang':pageFromDocument,menuOpen:false,moreOpen:false,demoProfile:false,goal:'settle',langView:pageFromDocument==='pron'?'pron':'lessons',lang:'en',county:'',cult:'Korean',communityCategory:'all',communityLanguage:'All languages',
communityArea:null,communityTab:'events',communityCulture:'All cultures',communityType:'All types',communityQuery:'',immQuery:'',immCategory:'all',lv:'A1',cx:CX[0],pick:null,done:{},ld:{},saved:{},name:'',pref:'English',posts:[],rep:{},fl:'All',ft:'All',fk:'All',q:'',compose:false,cOpen:{},cDraft:{},cEdit:'',cErr:'',cErrAt:'',composeKind:'Question',err:'',toast:'',journey:{},customTasks:[],openTask:'',openStage:'',statusMenu:'',rfCounty:'',rfLanguage:'All languages',rfCategory:'All services',storageIssue:'',topicOpen:false,voice:'',voicesReady:false,micMsg:'',motionLesson:'',motionCorrect:false};
let closeActiveRoutePreview=null;
const DEMO_PROFILE_KEY='imminent-demo-profile';
// Guest progress lives in sessionStorage, so it survives page changes but is cleared when the tab closes.
const GUEST_PROGRESS_KEY='imminent-guest';
if(location.hash.startsWith('#task-'))S.openTask=decodeURIComponent(location.hash.slice('#task-'.length));
if(location.hash.startsWith('#stage-'))S.openStage=decodeURIComponent(location.hash.slice('#stage-'.length));
// Stored data format version. Bump it and add a step in normalizeSaved when the shape changes.
const STORAGE_VERSION=1;
const PERSONAL_TASK_DEFAULTS={why:'A personal reminder can help you focus on a step that matters to you.',how:['Choose one small next action.','Reach out to a trusted local organization if you need support.'],needs:'This depends on your situation. Avoid recording sensitive identity, immigration, or case details.',time:'Your choice',resources:['local'],related:[],custom:true};
// Older or damaged saved data must never blank the page: keep only well-formed values.
const normalizeSaved=raw=>{
  const p=raw&&typeof raw==='object'?raw.p:null;if(!p||typeof p!=='object')return{};
  const str=(v,max=200)=>typeof v==='string'?v.slice(0,max):undefined,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:undefined;
  const statuses=['not-started','in-progress','completed','skipped'],out={};
  for(const k of ['name','pref','lang','goal','lv','county','rfCounty','rfLanguage','rfCategory','voice']){const v=str(p[k],80);if(v!==undefined)out[k]=v}
  if(!LV.includes(out.lv))delete out.lv;
  if(typeof p.cx==='string'&&CX.includes(p.cx))out.cx=p.cx;
  for(const k of ['done','ld','saved']){const v=obj(p[k]);if(v)out[k]=v}
  const journey=obj(p.journey);
  if(journey){out.journey={};for(const [id,st] of Object.entries(journey)){if(!obj(st))continue;out.journey[id]={status:statuses.includes(st.status)?st.status:'not-started',notes:str(st.notes,2000)||'',date:str(st.date,20)||'',...(str(st.completedAt,40)?{completedAt:st.completedAt}:{})}}}
  if(Array.isArray(p.customTasks))out.customTasks=p.customTasks.filter(t=>obj(t)&&typeof t.id==='string'&&t.id.startsWith('personal-')&&typeof t.title==='string'&&t.title.trim()).map(t=>({...PERSONAL_TASK_DEFAULTS,id:t.id,title:t.title.slice(0,100),what:str(t.what,240)||t.title.slice(0,100)}));
  if(obj(p.plan))out.plan=p.plan;
  return out;
};
// Only an explicit demo-profile marker authorizes loading browser-persisted profile data.
try{
  S.demoProfile=localStorage.getItem(DEMO_PROFILE_KEY)!==null;
  if(S.demoProfile)Object.assign(S,normalizeSaved(JSON.parse(localStorage.getItem('imminent')||'{}')));
  else{
    localStorage.removeItem('imminent');
    localStorage.removeItem('immily');
    sessionStorage.removeItem('imminent-profile');
    Object.assign(S,normalizeSaved(JSON.parse(sessionStorage.getItem(GUEST_PROGRESS_KEY)||'{}')));
  }
}catch(err){S.storageIssue='Saved information could not be loaded from this browser.';console.warn('Imminent local data could not be loaded.',err)}
if(S.demoProfile)try{Object.assign(S,JSON.parse(sessionStorage.getItem('imminent-profile')||'{}'))}catch(err){S.storageIssue='Your demo profile could not be loaded for this browser session.';console.warn('Imminent session profile could not be loaded.',err)}
try{const lang=localStorage.getItem('imminent-lang');if(lang&&T[lang])S.lang=lang}catch(err){}
const save=()=>{const data=JSON.stringify({v:STORAGE_VERSION,p:{name:S.demoProfile?S.name:'',pref:S.pref,lang:S.lang,goal:S.goal,lv:S.lv,done:S.done,ld:S.ld,saved:S.saved,county:S.county,plan:S.plan,journey:S.journey,customTasks:S.customTasks,rfCounty:S.rfCounty,rfLanguage:S.rfLanguage,rfCategory:S.rfCategory,cx:S.cx,voice:S.voice}});try{if(S.demoProfile){localStorage.setItem(DEMO_PROFILE_KEY,'1');localStorage.setItem('imminent',data);sessionStorage.removeItem(GUEST_PROGRESS_KEY)}else sessionStorage.setItem(GUEST_PROGRESS_KEY,data);S.storageIssue=''}catch(err){S.storageIssue='Changes could not be saved in this browser. They may be lost when you leave this page.';console.warn('Imminent local data could not be saved.',err)}const warning=document.querySelector('[data-storage-warning]');if(warning){warning.textContent=S.storageIssue;warning.style.display=S.storageIssue?'block':'none'}};
const saveSessionProfile=()=>{try{sessionStorage.setItem('imminent-profile',JSON.stringify({name:S.name,pref:S.pref}));return true}catch(err){S.storageIssue='Your demo profile could not be kept for this browser session.';console.error('Imminent session profile could not be saved.',err);return false}};
const openForumDb=()=>new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('IndexedDB is unavailable in this browser.'));return}const request=indexedDB.open('imminent-community',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('posts'))request.result.createObjectStore('posts',{keyPath:'id'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not open the community database.'))});
const forumWrite=async run=>{if(!S.demoProfile)return;const db=await openForumDb();try{await new Promise((resolve,reject)=>{const tx=db.transaction('posts','readwrite');run(tx.objectStore('posts'));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Could not save your change.'));tx.onabort=()=>reject(tx.error||new Error('Saving your change was cancelled.'))})}finally{db.close()}};
const storeForumPost=post=>forumWrite(store=>store.put(post));
const removeForumPost=id=>forumWrite(store=>store.delete(id));
const loadForumPosts=async()=>{if(!S.demoProfile)return;let db;try{db=await openForumDb();const posts=await new Promise((resolve,reject)=>{const request=db.transaction('posts','readonly').objectStore('posts').getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not load community posts.'))});S.posts=posts.sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));if(S.page==='circle'||S.page==='home')render()}catch(err){S.storageIssue='Community posts could not be loaded from this browser.';console.error('Community database read failed.',err);render()}finally{db?.close()}};
const t=k=>(T[S.lang]&&T[S.lang][k])||T.en[k]||'';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saveStatus=()=>S.demoProfile?'Demo profile: your progress is kept in this browser on this device. Clearing browser data removes it.':'Guest mode: your progress is kept until you close this tab.';
const loc=()=>S.county.trim()||'your area';
const PAGE_URL={home:'index.html',timeline:'timeline.html',journey:'journey.html',imm:'immigration.html',ice:'ice.html',lang:'language.html',pron:'pronunciation.html',com:'communities.html',circle:'community-circle.html',acc:'profile.html'};
const map=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const ext=(u,l,c='')=>`<a class="${/(^|\s)o(\s|$)/.test(c)?'text-action ext-link':'btn '+c}" href="${e(u)}" target="_blank" rel="noopener noreferrer">${e(l)} ↗<span class="sm" style="position:absolute;left:-9999px"> (opens external site)</span></a>`;
const lesson=()=>{const a=LS[S.cx],i=LV.indexOf(S.lv);return a.length===6?a[i]:a[Math.min(2,i>>1)]};
const key=(c,v)=>{const i=LV.indexOf(v);return c+(LS[c].length===6?v:LV[(i>>1)*2])};
const lk=()=>key(S.cx,S.lv);
const nDone=()=>Object.values(S.done).filter(Boolean).length;
/* ===== PAGE RENDERING: each function builds one page or UI section ===== */
/* Shared page parts, so every inner page has the same header, notice, section and list row. */
const pageHeader=(title,lead,cls='')=>`<header class="page-title${cls?' '+cls:''}"><h1>${title}</h1><p class="lead">${lead}</p></header>`;
// The block right under the header: a notice, a related-page link, or the storage note.
const pageIntro=(...parts)=>`<div class="page-intro">${parts.filter(Boolean).join('')}</div>`;
const notice=html=>`<div class="notice" role="note">${html}</div>`;
const relatedPage=page=>`<p class="related-page">Related: <button class="text-action" data-a="nav" data-v="${page}">${e(navText(page,'en'))}</button></p>`;
const pageSection=(title,body,attrs='')=>`<section class="page-section"${attrs?' '+attrs:''}><h2>${title}</h2>${body}</section>`;
const sourceTypeOf=org=>/^(USCIS|U\.S\.)|U\.S\. Department/.test(org)?'Government source':'Nonprofit resource';
// One list row for a resource: where it comes from, what it is, and what you can do with it.
const listRow=({kind,org,title,desc,actions,attrs=''})=>`<article class="imm-resource-row list-row"${attrs?' '+attrs:''}><div class="source-label">${e(kind)}<small>${e(org)}</small></div><div class="imm-resource-copy"><h3>${e(title)}</h3><p>${e(desc)}</p></div><div class="resource-actions">${actions}</div></article>`;
const saveButton=r=>{const sv=S.saved[r.id];return `<button class="text-action" data-a="save" data-v="${e(r.id)}" aria-pressed="${!!sv}" aria-label="${sv?'Saved to your profile':'Save to your profile'}: ${e(r.t)}">${sv?'Saved to profile':'Save to profile'}</button>`};
function resCard(r){
 return listRow({kind:sourceTypeOf(r.org),org:r.org,title:r.t,desc:r.d,actions:ext(r.u,'Visit website','o')+saveButton(r),attrs:`data-resource-card data-resource-category="${e(r.s)}"`});
}
function applyImmigrationFilters(){
 const query=S.immQuery.trim().toLocaleLowerCase(),category=S.immCategory;
 let count=0,total=0;
 document.querySelectorAll('[data-resource-card]').forEach(card=>{
  total++;
  const matchesCategory=category==='all'||card.dataset.resourceCategory===category;
  const matchesQuery=!query||card.textContent.toLocaleLowerCase().includes(query);
  card.hidden=!(matchesCategory&&matchesQuery);
  if(!card.hidden)count++;
 });
 document.querySelectorAll('[data-resource-group]').forEach(group=>{
  group.hidden=!group.querySelector('[data-resource-card]:not([hidden])');
 });
 const status=document.querySelector('[data-resource-count]');
 if(status)status.textContent=`Showing ${count} of ${total} resources`;
 const empty=document.querySelector('[data-resource-empty]');
 if(empty)empty.hidden=count>0;
}
/* Timeline goal labels and suggested, non-legal next steps.
   These are optional learning tasks, NOT official immigration deadlines. */
const GOALS={
 settle:'Get settled in the U.S.',learn:'Build everyday English',work:'Prepare for work',belong:'Meet people & find community'
};
const PLAN={
 settle:[
 {id:'legal',title:'Explore trusted immigration resources',detail:'Start with nonprofit legal-help directories and know-your-rights guides.',page:'imm'},
 {id:'county',title:'Find support in your area',detail:'Add a county and state to tailor community and local-service searches.',page:'imm'},
 {id:'english',title:'Complete an everyday English lesson',detail:'Practice a real-life situation matched to your selected level.',page:'lang'},
 {id:'community',title:'Discover a familiar community space',detail:'Explore cultural centers, markets, and gathering spaces in your area.',page:'com'},
 {id:'circle',title:'Explore Community Circle',detail:'See questions and conversations from other newcomers.',page:'circle'}],
 learn:[
 {id:'level',title:'Choose your learning level',detail:'Select a starting level from A1 to C2. You can change it anytime.',page:'lang'},
 {id:'english',title:'Finish a practical English lesson',detail:'Choose everyday, work, school, or healthcare conversations.',page:'lang'},
 {id:'pron',title:'Practice a phrase out loud',detail:'Visit the Pronunciation Studio to listen, repeat, and compare at your pace.',page:'lang',sub:'pron'},
 {id:'circle',title:'Share the learning journey',detail:'Find language-learning questions in Community Circle.',page:'circle'}],
 work:[
 {id:'jobs',title:'Explore work and training resources',detail:'Find official career services and job-search support.',page:'imm'},
 {id:'interview',title:'Practice an interview conversation',detail:'Choose Job interviews under Language Learning and finish a lesson.',page:'lang'},
 {id:'county',title:'Add your county for nearby resources',detail:'Use a general county-level location, not a street address.',page:'imm'},
 {id:'circle',title:'Learn from community conversations',detail:'Explore discussions about employment and getting settled.',page:'circle'}],
 belong:[
 {id:'county',title:'Find your local area',detail:'Add your county and state to make searches more relevant.',page:'com'},
 {id:'community',title:'Discover cultural gathering spaces',detail:'Look for cultural centers, shops, and neighborhood events.',page:'com'},
 {id:'circle',title:'Browse Community Circle',detail:'Explore shared experiences and ask questions in a welcoming space.',page:'circle'},
 {id:'english',title:'Learn a social English phrase',detail:'Choose Social events under Language Learning.',page:'lang'}]
};
const isDone=step=>{
 if(step.id==='county')return !!S.county.trim();
 if(step.id==='english')return Object.keys(S.ld).length>0;
 if(step.id==='interview')return Object.keys(S.ld).some(k=>k.startsWith('Job interviews'));
 if(step.id==='level')return !!S.done.level;
 return !!S.done[step.id];
};
/* Home page: generates a personalized timeline from the selected goal,
   English level, location, and completed learning tasks. */
const JOURNEY_RESOURCES={
  local:{name:'211 — local community services',kind:'Community service directory',url:'https://www.211.org/',detail:'Connects people with local help. Search by location and contact the provider to confirm services, language access, and availability.'},
  findhelp:{name:'Findhelp',kind:'Community service directory',url:'https://www.findhelp.org/',detail:'Search for local social services by location and need. Listings and eligibility vary by provider; confirm details directly.'},
  usagov:{name:'USA.gov — benefits and local assistance',kind:'U.S. government guide',url:'https://www.usa.gov/benefits',detail:'Official starting point for information about government benefits and assistance programs.'},
  uscis:{name:'USCIS — immigration information',kind:'U.S. government source',url:'https://www.uscis.gov/',detail:'Official U.S. Citizenship and Immigration Services information. This is general information, not advice about an individual case.'},
  scams:{name:'USCIS — avoid immigration scams',kind:'U.S. government source',url:'https://www.uscis.gov/avoid-scams',detail:'Official information about avoiding immigration scams and finding authorized legal help.'},
  immDir:{name:'Immigration Advocates Network — Legal Services Directory',kind:'Nonprofit legal-service directory',url:'https://www.immigrationadvocates.org/legaldirectory/',detail:'Find nonprofit immigration legal-service providers by location. Contact providers to ask about services, fees, languages, and current availability.'},
  eoir:{name:'U.S. Department of Justice — recognized organizations and accredited representatives',kind:'U.S. government source',url:'https://www.justice.gov/eoir/recognition-accreditation-roster-reports',detail:'Official roster for checking DOJ-recognized organizations and accredited representatives.'},
  hud:{name:'HUD — housing counseling',kind:'U.S. government source',url:'https://www.hud.gov/housing-counseling',detail:'Find HUD-approved housing counseling agencies and general housing guidance.'},
  consumer:{name:'Consumer Financial Protection Bureau — bank accounts',kind:'U.S. government source',url:'https://www.consumerfinance.gov/consumer-tools/bank-accounts/',detail:'Plain-language information about choosing and using bank accounts.'},
  fdic:{name:'FDIC — Money Smart',kind:'U.S. government source',url:'https://www.fdic.gov/consumer-resource-center/money-smart',detail:'Free financial education materials from the Federal Deposit Insurance Corporation.'},
  schools:{name:'USA.gov — public schools',kind:'U.S. government guide',url:'https://www.usa.gov/schools',detail:'Learn about public schools and find guidance for connecting with local school systems.'},
  usah:{name:'USAHello — free English classes and learning',kind:'Nonprofit education resource',url:'https://usahello.org/education/learn-english/',detail:'Free online English-learning resources. Local class availability varies by area.'},
  lincs:{name:'LINCS — adult education resources',kind:'U.S. Department of Education resource',url:'https://lincs.ed.gov/',detail:'Adult education and literacy resources; contact local programs to confirm enrollment and language support.'},
  career:{name:'CareerOneStop — local career services',kind:'U.S. Department of Labor resource',url:'https://www.careeronestop.org/',detail:'Explore career information, training, and local American Job Center services.'},
  dol:{name:'U.S. Department of Labor — worker resources',kind:'U.S. government source',url:'https://www.dol.gov/general/topic',detail:'General information about workplace topics. Rules can depend on the situation; seek qualified help for advice.'},
  library:{name:'Institute of Museum and Library Services — library locator',kind:'U.S. government resource',url:'https://www.imls.gov/find-us',detail:'Find libraries and museums; contact a local library about English classes, internet access, and community programs.'}
};
const JOURNEY=[
  {id:'getting-started',title:'Getting Started',summary:'Learn about your area, essential services, and the support available to you.',tasks:[
    {id:'understand-area',title:'Understand your local area',what:'Get familiar with the places and services near where you live or plan to live.',why:'Knowing where to find everyday services can make settling in feel more manageable.',how:['Write down your city, county, and state.','Look at a map for nearby libraries, clinics, transit stops, and community centers.','Ask a trusted local organization which services are useful for newcomers.'],needs:'A general city or county is enough to start. You do not need to share a home address.',time:'20–45 minutes',resources:['local','findhelp'],related:['find-services','discover-support']},
    {id:'find-services',title:'Find essential services',what:'Make a short list of places to ask about food, health care, transportation, and other immediate needs.',why:'A few reliable contacts can help you get practical support when something comes up.',how:['Choose the service you need first.','Search 211 or Findhelp using your city or county.','Contact the organization directly to confirm its service area, hours, cost, and language options.'],needs:'A city, county, or ZIP code may help a directory suggest nearby services. Share only what is needed.',time:'20–60 minutes',resources:['local','findhelp','usagov'],related:['understand-area','discover-support']},
    {id:'discover-support',title:'Learn about newcomer support',what:'Explore nonprofit, community, and public programs that welcome newcomers.',why:'Local groups may offer orientation, referrals, interpretation, classes, or community connections.',how:['Search for newcomer or immigrant-serving organizations in your area.','Ask what services are available and whether there is a cost.','If a service is not available, ask for a referral to another organization.'],needs:'A general location and the type of support you want to ask about.',time:'30–60 minutes',resources:['local','findhelp'],related:['find-services','community-organizations']},
    {id:'first-steps',title:'Choose your first priorities',what:'Pick the few tasks that matter most for your current circumstances. This journey is a flexible guide, not a required order.',why:'Every person arrives with different needs; focusing on what matters to you can reduce overwhelm.',how:['Review the stages and skip anything that does not apply.','Choose one task that feels useful now; the rest can wait.'],needs:'Nothing beyond your own priorities. No immigration status or case details are needed.',time:'10–15 minutes',resources:['local'],related:['find-services','understand-area']}
  ]},
  {id:'documents-legal',title:'Documents and Legal Support',summary:'Find reliable information and qualified help. This section does not provide legal advice.',tasks:[
    {id:'understand-documents',title:'Understand your documents',what:'Learn what official information sources say about documents that may be relevant to your own situation.',why:'Using the right source can help you understand general information without relying on rumors or unqualified advice.',how:['Use official government pages for general information.','Write down questions you want a qualified legal service provider to answer.','Do not post or send private document numbers in community forums or to unverified contacts.'],needs:'Do not upload documents here. What is relevant depends on each person; this site cannot tell you what to file or carry.',time:'20–45 minutes',resources:['uscis','immDir'],related:['find-reliable-legal','find-legal-help','avoid-scams']},
    {id:'find-reliable-legal',title:'Find reliable legal information',what:'Use official sources for general immigration information and consult a qualified provider about your specific circumstances.',why:'Immigration rules can be complex, and information for one person may not apply to another.',how:['Start with official USCIS information for general topics.','For a personal question, contact a licensed attorney or a DOJ-accredited representative.','Ask a provider to explain their role, services, and fees before sharing documents.'],needs:'A written list of questions can help. Do not share sensitive information until you have confirmed who you are contacting.',time:'20–60 minutes',resources:['uscis','eoir','scams'],related:['understand-documents','find-legal-help','avoid-scams']},
    {id:'find-legal-help',title:'Find qualified immigration legal assistance',what:'Look for a licensed attorney or an accredited representative who works through a DOJ-recognized organization.',why:'Only qualified legal professionals can advise you about your individual immigration case.',how:['Search the Immigration Advocates Network directory by your area.','Check a representative through the DOJ recognition and accreditation roster.','Ask whether the provider offers a consultation, has fees, serves your language, and can take new clients.','If you cannot afford private counsel, ask nonprofit providers about free or lower-cost services; availability varies.'],needs:'A general location and a description of the type of help you are seeking. Do not share case numbers in a public search.',time:'30–90 minutes; finding an available provider may take longer',resources:['immDir','eoir','local'],related:['find-reliable-legal','avoid-scams'],obstacle:{title:'If private legal help is too expensive',text:'You can look for nonprofit immigration legal-service providers and DOJ-accredited representatives. Some providers offer free or lower-cost help, but services, fees, and availability vary. A directory listing is a starting point, not an endorsement.',vocabulary:['nonprofit — an organization that serves a public purpose','accredited representative — a person authorized by DOJ to provide immigration legal services through a recognized organization'],phrase:'“Do you offer free or lower-cost immigration legal services? What is the cost of an initial consultation?”'}},
    {id:'avoid-scams',title:'Learn how to avoid immigration scams',what:'Recognize warning signs and verify that someone offering legal help is authorized.',why:'Scams can put money, private information, and important decisions at risk.',how:['Check the DOJ roster or consult a licensed attorney directory.','Be cautious of promises about guaranteed outcomes or special access.','Do not sign blank forms or hand over original documents without understanding why.','Use USCIS scam guidance to learn where to report suspected fraud.'],needs:'No documents are needed to read general scam-prevention information.',time:'15–30 minutes',resources:['scams','eoir','immDir'],related:['find-legal-help','find-reliable-legal']}
  ]},
  {id:'housing-daily-life',title:'Housing and Daily Life',summary:'Explore renting, housing support, utilities, transportation, and everyday financial services.',tasks:[
    {id:'understand-renting',title:'Understand how renting works',what:'Learn common rental terms and the steps a landlord may use before you agree to rent a home.',why:'Understanding the process helps you ask questions, compare options, and pause before signing something you do not understand.',how:['Ask for the full cost of rent and any other charges in writing.','Read the lease carefully and ask for an explanation of terms you do not understand.','Ask how maintenance requests, utilities, and move-in costs are handled.','Keep copies of messages and documents you choose to sign.'],needs:'Requirements differ by landlord and location. A landlord may ask for information, but this site cannot say what you must provide or whether a request is lawful. Ask a qualified local housing counselor or tenant organization.',time:'30–60 minutes to learn the basics',resources:['hud','findhelp','local'],related:['find-housing-help','utilities-services','banking'],obstacle:{title:'If renting feels difficult',text:'You can ask for terms in plain language, request time to review a lease, and look for local housing counseling or tenant support. Do not pay a fee or deposit before you understand who is receiving it and what it covers. Local rules vary; seek qualified local guidance for a dispute.',vocabulary:['rent — money paid to live in a home','lease — a written rental agreement','deposit — money a landlord may request under local rules','maintenance — repairs or care for a home'],phrase:'“Could you explain this part of the lease in simpler words? May I take time to review it before I sign?”'}},
    {id:'find-housing-help',title:'Find housing resources',what:'Search for local housing counseling, rental assistance information, shelters, or tenant support that matches your current need.',why:'Local organizations can explain options and connect you with services that may not be easy to find on your own.',how:['Choose the kind of housing help you want to ask about.','Search HUD housing counseling, 211, or Findhelp using your county or city.','Contact providers to confirm eligibility, wait times, language access, and whether there is a cost.'],needs:'A broad area such as city or county can help. Do not enter personal documents into a public directory.',time:'20–60 minutes',resources:['hud','local','findhelp'],related:['understand-renting','utilities-services'],obstacle:{title:'If you cannot find local help',text:'Try searching the neighboring county, contact 211, or ask a public library or community organization for a referral. Directory results are not verified by Imminent; call the organization to confirm it is active and serves your area.',vocabulary:['housing counselor — someone who helps explain housing options','rental assistance — a program that may help with housing costs'],phrase:'“I am looking for housing support in [county]. Could you tell me what programs or referrals are currently available?”'}},
    {id:'utilities-services',title:'Learn about utilities and essential services',what:'Find out which utilities and household services are available where you live and how to ask a provider about starting service.',why:'Knowing who provides electricity, water, internet, or waste pickup can make daily life easier to organize.',how:['Ask your landlord or local government which providers serve the address.','Contact the provider to ask about setup, billing, payment options, and language support.','Ask whether the area has assistance programs before assuming a service is free or available.'],needs:'A service provider may need an address to check coverage. Only give it directly to the provider when needed; it is not needed in this app.',time:'15–45 minutes per service',resources:['usagov','local'],related:['understand-renting','find-services','transportation']},
    {id:'transportation',title:'Understand local transportation',what:'Explore how to travel to important places using local transit, walking, biking, or other available options.',why:'Knowing routes and fares can help you reach school, work, appointments, and community services.',how:['Search your local transit agency using the city or county.','Look for route maps, fare information, accessibility options, and service alerts.','Plan a practice trip if that feels helpful, and confirm schedules with the transit provider.'],needs:'A starting area and destination are enough to research routes. No live transit data is connected here.',time:'15–30 minutes',resources:['local','usagov'],related:['understand-area','find-services','employment-resources']},
    {id:'banking',title:'Learn about banking and everyday financial services',what:'Compare basic bank or credit union services and learn how to ask about fees and account terms.',why:'Understanding account options, fees, and ways to access money can support everyday financial planning.',how:['Compare more than one bank or credit union.','Ask about monthly fees, minimum balances, access to cash, and customer service in your language.','Read account terms before signing and contact a provider directly with personal questions.'],needs:'Banks may request identification or other information, but requirements differ by institution and account. Ask the bank what it accepts; this is not legal or financial advice.',time:'30–60 minutes',resources:['consumer','fdic'],related:['understand-renting','utilities-services']}
  ]},
  {id:'education',title:'Education',summary:'Learn about school enrollment, learning opportunities, English classes, and community education.',tasks:[
    {id:'school-enrollment',title:'Understand school enrollment',what:'Contact the local school district to learn how enrollment works for children in your area.',why:'The school district can explain its local process, school options, and available family support.',how:['Find the school district for your area.','Ask what steps the district uses and whether language assistance is available.','Contact the district directly with questions about your child or a specific school.'],needs:'Schools may ask families for information, but requirements differ by district and situation. Ask the school directly; this site does not define enrollment requirements.',time:'30–60 minutes',resources:['schools','local'],related:['education-options','english-learning','community-education']},
    {id:'education-options',title:'Find educational opportunities',what:'Explore adult education, community college, job training, or other learning opportunities near you.',why:'Education and training can help you reach personal goals and learn about local options.',how:['Decide what you want to learn or whether you want a certificate or class.','Search local community colleges, libraries, and adult education providers.','Ask about cost, schedule, language support, and enrollment steps.'],needs:'Providers may ask different questions during enrollment. Contact them to learn what applies to you.',time:'30–60 minutes',resources:['lincs','library','career'],related:['school-enrollment','english-learning','community-education']},
    {id:'english-learning',title:'Access English-language learning',what:'Find English practice that fits your level, schedule, location, and preferred way of learning.',why:'Practicing English can help with everyday conversations, school, work, and services, while learning another language is always welcome too.',how:['Try a free online lesson or search for a local class.','Ask a library or adult education program about conversation groups.','Choose a pace that feels comfortable; progress can take time.'],needs:'You can start with no documents. Class registration requirements, if any, depend on the provider.',time:'10–30 minutes to find a starting option',resources:['usah','lincs','library'],related:['community-education','interview-preparation','community-organizations'],obstacle:{title:'If English makes a task harder',text:'Ask whether a provider offers an interpreter, translated information, or staff who speak your language. You can prepare a short phrase in advance or bring written questions. Do not let a language barrier stop you from asking what support is available.',vocabulary:['interpretation — spoken language help','translation — written language help','conversation group — a place to practice speaking with others'],phrase:'“Do you have information or staff available in [language]?”'}},
    {id:'community-education',title:'Find community education programs',what:'Look for local libraries, adult schools, and community organizations offering classes or learning groups.',why:'Community programs can combine learning with practical information and social connection.',how:['Search your library and local adult education providers.','Ask about class dates, cost, registration, and language access.','If the class is full, ask whether there is a waitlist or another provider.'],needs:'Enrollment details depend on the program. Ask the organization what is needed before you go.',time:'20–45 minutes',resources:['library','lincs','findhelp'],related:['english-learning','education-options','community-organizations']}
  ]},
  {id:'employment',title:'Employment',summary:'Build confidence with resumes, applications, interviews, workplace communication, and job-search support.',tasks:[
    {id:'prepare-resume',title:'Prepare a resume',what:'Create a clear summary of your experience, skills, education, and the work you are seeking.',why:'A resume helps an employer understand your experience and gives you a starting point for an application.',how:['Write down your skills, experience, and education in your own words.','Use a simple format and adjust it for each role.','Ask a local workforce program or trusted person to review it if available.'],needs:'You decide what contact details and work history to include. Do not include sensitive identification numbers.',time:'1–2 hours',resources:['career','local'],related:['job-applications','employment-resources','interview-preparation']},
    {id:'job-applications',title:'Understand job applications',what:'Learn how to read a job posting, prepare answers, and submit an application through a trusted employer channel.',why:'Knowing what an application asks can help you prepare accurate answers and notice suspicious requests.',how:['Read the full posting and confirm it comes from the employer or a trusted source.','Prepare truthful information about your skills and experience.','Ask the employer how to request language or accessibility support.','Be cautious if someone asks you to pay to get a job or send sensitive information through an unexpected message.'],needs:'Employers have different application processes. This guide does not establish work authorization or other legal requirements; ask a qualified professional if you have a personal legal question.',time:'30–60 minutes per application',resources:['career','dol'],related:['prepare-resume','interview-preparation','workplace-expectations'],obstacle:{title:'If English is a barrier during a job search',text:'Try a job-search lesson, write down key phrases, and ask workforce staff whether interview practice or language support is available. Employers and local programs differ; confirm directly what support they can offer.',vocabulary:['application — information you give when asking for a job','experience — work or skills you have gained','schedule — the days and hours you can work'],phrase:'“Could you please repeat that more slowly?” · “I have experience in [skill].” · “Could you explain the next step?”'}},
    {id:'interview-preparation',title:'Prepare for interviews',what:'Practice describing your skills and asking questions about a job in a way that feels comfortable to you.',why:'Practice can help you feel more prepared to share your experience and understand what an employer is asking.',how:['Review the job description and choose examples from your experience.','Practice a brief introduction and a few questions.','Ask a friend, library, or workforce program whether they offer practice interviews.'],needs:'No specific documents are required for practice. Follow the employer’s instructions for an actual interview.',time:'30–60 minutes',resources:['career','usah'],related:['prepare-resume','job-applications','workplace-expectations'],obstacle:{title:'Interview English: phrases you can practice',text:'It is okay to ask for repetition or clarification. You can practice short phrases before the interview and take a moment to think before answering.',vocabulary:['strength — something you do well','reliable — someone others can count on','clarify — make something easier to understand'],phrase:'“Could you repeat the question, please?” · “One of my strengths is…” · “Could you tell me more about the schedule?”'}},
    {id:'workplace-expectations',title:'Learn about workplace expectations',what:'Learn about communication, schedules, safety, and how to ask questions at work.',why:'Workplaces have different norms; asking questions can help you understand expectations and find support.',how:['Ask how your schedule, responsibilities, and training will be explained.','Find out who to contact about safety or workplace concerns.','Use official worker resources for general information and seek qualified help for personal legal questions.'],needs:'Workplace rules depend on the job and location. This information is general and not legal advice.',time:'20–45 minutes',resources:['dol','career'],related:['job-applications','employment-resources','english-learning']},
    {id:'employment-resources',title:'Find employment resources',what:'Connect with local job-search assistance, training, resume support, and workforce services.',why:'Workforce programs may offer guidance, practice, and referrals tailored to your area.',how:['Search CareerOneStop for an American Job Center or local workforce service.','Ask what services are free, what languages are supported, and whether an appointment is needed.','Confirm current openings or program dates directly with the provider.'],needs:'Providers set their own intake process. Ask before sharing personal information.',time:'20–45 minutes',resources:['career','local','findhelp'],related:['prepare-resume','interview-preparation','job-applications']}
  ]},
  {id:'community',title:'Building a Community',summary:'Find cultural groups, local events, community spaces, and ways to participate.',tasks:[
    {id:'cultural-communities',title:'Find cultural communities',what:'Explore cultural associations and welcoming groups connected to your interests or background.',why:'Connecting with people who share experiences or interests can help a new place feel more familiar.',how:['Search by your city or county and the kind of group you want to find.','Ask an organization about its activities, language access, and whether visitors are welcome.','Check the organizer’s own page for current details before attending.'],needs:'A general location and an interest or language are enough to search.',time:'15–45 minutes',resources:['local','findhelp'],related:['local-events','community-organizations','same-language-community']},
    {id:'local-events',title:'Discover local events',what:'Look for public events, cultural celebrations, and activities offered by local organizations.',why:'Events can be a low-pressure way to learn about a place and meet people.',how:['Search a library, community center, or event organizer near you.','Confirm the date, cost, accessibility, and whether registration is needed.','Choose a public event that feels comfortable and safe for you.'],needs:'Requirements differ by event. Check with the organizer before traveling.',time:'15–30 minutes',resources:['library','local'],related:['cultural-communities','community-organizations','participate']},
    {id:'community-organizations',title:'Find cultural organizations and community centers',what:'Explore local cultural organizations, faith communities, and community centers that welcome visitors.',why:'These places may provide social activities, information, and connections to local support.',how:['Search maps or a local directory using your county and the type of organization.','Contact the organization to learn about its activities and visitor policies.','Use your own judgment about what personal information to share.'],needs:'You can search with a general area; this app does not need your exact address.',time:'20–40 minutes',resources:['local','findhelp'],related:['cultural-communities','local-events','same-language-community']},
    {id:'same-language-community',title:'Connect with people who speak your language',what:'Look for conversation groups, cultural associations, or community programs that use your preferred language.',why:'Being able to communicate comfortably can make it easier to ask questions and build relationships.',how:['Use the resource finder to include your language and county in a search.','Ask organizations if the group meets in that language and whether new people can join.','Try an online or in-person group that matches your comfort level.'],needs:'A preferred language and broad location are enough to start. Availability varies.',time:'15–45 minutes',resources:['library','findhelp','local'],related:['english-learning','cultural-communities','community-organizations']},
    {id:'participate',title:'Find ways to participate in your community',what:'Explore volunteering, neighborhood activities, clubs, or other ways to contribute if and when you want to.',why:'Participation can help you share your skills, meet neighbors, and shape the community around you.',how:['Choose an activity that interests you and fits your schedule.','Ask the organizer about the role, time commitment, accessibility, and any screening process.','Start with an activity that feels safe and manageable.'],needs:'Organizers set their own participation requirements. Ask what applies before you commit.',time:'15–30 minutes to explore',resources:['library','local','findhelp'],related:['local-events','cultural-communities','understand-area']}
  ]}
];
const JOURNEY_CATEGORIES=['All services','Housing','Legal help','Education','English learning','Jobs','Health care','Food & essentials','Transportation','Community'];
const JOURNEY_LANGUAGES=['All languages','English','Spanish','Korean','Chinese','Vietnamese','Arabic','Other'];
const communitySearchParams=new URLSearchParams(location.search);
if(S.page==='com'&&communitySearchParams.has('county')){
  S.county=(communitySearchParams.get('county')||'').trim().slice(0,80);
  const cult=communitySearchParams.get('cult');
  if(CULT.includes(cult))S.cult=cult;
  const language=communitySearchParams.get('language');
  if(JOURNEY_LANGUAGES.includes(language))S.communityLanguage=language;
  const category=communitySearchParams.get('category');
  if(['all','culture','faith','market','restaurant','event'].includes(category))S.communityCategory=category;
}
const allJourneyTasks=()=>[...JOURNEY.flatMap(stage=>stage.tasks),...S.customTasks];
const findTask=id=>allJourneyTasks().find(task=>task.id===id);
const taskState=task=>S.journey[task.id]||{status:'not-started',notes:'',date:''};
const taskStatusLabel=status=>({'not-started':'Not started','in-progress':'In progress',completed:'Completed',skipped:'Skipped'}[status]||'Not started');
const activeTasks=()=>JOURNEY.flatMap(stage=>stage.tasks).filter(task=>taskState(task).status!=='skipped');
const journeyProgress=()=>{const tasks=activeTasks(),completed=tasks.filter(task=>taskState(task).status==='completed').length;return {completed,total:tasks.length,percent:tasks.length?Math.round(completed/tasks.length*100):0}};
const nextJourneyTask=(tasks=S.plan?[...planOrder().map(item=>item.task),...S.customTasks]:allJourneyTasks())=>tasks.find(task=>!['completed','skipped'].includes(taskState(task).status));
const stageProgress=stage=>{const tasks=stage.tasks.filter(task=>taskState(task).status!=='skipped'),completed=tasks.filter(task=>taskState(task).status==='completed').length;return {completed,total:tasks.length,percent:tasks.length?Math.round(completed/tasks.length*100):0}};
const stageForTask=id=>JOURNEY.find(stage=>stage.tasks.some(task=>task.id===id))||{id:'personal',title:'My personal tasks'};
const taskFinderCategory=id=>({'understand-renting':'Housing','find-housing-help':'Housing','find-legal-help':'Legal help','job-applications':'Jobs','interview-preparation':'Jobs'}[id]||'All services');
// Extra safety notes, shown only where the task's own text does not already say it.
const JOURNEY_TASK_SAFETY={
  'understand-renting':'Do not pay a fee or deposit until you understand who receives it and what it covers.'
};

const TASK_STATUSES=['not-started','in-progress','completed','skipped'];
// Status circle: colour and shape both carry the status, so it never relies on colour alone.
const statusIcon=status=>({
  'not-started':'<circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--status-todo)" stroke-width="2"/>',
  'in-progress':'<circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--status-progress)" stroke-width="2"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="var(--status-progress-fill)"/>',
  completed:'<circle cx="12" cy="12" r="9.5" fill="var(--status-done)"/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  skipped:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--status-todo)" stroke-width="2" stroke-dasharray="3 3"/><path d="M8.5 12h7" stroke="var(--status-todo)" stroke-width="2" stroke-linecap="round"/>'
}[status]);
const statusSvg=status=>`<svg class="status-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${statusIcon(status)}</svg>`;
function statusPicker(task,state){
  const open=S.statusMenu===task.id;
  return `<div class="status-picker"><button type="button" class="status-dot" id="status-dot-${e(task.id)}" data-a="statusMenu" data-taskid="${e(task.id)}" aria-haspopup="true" aria-expanded="${open}" aria-controls="status-menu-${e(task.id)}" aria-label="${e(taskStatusLabel(state.status))}. Change status of ${e(task.title)}" title="Change status">${statusSvg(state.status)}</button>${open?`<div class="status-menu" id="status-menu-${e(task.id)}" role="menu" aria-label="Status of ${e(task.title)}">${TASK_STATUSES.map(st=>`<button type="button" role="menuitemradio" aria-checked="${st===state.status}" class="status-option" data-a="setStatus" data-taskid="${e(task.id)}" data-v="${st}">${statusSvg(st)}<span>${e(taskStatusLabel(st))}</span>${st===state.status?'<span class="status-current" aria-hidden="true">✓</span>':''}</button>`).join('')}</div>`:''}</div>`;
}
function journeyTaskCard(task){
  const state=taskState(task);
  const open=S.openTask===task.id;
  const head=`<div class="task-head">${statusPicker(task,state)}<button class="task-disclosure" data-a="toggleTask" data-taskid="${e(task.id)}" aria-expanded="${open}" aria-controls="task-panel-${e(task.id)}"><span class="task-row-copy"><span class="task-title">${e(task.title)}</span><span class="task-meta">${e(taskStatusLabel(state.status))}${task.custom?'':` <span aria-hidden="true">·</span> About ${e(task.time)}`}</span></span><span class="disclosure-chevron" aria-hidden="true">⌄</span></button></div>`;
  const notes=`<div class="task-notes"><label for="notes-${e(task.id)}">Your notes</label><textarea class="inp" rows="3" maxlength="1200" id="notes-${e(task.id)}" data-a="taskNotes" data-taskid="${e(task.id)}" placeholder="Questions, reminders, or next steps. Avoid case or document numbers.">${e(state.notes||'')}</textarea></div>`;
  // A personal task holds only what the person wrote, plus notes and a way to remove it.
  if(task.custom)return `<article class="task task-personal" id="task-${e(task.id)}" data-status="${e(state.status)}">${head}
<div class="task-content" id="task-panel-${e(task.id)}" ${open?'':'hidden'}>${task.what&&task.what!==task.title?`<div class="task-what"><p>${e(task.what)}</p></div>`:''}${notes}<div class="task-tools"><button type="button" class="text-action danger" data-a="deleteTask" data-taskid="${e(task.id)}">Delete this task</button></div></div></article>`;
  const safety=JOURNEY_TASK_SAFETY[task.id];
  return `<article class="task" id="task-${e(task.id)}" data-status="${e(state.status)}">${head}
<div class="task-content" id="task-panel-${e(task.id)}" ${open?'':'hidden'}>
<div class="task-what"><h3>What you need to do</h3><p>${e(task.what)}</p></div><div class="task-why"><h3>Why it matters</h3><p>${e(task.why)}</p></div>
<div class="task-how"><h3>How to do it</h3><ol>${task.how.map(step=>`<li>${e(step)}</li>`).join('')}</ol></div><div class="task-needs"><h3>What you may need</h3><p>${e(task.needs)}</p>${safety?`<p class="task-safety">${e(safety)}</p>`:''}</div>
${task.obstacle?`<section class="obstacle"><h3>${e(task.obstacle.title)}</h3><p>${e(task.obstacle.text)}</p><h3 class="obstacle-words-title">Helpful words</h3><ul>${task.obstacle.vocabulary.map(word=>`<li>${e(word)}</li>`).join('')}</ul><p class="obstacle-phrase"><b>Try saying:</b> ${e(task.obstacle.phrase)}</p><div class="task-tools obstacle-tools"><button class="text-action" data-a="openFinder" data-category="${e(taskFinderCategory(task.id))}">Find local help by county and language</button>${task.id==='interview-preparation'||task.id==='job-applications'?'<button class="text-action" data-a="nav" data-v="lang">Practice English phrases</button>':''}</div></section>`:''}
<div class="task-resource-section"><h3>Helpful resources</h3><div class="task-resources">${task.resources.map(id=>{const r=JOURNEY_RESOURCES[id];return r?`<article class="task-resource"><span class="task-resource-kind">${e(r.kind)}</span><h3>${e(r.name)}</h3><p>${e(r.detail)}</p>${ext(r.url,'Visit website','o s')}</article>`:''}).join('')}</div></div>
${notes}
${task.related?.length?`<div class="task-related-section"><h3>Related tasks</h3><ul class="task-related">${task.related.map(id=>{const related=findTask(id);return related?`<li><button class="text-action" data-a="openTask" data-taskid="${e(id)}">${e(related.title)}</button></li>`:''}).join('')}</ul></div>`:''}
</div></article>`;
}
const personalTasksView=()=>S.customTasks.map(journeyTaskCard).join('');
function resourceFinder(){
  const locValue=(S.rfCounty||S.county||'').trim(),category=S.rfCategory||'All services',language=S.rfLanguage||'All languages';
  const terms=[category==='All services'?'newcomer support':category,language==='All languages'?'':language,locValue].filter(Boolean).join(' ');
  const webQuery='https://www.google.com/search?q='+encodeURIComponent(terms+' local services');
  const mapQuery=map(`${category==='All services'?'community services':category} ${language==='All languages'?'':language} ${locValue||'United States'}`);
  return `<section class="resource-finder" id="resource-finder" aria-labelledby="resource-finder-title"><h2 id="resource-finder-title">Find local help</h2><p>Imminent does not keep its own list of local providers. These links open outside directories and searches, so check cost, language access, and eligibility with each organization.</p>
<form data-f="resourceSearch" class="row"><div><label for="resource-county">County, city, or ZIP code</label><input class="inp" id="resource-county" name="county" maxlength="80" value="${e(locValue)}" placeholder="e.g. King County, Washington"></div><div><label for="resource-language">Preferred language</label><select class="inp" id="resource-language" name="language">${JOURNEY_LANGUAGES.map(item=>`<option ${item===language?'selected':''}>${e(item)}</option>`).join('')}</select></div><div><label for="resource-category">Service category</label><select class="inp" id="resource-category" name="category">${JOURNEY_CATEGORIES.map(item=>`<option ${item===category?'selected':''}>${e(item)}</option>`).join('')}</select></div><button class="btn">Search</button></form>
<div class="resource-results"><div class="finder-card"><h3>National starting points</h3><p class="sm">Directories of nearby services. Listings can change.</p><div class="task-tools">${ext(JOURNEY_RESOURCES.local.url,'Open 211','o s')}${ext(JOURNEY_RESOURCES.findhelp.url,'Open Findhelp','o s')}${category==='Legal help'?ext(JOURNEY_RESOURCES.immDir.url,'Immigration legal directory','o s'):''}</div></div>
<div class="finder-card"><h3>Search the web</h3><p class="sm">Searching for <b>${e(terms||'newcomer support')}</b>. Imminent does not review these results.</p><div class="task-tools">${ext(webQuery,'Web search','o s')}${ext(mapQuery,'Map search','o s')}</div></div></div></section>`;
}
function journey(){
  const progress=journeyProgress(),next=nextJourneyTask(),currentStage=next&&!next.custom?stageForTask(next.id).id:null;
  const nextStageIndex=next&&!next.custom?JOURNEY.findIndex(stage=>stage.id===stageForTask(next.id).id):-1;
  const nextStageLabel=nextStageIndex>=0?`Stage ${nextStageIndex+1} · ${JOURNEY[nextStageIndex].title}`:'My personal tasks';
  const requestedStage=resolveStageId(S.openStage)||(S.openTask&&!findTask(S.openTask)?.custom?stageForTask(S.openTask).id:null)||currentStage;
  const openStage=JOURNEY.some(stage=>stage.id===requestedStage)?requestedStage:JOURNEY[0].id;
  const stageStatus=stats=>stats.total===0?'All tasks skipped':`${stats.completed} of ${stats.total} done`;
  const nextUp=next?`<section class="next-up" aria-labelledby="next-up-title"><p class="next-up-label">Next up <span class="next-up-stage">${e(nextStageLabel)}</span></p><h2 id="next-up-title">${e(next.title)}</h2>${next.what&&next.what!==next.title?`<p class="next-up-copy">${e(next.what)}</p>`:''}<div class="next-up-footer">${next.custom?'':`<span class="next-up-time">About ${e(next.time)}</span>`}<div class="journey-actions"><button class="btn" data-a="openTask" data-taskid="${e(next.id)}">Open task</button><button class="text-action" data-a="scrollTo" data-target="resource-finder">Find local help</button></div></div></section>`
    :progress.total?`<section class="next-up next-up-done"><p class="next-up-label">All done</p><h2>You have finished every task on your journey.</h2><p class="next-up-copy">Your notes stay here. You can add a personal task below, or change a task's status at any time.</p></section>`:'';
  return `<div class="journey-overview">
<header class="journey-title"><div class="journey-title-copy"><h1>My Journey</h1><p class="lead">Six stages of settling in. Open a task to see what to do and where to find help. If a task does not apply to you, set it to Skipped.</p><p class="journey-personalize">${S.plan?`Ordered by your plan. <button class="text-action" data-a="nav" data-v="timeline">See or change your plan</button>`:`<button class="text-action" data-a="nav" data-v="timeline">Build your journey</button> to put these tasks in the order that fits you.`}</p></div><div class="journey-progress-summary"><p class="journey-progress-caption"><strong>${progress.completed} of ${progress.total}</strong> tasks completed</p><div class="journey-progress-bar" data-progress-bar="journey" role="progressbar" aria-label="Journey progress" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100" aria-valuetext="${progress.completed} of ${progress.total} tasks completed"><i style="width:${progress.percent}%"></i></div></div></header>
${nextUp}
</div>
<p class="storage-notice">${saveStatus()} <button class="text-action" data-a="nav" data-v="acc">${S.demoProfile?'Profile details':'Create a demo profile'}</button></p>
<div class="journey-roadmap-layout">
<nav class="journey-roadmap" aria-label="Journey stages">${JOURNEY.map((stage,index)=>{
  const stats=stageProgress(stage),isCurrent=stage.id===openStage,isComplete=stats.total>0&&stats.completed===stats.total;
  return `<button type="button" class="roadmap-card ${isComplete?'complete':''} ${isCurrent?'current':''}" data-a="toggleStage" data-stageid="${e(stage.id)}" data-v="${e(stage.id)}" aria-expanded="${isCurrent}" aria-controls="stage-${e(stage.id)}"><span class="roadmap-number" aria-hidden="true">${isComplete?'✓':index+1}</span><span class="roadmap-copy"><span class="roadmap-title">${e(stage.title)}</span><span class="roadmap-status">${stageStatus(stats)}</span></span></button>`;
}).join('')}</nav>
<div class="roadmap-details">${JOURNEY.map((stage,index)=>{
  const stats=stageProgress(stage),isCurrent=stage.id===openStage,skipped=stage.tasks.length-stats.total;
  return `<section class="roadmap-stage-panel" id="stage-${e(stage.id)}" aria-labelledby="stage-title-${e(stage.id)}" ${isCurrent?'':'hidden'}><header class="roadmap-detail-header"><span class="roadmap-detail-number">Stage ${index+1}</span><h2 id="stage-title-${e(stage.id)}">${e(stage.title)}</h2><p>${e(stage.summary)}</p><span class="roadmap-detail-count">${stats.total?`${stats.completed} of ${stats.total} tasks completed`:'All tasks skipped'}${stats.total&&skipped?` · ${skipped} skipped`:''}</span></header><div class="stage-tasks" id="stage-panel-${e(stage.id)}">${stage.tasks.map(journeyTaskCard).join('')}</div></section>`;
}).join('')}
<section class="personal-stage" id="personal-tasks" tabindex="-1" aria-labelledby="personal-title"><h2 id="personal-title">My personal tasks</h2><p>Add a step that matters to your own situation. Personal tasks stay in this browser and are not counted in your progress.</p>${personalTasksView()||'<p class="empty-state">No personal tasks yet.</p>'}<form data-f="personalTask" class="personal-form"><label for="new-task-title">Task</label><input class="inp" id="new-task-title" name="title" maxlength="100" required placeholder="e.g. Ask the library about computer access"><label for="new-task-notes">Note (optional)</label><textarea class="inp" id="new-task-notes" name="notes" rows="2" maxlength="240"></textarea><button class="btn o" type="submit">Add task</button></form></section>${resourceFinder()}</div></div>`;
}
const replaceJourneyHash=hash=>history.replaceState(history.state,'',`${location.pathname}${location.search}#${encodeURIComponent(hash)}`);
// Accept stage IDs ("employment") and older numbered links ("stage-5").
const resolveStageId=value=>{if(JOURNEY.some(stage=>stage.id===value))return value;const index=/^\d+$/.test(value||'')?Number(value)-1:-1;return JOURNEY[index]?.id||''};
function journeyHeaderHeight(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))||76}
function scrollJourneyTarget(target,focusTarget){
  if(!target)return;
  const top=target.getBoundingClientRect().top+window.scrollY-journeyHeaderHeight()-16;
  window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  focusTarget?.focus({preventScroll:true});
}
function setTaskStatus(id,status){
  if(!TASK_STATUSES.includes(status))return;
  const state=S.journey[id]||{status:'not-started',notes:'',date:''};
  state.status=status;
  if(status==='completed')state.completedAt=new Date().toISOString();
  S.journey[id]=state;S.statusMenu='';S.motionStatus=id;
  if(!findTask(id)?.custom)S.openStage=stageForTask(id).id;
  save();
  S.toast='';
  render();
  document.getElementById(`status-dot-${id}`)?.focus({preventScroll:true});
}
function openTask(taskId){
  const task=findTask(taskId);
  if(!task)return;
  if(!task.custom)S.openStage=stageForTask(taskId).id;
  S.openTask=taskId;S.motionOpen=taskId;
  if(S.page!=='journey'){go('journey',null,`task-${taskId}`);return}
  replaceJourneyHash(`task-${taskId}`);
  render();
  requestAnimationFrame(()=>{
    const row=document.getElementById(`task-${taskId}`);
    scrollJourneyTarget(row,row?.querySelector('.task-disclosure'));
  });
}
function selectJourneyStage(stageId){
  S.openStage=stageId;
  S.openTask='';
  render();
  requestAnimationFrame(()=>scrollJourneyTarget(document.getElementById(`stage-${stageId}`)));
}
function revealJourneyHash(){
  const hash=decodeURIComponent(location.hash.slice(1));
  if(hash.startsWith('task-')){openTask(hash.slice(5));return}
  if(hash.startsWith('stage-')){const stageId=resolveStageId(hash.slice(6));if(stageId)selectJourneyStage(stageId);return}
  const target=hash==='personal'?document.querySelector('.personal-stage'):hash==='local-help'?document.getElementById('resource-finder'):hash?document.getElementById(hash):null;
  if(target)requestAnimationFrame(()=>scrollJourneyTarget(target));
}
window.addEventListener('hashchange',()=>{if(S.page==='journey')revealJourneyHash()});
/* ===== BUILD YOUR JOURNEY =====
   A rules-based planner. It never invents tasks or advice: it only reorders the
   existing My Journey tasks from the person's answers and says why each one moved. */
const BYJ_ARRIVAL={new:'Less than 3 months',settling:'3 to 12 months',year:'More than a year'};
const BYJ_NEEDS={
  housing:{label:'A place to live',tasks:['find-housing-help','understand-renting','utilities-services']},
  legal:{label:'Immigration or legal questions',tasks:['find-reliable-legal','avoid-scams','find-legal-help','understand-documents']},
  work:{label:'Finding work',tasks:['employment-resources','prepare-resume','job-applications','interview-preparation','workplace-expectations']},
  school:{label:'School for children',tasks:['school-enrollment','education-options']},
  english:{label:'Learning English',tasks:['english-learning','community-education']},
  money:{label:'Money and banking',tasks:['banking']},
  transport:{label:'Getting around',tasks:['transportation']},
  people:{label:'Meeting people',tasks:['same-language-community','cultural-communities','community-organizations','local-events','participate']}
};
const BYJ_CHILDREN={yes:'Yes',no:'No',skip:'I prefer not to say'};
const BYJ_STEPS=['arrival','needs','children','english','place','check'];
const BYJ_QUESTIONS=BYJ_STEPS.length-1;
function normalizePlan(raw){
  if(!raw||typeof raw!=='object')return null;
  const needs=Array.isArray(raw.needs)?raw.needs.filter(n=>BYJ_NEEDS[n]).slice(0,3):[];
  const arrival=BYJ_ARRIVAL[raw.arrival]?raw.arrival:'';
  if(!arrival&&!needs.length)return null;
  return {arrival,needs:[...new Set(needs)],children:BYJ_CHILDREN[raw.children]?raw.children:'skip',builtAt:typeof raw.builtAt==='string'?raw.builtAt.slice(0,40):''};
}
// Returns every built-in task in plan order, each with the reasons it moved.
function planOrder(plan=S.plan){
  const base=JOURNEY.flatMap((stage,si)=>stage.tasks.map((task,ti)=>({task,stage,tier:10,score:si*10+ti,reasons:[],mayNotApply:false})));
  if(!plan)return base;
  const byId=Object.fromEntries(base.map(item=>[item.task.id,item]));
  const lift=(item,tier,score,reason)=>{if(tier<item.tier){item.tier=tier;item.score=score}item.reasons.push(reason)};
  // Tier 0: newly arrived people start with Getting Started. Tiers 1-3: chosen needs, in the order chosen.
  if(plan.arrival==='new')['understand-area','find-services'].forEach((id,k)=>byId[id]&&lift(byId[id],0,k,'You arrived recently'));
  plan.needs.forEach((need,rank)=>BYJ_NEEDS[need].tasks.forEach((id,k)=>byId[id]&&lift(byId[id],1+rank,k,`You chose “${BYJ_NEEDS[need].label}”`)));
  if(['A1','A2'].includes(S.lv)&&byId['english-learning'])lift(byId['english-learning'],4,0,`Your English level is ${S.lv}`);
  // Later: things people who have been here a while may have done, and school when no children need it.
  if(plan.arrival==='year')JOURNEY[0].tasks.forEach(t=>{const item=byId[t.id];if(item.tier===10){item.tier=20}item.reasons.push('You may have done this already')});
  if(plan.children==='no'&&byId['school-enrollment']){const item=byId['school-enrollment'];item.tier=30;item.mayNotApply=true;item.reasons=['No children need school, so this may not apply']}
  return base.sort((a,b)=>a.tier-b.tier||a.score-b.score);
}
const planGoal=plan=>({work:'work',english:'learn',people:'belong'}[plan?.needs?.[0]]||'settle');
S.plan=normalizePlan(S.plan);
function byjQuestion(step,draft){
  const opt=(name,value,label,checked,type='radio',extra='')=>`<label class="byj-option ${checked?'is-checked':''}"><input type="${type}" name="${name}" value="${e(value)}" ${checked?'checked':''} ${extra}><span class="byj-option-mark" aria-hidden="true"></span><span class="byj-option-label">${e(label)}</span></label>`;
  if(step==='arrival')return `<fieldset class="byj-fieldset"><legend><span class="byj-q">How long have you been in the United States?</span></legend><div class="byj-options">${Object.entries(BYJ_ARRIVAL).map(([k,v])=>opt('arrival',k,v,draft.arrival===k)).join('')}</div></fieldset>`;
  if(step==='needs'){const full=draft.needs.length>=3;return `<fieldset class="byj-fieldset"><legend><span class="byj-q">What do you need help with first?</span><span class="byj-hint">Choose up to three, most important first.</span></legend><div class="byj-options byj-options-grid">${Object.entries(BYJ_NEEDS).map(([k,v])=>{const pos=draft.needs.indexOf(k);return `<label class="byj-option byj-need ${pos>=0?'is-checked':''}"><input type="checkbox" name="needs" value="${k}" ${pos>=0?'checked':''} ${full&&pos<0?'disabled':''}><span class="byj-rank" aria-hidden="true">${pos>=0?pos+1:''}</span><span class="byj-option-label">${e(v.label)}</span>${pos>=0?`<span class="visually-hidden">, choice ${pos+1}</span>`:''}</label>`}).join('')}</div><p class="byj-count" aria-live="polite">${draft.needs.length} of 3 chosen</p></fieldset>`}
  if(step==='children')return `<fieldset class="byj-fieldset"><legend><span class="byj-q">Do any children in your home need to go to school?</span><span class="byj-hint">This only decides whether school tasks come early or late.</span></legend><div class="byj-options">${Object.entries(BYJ_CHILDREN).map(([k,v])=>opt('children',k,v,draft.children===k)).join('')}</div></fieldset>`;
  if(step==='english')return `<fieldset class="byj-fieldset"><legend><span class="byj-q">How comfortable are you with English?</span><span class="byj-hint">Not a test. Pick what feels right.</span></legend><div class="byj-options byj-levels">${[['A1','Just starting'],['A2','Simple everyday phrases'],['B1','Most daily conversations'],['B2','Comfortable in most situations'],['C1','Very comfortable'],['C2','Fluent']].map(([lv,label])=>opt('lv',lv,`${lv} · ${label}`,draft.lv===lv)).join('')}</div></fieldset>`;
  return `<fieldset class="byj-fieldset"><legend><span class="byj-q">Where are you living? <span class="byj-optional">(optional)</span></span><span class="byj-hint">A county and state is enough. Do not enter a street address.</span></legend><label class="visually-hidden" for="byj-county">County and state</label><input class="inp byj-input" id="byj-county" name="county" maxlength="80" value="${e(draft.county)}" placeholder="e.g. Sacramento County, CA" autocomplete="off"></fieldset>`;
}
function byjCheck(draft){
  const rows=[['How long in the U.S.',BYJ_ARRIVAL[draft.arrival]||'Not answered',0],['Help needed first',draft.needs.map((n,i)=>`${i+1}. ${BYJ_NEEDS[n].label}`).join(', ')||'Not answered',1],['Children who need school',BYJ_CHILDREN[draft.children],2],['English level',draft.lv||'Not answered',3],['Where you live',draft.county||'Not given',4]];
  return `<h2 class="byj-q" id="byj-check-title" tabindex="-1">Check your answers</h2><dl class="summary-list">${rows.map(([k,v,step])=>`<div class="summary-row"><dt>${e(k)}</dt><dd>${e(v)}</dd><dd class="summary-action"><button type="button" class="text-action" data-a="byjGo" data-v="${step}">Change<span class="visually-hidden"> ${e(k.toLowerCase())}</span></button></dd></div>`).join('')}</dl>`;
}
function byjWizard(){
  const draft=S.bqDraft,step=BYJ_STEPS[S.bq],check=step==='check';
  const canNext=step==='arrival'?!!draft.arrival:step==='needs'?draft.needs.length>0:true;
  const back=S.bq?`<button type="button" class="back-link" data-a="byjBack"><span aria-hidden="true">←</span> Back</button>`:S.plan?`<button type="button" class="back-link" data-a="byjCancel"><span aria-hidden="true">←</span> Back to your plan</button>`:'';
  return `<section class="byj-wizard" aria-labelledby="byj-title">${back}<div class="progress-track" aria-hidden="true"><i style="width:${Math.min(S.bq+1,BYJ_QUESTIONS)/BYJ_QUESTIONS*100}%"></i></div><p class="byj-step" id="byj-title">${check?'Last step':`Question ${S.bq+1} of ${BYJ_QUESTIONS}`}</p><form class="byj-form" data-f="byj" data-step="${step}" novalidate>${!canNext&&S.byjError?`<div class="notice notice-error" role="alert"><b>There is a problem.</b> ${step==='arrival'?'Choose one answer to continue.':'Choose at least one thing you need help with.'}</div>`:''}<div class="panel byj-card" data-step-card="${S.bq}">${check?byjCheck(draft):byjQuestion(step,draft)}</div><div class="byj-nav"><button class="btn" type="submit">${check?'Build my plan':S.bqReturn?'Save and go back':'Continue'}</button></div></form></section>`;
}
function byjResult(){
  const order=planOrder(),next=order.filter(item=>!['completed','skipped'].includes(taskState(item.task).status));
  const top=next.slice(0,6),later=next.filter(item=>item.mayNotApply);
  const summary=[BYJ_ARRIVAL[S.plan.arrival],...S.plan.needs.map(n=>BYJ_NEEDS[n].label),`English ${S.lv}`,S.county].filter(Boolean);
  return `<section class="byj-result" aria-labelledby="byj-result-title"><div class="byj-result-head"><div><p class="byj-step">Your plan</p><h2 id="byj-result-title" tabindex="-1">${top.length?'Start with these':'You have finished every task in your plan'}</h2><p class="byj-summary">${summary.map(e).join(' · ')}</p></div><div class="byj-result-actions"><button class="btn" data-a="nav" data-v="journey">Open My Journey <span aria-hidden="true">→</span></button><button class="text-action" data-a="byjEdit">Change answers</button></div></div>
<ol class="byj-plan">${top.map((item,i)=>`<li class="byj-plan-item" style="--i:${i}"><span class="byj-plan-num" aria-hidden="true">${i+1}</span><div class="byj-plan-copy"><span class="byj-plan-stage">${e(item.stage.title)}</span><h3><button class="byj-plan-link" data-a="openTask" data-taskid="${e(item.task.id)}">${e(item.task.title)}</button></h3>${item.reasons.length?`<p class="byj-plan-why">${e([...new Set(item.reasons)].join(' · '))}</p>`:''}</div><span class="byj-plan-time">About ${e(item.task.time)}</span></li>`).join('')}</ol>
${later.length?`<p class="byj-later">Moved to the end: ${later.map(item=>e(item.task.title)).join(', ')}. You can set it to Skipped in My Journey if it does not apply.</p>`:''}
<p class="byj-note">My Journey now follows this order for “Next up”. Your answers stay in this browser${S.demoProfile?'':' until you close this tab'}, and you can change them any time.</p></section>`;
}
// Copy what is on screen into the draft (used before Back so no answer is lost).
function byjCapture(){
  const form=document.querySelector('[data-f="byj"]');if(!form||!S.bqDraft)return;
  const d=S.bqDraft,step=form.dataset.step,fd=new FormData(form);
  if(step==='arrival')d.arrival=BYJ_ARRIVAL[fd.get('arrival')]?fd.get('arrival'):d.arrival;
  if(step==='children')d.children=BYJ_CHILDREN[fd.get('children')]?fd.get('children'):d.children;
  if(step==='english')d.lv=LV.includes(fd.get('lv'))?fd.get('lv'):d.lv;
  if(step==='place')d.county=String(fd.get('county')||'').trim().slice(0,80);
}
function byjFocus(){requestAnimationFrame(()=>(document.querySelector('.byj-card input:checked')||document.querySelector('.byj-card input:not([disabled])')||document.getElementById('byj-check-title'))?.focus({preventScroll:true}))}
function byjSubmit(form){
  byjCapture();
  const d=S.bqDraft,step=form.dataset.step;
  if(step==='arrival'&&!d.arrival){S.byjError=true;render();return byjFocus()}
  if(step==='needs'&&!d.needs.length){S.byjError=true;render();return byjFocus()}
  S.byjError=false;
  if(S.bqReturn){S.bqReturn=false;S.bq=BYJ_STEPS.length-1;S.motionStep='next';render();return byjFocus()}
  if(S.bq<BYJ_STEPS.length-1){S.bq++;S.motionStep='next';render();return byjFocus()}
  if(d.county&&PII.test(d.county)){toast('Please enter only a county and state, not personal details.');return}
  S.plan={arrival:d.arrival,needs:d.needs.slice(0,3),children:d.children,builtAt:new Date().toISOString()};
  if(d.lv){S.lv=d.lv;S.done.level=true}
  S.county=d.county;S.goal=planGoal(S.plan);S.bqDraft=null;S.bq=0;S.openStage='';S.motionPlan=true;
  save();render();
  const result=document.querySelector('.byj-result');scrollJourneyTarget(result,result?.querySelector('h2'));
}
function timeline(){
 const plan=PLAN[planGoal(S.plan)]||PLAN.settle;
 if(!S.bqDraft&&!S.plan)S.bqDraft={arrival:'',needs:[],children:'skip',lv:S.done.level?S.lv:'',county:S.county};
 const editing=!!S.bqDraft;
 return `<section class="timeline-intro">${pageHeader('Build your journey','Answer a few questions and Imminent will put the My Journey tasks in the order that fits you, and tell you why. It only reorders the existing tasks; it does not give legal advice.','byj-hero')}
 ${editing?byjWizard():byjResult()}
 <section class="label-section label-content byj-more"><div class="label"><h2>Beyond your tasks</h2><p>Other parts of Imminent that fit your answers.</p></div><div class="content">
 <section class="journey" aria-label="Other suggestions">${plan.map((step,i)=>`<article class="mile"><div class="mile-num" aria-hidden="true">${i+1}</div><div class="mile-body"><h3>${e(step.title)}</h3><p>${e(step.detail)}</p></div><div class="mile-actions"><button class="text-action" data-a="nav" data-v="${step.page}" ${step.sub?`data-sub="${step.sub}"`:''}>Open ${e(navText(step.page==="pron"?"lang":step.page,"en"))}</button></div></article>`).join('')}</section></div></section>
 </section>`;
}
function supportIcon(name){
 const paths={resource:'<path d="M5 3.75h9l5 5v11.5H5z"/><path d="M14 3.75v5h5M8.5 13h7M8.5 16.5h7"/>',learning:'<path d="M4 5.5c3-1.5 6-1.5 8 0v13c-2-1.5-5-1.5-8 0zM20 5.5c-3-1.5-6-1.5-8 0v13c2-1.5 5-1.5 8 0z"/><path d="M8 9h1.5M8 12h1.5M15 9h1.5M15 12h1.5"/>',community:'<path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M17 11a3.5 3.5 0 1 0-1.5-6.7M17 14.5h1a4 4 0 0 1 4 4V20"/>'};
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
function home(){
 const progress=journeyProgress(),next=nextJourneyTask(),started=Object.values(S.journey).some(st=>st&&st.status&&st.status!=='not-started');
 const current=next?JOURNEY.find(item=>item.tasks.some(task=>task.id===next.id)):JOURNEY[JOURNEY.length-1];
 const currentStage=current||JOURNEY[0],currentIndex=JOURNEY.findIndex(item=>item.id===currentStage.id);
 const currentStats=stageProgress(currentStage),currentFraction=currentStats.total?currentStats.completed/currentStats.total:0;
 const routeProgress=JOURNEY.length>1?Math.max(0,Math.min(1,(currentIndex+currentFraction)/(JOURNEY.length-1))):0;
 const firstResources=RES.filter(resource=>resource.s==='legal').slice(0,4);
 const hardTasks=JOURNEY.flatMap(item=>item.tasks).filter(task=>task.obstacle&&task.resources?.some(id=>JOURNEY_RESOURCES[id])).slice(0,5);
 const languageLessonCount=Object.keys(LS).length;
 return `<section class="home-hero" aria-labelledby="home-title"><div class="hero-glow" aria-hidden="true"></div><svg class="hero-contours" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="white" stroke-width="1"><path d="M-80 120C180 20 340 240 580 120S980 15 1190 120s310 180 520 45"/><path d="M-80 175C180 75 340 295 580 175s400-105 610 0 310 180 520 45"/><path d="M-80 230C180 130 340 350 580 230s400-105 610 0 310 180 520 45"/><path d="M-80 285C180 185 340 405 580 285s400-105 610 0 310 180 520 45"/><path d="M-80 340C180 240 340 460 580 340s400-105 610 0 310 180 520 45"/><path d="M-80 395C180 295 340 515 580 395s400-105 610 0 310 180 520 45"/><path d="M-80 450C180 350 340 570 580 450s400-105 610 0 310 180 520 45"/></g></svg><div class="container hero-layout"><div class="hero-heading"><h1 id="home-title" class="home-display"><span class="line-mask"><span>${started?'Welcome back. Pick up where you left off.':'Know your next step in the United States.'}</span></span></h1></div><div class="hero-intro"><div class="hero-copy"><p class="lead">Imminent breaks settling in into clear tasks. Each task links to trusted resources, English practice for that situation, and communities near you.</p></div><div class="hero-actions">${started&&next?`<button class="btn" data-a="openTask" data-taskid="${e(next.id)}">Continue your journey <span aria-hidden="true">→</span></button>`:'<button class="btn" data-a="nav" data-v="journey">Start your journey <span aria-hidden="true">→</span></button>'}<button class="text-action" data-a="nav" data-v="imm">Find legal help <span aria-hidden="true">→</span></button></div></div><div class="hero-route" aria-label="Journey route" style="--stage-count:${JOURNEY.length};--route-progress:${routeProgress}"><div class="route-track" aria-hidden="true"><span class="route-track-fill"></span></div>${JOURNEY.map((stage,index)=>{const stats=stageProgress(stage),isCurrent=stage.id===currentStage.id,isComplete=stats.total>0&&stats.completed===stats.total,stageNext=stage.tasks.find(task=>taskState(task).status!=='completed'&&taskState(task).status!=='skipped');return `<button class="route-stop ${isCurrent?'current':''} ${isComplete?'complete':''} home-reveal" data-a="stageNav" data-stageid="${e(stage.id)}" style="--route-index:${index}" aria-label="${e(stage.title)} — ${stats.completed} of ${stats.total} tasks"><span class="route-flag-slot">${isCurrent?`<span class="route-here">${started?'You are here':'Start here'}</span>`:''}</span><span class="route-numeral">${String(index+1).padStart(2,'0')}</span><span class="route-node-slot"><span class="route-node" aria-hidden="true"><span class="route-node-core"></span></span></span><span class="route-label"><strong>${e(stage.title)}</strong><small>${stats.completed} of ${stats.total} tasks</small>${isCurrent&&stageNext?`<span class="route-next">Next: ${e(stageNext.title)}</span><span class="route-continue">Continue <i aria-hidden="true">→</i></span>`:''}</span></button>`}).join('')}<div class="route-preview" role="tooltip" aria-hidden="true"><div class="route-preview-content"></div></div></div><a class="hero-chevron" href="#stage-index" aria-label="Scroll to all journey stages"><span></span></a></div></section>
 <section class="stage-index" id="stage-index"><div class="container"><div class="stage-index-head home-reveal"><h2>Every task has a way forward</h2></div><div class="stage-rows">${JOURNEY.map((stage,index)=>{const stats=stageProgress(stage),tasks=stage.tasks.slice(0,3);return `<article class="stage-index-item home-reveal" style="--reveal-index:${index}"><div class="stage-index-row" data-a="stageNav" data-stageid="${e(stage.id)}" data-stage-row aria-expanded="false"><span class="stage-index-num">${String(index+1).padStart(2,'0')}</span><span class="stage-index-name">${e(stage.title)}</span><span class="stage-index-count">${stats.completed}/${stats.total} tasks</span><button class="stage-index-arrow" data-a="stageNav" data-stageid="${e(stage.id)}" aria-label="Go to ${e(stage.title)}">→</button></div><div class="stage-index-details"><div class="stage-index-details-inner"><p>${e(stage.summary)}</p><div class="stage-index-tasks">${tasks.map(task=>`<button class="stage-task-link" data-a="openTask" data-taskid="${e(task.id)}"><i class="${taskState(task).status==='completed'?'done':''}"></i><span>${e(task.title)}</span><small>${e(task.time)}</small></button>`).join('')}</div><div class="stage-progress-dots" aria-label="${stats.completed} of ${stats.total} tasks complete">${stage.tasks.map(task=>`<i class="${taskState(task).status==='completed'?'done':''}"></i>`).join('')}</div></div></div></article>`}).join('')}</div></div></section>
 ${hardTasks.length?`<section class="hard-band"><div class="container"><h2 class="home-reveal">When a task gets hard</h2><div class="hard-layout home-reveal" style="--reveal-index:1"><div class="hard-task-list">${hardTasks.map((task,index)=>`<button class="hard-task ${index===0?'selected':''}" data-hard-task="${index}" aria-pressed="${index===0}">${e(task.title)}</button>`).join('')}</div><div class="hard-links">${hardTasks.map((task,index)=>`<div class="hard-resource-panel ${index===0?'selected':''}" data-hard-panel="${index}" aria-hidden="${index!==0}" ${index?'inert':''}><p>${e(task.obstacle.title)}</p>${task.resources.filter(id=>JOURNEY_RESOURCES[id]).slice(0,5).map(id=>`<a class="hard-row" href="${e(JOURNEY_RESOURCES[id].url)}" target="_blank" rel="noopener noreferrer"><small>${e(JOURNEY_RESOURCES[id].kind||'Resource')}</small><span>${e(JOURNEY_RESOURCES[id].name)} <span class="ext-mark" aria-hidden="true">↗</span></span><span class="visually-hidden"> (opens external site)</span></a>`).join('')}</div>`).join('')}</div></div></div></section>`:''}
 <section class="support-bands"><div class="container"><article class="support-band immigration-band home-reveal"><div><h2>Immigration Support</h2><button class="text-action" data-a="nav" data-v="imm">Go to Immigration Support <span aria-hidden="true">→</span></button></div><div>${firstResources.map(resource=>`<a class="support-resource" href="${e(resource.u)}" target="_blank" rel="noopener noreferrer"><span>${e(resource.t)}</span><small>${e(resource.org)}</small><i aria-hidden="true">→</i></a>`).join('')}</div></article>
 <article class="support-band language-band"><div><h2>Language Learning</h2><button class="text-action" data-a="nav" data-v="lang">Go to Language Learning <span aria-hidden="true">→</span></button></div><div><div class="level-staircase" role="group" aria-label="English level">${LV.map((level,index)=>`<button data-a="homeLevel" data-v="${level}" data-level="${level}" class="${S.demoProfile&&S.lv===level?'selected':''}" style="--level-height:${72+index*32}px;--level-index:${index}" aria-label="Open ${level} lessons${S.demoProfile&&S.lv===level?', your level':''}" aria-pressed="${S.demoProfile&&S.lv===level}"><span>${level}</span><small>${languageLessonCount} lessons</small>${S.demoProfile&&S.lv===level?'<i class="level-you">You</i>':''}</button>`).join('')}</div><button class="plain-link" data-a="nav" data-v="lang">Choose a lesson <span aria-hidden="true">→</span></button></div></article>
 <article class="support-band communities-band home-reveal"><div><h2>Communities</h2><button class="text-action" data-a="nav" data-v="com">Go to Communities <span aria-hidden="true">→</span></button></div><div><form class="home-location" data-f="cloc"><label class="home-location-label" for="home-location">Find communities near you</label><div class="giant-search"><input id="home-location" name="county" value="${e(S.county)}" placeholder="City, county, or ZIP"><input type="hidden" name="cult" value="${e(S.cult)}"><input type="hidden" name="language" value="${e(S.communityLanguage)}"><input type="hidden" name="category" value="${e(S.communityCategory)}"><button class="round-arrow" type="submit" aria-label="Search communities">→</button></div></form></div></article></div></section>
 <section class="ice-band"><div class="container"><div><h2>If immigration agents contact you</h2><p>Official ICE information and independent know-your-rights resources, in one place.</p></div><button class="ice-button" data-a="nav" data-v="ice">Go to ICE information <span aria-hidden="true">→</span></button></div></section>`;
}
function setupRoutePreview(hero){
 const route=hero.querySelector('.hero-route');
 const preview=route?.querySelector('.route-preview');
 const content=preview?.querySelector('.route-preview-content');
 if(!route||!preview||!content)return;
 const stops=[...route.querySelectorAll('.route-stop')];
 const positions=new Map();
 let routeWidth=0,heroRouteTop=0,heroHeight=0,previewStop=null,openTimer=0,closeTimer=0,contentFrame=0;
 const cacheRects=()=>{
  const routeRect=route.getBoundingClientRect(),heroRect=hero.getBoundingClientRect();
  routeWidth=route.clientWidth;
  heroRouteTop=routeRect.top-heroRect.top;
  heroHeight=hero.clientHeight;
  const numeralRow=stops[0]?.querySelector('.route-numeral')?.getBoundingClientRect();
  if(numeralRow)preview.style.setProperty('--preview-bottom',`${route.clientHeight-(numeralRow.top-routeRect.top)+14}px`);
  positions.clear();
  stops.forEach(stop=>{
   const node=stop.querySelector('.route-node-slot')?.getBoundingClientRect();
   const stopRect=stop.getBoundingClientRect();
   if(node)positions.set(stop,{
    nodeCenter:node.left+node.width/2-routeRect.left,
    stopTop:stopRect.top-routeRect.top,
    stopBottom:stopRect.bottom-routeRect.top
   });
  });
  preview.style.setProperty('--preview-y',`${Math.max(0,106-heroRouteTop)}px`);
 };
 cacheRects();
 if(typeof ResizeObserver==='function'){
  const resizeObserver=new ResizeObserver(cacheRects);
  resizeObserver.observe(hero);
  const heroLayout=hero.querySelector('.hero-layout');
  if(heroLayout)resizeObserver.observe(heroLayout);
  resizeObserver.observe(route);
  stops.forEach(stop=>resizeObserver.observe(stop));
 }
 document.fonts?.ready.then(cacheRects);
 document.fonts?.addEventListener('loadingdone',cacheRects);
 const positionPreview=stop=>{
  const position=positions.get(stop);
  if(!position)return;
  const maxLeft=Math.max(0,routeWidth-264);
  const left=Math.max(0,Math.min(maxLeft,position.nodeCenter-28));
  preview.style.setProperty('--preview-x',`${left}px`);
  preview.style.setProperty('--preview-notch',`${position.nodeCenter-left}px`);
  if(matchMedia('(max-width:1023px)').matches){
   const belowTop=position.stopBottom+8;
   preview.style.top=`${belowTop+124<=heroHeight?belowTop:Math.max(0,position.stopTop-132)}px`;
   preview.style.bottom='auto';
  }else{
   preview.style.removeProperty('top');
   preview.style.removeProperty('bottom');
  }
 };
 const renderContent=stop=>{
  const stage=JOURNEY[stops.indexOf(stop)];
  if(!stage)return;
  const html=`<span class="route-preview-copy">${e(stage.summary)}</span><span class="route-preview-dots" aria-hidden="true">${stage.tasks.map(task=>`<i class="${taskState(task).status==='completed'?'done':''}"></i>`).join('')}</span>`;
  if(preview.classList.contains('is-visible')&&previewStop!==stop){
   content.classList.add('is-changing');
   cancelAnimationFrame(contentFrame);
   contentFrame=requestAnimationFrame(()=>{
    content.innerHTML=html;
    contentFrame=requestAnimationFrame(()=>content.classList.remove('is-changing'));
   });
  }else content.innerHTML=html;
 };
 const hidePreview=()=>{
  preview.classList.remove('is-visible','is-moving');
  preview.setAttribute('aria-hidden','true');
  preview.removeAttribute('data-stage-id');
  previewStop=null;
 };
 const closePreview=(immediate=false)=>{
  clearTimeout(openTimer);
  clearTimeout(closeTimer);
  if(immediate){hidePreview();return}
  closeTimer=window.setTimeout(hidePreview,140);
 };
 closeActiveRoutePreview=()=>closePreview(true);
 const openPreview=(stop,immediate=false)=>{
  clearTimeout(closeTimer);
  const open=()=>{
   if(!positions.has(stop))return;
   const moving=preview.classList.contains('is-visible')&&previewStop!==stop;
   if(previewStop!==stop)renderContent(stop);
   positionPreview(stop);
   previewStop=stop;
   preview.dataset.stageId=stop.dataset.stageid||'';
   preview.classList.toggle('is-moving',moving);
   preview.classList.add('is-visible');
   preview.setAttribute('aria-hidden','false');
  };
  clearTimeout(openTimer);
  if(immediate)open();else openTimer=window.setTimeout(open,70);
 };
 stops.forEach(stop=>{
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   stop.addEventListener('pointerenter',()=>openPreview(stop));
   stop.addEventListener('pointerleave',()=>closePreview());
  }
  stop.addEventListener('focus',()=>openPreview(stop,true));
  stop.addEventListener('blur',event=>{
   if(!event.relatedTarget?.closest('.route-stop'))closePreview(true);
  });
  stop.addEventListener('route-preview:open-touch',()=>openPreview(stop,true));
 });
 preview.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
 preview.addEventListener('pointerleave',()=>closePreview());
}
let homeTeardown=null;
function setupHomeEnhancements(){
 homeTeardown?.abort();
 homeTeardown=new AbortController();
 const signal=homeTeardown.signal,observers=[],track=o=>(observers.push(o),o);
 signal.addEventListener('abort',()=>observers.forEach(o=>o.disconnect()));
 const hero=document.querySelector('.home-hero');
 if(!hero)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stageItems=[...document.querySelectorAll('.stage-index-item')];
 const revealItems=[...document.querySelectorAll('.home-reveal,.language-band,.ice-band')];
 const hardButtons=[...document.querySelectorAll('[data-hard-task]')];
 let activeHard=0,hardTimer=0,scrollFrame=0,pointerFrame=0;
 signal.addEventListener('abort',()=>{clearInterval(hardTimer);cancelAnimationFrame(scrollFrame);cancelAnimationFrame(pointerFrame)});
 setupRoutePreview(hero);
 if(reduced||typeof IntersectionObserver!=='function')return;
 const headline=hero.querySelector('h1');
 const prepareHeadline=()=>{
  if(headline){
   const lines=[];
   const textNode=headline.querySelector('.line-mask > span')?.firstChild;
   const text=textNode?.textContent||'';
   const wordPattern=/\S+/g;
   let match;
   while((match=wordPattern.exec(text))){
    const range=document.createRange();
    range.setStart(textNode,match.index);
    range.setEnd(textNode,match.index+match[0].length);
    const top=Math.round(range.getBoundingClientRect().top);
    let line=lines[lines.length-1];
    if(!line||line.top!==top)lines.push(line={top,words:[]});
    line.words.push(match[0]);
   }
   headline.replaceChildren(...lines.map((line,index)=>{
    const mask=document.createElement('span'),content=document.createElement('span');
    mask.className='line-mask';
    mask.style.setProperty('--line-index',index);
    content.textContent=line.words.join(' ');
    mask.append(content);
    return mask;
   }));
  }
  document.documentElement.classList.add('js-home');
 };
 const fontReady=headline&&document.fonts?.load
  ?document.fonts.load(getComputedStyle(headline).font,headline.textContent)
  :document.fonts?.ready;
 if(fontReady)fontReady.then(prepareHeadline);
 else prepareHeadline();
 const revealObserver=track(new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
 }),{threshold:.1}));
 revealItems.forEach(item=>revealObserver.observe(item));
 const heroObserver=track(new IntersectionObserver(entries=>entries.forEach(entry=>hero.classList.toggle('is-visible',entry.isIntersecting)),{threshold:0}));
 heroObserver.observe(hero);
 const glowTarget={x:hero.clientWidth*.7,y:hero.clientHeight*.3},glowCurrent={...glowTarget};
 let heroRect={left:0,top:0};
 const cacheHeroRect=()=>{heroRect=hero.getBoundingClientRect()};
 cacheHeroRect();
 if(typeof ResizeObserver==='function')track(new ResizeObserver(cacheHeroRect)).observe(hero);
 window.addEventListener('resize',cacheHeroRect,{passive:true,signal});
 const updateGlow=()=>{
  pointerFrame=0;
  if(document.hidden||!hero.classList.contains('is-visible'))return;
  glowCurrent.x+=(glowTarget.x-glowCurrent.x)*.08;
  glowCurrent.y+=(glowTarget.y-glowCurrent.y)*.08;
  hero.style.setProperty('--glow-x',`${glowCurrent.x}px`);
  hero.style.setProperty('--glow-y',`${glowCurrent.y}px`);
  if(Math.abs(glowTarget.x-glowCurrent.x)>.1||Math.abs(glowTarget.y-glowCurrent.y)>.1)pointerFrame=requestAnimationFrame(updateGlow);
 };
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  hero.addEventListener('pointermove',event=>{
   glowTarget.x=event.clientX-heroRect.left;
   glowTarget.y=event.clientY-heroRect.top;
   if(!pointerFrame)pointerFrame=requestAnimationFrame(updateGlow);
  },{passive:true});
 }
 const index=document.querySelector('.stage-index'),rows=document.querySelector('.stage-rows');
 let indexRect=null,rowsRect=null;
 const cacheScrollRects=()=>{
  indexRect=index?.getBoundingClientRect()||null;
  rowsRect=rows?.getBoundingClientRect()||null;
  stageItems.forEach(item=>item.style.setProperty('--item-top',`${item.offsetTop}px`));
 };
 cacheScrollRects();
 if(typeof ResizeObserver==='function'&&rows)track(new ResizeObserver(cacheScrollRects)).observe(rows);
 window.addEventListener('resize',cacheScrollRects,{passive:true,signal});
 const onScroll=()=>{
  if(scrollFrame)return;
  scrollFrame=requestAnimationFrame(()=>{
   scrollFrame=0;
   const heroTop=hero.offsetTop-window.scrollY;
   const heroBottom=heroTop+hero.offsetHeight;
   hero.classList.toggle('scrolled',heroTop<-40);
   if(heroBottom>0&&heroTop<innerHeight)hero.style.setProperty('--parallax-y',`${Math.max(-120,Math.min(120,-heroTop*.25))}px`);
   if(rows&&index){
    const rowsTop=rows.offsetTop-window.scrollY;
    const travel=Math.max(1,rows.offsetHeight);
    index.style.setProperty('--index-progress',`${Math.max(0,Math.min(1,(innerHeight*.55-rowsTop)/travel))}`);
    const marker=innerHeight*.5;
    stageItems.forEach(item=>{
     const top=item.offsetTop+rows.offsetTop-window.scrollY;
     const bottom=top+item.offsetHeight;
     item.classList.toggle('is-current',top<=marker&&bottom>=marker);
    });
   }
  });
 };
 window.addEventListener('scroll',onScroll,{passive:true,signal});
 onScroll();
 document.addEventListener('click',event=>{
  if(event.target.closest('.stage-index-item'))return;
  document.querySelectorAll('.stage-index-item.is-expanded').forEach(item=>{
   item.classList.remove('is-expanded');
   item.querySelector('[data-stage-row]')?.setAttribute('aria-expanded','false');
  });
 },{signal});
 stageItems.forEach(item=>item.addEventListener('focusout',event=>{
  if(!item.contains(event.relatedTarget)){
   item.classList.remove('is-expanded');
   item.querySelector('[data-stage-row]')?.setAttribute('aria-expanded','false');
  }
 }));
 if(hardButtons.length){
  let hardInteracted=false,hardVisible=false,hardIntent=0;
  const panels=[...document.querySelectorAll('[data-hard-panel]')];
  panels.forEach(panel=>panel.style.gridArea='1 / 1');
  const hardLinks=document.querySelector('.hard-links');
  if(hardLinks){
   const height=Math.max(...panels.map(panel=>panel.scrollHeight));
   hardLinks.style.setProperty('--hard-height',`${height}px`);
  }
  const selectHard=index=>{
   activeHard=index;
   hardButtons.forEach((button,i)=>{
    const selected=i===index,panel=document.querySelector(`[data-hard-panel="${i}"]`);
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed',String(selected));
    if(panel){panel.classList.toggle('selected',selected);panel.inert=!selected;panel.setAttribute('aria-hidden',String(!selected))}
   });
  };
  const stopHardAdvance=()=>{hardInteracted=true;if(hardTimer){clearInterval(hardTimer);hardTimer=0}};
  const startHardAdvance=()=>{
   // No auto-rotation: the panel changes only when the person points at or chooses a task.
   return;
  };
  const hardSection=document.querySelector('.hard-band');
  if(typeof IntersectionObserver==='function'){
   const hardObserver=track(new IntersectionObserver(entries=>{
    hardVisible=entries[0]?.isIntersecting||false;
    if(hardVisible)startHardAdvance();else stopHardAdvanceTimer();
   },{threshold:.1}));
   hardObserver.observe(hardSection);
  }
  const stopHardAdvanceTimer=()=>{if(hardTimer){clearInterval(hardTimer);hardTimer=0}};
  hardButtons.forEach(button=>{
   button.addEventListener('pointerenter',()=>{
    if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    hardInteracted=true;
    stopHardAdvanceTimer();
    clearTimeout(hardIntent);
    hardIntent=window.setTimeout(()=>{
     selectHard(+button.dataset.hardTask);
    },70);
   },{passive:true});
   button.addEventListener('pointerleave',()=>clearTimeout(hardIntent),{passive:true});
   button.addEventListener('focus',()=>{stopHardAdvance();selectHard(+button.dataset.hardTask)});
   button.addEventListener('click',()=>{stopHardAdvance();selectHard(+button.dataset.hardTask)});
   button.addEventListener('pointerdown',()=>stopHardAdvance(),{passive:true});
  });
 }
}
function imm(){
 const group=category=>RES.filter(resource=>resource.s===category).map(resCard).join('');
 const location=loc();
 return `${pageHeader('Immigration Support','Clear starting points for legal help, rights information, work, and English learning. Each resource opens the named organization’s own website.')}
 ${pageIntro(notice('General information, not legal advice. Imminent cannot assess your case, eligibility, or what to file. For individual advice, contact a licensed attorney or DOJ-accredited representative.'),relatedPage('ice'))}
 <section class="imm-layout"><div class="imm-results"><div class="resource-filters filter-bar" role="search" aria-label="Filter resources"><div><label for="imm-query">Search by name or topic</label><input class="inp" id="imm-query" type="search" data-a="immSearch" value="${e(S.immQuery)}" placeholder="Try legal help or English classes"></div><div><label for="imm-category">Filter by category</label><select class="inp" id="imm-category" data-a="immCategory"><option value="all" ${S.immCategory==='all'?'selected':''}>All categories</option><option value="legal" ${S.immCategory==='legal'?'selected':''}>Legal help and rights</option><option value="jobs" ${S.immCategory==='jobs'?'selected':''}>Work and learning</option></select></div><p class="resource-count" data-resource-count aria-live="polite">Showing ${RES.length} of ${RES.length} resources</p></div>
 <div class="imm-resource-list">${pageSection('Legal help and rights',`<div class="resource-rows">${group('legal')}</div>`,'data-resource-group')}${pageSection('Work and learning',`<div class="resource-rows">${group('jobs')}</div>`,'data-resource-group')}</div><p class="empty-state" data-resource-empty hidden>No resources match that search. Try another word or choose all categories.</p><p class="sm source-note">These organizations are independent sources, not endorsements by Imminent. Check current services, languages, and eligibility directly with each provider.</p></div></section>
 <section class="local-support page-section" aria-labelledby="local-support-title"><h2 id="local-support-title">Find help in your area</h2><p>Imminent does not keep a list of local providers. Start with the national directory below, or add your county to make the web search more specific.</p><form data-f="county" class="location-form"><div><label for="cty">County and state (optional)</label><input class="inp" id="cty" name="county" maxlength="80" value="${e(S.county)}" placeholder="e.g. Sacramento County, California"></div><button class="btn o" type="submit">Update search</button></form><ol><li>Open the nonprofit legal-services directory.</li><li>Search by ${S.county.trim()?e(S.county.trim()):'your county and state'} and the type of help you need.</li><li>Confirm the provider’s services, language access, fees, and credentials directly.</li></ol><div class="resource-actions">${ext(RES.find(resource=>resource.id==='dir').u,'Open legal-services directory')}${ext('https://www.google.com/search?q='+encodeURIComponent('immigration legal services nonprofit '+location),'Search the web','o')}</div></section>`;
}
function ice(){
 const official=[
  {kind:'Government source',org:'U.S. Immigration and Customs Enforcement',title:'ICE.gov',desc:"ICE's official website for agency information, announcements, and contact resources.",actions:ext('https://www.ice.gov/','Visit ICE.gov','o')},
  {kind:'Government source',org:'USCIS',title:'Avoid scams',desc:'How to identify immigration-services scams and find authorized legal help.',actions:ext('https://www.uscis.gov/avoid-scams','Visit website','o')}
 ];
 return `${pageHeader('ICE information','Official agency information, independent know-your-rights materials, and nonprofit legal-help directories.')}
${pageIntro(notice('General information only, not legal advice. This page cannot assess an individual situation or tell you what to do. For advice about a specific case, contact a licensed attorney or a DOJ-accredited representative. Do not post case details or identity documents here.'),relatedPage('imm'))}
${pageSection('Official information',`<div class="resource-rows">${official.map(listRow).join('')}</div>`)}
${pageSection('Independent rights and legal-help resources',`<div class="resource-rows">${['rights','red','dir','doj'].map(id=>resCard(RES.find(r=>r.id===id))).join('')}</div>`)}
<p class="sm source-note">Resources are provided for general education and are not endorsements. Confirm current details directly with each organization.</p>`}
/* Language Learning has its own navigation so pronunciation is a
   dedicated subpage, rather than a section at the end of lessons. */
// Each topic has one lesson per level, or one lesson shared by each pair of levels (A1–A2, B1–B2, C1–C2).
const topicKeys=c=>[...new Set(LV.map(v=>key(c,v)))];
const topicProgress=c=>{const keys=topicKeys(c);return{done:keys.filter(k=>S.ld[k]).length,total:keys.length}};
const levelProgress=v=>({done:CX.filter(c=>S.ld[key(c,v)]).length,total:CX.length});
const lessonOf=(c,v)=>{const a=LS[c],i=LV.indexOf(v);return a.length===6?a[i]:a[Math.min(2,i>>1)]};
// The next lesson keeps the learner's level and moves to the next topic they have not finished.
const nextLesson=()=>{const start=CX.indexOf(S.cx);for(let step=1;step<=CX.length;step++){const c=CX[(start+step)%CX.length];if(!S.ld[key(c,S.lv)])return{cx:c,lv:S.lv}}const i=LV.indexOf(S.lv);return i<LV.length-1?{cx:S.cx,lv:LV[i+1],levelUp:true}:null};
const progressBar=(done,total,label)=>`<span class="mini-progress" role="img" aria-label="${e(label)}"><i style="width:${total?Math.round(done/total*100):0}%"></i></span>`;
function levelRow(){return `<div class="level-row"><p class="level-row-label" id="level-row-label">Your English level</p><div class="level-pick" role="group" aria-labelledby="level-row-label">${LV.map(level=>{const p=levelProgress(level);return `<button id="level-${level}" data-a="lv" data-v="${level}" class="${level===S.lv?'selected':''}" aria-pressed="${level===S.lv}" ${S.langView==='pron'?'':`aria-label="${level}, ${p.done} of ${p.total} topics done"`}><span class="level-name">${level}</span>${S.langView==='pron'?'':`<small aria-hidden="true">${p.done}/${p.total}</small>`}</button>`}).join('')}</div><p class="sm">Not a test. Pick the level that feels right; you can change it any time.</p></div>`}
function topicPicker(label){
 const cur=topicProgress(S.cx),show=S.langView!=='pron';
 return `<section class="topic-picker${S.topicOpen?' is-open':''}" aria-label="${e(label)}"><button class="topic-toggle" id="topic-toggle" data-a="topicToggle" aria-expanded="${!!S.topicOpen}" aria-controls="topic-list"><span><small>Topic</small><b>${e(S.cx)}</b></span>${show?`<span class="topic-toggle-count">${cur.done} of ${cur.total} done</span>`:''}<span class="disclosure-chevron" aria-hidden="true">⌄</span></button>
 <ul class="topic-list" id="topic-list">${CX.map((c,i)=>{const p=topicProgress(c),on=c===S.cx;return `<li><button id="topic-${i}" data-a="cx" data-v="${e(c)}" class="topic-option${on?' selected':''}${show&&p.done===p.total?' complete':''}" ${on?'aria-current="true"':''}><span class="topic-name">${e(c)}</span>${show?`<span class="topic-count">${p.done} of ${p.total}</span>${progressBar(p.done,p.total,`${p.done} of ${p.total} lessons done`)}`:''}</button></li>`}).join('')}</ul></section>`}
function languageNav(){return `<nav class="subnav" aria-label="Language Learning pages"><button data-a="sub" data-v="lessons" class="${S.langView==='lessons'?'on':''}" aria-current="${S.langView==='lessons'?'page':'false'}">Everyday lessons</button><button data-a="sub" data-v="pron" class="${S.langView==='pron'?'on':''}" aria-current="${S.langView==='pron'?'page':'false'}">Pronunciation Studio</button></nav>`}
/* Browser voices: only American English voices are offered, so the example matches the lessons. */
const usVoices=()=>'speechSynthesis'in window?speechSynthesis.getVoices().filter(v=>/^en[-_]US$/i.test(v.lang)):[];
const pickedVoice=()=>{const list=usVoices();return list.find(v=>v.voiceURI===S.voice)||list.find(v=>v.default)||list[0]||null};
function voiceMessage(){
 if(!('speechSynthesis'in window))return '<p class="audio-note" role="status">This browser cannot play spoken examples. You can still read the phrase and record yourself.</p>';
 if(S.voicesReady&&!usVoices().length)return '<p class="audio-note" role="status">No American English voice is installed in this browser, so the example may use a different accent or stay silent. You can add one in your device’s speech or language settings.</p>';
 return '';
}
function voicePicker(){const list=usVoices();if(list.length<2)return '';const cur=pickedVoice();
 return `<div class="voice-pick"><label for="voice-select">Voice</label><select class="inp" id="voice-select" data-a="voice">${list.map(v=>`<option value="${e(v.voiceURI)}" ${cur&&cur.voiceURI===v.voiceURI?'selected':''}>${e(v.name.replace(/\s*\(.*\)$/,''))}</option>`).join('')}</select><p class="sm">American English voices available in this browser.</p></div>`}
const listenRow=(l,hint)=>`<div class="listen-row"><button class="listen-button" id="listen-main" data-a="say" data-v="${e(l[1])}" aria-label="Listen to the phrase"><span aria-hidden="true">▶</span></button><div><strong>Listen to the phrase</strong><p>${hint}</p></div></div>${voiceMessage()}`;
/* Standalone Pronunciation Studio subpage (browser audio demo). */
function pron(){
 const l=lesson(),recording=!!(rec&&rec.state==='recording');
 return `${pageHeader('Practice being understood.','Every accent is welcome. Listen, speak at your own pace, and compare your recording with the example. This is a separate learning space, not a speech-scoring tool.')}
 ${languageNav()}
 <div class="lang-controls"><section class="level-section">${levelRow()}</section>${topicPicker('Situation')}</div>
 <section class="lesson-stage" id="lesson-stage" aria-labelledby="lesson-title"><p class="lesson-meta">${e(S.cx)} · ${e(S.lv)}</p><h2 id="lesson-title" tabindex="-1">${e(l[0])}</h2><div class="lesson-phrase" lang="en">“${e(l[1])}”</div>${listenRow(l,'Repeat the phrase at your own pace.')}
 <div class="lesson-detail"><h3>Practice options</h3>${voicePicker()}<div class="resource-actions"><button class="btn o s" id="listen-slow" data-a="say" data-v="${e(l[1])}" data-slow="1">Listen slower</button><button class="btn o s rec-button${recording?' is-recording':''}" id="rec-button" data-a="rec" aria-pressed="${recording}"><span class="rec-dot" aria-hidden="true"></span>${recording?'Stop recording':'Record yourself'}</button></div>${recording?'<p class="rec-live" role="status">Recording… speak the phrase, then press Stop recording.</p>':''}${S.micMsg?`<div class="warn mic-message" role="alert">${e(S.micMsg)}</div>`:''}${S.clip?`<div class="clip"><label for="your-clip">Your recording</label><audio id="your-clip" controls src="${e(S.clip)}"></audio></div>`:''}<p class="sm">Microphone permission may be required. Recordings stay in your browser session; nothing is uploaded or automatically graded.</p></div><button class="btn o s" id="pron-mark" data-a="tmark" data-v="pron" aria-pressed="${!!S.done.pron}">${S.done.pron?'Practice marked complete':'Mark practice complete'}</button></section>
 <section class="language-followups"><a class="language-followup" href="${e(RES[6].u)}" target="_blank" rel="noopener noreferrer"><small>More free lessons</small><span>USAHello</span><b>↗</b></a></section>`;
}
function lang(){
 if(S.langView==='pron')return pron();
 const l=lesson(),total=Object.values(LS).reduce((sum,lessons)=>sum+lessons.length,0),completed=Object.keys(S.ld).length,p=S.pick;
 const lp=topicProgress(S.cx),pos=topicKeys(S.cx).indexOf(lk())+1,correct=p!==null&&p===l[4],nx=correct?nextLesson():null;
 const next=nx?`<button class="btn next-lesson" id="next-lesson" data-a="nextLesson" data-v="${e(nx.cx)}" data-lv="${e(nx.lv)}"><span>${nx.levelUp?`Next level: ${e(nx.lv)}`:'Next lesson'}</span><small>${e(lessonOf(nx.cx,nx.lv)[0])} · ${e(nx.cx)}</small><b aria-hidden="true">→</b></button>`:correct?'<p class="all-done">You have finished every lesson at every level. You can review any topic above.</p>':'';
 return `${pageHeader('Everyday English, for everyday life.','Practice useful phrases for situations you may encounter. Choose a level and a topic; you can change either whenever you like.')}
 ${languageNav()}<div class="lang-controls"><section class="level-section">${levelRow()}<div class="learning-progress-copy"><p>${completed} of ${total} lessons completed</p>${progressBar(completed,total,`${completed} of ${total} lessons completed`)}</div></section>${topicPicker('Lesson topics')}</div>
 <section class="lesson-stage" id="lesson-stage" aria-labelledby="lesson-title"><p class="lesson-meta">${e(S.cx)} · ${e(S.lv)} · Lesson ${pos} of ${lp.total}</p><h2 id="lesson-title" tabindex="-1">${e(l[0])}${S.ld[lk()]?' <span class="lesson-done">Completed</span>':''}</h2><div class="lesson-phrase" lang="en">“${e(l[1])}”</div>${listenRow(l,'Take your time and repeat it aloud.')}<div class="lesson-detail"><h3>Useful words</h3><p>${e(l[6])}</p></div><div class="lesson-detail"><h3>Why this phrase works</h3><p>${e(l[7])}</p></div><div class="practice-check"><h3 id="lesson-check-title">${e(l[2])}</h3><div class="quiz-grid" role="group" aria-labelledby="lesson-check-title">${l[3].map((choice,index)=>`<button id="quiz-${index}" class="quiz-option ${p===null?'':index===l[4]?'correct':index===p?'incorrect':''}" data-a="pick" data-v="${index}" ${p!==null?'aria-disabled="true"':''}><span>${String.fromCharCode(65+index)}</span>${e(choice)}</button>`).join('')}</div>${p!==null?`<div class="quiz-feedback ${correct?'ok':'warn'}" role="status"><b>${correct?'Correct.':'Not quite. The answer is '+e(l[3][l[4]])+'.'}</b> ${e(l[5])}</div>${correct?next:'<button class="btn o s" id="try-again" data-a="pick" data-v="-1">Try again</button>'}`:''}</div></section>
 <section class="language-followups"><a class="language-followup" href="pronunciation.html" data-a="sub" data-v="pron"><small>Practice speaking</small><span>Pronunciation Studio</span><b>→</b></a><a class="language-followup" href="${e(RES[6].u)}" target="_blank" rel="noopener noreferrer"><small>More free lessons</small><span>USAHello</span><b>↗</b></a></section>`;
}
/* Community Circle: posts, replies, and the actions on them. Everything is stored on this device only. */
const POST_KINDS=['Question','Experience'];
const newId=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
// Posts written before replies existed carry no owner flag; they were all written on this device.
const isMine=item=>item.mine!==false;
const postDate=iso=>iso?`<time datetime="${e(iso)}">${e(new Date(iso).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}))}</time>`:'';
const circleError=key=>S.cErr&&S.cErrAt===key?`<div class="warn" role="alert">${e(S.cErr)}</div>`:'';
function fitems(){const q=S.q.trim().toLowerCase();
 const a=S.posts.filter(p=>(S.fl==='All'||p.l===S.fl)&&(S.ft==='All'||p.t===S.ft)&&(S.fk==='All'||(S.fk==='Unanswered'?p.k==='Question'&&!p.answer:p.k===S.fk))&&(!q||[p.h,p.b,...(p.replies||[]).map(r=>r.b)].join(' ').toLowerCase().includes(q)));
 if(!a.length)return S.posts.length?'<p class="empty-state">No posts match these filters.</p>':'<p class="empty-state">No posts yet. Questions and experiences you write will appear here.</p>';
 return `<p class="post-count">${a.length} ${a.length===1?'post':'posts'}</p>`+a.map(postItem).join('')}
function postItem(p){const id=e(p.id),replies=p.replies||[],open=!!S.cOpen[p.id],count=replies.length;
 if(p.hidden)return `<article class="post post-hidden" id="post-${id}"><p>You reported this post, so it is hidden on this device.</p><button class="post-action" data-a="circleUnhide" data-v="${id}">Show it again</button></article>`;
 if(S.cEdit===p.id)return `<article class="post is-editing" id="post-${id}">${postEditForm(p)}</article>`;
 const kind=POST_KINDS.includes(p.k)?`<span class="post-kind post-kind-${p.k==='Question'?'question':'experience'}">${e(p.k)}</span>`:'';
 const state=p.k==='Question'&&p.answer&&replies.some(r=>r.id===p.answer)?'<span class="post-state">Answered</span>':'';
 const action=(a,label,extra='')=>`<button class="post-action" data-a="${a}" data-v="${id}" ${extra}>${label}</button>`;
 return `<article class="post${open?' is-open':''}" id="post-${id}">${kind||state?`<div class="post-labels">${kind}${state}</div>`:''}<h3>${e(p.h)}</h3><p class="post-body">${e(p.b)}</p><p class="meta">${e(p.a)} · ${e(p.t)} · ${e(p.l)}${p.createdAt?' · '+postDate(p.createdAt):''}${p.editedAt?' · edited':''}</p>
<div class="post-actions">${action('circleToggle',count?`${count} ${count===1?'reply':'replies'}`:'Reply',`aria-expanded="${open}" aria-controls="replies-${id}"`)}${isMine(p)?action('circleEdit','Edit')+action('circleDelete','Delete'):action('circleHelpful',p.helpful?'Marked helpful':'Helpful',`aria-pressed="${!!p.helpful}"`)+action('circleReport','Report')}</div>
${open?`<div class="post-replies" id="replies-${id}">${count?`<h4 class="visually-hidden">Replies</h4>${replies.map(r=>replyItem(p,r)).join('')}`:''}${replyForm(p)}</div>`:''}</article>`}
function replyItem(p,r){const key=`${p.id}/${r.id}`,isAnswer=p.answer===r.id,data=`data-v="${e(p.id)}" data-r="${e(r.id)}"`;
 if(S.cEdit===key)return `<div class="reply is-editing" id="reply-${e(r.id)}"><form data-f="editReply" ${data} class="reply-form"><label for="edit-reply-${e(r.id)}">Edit your reply</label><textarea class="inp" id="edit-reply-${e(r.id)}" name="b" maxlength="600" rows="3" required>${e(r.b)}</textarea>${circleError(key)}<div class="composer-actions"><button class="btn s" type="submit">Save reply</button><button class="text-action" type="button" data-a="circleCancel" data-v="${e(p.id)}" data-r="${e(r.id)}">Cancel</button></div></form></div>`;
 const answerControl=p.k==='Question'&&isMine(p)?`<button class="post-action" data-a="circleAnswer" ${data} aria-pressed="${isAnswer}">${isAnswer?'Unmark answer':'Mark as answer'}</button>`:'';
 const own=isMine(r)?`<button class="post-action" data-a="circleEditReply" ${data}>Edit</button><button class="post-action" data-a="circleDeleteReply" ${data}>Delete</button>`:'';
 return `<div class="reply${isAnswer?' is-answer':''}" id="reply-${e(r.id)}">${isAnswer?'<p class="reply-answer-label">Answered the question</p>':''}<p class="reply-body">${e(r.b)}</p><p class="meta">${e(r.a)}${r.createdAt?' · '+postDate(r.createdAt):''}${r.editedAt?' · edited':''}</p>${answerControl||own?`<div class="post-actions">${answerControl}${own}</div>`:''}</div>`}
function replyForm(p){const id=e(p.id);
 if(!S.demoProfile)return `<p class="reply-signin">To reply, <button class="text-action" data-a="nav" data-v="acc">create a demo profile</button>.</p>`;
 return `<form class="reply-form" data-f="reply" data-v="${id}"><label for="reply-text-${id}">Your reply</label><textarea class="inp" id="reply-text-${id}" name="b" maxlength="600" rows="3" required data-draft="${id}">${e(S.cDraft[p.id]||'')}</textarea>${circleError(p.id)}<div class="composer-actions"><button class="btn s" type="submit">Post reply</button></div></form>`}
const kindChoice=(selected,idPrefix)=>`<fieldset class="post-kind-choice"><legend>What are you posting?</legend><div class="byj-options byj-options-grid">${POST_KINDS.map(k=>`<label class="byj-option" for="${idPrefix}-${k}"><input type="radio" id="${idPrefix}-${k}" name="k" value="${k}" ${k===selected?'checked':''}><span class="byj-option-mark" aria-hidden="true"></span><span class="byj-option-label">${k==='Question'?'A question':'An experience'}</span></label>`).join('')}</div></fieldset>`;
function postEditForm(p){const id=e(p.id);
 return `<form data-f="editPost" data-v="${id}" class="composer composer-edit"><h3 class="composer-edit-title">Edit your post</h3>${kindChoice(POST_KINDS.includes(p.k)?p.k:'Question',`edit-kind-${id}`)}<label for="edit-title-${id}">Title</label><input class="inp" id="edit-title-${id}" name="h" maxlength="110" required value="${e(p.h)}"><label for="edit-body-${id}">Your post</label><textarea class="inp" id="edit-body-${id}" name="b" maxlength="800" rows="5" required>${e(p.b)}</textarea><label for="edit-topic-${id}">Topic</label><select class="inp" id="edit-topic-${id}" name="t">${TOPICS.map(x=>`<option ${x===p.t?'selected':''}>${x}</option>`).join('')}</select>${circleError(p.id)}<div class="composer-actions"><button class="btn" type="submit">Save changes</button><button class="text-action" type="button" data-a="circleCancel" data-v="${id}">Cancel</button></div></form>`}
function com() {
    if (!community) {
        return `
            <section class="discover-page">
                <h1>Communities Around You</h1>
                <p>Community data could not be loaded.</p>
            </section>
        `;
    }

    return community.render();
}
/* Community Circle posts are user-created and stored in this browser's IndexedDB. */
function circle(){
 const composer=S.compose&&S.demoProfile?`<form data-f="post" class="composer"><p class="composer-rules"><b>Before you post:</b> be kind, and never include other people's names, addresses, ID or case numbers, or legal documents.</p>${kindChoice(S.composeKind||'Question','new-kind')}<label for="ph">Title</label><input class="inp" id="ph" name="h" maxlength="110" required><label for="pb">Your post</label><textarea class="inp" id="pb" name="b" maxlength="800" rows="5" required></textarea><label for="pl">Language</label><select class="inp" id="pl" name="l">${LANGS.map(x=>`<option ${x===S.pref?'selected':''}>${x}</option>`).join('')}</select><label for="pt">Topic</label><select class="inp" id="pt" name="t">${TOPICS.map(x=>`<option>${x}</option>`).join('')}</select>${S.err?`<div class="warn" role="alert">${e(S.err)}</div>`:''}<div class="composer-actions"><button class="btn" type="submit">Post</button><button class="text-action" type="button" data-a="compose">Cancel</button></div></form>`:'';
 const start=S.demoProfile?(S.compose?composer:`<p class="composer-intro">Ask a question, or share something that helped you settle in. You can edit or delete your posts and replies at any time.</p><button class="btn" data-a="compose">Write a post</button>`):`<p>To write a post, create a demo profile with a display name. <button class="text-action" data-a="nav" data-v="acc">Create a demo profile</button></p>`;
 const show={All:'All posts',Question:'Questions',Unanswered:'Unanswered questions',Experience:'Experiences'};
 return `<header class="page-title"><h1>Community Circle <span class="title-tag">Preview</span></h1><p class="lead">Ask a question or share an experience about everyday life, learning English, housing, and new beginnings.</p></header>
<div class="notice" role="note"><b>This is a preview of Community Circle.</b> Posts and replies are saved only in this browser on this device. No one else can see them, and nothing is sent anywhere.</div>
<section class="label-section label-content"><div class="label"><h2>Write a post</h2></div><div class="content">${start}</div></section>
<section class="label-section label-content"><div class="label"><h2 id="posts-heading" tabindex="-1">Posts</h2></div><div class="content"><div class="community-tools circle-tools"><div class="circle-search"><label for="fq">Search posts and replies</label><input class="inp" id="fq" type="search" data-a="q" value="${e(S.q)}"></div><div><label for="fk">Show</label><select class="inp" id="fk" data-a="fk">${Object.entries(show).map(([k,v])=>`<option value="${k}" ${k===S.fk?'selected':''}>${v}</option>`).join('')}</select></div><div><label for="fl">Language</label><select class="inp" id="fl" data-a="fl">${['All',...LANGS].map(x=>`<option value="${e(x)}" ${x===S.fl?'selected':''}>${x==='All'?'All languages':e(x)}</option>`).join('')}</select></div><div><label for="ft">Topic</label><select class="inp" id="ft" data-a="ft">${['All',...TOPICS].map(x=>`<option value="${e(x)}" ${x===S.ft?'selected':''}>${x==='All'?'All topics':e(x)}</option>`).join('')}</select></div></div><div id="fl-list">${fitems()}</div></div></section>`}
function acc(){const sv=RES.filter(r=>S.saved[r.id]),lessons=Object.keys(S.ld).length,progress=journeyProgress();return `${pageHeader('Profile','Imminent has no accounts or passwords. A demo profile keeps your progress, saved resources, and posts in this browser on this device.')}
${pageIntro(`<p class="storage-notice">${saveStatus()}</p>`)}
<section class="label-section label-content"><div class="label"><h2>${S.demoProfile?'Your demo profile':'Create a demo profile'}</h2><p>Use a nickname. Do not use your full name.</p></div><div class="content"><form data-f="acct" class="profile-form"><div><label for="nm">Display name</label><input class="inp" id="nm" name="name" minlength="2" maxlength="30" required value="${e(S.name)}" autocomplete="off"></div><div><label for="pf">Your main language</label><select class="inp" id="pf" name="pref">${LANGS.map(x=>`<option ${x===S.pref?'selected':''}>${x}</option>`).join('')}</select></div><div><label for="pc">County and state (optional)</label><input class="inp" id="pc" name="county" maxlength="80" value="${e(S.county)}"></div><div><label for="pv">English level</label><select class="inp" id="pv" name="lv">${LV.map(x=>`<option ${x===S.lv?'selected':''}>${x}</option>`).join('')}</select></div><div class="profile-actions"><button class="btn">${S.demoProfile?'Save changes':'Create demo profile'}</button></div></form></div></section>
<section class="label-section label-content"><div class="label"><h2>Saved resources</h2></div><div class="content">${sv.length?`<div class="resource-rows">${sv.map(resCard).join('')}</div>`:'<p>Nothing saved yet. Use "Save to profile" on the <button class="text-action" data-a="nav" data-v="imm">Immigration Support</button> page.</p>'}</div></section>
<section class="label-section label-content"><div class="label"><h2>Your progress</h2></div><div class="content"><p>${progress.completed} of ${progress.total} My Journey tasks completed</p><p>${lessons} ${lessons===1?'lesson':'lessons'} completed in Language Learning</p></div></section>
<section class="label-section label-content"><div class="label"><h2>Your data and privacy</h2></div><div class="content"><p>Imminent never asks for immigration status, passport or A-numbers, or legal documents. It only uses a display name, language, English level, and a general location.</p><p>Guest progress is kept until you close the tab. Demo profile data stays in this browser until you delete it.</p>${S.demoProfile?'<button type="button" class="btn o danger-button" data-a="out">Delete demo profile and data</button>':''}</div></section>`}
/* Keep navigation labels localized independently of page content. */
function headerAccLabel(){return S.lang==='zh'&&!S.demoProfile?'登录':navText('acc')}
function navText(k,lang=S.lang){const labels={home:{en:'Home',es:'Inicio',ko:'홈',zh:'首页'},timeline:{en:'Build your journey',es:'Arma tu recorrido',ko:'나의 여정 만들기',zh:'规划你的旅程'},journey:{en:'My Journey',es:'Mi recorrido',ko:'나의 여정',zh:'我的旅程'},imm:{en:'Immigration Support',es:'Apoyo migratorio',ko:'이민 지원',zh:'移民支持'},lang:{en:'Language Learning',es:'Aprendizaje de idiomas',ko:'언어 학습',zh:'语言学习'},com:{en:'Communities',es:'Comunidades',ko:'커뮤니티',zh:'社区'},ice:{en:'ICE information',es:'Información sobre ICE',ko:'ICE 정보',zh:'ICE 信息'},circle:{en:'Community Circle',es:'Círculo comunitario',ko:'커뮤니티 모임',zh:'社区交流'},acc:{en:'Profile',es:'Perfil',ko:'프로필',zh:'账号'},more:{en:'More',es:'Más',ko:'더 보기',zh:'更多'}};return labels[k]?.[lang]||labels[k]?.en||''}
const uiLang=()=>S.lang==='zh'?'zh-Hans':S.lang;
const ct=k=>T[S.lang]?.[k]||T.en[k]||'';
// Translated chrome carries its own lang attribute; the document itself stays English.
const chrome=(k,tag='span',attrs='')=>`<${tag} lang="${uiLang()}"${attrs}>${e(ct(k))}</${tag}>`;
const navBtn=(k,cls='')=>`<button data-a="nav" data-v="${k}" class="${cls}" lang="${uiLang()}">${e(navText(k))}</button>`;
function pageFooter(){
 return `<footer class="site-footer"><div>${chrome('explore','h2')}${['home','journey','imm','lang','com'].map(k=>navBtn(k)).join('')}</div><div>${chrome('quick','h2')}${navBtn('ice')}</div><div>${chrome('more','h2')}${navBtn('timeline')}${navBtn('circle')}</div><div>${chrome('account','h2')}${navBtn('acc')}${chrome('language','h2')}<div class="footer-languages">${Object.keys(T).map(k=>`<button data-a="footerLang" data-v="${k}" lang="${k==='zh'?'zh-Hans':k}" ${S.lang===k?'aria-current="true"':''}>${T[k].n}</button>`).join('')}</div></div>${chrome('proto','p',' class="prototype-line"')}</footer>`;
}
let initialHashScroll=true;
function render(){
 if (window.ImminentCommunityMap) {
      window.ImminentCommunityMap.destroy();
  }
 closeActiveRoutePreview?.();
 closeActiveRoutePreview=null;
 // Re-rendering replaces every element, so remember which control had focus.
 const focusedId=document.activeElement&&document.activeElement!==document.body?document.activeElement.id:'';
 const V={home,timeline,journey,imm,ice,lang,com,circle,acc};
 const primaryNav=['home','journey','imm','lang','com'];
 const page=S.page==='pron'?'lang':S.page;
 const nextTask=nextJourneyTask();
 const progress=journeyProgress();
 const titles={home:'Imminent — Newcomer support and resources',timeline:'Build your journey — Imminent',journey:'My Journey — Imminent',imm:'Immigration Support — Imminent',ice:'ICE information — Imminent',lang:S.langView==='pron'?'Pronunciation Studio — Imminent':'Language Learning — Imminent',com:'Communities — Imminent',circle:'Community Circle — Imminent',acc:'Profile — Imminent'};
 document.documentElement.lang='en';
 document.title=titles[S.page]||titles.home;
 document.body.classList.toggle('menu-open',S.menuOpen);
 document.documentElement.classList.toggle('menu-open',S.menuOpen);
 $('#app').innerHTML=`<a class="skip" href="#main">Skip to content</a><div class="app"><header class="side site-header ${S.menuOpen?'menu-open':''}"><div class="header-inner">
 <button class="menu-toggle" data-a="menu" aria-label="${e(ct(S.menuOpen?'close':'menu'))}" lang="${uiLang()}" aria-expanded="${S.menuOpen}" aria-controls="main-nav"><span class="menu-lines" aria-hidden="true"><span class="menu-line"></span><span class="menu-line"></span><span class="menu-line"></span></span><span>${e(ct('menu'))}</span></button>
 <button class="brand" data-a="nav" data-v="home" aria-label="Imminent home"><img class="brand-logo" src="assets/imminent-heart-logo.png" alt=""><span class="brand-name">Imminent</span></button>
 <button class="profile-toggle" data-a="nav" data-v="acc" aria-label="${e(headerAccLabel())}" lang="${S.lang==='zh'?'zh-Hans':S.lang}">${e(headerAccLabel())}</button></div>
 <nav class="nav ${S.menuOpen?'is-open':''}" id="main-nav" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="${!S.menuOpen}" ${S.menuOpen?'':'inert'}>
 <svg class="nav-contours" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="white" stroke-width="1"><path d="M-80 120C180 20 340 240 580 120S980 15 1190 120s310 180 520 45"/><path d="M-80 175C180 75 340 295 580 175s400-105 610 0 310 180 520 45"/><path d="M-80 230C180 130 340 350 580 230s400-105 610 0 310 180 520 45"/><path d="M-80 285C180 185 340 405 580 285s400-105 610 0 310 180 520 45"/><path d="M-80 340C180 240 340 460 580 340s400-105 610 0 310 180 520 45"/><path d="M-80 395C180 295 340 515 580 395s400-105 610 0 310 180 520 45"/></g></svg>
 <div class="nav-inner">
 <div class="nav-primary">${chrome('explore','h2')}${primaryNav.map((k,index)=>`<button data-a="nav" data-v="${k}" class="nav-link ${page===k?'on':''}" style="--nav-index:${index}" ${page===k?'aria-current="page"':''} lang="${uiLang()}"><span class="nav-label">${e(navText(k))}</span></button>`).join('')}</div>
 <div class="nav-tools">${nextTask?`<div class="nav-continue"><span class="nav-continue-label">Next up</span><h2 class="nav-continue-title">${e(nextTask.title)}</h2><div class="nav-progress-copy">${progress.completed} of ${progress.total} tasks completed</div><div class="nav-progress" role="progressbar" aria-label="Journey progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}" style="--progress:${progress.percent}%"><i></i></div><button class="nav-continue-button" data-a="openTask" data-taskid="${e(nextTask.id)}">Open task</button></div>`:''}<div class="nav-group">${chrome('quick','p',' class="nav-group-label"')}${navBtn('ice','nav-link'+(page==='ice'?' on':''))}</div><div class="nav-group">${chrome('more','p',' class="nav-group-label"')}${navBtn('timeline','nav-link'+(page==='timeline'?' on':''))}${navBtn('circle','nav-link'+(page==='circle'?' on':''))}</div><div class="nav-group">${chrome('account','p',' class="nav-group-label"')}${navBtn('acc','nav-link'+(page==='acc'?' on':''))}</div></div>
 <div class="nav-language">${chrome('language','h2')}${Object.keys(T).map(k=>`<button data-a="footerLang" data-v="${k}" class="nav-language-option ${S.lang===k?'on':''}" lang="${k==='zh'?'zh-Hans':k}" ${S.lang===k?'aria-current="true"':''}>${T[k].n}</button>`).join('')}${chrome('proto','span',' class="nav-language-note"')}</div></div></nav>
 </header>
 <main class="main" id="main" tabindex="-1" ${S.menuOpen?'inert':''}><div class="${S.page==='home'?'home-content':'wrap'}"><div class="warn" role="status" data-storage-warning style="${S.storageIssue?'':'display:none'}">${e(S.storageIssue)}</div>${S.lang!=='en'?`<p class="translation-note" lang="${uiLang()}">${e(ct('untr'))}</p>`:''}${S.toast?`<div class="toast" role="status"><span>${e(S.toast)}</span> <button class="text-action" data-a="x">Dismiss</button></div>`:''}${V[S.page]()}</div></main>${pageFooter()}</div>`;
 document.querySelectorAll('body > #main-nav').forEach(nav=>nav.remove());
 document.body.append($('#app #main-nav'));
 $('.skip').inert=S.menuOpen;
 $('#main').inert=S.menuOpen;
 document.documentElement.classList.add('js');
 if(focusedId&&!S.menuOpen){const again=document.getElementById(focusedId);if(again&&document.activeElement!==again)again.focus({preventScroll:true})}
 if(S.page==='home')setupHomeEnhancements();
 if(S.page==='imm')applyImmigrationFilters();
 if (
    S.page === 'com' &&
    community &&
    window.ImminentCommunityMap
) {
    window.ImminentCommunityMap.mount(
        community.getListings()
    );
}
 if(initialHashScroll&&location.hash&&S.page!=='journey')requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({block:'start'}));
 initialHashScroll=false;
 playMotion();
}
// One-off motion after a re-render: only the element that just changed animates.
let lastToast='';
const progressMemory={};
function playMotion(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){S.motionStatus=S.motionOpen=S.motionStage=S.motionStep=S.motionLesson='';S.motionCorrect=false;S.motionPlan=false;lastToast=S.toast;return}
 const flag=(el,cls)=>{if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);el.addEventListener('animationend',()=>el.classList.remove(cls),{once:true})};
 if(S.motionStatus){const task=document.getElementById(`task-${S.motionStatus}`);flag(document.getElementById(`status-dot-${S.motionStatus}`),task?.dataset.status==='completed'?'status-celebrate':'status-pop');flag(task?.querySelector('.task-meta'),'meta-swap');const stage=stageForTask(S.motionStatus),stats=JOURNEY.includes(stage)?stageProgress(stage):null;if(stats&&stats.total&&stats.completed===stats.total&&task?.dataset.status==='completed')flag(document.querySelector(`.roadmap-card[data-stageid="${stage.id}"]`),'stage-done-pop');S.motionStatus=''}
 if(S.motionStep){flag(document.querySelector('.byj-card'),S.motionStep==='back'?'byj-in-back':'byj-in');S.motionStep=''}
 if(S.motionPlan){flag(document.querySelector('.byj-plan'),'byj-plan-in');S.motionPlan=false}
 if(S.motionStage){flag(document.getElementById(`stage-${S.motionStage}`),'stage-enter');S.motionStage=''}
 if(S.motionLesson){flag(document.getElementById('lesson-stage'),S.motionLesson==='next'?'lesson-next':'lesson-swap');S.motionLesson=''}
 if(S.motionCorrect){flag(document.querySelector('.quiz-option.correct'),'quiz-celebrate');flag(document.getElementById('next-lesson'),'next-in');S.motionCorrect=false}
 if(S.motionOpen){flag(document.getElementById(`task-panel-${S.motionOpen}`),'panel-enter');S.motionOpen=''}
 document.querySelectorAll('[data-progress-bar]').forEach(bar=>{const fill=bar.querySelector('i'),to=fill.style.width,key=bar.dataset.progressBar,from=progressMemory[key];progressMemory[key]=to;if(from===undefined||from===to)return;fill.style.transition='none';fill.style.width=from;void fill.offsetWidth;fill.style.transition='';fill.style.width=to});
 const toastEl=document.querySelector('.toast');if(toastEl&&S.toast!==lastToast)flag(toastEl,'toast-enter');lastToast=S.toast;
}

const $ = s => document.querySelector(s);
const community =
  S.page === 'com' &&
  window.createImminentCommunity &&
  window.ImminentCommunityData
      ? window.createImminentCommunity({
          S,
          e,
          CULT,
          JOURNEY_LANGUAGES,
          render
      })
      : null;
const go=(p,sub,hash='')=>{const page=sub==='pron'?'pron':p,url=PAGE_URL[page];if(url)location.href=url+(hash?'#'+encodeURIComponent(hash):'')};
const refreshJourneyAt=target=>{
 history.replaceState(history.state,'',`${PAGE_URL.journey}#${encodeURIComponent(target)}`);
 render();
 requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start'}));
};
const toast=m=>{S.toast=m;render()};
const updateMenuPresentation=open=>{
 const header=document.querySelector('.site-header'),toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav');
 document.body.classList.toggle('menu-open',open);
 document.documentElement.classList.toggle('menu-open',open);
 header?.classList.toggle('menu-open',open);
 if(toggle){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close menu':'Menu');
 }
 if(nav){
  nav.classList.toggle('is-open',open);
  nav.classList.remove('is-closing');
  nav.setAttribute('aria-hidden',String(!open));
  nav.inert=!open;
 }
 const main=document.querySelector('#main'),skip=document.querySelector('.skip');
 if(main)main.inert=open;
 if(skip)skip.inert=open;
};
 const closeMenu=restoreFocus=>{
  const nav=document.querySelector('#main-nav');
  if(nav)nav.classList.add('is-closing');
  const finish=()=>{S.menuOpen=false;updateMenuPresentation(false);if(restoreFocus)requestAnimationFrame(()=>document.querySelector('.menu-toggle')?.focus({preventScroll:true}))};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
  else window.setTimeout(finish,220);
 };
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'&&S.menuOpen){closeMenu(true);return}
 if(S.statusMenu){const items=[...document.querySelectorAll('.status-menu .status-option')],i=items.indexOf(document.activeElement);
  if(ev.key==='Escape'){const id=S.statusMenu;S.statusMenu='';render();document.getElementById(`status-dot-${id}`)?.focus({preventScroll:true});return}
  if(i>=0&&(ev.key==='ArrowDown'||ev.key==='ArrowUp')){ev.preventDefault();items[(i+(ev.key==='ArrowDown'?1:items.length-1))%items.length].focus();return}
  if(i>=0&&(ev.key==='Home'||ev.key==='End')){ev.preventDefault();items[ev.key==='Home'?0:items.length-1].focus();return}}
 if(ev.key==='Escape')closeActiveRoutePreview?.();
 if(ev.key==='Tab'&&S.menuOpen){
  const items=[...document.querySelectorAll('#main-nav button:not([disabled]), #main-nav summary, #main-nav select')].filter(item=>item.getClientRects().length);
  if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}
  else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}
 }
});
document.addEventListener('pointerdown',event=>{
 if(event.pointerType==='touch'&&!event.target.closest('.route-stop,.route-preview'))closeActiveRoutePreview?.();
});
/* ===== USER INTERACTIONS =====
   Click handlers control navigation, timeline completion, lessons, and demo posts.
   Form handlers update settings and basic non-sensitive local preferences.
*/
let rec,chunks=[];
// After a topic change or Next lesson, move focus to the new lesson and bring it into view.
const showLesson=()=>{const title=document.getElementById('lesson-title');if(!title)return;title.focus({preventScroll:true});const stage=document.getElementById('lesson-stage');const top=stage?stage.getBoundingClientRect().top:0;if(stage&&(top<0||top>innerHeight*.6))stage.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
document.addEventListener('change',ev=>{if(ev.target.dataset.a==='voice'){S.voice=ev.target.value;save()}});
// Voices load after the page in most browsers; re-render once they are known.
if(S.page==='lang'&&'speechSynthesis'in window){speechSynthesis.addEventListener?.('voiceschanged',()=>{S.voicesReady=true;render()});if(speechSynthesis.getVoices().length)S.voicesReady=true;else setTimeout(()=>{if(!S.voicesReady){S.voicesReady=true;render()}},1500)}
// Close the topic list with Escape and return focus to its button.
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&S.topicOpen){S.topicOpen=false;render();document.getElementById('topic-toggle')?.focus()}});
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-a]');if(!el||el.tagName==='SELECT'||el.tagName==='INPUT'&&el.type!=='checkbox')return;const a=el.dataset.a,v=el.dataset.v;
if(a==='menu'){if(S.menuOpen){closeMenu(true)}else{S.menuOpen=true;updateMenuPresentation(true);requestAnimationFrame(()=>document.querySelector('#main-nav .nav-primary .nav-link')?.focus({preventScroll:true}))}}else if(a==='nav'){if(S.menuOpen){closeMenu(false);window.setTimeout(()=>go(v,el.dataset.sub),140)}else go(v,el.dataset.sub)}else if(a==='sub'){go(v==='pron'?'pron':'lang')}else if(a==='footerLang'){S.lang=v;try{localStorage.setItem('imminent-lang',v)}catch(err){}save();render();requestAnimationFrame(()=>document.querySelector('.nav-language-option.on')?.focus())}else if(a==='toggleMore'){S.moreOpen=!S.moreOpen;render()}
else if (a === 'communityTab') {
    community?.selectTab(v);
}

else if (a === 'communityReset') {
    community?.reset();
}
else if (a === 'toggleStage') {

    S.openStage = el.dataset.stageid || v;
    S.openTask = '';S.motionStage = S.openStage;

    if (location.hash) {
        history.replaceState(
            history.state,
            '',
            location.pathname + location.search
        );
    }

    render();

    // Bring the newly chosen stage into view if the reader had scrolled past its top.
    const panel = document.getElementById(`stage-${S.openStage}`);
    const top = panel?.getBoundingClientRect().top ?? 0;
    if (panel && (top < journeyHeaderHeight() || top > innerHeight * .6)) scrollJourneyTarget(panel);
    document.querySelector(
        `.roadmap-card[data-stageid="${CSS.escape(S.openStage)}"]`
    )?.focus({ preventScroll: true });

}
else if(a==='tmark'){S.done[v]=!S.done[v];save();render()}else if(a==='lv'){S.lv=v;S.done.level=true;S.pick=null;S.clip='';S.micMsg='';S.motionLesson='swap';save();render()}else if(a==='homeLevel'){S.lv=v;S.done.level=true;S.pick=null;save();go('lang')}else if(a==='cx'){const changed=S.cx!==v;S.cx=v;S.pick=null;S.clip='';S.micMsg='';S.topicOpen=false;S.motionLesson=changed?'swap':'';save();render();if(changed)showLesson()}
else if(a==='topicToggle'){S.topicOpen=!S.topicOpen;render();if(S.topicOpen)document.querySelector('.topic-option.selected')?.focus({preventScroll:true})}
else if(a==='nextLesson'){S.cx=v;if(el.dataset.lv&&LV.includes(el.dataset.lv))S.lv=el.dataset.lv;S.pick=null;S.clip='';S.micMsg='';S.topicOpen=false;S.motionLesson='next';save();render();showLesson()}
else if(a==='pick'){if(+v===-1){S.pick=null;render();document.getElementById('quiz-0')?.focus()}else if(S.pick===null){S.pick=+v;if(S.pick===lesson()[4]){S.ld[lk()]=1;S.done.english=true;S.motionCorrect=true;save()}render();(document.getElementById('next-lesson')||document.getElementById('try-again'))?.focus({preventScroll:true})}}
else if(a==='say'){if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(v),voice=pickedVoice();u.lang='en-US';if(voice)u.voice=voice;u.rate=el.dataset.slow?.6:.9;u.onstart=()=>el.classList.add('is-speaking');u.onend=u.onerror=()=>el.classList.remove('is-speaking');speechSynthesis.speak(u)}else toast('Spoken examples are not supported in this browser.')}
else if(a==='save'){S.saved[v]=!S.saved[v];save();render()}else if(a==='compose'){S.compose=!S.compose;S.err='';render();if(S.compose)document.getElementById('ph')?.focus();else document.querySelector('[data-a="compose"]')?.focus()}
else if(a==='out'){if(!globalThis.confirm('Delete your demo profile and data? This clears your journey progress, notes, saved resources, lessons, and posts from this browser.'))return;S.demoProfile=false;S.name='';S.pref='English';S.county='';S.goal='settle';S.lv='A1';S.done={};S.ld={};S.saved={};S.journey={};S.customTasks=[];S.compose=false;try{sessionStorage.removeItem('imminent-profile');sessionStorage.removeItem(GUEST_PROGRESS_KEY);localStorage.removeItem(DEMO_PROFILE_KEY);localStorage.removeItem('imminent');localStorage.removeItem('immily');indexedDB.deleteDatabase?.('imminent-community')}catch(err){console.error('Imminent data could not be fully cleared.',err)}S.posts=[];toast('Demo profile deleted. You are now in guest mode.');document.getElementById('main')?.focus()}else if(a==='x'){S.toast='';render()}
else if(a==='rec'){if(rec&&rec.state==='recording'){rec.stop();return}if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){S.micMsg='Recording is not supported in this browser. You can still listen and repeat the phrase aloud.';return render()}S.micMsg='';navigator.mediaDevices.getUserMedia({audio:true}).then(m=>{rec=new MediaRecorder(m);chunks=[];rec.ondataavailable=x=>{if(x.data&&x.data.size)chunks.push(x.data)};rec.onstop=()=>{m.getTracks().forEach(k=>k.stop());if(S.clip)URL.revokeObjectURL(S.clip);S.clip=chunks.length?URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||'audio/webm'})):'';if(!S.clip)S.micMsg='Nothing was recorded. Check that your microphone is on and try again.';render();document.getElementById('rec-button')?.focus()};rec.start();render();document.getElementById('rec-button')?.focus()}).catch(err=>{const n=err&&err.name;S.micMsg=n==='NotAllowedError'||n==='SecurityError'?'Microphone access is blocked. To record yourself, allow the microphone for this site in your browser’s settings, then press Record yourself again.':n==='NotFoundError'||n==='OverconstrainedError'?'No microphone was found. Connect a microphone or headset, then try again.':n==='NotReadableError'?'Your microphone is being used by another app. Close that app, then try again.':'The microphone could not be started. Check your browser’s microphone setting and try again.';render();document.getElementById('rec-button')?.focus()})}});
document.addEventListener('change',ev=>{const el=ev.target,a=el.dataset.a;if(!a)return;
if(a==='chk'){S.done[el.dataset.v]=el.checked;save();render()}else if(a==='L'){S.lang=el.value;save();render()}else if(a==='cult'){S.cult=el.value;render()}
else if(a==='fl'){S.fl=el.value;$('#fl-list').innerHTML=fitems()}else if(a==='ft'){S.ft=el.value;$('#fl-list').innerHTML=fitems()}else if(a==='fk'){S.fk=el.value;$('#fl-list').innerHTML=fitems()}});
document.addEventListener('change',ev=>{const el=ev.target;if(el.dataset.a==='immCategory'){S.immCategory=el.value;applyImmigrationFilters()}});
document.addEventListener('input',ev=>{const el=ev.target;if(el.dataset.a==='q'){S.q=el.value;$('#fl-list').innerHTML=fitems()}else if(el.dataset.a==='immSearch'){S.immQuery=el.value;applyImmigrationFilters()}});
const PII=/\b[aA][-\s]?\d{8,9}\b|\b\d{3}-\d{2}-\d{4}\b|[\w.+-]+@[\w-]+\.\w+|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b|passport|alien registration|receipt number|case number/i;
document.addEventListener('submit',async ev=>{const f=ev.target.dataset.f;if(!f)return;ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target));
if (f === 'communityFilters') {
    community?.applyFilters(d);
    return;
}
if(f==='personalize'){S.goal=Object.prototype.hasOwnProperty.call(GOALS,d.goal)?d.goal:'settle';S.lv=LV.includes(d.lv)?d.lv:'A1';S.done.level=true;S.county=(d.county||'').trim().slice(0,80);save();toast('Your timeline has been updated.')}
 else if(f==='county'){S.county=(d.county||'').trim().slice(0,80);save();toast(S.county?'Area set to '+S.county:'Area cleared.')}
else if(f==='cloc'){S.county=(d.county||'').trim().slice(0,80);S.cult=CULT.includes(d.cult)?d.cult:S.cult;S.communityLanguage=JOURNEY_LANGUAGES.includes(d.language)?d.language:'All languages';S.communityCategory=['all','culture','faith','market','restaurant','event'].includes(d.category)?d.category:'all';S.done.community=true;save();const params=new URLSearchParams({county:S.county,cult:S.cult,language:S.communityLanguage,category:S.communityCategory});if(S.page==='home'){location.href=`${PAGE_URL.com}?${params}`}else{history.replaceState(null,'',`${PAGE_URL.com}?${params}`);toast('Place searches updated.')}}
else if(f==='acct'){const n=(d.name||'').trim();if(n.length<2||PII.test(n)){return toast('Please enter a nickname (2+ characters, no personal identifiers).')}S.demoProfile=true;S.name=n.slice(0,30);S.pref=LANGS.includes(d.pref)?d.pref:'English';S.county=(d.county||'').trim().slice(0,80);S.lv=LV.includes(d.lv)?d.lv:'A1';S.done.level=true;save();saveSessionProfile();toast('Demo profile saved in this browser on this device.')}
else if(f==='post'){const h=(d.h||'').trim(),b=(d.b||'').trim();if(h.length<5||b.length<10){S.err='Please add a title (5+ characters) and a post (10+ characters).';return render()}
if(PII.test(h+' '+b)){S.err='This looks like it may include private information (such as an email, phone, ID or case number). Please remove it and post again.';return render()}
const post={id:newId(),createdAt:new Date().toISOString(),a:S.name,mine:true,k:POST_KINDS.includes(d.k)?d.k:'Question',l:LANGS.includes(d.l)?d.l:'Other',t:TOPICS.includes(d.t)?d.t:TOPICS[0],h:h.slice(0,110),b:b.slice(0,800),replies:[]};try{await storeForumPost(post);S.posts.unshift(post);S.compose=false;S.err='';S.storageIssue='';toast('Your post was saved on this device only.')}catch(err){console.error('Community post could not be saved.',err);S.storageIssue='Your community post could not be saved. Check browser storage settings and try again.';S.err='The post was not saved. Please try again.';render()}}});

document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-a]');
 if(!el)return;
 const a=el.dataset.a,id=el.dataset.taskid;
 if(a==='statusMenu'&&id){S.statusMenu=S.statusMenu===id?'':id;render();if(S.statusMenu)document.querySelector(`#status-menu-${CSS.escape(id)} [aria-checked="true"]`)?.focus({preventScroll:true});else document.getElementById(`status-dot-${id}`)?.focus({preventScroll:true})}
 else if(a==='setStatus'&&id){setTaskStatus(id,el.dataset.v)}
 else if(a==='toggleTask'&&id){
  // Keep the clicked task where it is on screen, even when a long task above it closes.
  const before=el.getBoundingClientRect().top;
  S.openTask=S.openTask===id?'':id;S.motionOpen=S.openTask;render();
  const again=document.querySelector(`.task-disclosure[data-taskid="${CSS.escape(id)}"]`);
  if(again){const after=again.getBoundingClientRect().top;if(Math.abs(after-before)>1)window.scrollTo({top:window.scrollY+after-before,behavior:'instant'});if(before<journeyHeaderHeight())scrollJourneyTarget(again.closest('.task'));again.focus({preventScroll:true})}
 }

 else if(a==='stageNav'){
  const preview=document.querySelector('.route-preview');
  if(ev.detail&&matchMedia('(max-width:1023px)').matches&&el.matches('.route-stop')&&(!preview?.classList.contains('is-visible')||preview.dataset.stageId!==el.dataset.stageid)){
   el.dispatchEvent(new Event('route-preview:open-touch'));
   return;
  }
  const stageRow=el.matches('[data-stage-row]')?el:el.closest('[data-stage-row]');
  if(ev.detail&&matchMedia('(max-width:1023px)').matches&&stageRow&&el===stageRow&&!stageRow.closest('.stage-index-item').classList.contains('is-expanded')){
   document.querySelectorAll('.stage-index-item.is-expanded').forEach(item=>{
    item.classList.remove('is-expanded');
    item.querySelector('[data-stage-row]')?.setAttribute('aria-expanded','false');
   });
   stageRow.closest('.stage-index-item').classList.add('is-expanded');
   stageRow.setAttribute('aria-expanded','true');
   return;
  }
  S.openStage=el.dataset.stageid||'';
  go('journey',null,'stage-'+S.openStage);
 }else if(a==='openTask'&&id){if(S.menuOpen){closeMenu(false);window.setTimeout(()=>openTask(id),140)}else openTask(id)}
 else if(a==='byjGo'){S.bq=Math.max(0,Math.min(BYJ_QUESTIONS-1,+el.dataset.v||0));S.bqReturn=true;S.motionStep='back';render();byjFocus()}
 else if(a==='byjBack'){S.bqReturn=false;byjCapture();S.bq=Math.max(0,S.bq-1);S.motionStep='back';render();byjFocus()}
 else if(a==='byjCancel'){S.bqDraft=null;S.bq=0;render();document.querySelector('.byj-result')?.scrollIntoView({block:'start'})}
 else if(a==='byjEdit'){S.bqDraft={arrival:S.plan?.arrival||'',needs:[...(S.plan?.needs||[])],children:S.plan?.children||'skip',lv:S.lv,county:S.county};S.bq=0;S.motionStep='next';render();scrollJourneyTarget(document.querySelector('.byj-wizard'));byjFocus()}
 else if(a==='deleteTask'&&id){const task=findTask(id);if(!task?.custom||!globalThis.confirm(`Delete "${task.title}" and its notes?`))return;S.customTasks=S.customTasks.filter(t=>t.id!==id);delete S.journey[id];if(S.openTask===id)S.openTask='';save();S.toast='Task deleted';render();document.getElementById('personal-tasks')?.focus({preventScroll:true})}
 else if(a==='openFinder'){S.rfCategory=el.dataset.category||'All services';S.openTask='';save();if(S.page==='journey')refreshJourneyAt('resource-finder');else go('journey',null,'resource-finder')}
 else if(a==='scrollTo'){document.getElementById(el.dataset.target)?.scrollIntoView({behavior:'smooth',block:'start'})}
});
document.addEventListener('change',ev=>{const el=ev.target,a=el.dataset.a,id=el.dataset.taskid;if(a==='resource-language'){S.rfLanguage=el.value}else if(a==='resource-category'){S.rfCategory=el.value}});
document.addEventListener('input',ev=>{const el=ev.target;if(el.dataset.a==='taskNotes'&&el.dataset.taskid){const id=el.dataset.taskid;S.journey[id]={...(S.journey[id]||{status:'not-started',date:''}),notes:el.value};save()}else if(el.id==='resource-county'){S.rfCounty=el.value}});
document.addEventListener('submit',ev=>{const form=ev.target;if(form.dataset.f==='byj'){ev.preventDefault();byjSubmit(form);return}if(form.dataset.f==='resourceSearch'){ev.preventDefault();const d=Object.fromEntries(new FormData(form));S.rfCounty=(d.county||'').trim().slice(0,80);S.rfLanguage=d.language||'All languages';S.rfCategory=d.category||'All services';save();render()}else if(form.dataset.f==='personalTask'){ev.preventDefault();const d=Object.fromEntries(new FormData(form)),title=(d.title||'').trim(),notes=(d.notes||'').trim();if(!title)return;const task={...PERSONAL_TASK_DEFAULTS,id:'personal-'+Date.now().toString(36),title,what:title};S.customTasks.push(task);S.journey[task.id]={status:'not-started',notes,date:''};S.openTask=task.id;save();if(S.page==='journey')refreshJourneyAt('task-'+task.id);else go('journey',null,'task-'+task.id)}});
// Build Your Journey: keep option styles and the needs ranking in step with the inputs.
document.addEventListener('change',ev=>{const el=ev.target,form=el.closest('[data-f="byj"]');if(!form||!S.bqDraft)return;
  if(el.name==='needs'){const d=S.bqDraft;if(el.checked&&!d.needs.includes(el.value)&&d.needs.length<3)d.needs.push(el.value);if(!el.checked)d.needs=d.needs.filter(n=>n!==el.value)}else byjCapture();
  S.byjError=false;const value=el.value,name=el.name;render();document.querySelector(`[data-f="byj"] input[name="${name}"][value="${CSS.escape(value)}"]`)?.focus({preventScroll:true});
});
// Community Circle: replies, edits, deletes, answers, helpful marks and reports, saved on this device only.
const updatePost=async(id,change)=>{const i=S.posts.findIndex(p=>p.id===id);if(i<0)return false;const next=JSON.parse(JSON.stringify(S.posts[i]));change(next);
 try{await storeForumPost(next);S.posts[i]=next;S.storageIssue='';return true}catch(err){console.error('Community change could not be saved.',err);S.storageIssue='Your change could not be saved in this browser. Check browser storage settings and try again.';return false}};
const refocus=selector=>document.querySelector(selector)?.focus({preventScroll:true});
const actionSel=(a,v,r)=>`[data-a="${a}"][data-v="${CSS.escape(v)}"]${r?`[data-r="${CSS.escape(r)}"]`:''}`;
document.addEventListener('click',async ev=>{const el=ev.target.closest('[data-a^="circle"]');if(!el)return;
 const a=el.dataset.a,id=el.dataset.v,rid=el.dataset.r,post=S.posts.find(p=>p.id===id);if(!post)return;S.cErr='';
 if(a==='circleToggle'){S.cOpen[id]=!S.cOpen[id];render();refocus(actionSel(a,id))}
 else if(a==='circleEdit'){S.cEdit=id;render();refocus(`#edit-title-${CSS.escape(id)}`)}
 else if(a==='circleEditReply'){S.cEdit=`${id}/${rid}`;render();refocus(`#edit-reply-${CSS.escape(rid)}`)}
 else if(a==='circleCancel'){S.cEdit='';render();refocus(rid?actionSel('circleEditReply',id,rid):actionSel('circleEdit',id))}
 else if(a==='circleDelete'){if(!globalThis.confirm(`Delete "${post.h}" and its replies?`))return;
  try{await removeForumPost(id);S.posts=S.posts.filter(p=>p.id!==id);delete S.cOpen[id];toast('Post deleted.')}catch(err){console.error('Community post could not be deleted.',err);S.storageIssue='The post could not be deleted. Please try again.';render()}
  refocus('#posts-heading')}
 else if(a==='circleDeleteReply'){if(!globalThis.confirm('Delete this reply?'))return;
  if(await updatePost(id,p=>{p.replies=(p.replies||[]).filter(r=>r.id!==rid);if(p.answer===rid)delete p.answer}))toast('Reply deleted.');else render();refocus(actionSel('circleToggle',id))}
 else if(a==='circleAnswer'){const marking=post.answer!==rid;
  if(await updatePost(id,p=>{if(marking)p.answer=rid;else delete p.answer}))toast(marking?'Marked as the answer.':'Answer unmarked.');else render();refocus(actionSel(a,id,rid))}
 else if(a==='circleHelpful'){await updatePost(id,p=>{p.helpful=!p.helpful});render();refocus(actionSel(a,id))}
 else if(a==='circleReport'){if(await updatePost(id,p=>{p.hidden=true;p.reportedAt=new Date().toISOString()}))toast('Reported. This post is now hidden on this device.');else render();refocus(actionSel('circleUnhide',id))}
 else if(a==='circleUnhide'){await updatePost(id,p=>{p.hidden=false});render();refocus(actionSel('circleReport',id))}
});
document.addEventListener('input',ev=>{const id=ev.target.dataset.draft;if(id)S.cDraft[id]=ev.target.value});
document.addEventListener('change',ev=>{if(ev.target.name==='k'&&ev.target.closest('[data-f="post"]'))S.composeKind=ev.target.value});
document.addEventListener('submit',async ev=>{const form=ev.target,f=form.dataset.f;if(!['reply','editPost','editReply'].includes(f))return;ev.preventDefault();
 const d=Object.fromEntries(new FormData(form)),id=form.dataset.v,rid=form.dataset.r,b=(d.b||'').trim();
 const fail=(key,msg)=>{S.cErr=msg;S.cErrAt=key;render();refocus(`[data-f="${f}"][data-v="${CSS.escape(id)}"] textarea`)};
 const privacy='This looks like it may include private information (such as an email, phone, ID or case number). Please remove it and try again.';
 if(f==='reply'){if(b.length<2)return fail(id,'Please write a reply first.');if(PII.test(b))return fail(id,privacy);
  const reply={id:newId(),createdAt:new Date().toISOString(),a:S.name,mine:true,b:b.slice(0,600)};
  if(await updatePost(id,p=>{p.replies=[...(p.replies||[]),reply]})){delete S.cDraft[id];S.cOpen[id]=true;toast('Your reply was saved on this device only.');refocus(`#reply-text-${CSS.escape(id)}`)}else fail(id,'The reply was not saved. Please try again.')}
 else if(f==='editPost'){const h=(d.h||'').trim();if(h.length<5||b.length<10)return fail(id,'Please add a title (5+ characters) and a post (10+ characters).');if(PII.test(h+' '+b))return fail(id,privacy);
  if(await updatePost(id,p=>{p.h=h.slice(0,110);p.b=b.slice(0,800);p.k=POST_KINDS.includes(d.k)?d.k:p.k;p.t=TOPICS.includes(d.t)?d.t:p.t;p.editedAt=new Date().toISOString()})){S.cEdit='';S.cErr='';toast('Post updated.');refocus(actionSel('circleEdit',id))}else fail(id,'Your changes were not saved. Please try again.')}
 else if(f==='editReply'){const key=`${id}/${rid}`;if(b.length<2)return fail(key,'A reply cannot be empty.');if(PII.test(b))return fail(key,privacy);
  if(await updatePost(id,p=>{const r=(p.replies||[]).find(x=>x.id===rid);if(r){r.b=b.slice(0,600);r.editedAt=new Date().toISOString()}})){S.cEdit='';S.cErr='';toast('Reply updated.');refocus(actionSel('circleEditReply',id,rid))}else fail(key,'Your changes were not saved. Please try again.')}
});
// Close an open status menu when the person clicks or taps elsewhere.
document.addEventListener('pointerdown',ev=>{if(S.statusMenu&&!ev.target.closest('.status-picker')){S.statusMenu='';render()}});
render();
if(S.page==='journey'&&location.hash)requestAnimationFrame(revealJourneyHash);
loadForumPosts();
})();

