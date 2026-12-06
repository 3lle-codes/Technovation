(()=>{'use strict';
/* ===== RESOURCE AND LESSON DATA (separate from the UI) ===== */
const RES=[
{id:'rights',s:'legal',org:'Immigrant Legal Resource Center (ILRC)',t:'Know your rights',d:'Educational guides on rights in encounters with immigration enforcement. Many are available in several languages — use the originals, not translations by Imminent.',u:'https://www.ilrc.org/community-resources/know-your-rights'},
{id:'red',s:'legal',org:'ILRC',t:'Red Cards',d:'Printable cards summarizing rights, published in multiple languages. Preparedness materials for families are also listed there.',u:'https://www.ilrc.org/redcards'},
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
const T={
en:{n:'English',home:'My Timeline',imm:'Immigration',lang:'Language Support',com:'Communities Around You',circle:'Community Circle',acc:'Log In / Profile',hh:'At the end of the day, we were immigrants.',hp:'A place to find your footing, practice a new language, and stay connected to the culture that makes you, you.',go:'Explore resources',start:'Your starting point',c1:'Find immigration help',c2:'Practice everyday English',c3:'Find your community',road:'Your starter checklist',k1:'Explore trusted legal help',k2:'Complete an English lesson',k3:'Explore a community space',k4:'Read the privacy guidance',done:'complete',find:'Search discussions',newp:'+ New discussion',untr:''},
es:{n:'Español',home:'Mi camino',imm:'Inmigración',lang:'Apoyo de idioma',com:'Comunidades cerca de ti',circle:'Círculo comunitario',acc:'Ingresar / Perfil',hh:'Al final del día, todos fuimos inmigrantes.',hp:'Un lugar para encontrar tu rumbo, practicar un nuevo idioma y mantenerte conectado con la cultura que te hace ser tú.',go:'Ver recursos',start:'Tu punto de partida',c1:'Encuentra ayuda de inmigración',c2:'Practica inglés cotidiano',c3:'Encuentra tu comunidad',road:'Tu lista inicial',k1:'Explorar ayuda legal confiable',k2:'Completar una lección de inglés',k3:'Explorar un espacio comunitario',k4:'Leer la guía de privacidad',done:'completado',find:'Buscar conversaciones',newp:'+ Nueva conversación',untr:'Algunas secciones, incluida la línea de tiempo personalizada, las lecciones, las conversaciones y las descripciones de recursos, permanecen en inglés. Para información de derechos, usa las versiones multilingües de las fuentes originales.'},
ko:{n:'한국어',home:'내 타임라인',imm:'이민',lang:'언어 지원',com:'내 주변 커뮤니티',circle:'커뮤니티 이야기',acc:'로그인 / 프로필',hh:'결국 우리도 모두 이민자였습니다.',hp:'발판을 마련하고, 새 언어를 연습하고, 나다운 문화와 계속 이어질 수 있는 공간입니다.',go:'자료 보기',start:'시작하기',c1:'이민 도움 찾기',c2:'실생활 영어 연습',c3:'커뮤니티 찾기',road:'시작 체크리스트',k1:'신뢰할 수 있는 법률 지원 살펴보기',k2:'영어 수업 완료하기',k3:'커뮤니티 공간 둘러보기',k4:'개인정보 안내 읽기',done:'완료',find:'토론 검색',newp:'+ 새 토론',untr:'개인별 타임라인, 학습 콘텐츠, 커뮤니티 대화 및 자료 설명 등 일부 항목은 영어로 표시됩니다. 권리 관련 정보는 원출처의 다국어 자료를 이용하세요.'},
zh:{n:'中文',home:'我的时间线',imm:'移民',lang:'语言支持',com:'身边的社区',circle:'社区交流圈',acc:'登录 / 个人资料',hh:'归根结底，我们都曾是移民。',hp:'一个帮你站稳脚跟、练习新语言，并与塑造你的文化保持联系的地方。',go:'查看资源',start:'从这里开始',c1:'寻找移民帮助',c2:'练习日常英语',c3:'找到你的社区',road:'入门清单',k1:'了解可靠的法律援助',k2:'完成一节英语课',k3:'探索一个社区空间',k4:'阅读隐私指南',done:'已完成',find:'搜索讨论',newp:'+ 发起讨论',untr:'部分内容（包括个性化时间线、课程、社区讨论和资源说明）仍以英文显示。权利相关信息请使用原始来源提供的多语言资料。'}};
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
const S={page:pageFromDocument==='pron'?'lang':pageFromDocument,menuOpen:false,moreOpen:false,demoProfile:false,goal:'settle',langView:pageFromDocument==='pron'?'pron':'lessons',lang:'en',county:'',cult:'Korean',communityCategory:'all',communityLanguage:'All languages',
communityArea:null,communityTab:'events',communityCulture:'All cultures',communityType:'All types',communityQuery:'',immQuery:'',immCategory:'all',lv:'A1',cx:CX[0],pick:null,done:{},ld:{},saved:{},name:'',pref:'English',posts:[],rep:{},fl:'All',ft:'All',q:'',compose:false,err:'',toast:'',journey:{},customTasks:[],activeView:0,openTask:'',openStage:'',journeyAnnouncement:'',pendingTaskOpen:'',rfCounty:'',rfLanguage:'All languages',rfCategory:'All services',storageIssue:''};
let closeActiveRoutePreview=null;
const DEMO_PROFILE_KEY='imminent-demo-profile';
if(location.hash.startsWith('#task-'))S.openTask=decodeURIComponent(location.hash.slice('#task-'.length));
if(location.hash.startsWith('#stage-'))S.openStage=decodeURIComponent(location.hash.slice('#stage-'.length));
if(location.hash==='#personal')S.activeView='personal';
if(location.hash==='#local-help')S.activeView='local';
if(/^#stage-\d+$/.test(location.hash))S.activeView=Number(location.hash.slice(7))-1;
// Only an explicit demo-profile marker authorizes loading browser-persisted profile data.
try{
  S.demoProfile=localStorage.getItem(DEMO_PROFILE_KEY)!==null;
  if(S.demoProfile)Object.assign(S,JSON.parse(localStorage.getItem('imminent')||'{}').p||{});
  else{
    localStorage.removeItem('imminent');
    localStorage.removeItem('immily');
    sessionStorage.removeItem('imminent-profile');
  }
}catch(err){S.storageIssue='Saved information could not be loaded from this browser.';console.warn('Imminent local data could not be loaded.',err)}
if(S.demoProfile)try{Object.assign(S,JSON.parse(sessionStorage.getItem('imminent-profile')||'{}'))}catch(err){S.storageIssue='Your demo profile could not be loaded for this browser session.';console.warn('Imminent session profile could not be loaded.',err)}
try{const lang=localStorage.getItem('imminent-lang');if(lang&&T[lang])S.lang=lang}catch(err){}
const save=()=>{if(!S.demoProfile)return;try{localStorage.setItem(DEMO_PROFILE_KEY,'1');localStorage.setItem('imminent',JSON.stringify({p:{lang:S.lang,goal:S.goal,lv:S.lv,done:S.done,ld:S.ld,saved:S.saved,county:S.county,journey:S.journey,customTasks:S.customTasks,rfCounty:S.rfCounty,rfLanguage:S.rfLanguage,rfCategory:S.rfCategory}}));S.storageIssue=''}catch(err){S.storageIssue='Changes could not be saved in this browser. They may be lost when you leave this page.';console.warn('Imminent local data could not be saved.',err)}const warning=document.querySelector('[data-storage-warning]');if(warning){warning.textContent=S.storageIssue;warning.style.display=S.storageIssue?'block':'none'}};
const saveSessionProfile=()=>{try{sessionStorage.setItem('imminent-profile',JSON.stringify({name:S.name,pref:S.pref}));return true}catch(err){S.storageIssue='Your demo profile could not be kept for this browser session.';console.error('Imminent session profile could not be saved.',err);return false}};
const openForumDb=()=>new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('IndexedDB is unavailable in this browser.'));return}const request=indexedDB.open('imminent-community',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('posts'))request.result.createObjectStore('posts',{keyPath:'id'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not open the community database.'))});
const storeForumPost=async post=>{if(!S.demoProfile)return;const db=await openForumDb();try{await new Promise((resolve,reject)=>{const tx=db.transaction('posts','readwrite');tx.objectStore('posts').add(post);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Could not save your post.'));tx.onabort=()=>reject(tx.error||new Error('Saving your post was cancelled.'))})}finally{db.close()}};
const loadForumPosts=async()=>{if(!S.demoProfile)return;let db;try{db=await openForumDb();const posts=await new Promise((resolve,reject)=>{const request=db.transaction('posts','readonly').objectStore('posts').getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not load community posts.'))});S.posts=posts.sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));if(S.page==='circle'||S.page==='home')render()}catch(err){S.storageIssue='Community posts could not be loaded from this browser.';console.error('Community database read failed.',err);render()}finally{db?.close()}};
const t=k=>(T[S.lang]&&T[S.lang][k])||T.en[k]||'';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loc=()=>S.county.trim()||'your area';
const PAGE_URL={home:'index.html',timeline:'timeline.html',journey:'journey.html',imm:'immigration.html',ice:'ice.html',lang:'language.html',pron:'pronunciation.html',com:'communities.html',circle:'community-circle.html',acc:'profile.html'};
const map=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const ext=(u,l,c='')=>`<a class="btn ${c}" href="${e(u)}" target="_blank" rel="noopener noreferrer">${e(l)} ↗<span class="sm" style="position:absolute;left:-9999px"> (opens external site)</span></a>`;
const lesson=()=>{const a=LS[S.cx],i=LV.indexOf(S.lv);return a.length===6?a[i]:a[Math.min(2,i>>1)]};
const key=(c,v)=>{const i=LV.indexOf(v);return c+(LS[c].length===6?v:LV[(i>>1)*2])};
const lk=()=>key(S.cx,S.lv);
const nDone=()=>Object.values(S.done).filter(Boolean).length;
/* ===== PAGE RENDERING: each function builds one page or UI section ===== */
function resCard(r){
 const sv=S.saved[r.id],category=r.s==='legal'?'Legal help':'Work & learning';
 const sourceType=/^(USCIS|U\.S\.)|U\.S\. Department/.test(r.org)?'Government source':'Nonprofit resource';
 return `<article class="imm-resource-row" data-resource-card data-resource-category="${e(r.s)}"><div class="source-label">${e(sourceType)}<small>${e(r.org)}</small></div><div class="imm-resource-copy"><h3>${e(r.t)}</h3><p>${e(r.d)}</p></div><div class="resource-actions">${ext(r.u,'Open source','o')}<button class="text-action" data-a="save" data-v="${e(r.id)}" aria-pressed="${!!sv}">${sv?'Saved':'Save'}</button></div></article>`;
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
 {id:'interview',title:'Practice an interview conversation',detail:'Choose Job interviews under Language Support and finish a lesson.',page:'lang'},
 {id:'county',title:'Add your county for nearby resources',detail:'Use a general county-level location, not a street address.',page:'imm'},
 {id:'circle',title:'Learn from community conversations',detail:'Explore discussions about employment and getting settled.',page:'circle'}],
 belong:[
 {id:'county',title:'Find your local area',detail:'Add your county and state to make searches more relevant.',page:'com'},
 {id:'community',title:'Discover cultural gathering spaces',detail:'Look for cultural centers, shops, and neighborhood events.',page:'com'},
 {id:'circle',title:'Browse Community Circle',detail:'Explore shared experiences and ask questions in a welcoming space.',page:'circle'},
 {id:'english',title:'Learn a social English phrase',detail:'Choose Social events under Language Support.',page:'lang'}]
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
    {id:'discover-support',title:'Learn about newcomer support',what:'Explore nonprofit, community, and public programs that welcome newcomers.',why:'Local groups may offer orientation, referrals, interpretation, classes, or community connections.',how:['Search for newcomer or immigrant-serving organizations in your area.','Ask what services are available and whether there is a cost.','If a service is not available, ask for a referral to another organization.'],needs:'A general location and the type of support you want to ask about.',time:'30–60 minutes',resources:['local','findhelp'],related:['find-services','join-community']},
    {id:'first-steps',title:'Choose your first priorities',what:'Pick the few tasks that matter most for your current circumstances. This timeline is a flexible guide, not a required order.',why:'Every person arrives with different needs; focusing on what matters to you can reduce overwhelm.',how:['Review the stages and skip anything that does not apply.','Choose one task that feels useful now; the rest can wait.'],needs:'Nothing beyond your own priorities. No immigration status or case details are needed.',time:'10–15 minutes',resources:['local'],related:['find-services','understand-area']}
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
    {id:'english-learning',title:'Access English-language learning',what:'Find English practice that fits your level, schedule, location, and preferred way of learning.',why:'Practicing English can help with everyday conversations, school, work, and services, while learning another language is always welcome too.',how:['Try a free online lesson or search for a local class.','Ask a library or adult education program about conversation groups.','Choose a pace that feels comfortable; progress can take time.'],needs:'You can start with no documents. Class registration requirements, if any, depend on the provider.',time:'10–30 minutes to find a starting option',resources:['usah','lincs','library'],related:['community-education','interview-preparation','join-community'],obstacle:{title:'If English makes a task harder',text:'Ask whether a provider offers an interpreter, translated information, or staff who speak your language. You can prepare a short phrase in advance or bring written questions. Do not let a language barrier stop you from asking what support is available.',vocabulary:['interpretation — spoken language help','translation — written language help','conversation group — a place to practice speaking with others'],phrase:'“Do you have information or staff available in [language]?”'}},
    {id:'community-education',title:'Find community education programs',what:'Look for local libraries, adult schools, and community organizations offering classes or learning groups.',why:'Community programs can combine learning with practical information and social connection.',how:['Search your library and local adult education providers.','Ask about class dates, cost, registration, and language access.','If the class is full, ask whether there is a waitlist or another provider.'],needs:'Enrollment details depend on the program. Ask the organization what is needed before you go.',time:'20–45 minutes',resources:['library','lincs','findhelp'],related:['english-learning','education-options','join-community']}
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
const activeTasks=()=>allJourneyTasks().filter(task=>taskState(task).status!=='skipped');
const journeyProgress=()=>{const tasks=activeTasks(),completed=tasks.filter(task=>taskState(task).status==='completed').length;return {completed,total:tasks.length,percent:tasks.length?Math.round(completed/tasks.length*100):0}};
const nextJourneyTask=(tasks=activeTasks())=>tasks.find(task=>!['completed','skipped'].includes(taskState(task).status));
const stageProgress=stage=>{const tasks=stage.tasks.filter(task=>taskState(task).status!=='skipped'),completed=tasks.filter(task=>taskState(task).status==='completed').length;return {completed,total:tasks.length,percent:tasks.length?Math.round(completed/tasks.length*100):0}};
const stageForTask=id=>JOURNEY.find(stage=>stage.tasks.some(task=>task.id===id))||{id:'personal',title:'My personal tasks'};
const taskFinderCategory=id=>({'understand-renting':'Housing','find-housing-help':'Housing','find-legal-help':'Legal help','job-applications':'Jobs','interview-preparation':'Jobs'}[id]||'All services');
const JOURNEY_TASK_SAFETY={
  'understand-documents':'Do not upload documents here or post private document numbers in public forums.',
  'find-reliable-legal':'Confirm who you are contacting before sharing sensitive information.',
  'find-legal-help':'Do not share case numbers in a public search.',
  'understand-renting':'Local rental rules vary. Do not pay a fee or deposit until you understand who receives it and what it covers.',
  'find-housing-help':'Do not enter personal documents into a public directory.',
  'utilities-services':'An address is not needed in this app. Share it directly with a provider only if needed.',
  banking:'Bank requirements vary; ask the bank what it accepts before sharing information.',
  'school-enrollment':'Enrollment requirements vary by district; ask the school directly.',
  'prepare-resume':'Do not include sensitive identification numbers on a resume.',
  'job-applications':'This guide does not establish work authorization or other legal requirements; ask a qualified professional about personal legal questions.',
  'workplace-expectations':'Workplace rules vary by job and location; seek qualified help for personal legal questions.',
  'local-events':'Requirements vary by event; check with the organizer before traveling.'
};

function journeyTaskCard(task){
  const state=taskState(task),stage=stageForTask(task.id);
  const open=S.openTask===task.id;
  return `<article class="task" id="task-${e(task.id)}" data-status="${e(state.status)}">
<button class="task-disclosure" data-a="toggleTask" data-taskid="${e(task.id)}" aria-expanded="${open}" aria-controls="task-panel-${e(task.id)}"><span class="task-marker" aria-hidden="true"></span><span class="task-row-copy"><span class="task-title">${e(task.title)}</span><span class="task-meta">${e(taskStatusLabel(state.status))} <span aria-hidden="true">·</span> Estimated ${e(task.time)}</span></span><span class="disclosure-chevron" aria-hidden="true">⌄</span></button>
<div class="task-content" id="task-panel-${e(task.id)}" ${open?'':'hidden'}>
<div class="task-what"><h3>What you need to do</h3><p>${e(task.what)}</p></div><div class="task-why"><h3>Why it matters</h3><p>${e(task.why)}</p></div>
<div class="task-how"><h3>How to do it</h3><ol>${task.how.map(step=>`<li>${e(step)}</li>`).join('')}</ol></div><div class="task-needs"><h3>What you may need</h3><p>${e(task.needs)}</p></div>
<div class="warn"><b>General educational information:</b> This is not legal, financial, housing, or benefits advice. Rules and services vary by location and individual circumstances. Confirm details with an official source or qualified provider.</div>
${task.obstacle?`<section class="obstacle"><h3>${e(task.obstacle.title)}</h3><p>${e(task.obstacle.text)}</p><h3 class="obstacle-words-title">Helpful words</h3><ul>${task.obstacle.vocabulary.map(word=>`<li>${e(word)}</li>`).join('')}</ul><p class="obstacle-phrase"><b>Try saying:</b> ${e(task.obstacle.phrase)}</p><div class="task-tools obstacle-tools"><button class="btn o s" data-a="openFinder" data-category="${e(taskFinderCategory(task.id))}">Find local support by county and language</button>${task.id==='interview-preparation'||task.id==='job-applications'?'<button class="btn o s" data-a="nav" data-v="lang">Practice English phrases</button>':''}</div></section>`:''}
<div class="task-resource-section"><h3>Helpful resources</h3><div class="task-resources">${task.resources.map(id=>{const r=JOURNEY_RESOURCES[id];return r?`<article class="task-resource"><span class="tag gr">${e(r.kind)}</span><h3>${e(r.name)}</h3><p>${e(r.detail)}</p>${ext(r.url,'Visit resource','o s')}</article>`:''}).join('')}</div></div>
<div class="task-control-grid"><div><label for="status-${e(task.id)}">Progress status</label><select class="inp" id="status-${e(task.id)}" data-a="taskStatus" data-taskid="${e(task.id)}"><option value="not-started" ${state.status==='not-started'?'selected':''}>Not started</option><option value="in-progress" ${state.status==='in-progress'?'selected':''}>In progress</option><option value="completed" ${state.status==='completed'?'selected':''}>Completed</option></select></div><div><label for="date-${e(task.id)}">Optional target date</label><input class="inp" type="date" id="date-${e(task.id)}" data-a="taskDate" data-taskid="${e(task.id)}" value="${e(state.date||'')}"></div></div>
<div class="task-notes"><label for="notes-${e(task.id)}">Personal notes (stored only in this browser)</label><textarea class="inp" rows="3" maxlength="1200" id="notes-${e(task.id)}" data-a="taskNotes" data-taskid="${e(task.id)}" placeholder="Write questions, reminders, or next steps for yourself. Avoid sensitive case or document numbers.">${e(state.notes||'')}</textarea></div>
<div class="task-tools">${state.status==='skipped'?`<button class="btn o s" data-a="restoreTask" data-taskid="${e(task.id)}">Add this task back</button>`:`<button class="btn o s" data-a="skipTask" data-taskid="${e(task.id)}">Skip — not relevant to me</button>`}</div>
${task.related?.length?`<div class="task-related-section"><h3>Related tasks</h3><div class="task-related">${task.related.map(id=>{const related=findTask(id);return related?`<button class="btn o s" data-a="openTask" data-taskid="${e(id)}">${e(related.title)} →</button>`:''}).join('')}</div></div>`:''}
</div></article>`;
  const state=taskState(task),open=S.openTask===task.id;
  const pending=S.pendingTaskOpen===task.id;
  const stage=JOURNEY.find(item=>item.tasks.some(candidate=>candidate.id===task.id));
  const next=nextJourneyTask(stage?.tasks||S.customTasks)?.id===task.id;
  const statusText=state.status==='completed'?'Done':state.status==='skipped'?'Skipped':'';
  const resources=(task.resources||[]).map(id=>{
    const resource=JOURNEY_RESOURCES[id];
    return resource?`<article class="task-resource"><a class="task-resource-title" href="${e(resource.url)}" target="_blank" rel="noopener noreferrer" aria-label="${e(resource.name)}. Visit resource; opens in new tab">${e(resource.name)}<span aria-hidden="true">↗</span></a><p>${e(resource.detail)}</p><span class="task-resource-kind">${e(resource.kind)}</span></article>`:'';
  }).join('');
  const obstacle=task.obstacle?`<section class="task-extra task-help"><h3>If you get stuck</h3><h4>${e(task.obstacle.title)}</h4><p>${e(task.obstacle.text)}</p><h4>Helpful words</h4><ul>${task.obstacle.vocabulary.map(word=>`<li>${e(word)}</li>`).join('')}</ul><p><b>Try saying:</b> ${e(task.obstacle.phrase)}</p><div class="task-help-links"><button class="journey-text-link" data-a="openFinder" data-category="${e(taskFinderCategory(task.id))}">Find local support by county and language</button>${task.id==='interview-preparation'||task.id==='job-applications'?'<button class="journey-text-link" data-a="nav" data-v="lang">Practice English phrases</button>':''}</div></section>`:'';
  const related=task.related?.length?`<section class="task-extra"><h3>Related tasks</h3><div class="task-related">${task.related.map(id=>{const item=findTask(id);return item?`<button class="journey-related-link" data-a="openTask" data-taskid="${e(id)}">${e(item.title)} <span aria-hidden="true">→</span></button>`:''}).join('')}</div></section>`:'';
  const safetyNote=JOURNEY_TASK_SAFETY[task.id];
  const expanded=Boolean(open&&!pending);
  return `<article class="task ${next?'is-next':''} ${open?'is-open':''} ${state.status==='skipped'?'is-skipped':''}" id="task-${e(task.id)}" data-status="${e(state.status)}">
<div class="task-row ${state.status==='skipped'?'has-restore':''}">
${state.status==='skipped'?'<span class="task-check task-check-static" aria-hidden="true"><span class="task-marker"></span></span>':`<button class="task-check" type="button" data-a="toggleCompletion" data-taskid="${e(task.id)}" aria-label="${state.status==='completed'?'Mark as not done':'Mark as done'}: ${e(task.title)}" aria-pressed="${state.status==='completed'}"><span class="task-marker" aria-hidden="true">${state.status==='completed'?'✓':''}</span></button>`}
<button class="task-toggle" type="button" data-a="toggleTask" data-taskid="${e(task.id)}" aria-expanded="${open}" aria-controls="task-panel-${e(task.id)}"><span class="task-title" id="task-title-${e(task.id)}">${e(task.title)}</span><span class="task-meta">${statusText?`${statusText} <span aria-hidden="true">·</span> `:''}${e(task.time)}</span><span class="task-chevron" aria-hidden="true">›</span></button>
${state.status==='skipped'?`<button class="task-row-restore" data-a="restoreTask" data-taskid="${e(task.id)}">Restore task</button>`:''}
</div>
<div class="task-detail ${expanded?'is-open':''} ${pending?'is-pending':''}" id="task-panel-${e(task.id)}" role="region" aria-labelledby="task-title-${e(task.id)}" aria-hidden="${!expanded}">
<div class="task-detail-inner">
<div class="task-reading">
<section class="task-content-block task-instructions"><h3>What you need to do</h3><p class="task-what">${e(task.what)}</p><h4>Steps</h4><ol>${task.how.map(step=>`<li>${e(step)}</li>`).join('')}</ol></section>
${state.status==='skipped'?'':`<div class="task-actions"><button class="journey-text-link" data-a="skipTask" data-taskid="${e(task.id)}">Skip — not relevant to me</button><button class="btn task-done-button" data-a="toggleCompletion" data-taskid="${e(task.id)}">${state.status==='completed'?'Mark as not done':'Mark as done'}</button></div>`}
</div>
<section class="task-content-block"><h3>Why this matters</h3><p>${e(task.why)}</p></section>
<section class="task-content-block"><h3>What you may need</h3><p>${e(task.needs)}</p></section>
${safetyNote?`<aside class="task-safety-note" role="note"><strong>Keep in mind</strong><p>${e(safetyNote)}</p></aside>`:''}
${resources?`<section class="task-content-block"><h3>Helpful resources</h3><div class="task-resources">${resources}</div></section>`:''}
${obstacle}
${related}
</div></div></article>`;
}
function resourceFinder(){
  const locValue=(S.rfCounty||S.county||'').trim(),category=S.rfCategory||'All services',language=S.rfLanguage||'All languages';
  const terms=[category==='All services'?'newcomer support':category,language==='All languages'?'':language,locValue].filter(Boolean).join(' ');
  const webQuery='https://www.google.com/search?q='+encodeURIComponent(terms+' local services');
  const mapQuery=map(`${category==='All services'?'community services':category} ${language==='All languages'?'':language} ${locValue||'United States'}`);
  return `<section class="card resource-finder" id="resource-finder"><div class="eb">Search support that fits your situation</div><h2>Find local resources</h2><p>Choose a county, language, and service category. Imminent does not have a live local-provider database; links open external directories or unverified searches. Confirm availability, language access, cost, and eligibility directly with each organization.</p>
<form data-f="resourceSearch" class="row"><div><label for="resource-county">County, city, or ZIP code</label><input class="inp" id="resource-county" name="county" maxlength="80" value="${e(locValue)}" placeholder="e.g. King County, Washington"></div><div><label for="resource-language">Preferred language</label><select class="inp" id="resource-language" name="language">${JOURNEY_LANGUAGES.map(item=>`<option ${item===language?'selected':''}>${e(item)}</option>`).join('')}</select></div><div><label for="resource-category">Service category</label><select class="inp" id="resource-category" name="category">${JOURNEY_CATEGORIES.map(item=>`<option ${item===category?'selected':''}>${e(item)}</option>`).join('')}</select></div><button class="btn">Search resources</button></form>
<div class="resource-results"><div class="finder-card"><h3>National starting points</h3><p class="sm">Directories can help you find nearby providers; their listings may change.</p><div class="task-tools">${ext(JOURNEY_RESOURCES.local.url,'Open 211','o s')}${ext(JOURNEY_RESOURCES.findhelp.url,'Open Findhelp','o s')}${category==='Legal help'?ext(JOURNEY_RESOURCES.immDir.url,'Immigration legal directory','o s'):''}</div></div>
<div class="finder-card"><h3>Search outside this app</h3><p class="sm">Search terms: <b>${e(terms||'newcomer support')}</b>. External search results are not reviewed or endorsed by Imminent.</p><div class="task-tools">${ext(webQuery,'Search web','o s')}${ext(mapQuery,'Search maps','o s')}</div></div></div></section>`;
  const external=(url,label)=>`<a class="journey-external-link" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)} <span aria-hidden="true">↗</span><span class="visually-hidden">opens in new tab</span></a>`;
  return `<section class="journey-local-view"><h2>Find local resources</h2><p class="journey-local-tagline">Search support that fits your situation</p><p>Choose a county, language, and service category. Imminent does not have a live local-provider database; links open external directories or unverified searches. Confirm availability, language access, cost, and eligibility directly with each organization.</p>
<form data-f="resourceSearch" class="journey-resource-form"><div><label for="resource-county">County, city, or ZIP code</label><input class="journey-field" id="resource-county" name="county" maxlength="80" value="${e(locValue)}" placeholder="e.g. King County, Washington"></div><div><label for="resource-language">Preferred language</label><select class="journey-field" id="resource-language" name="language">${JOURNEY_LANGUAGES.map(item=>`<option ${item===language?'selected':''}>${e(item)}</option>`).join('')}</select></div><div><label for="resource-category">Service category</label><select class="journey-field" id="resource-category" name="category">${JOURNEY_CATEGORIES.map(item=>`<option ${item===category?'selected':''}>${e(item)}</option>`).join('')}</select></div><button class="btn journey-search-button">Search resources</button></form>
<section class="journey-resource-group"><h3>National starting points</h3><p>Directories can help you find nearby providers; their listings may change.</p><div class="journey-resource-links">${external(JOURNEY_RESOURCES.local.url,'Open 211')}${external(JOURNEY_RESOURCES.findhelp.url,'Open Findhelp')}${category==='Legal help'?external(JOURNEY_RESOURCES.immDir.url,'Immigration legal directory'):''}</div></section>
<section class="journey-resource-group"><h3>Search outside this app</h3><p>Search terms: <b>${e(terms||'newcomer support')}</b>. External search results are not reviewed or endorsed by Imminent.</p><div class="journey-resource-links">${external(webQuery,'Search web')}${external(mapQuery,'Search maps')}</div></section></section>`;
}
function journeyLanguageNote(){const copy={es:'Esta guía del recorrido está actualmente en inglés. Pregunta a una organización local si ofrece interpretación. Para información importante, consulta la fuente oficial en tu idioma. Imminent no ofrece asesoría legal.',ko:'이 여정 안내는 현재 영어로 제공됩니다. 지역 단체에 통역 지원이 있는지 문의하세요. 중요한 정보는 공식 출처의 해당 언어 자료를 확인하세요. Imminent는 법률 자문을 제공하지 않습니다.',zh:'本旅程指南目前为英文。可向当地机构询问是否提供口译服务。重要信息请查看官方来源的对应语言资料。Imminent 不提供法律建议。'};return S.lang==='en'?'':`<div class="warn" role="note">${e(copy[S.lang]||'This journey guide is currently in English. Ask a local organization whether interpretation is available.')}</div>`}
function journey(){
  const progress=journeyProgress(),next=nextJourneyTask(),active=activeTasks(),currentStage=next?stageForTask(next.id).id:null;
  const nextStage=next?stageForTask(next.id):null;
  const nextStageIndex=nextStage?JOURNEY.findIndex(stage=>stage.id===nextStage.id):-1;
  const nextStageLabel=nextStageIndex>=0?`Stage ${String(nextStageIndex+1).padStart(2,'0')} · ${nextStage.title}`:nextStage?.title||'';
  const requestedStage =
    S.openStage ||
    (S.openTask ? stageForTask(S.openTask).id : null) ||
    currentStage;

  const openStage = JOURNEY.some(
      stage => stage.id === requestedStage
  )
      ? requestedStage
      : JOURNEY[0].id;
  return `${journeyLanguageNote()}<div class="journey-overview">
<header class="journey-title"><div class="journey-title-copy"><h1>My Journey</h1><p class="lead">Six stages, in order. Open a task to see what to do and where to get help. Skip what does not apply to you.</p></div><div class="journey-progress-summary"><strong><span>${progress.completed}</span><span class="journey-progress-total">/ ${progress.total}</span></strong><span class="journey-progress-caption">Tasks completed</span><div class="journey-progress-bar" role="progressbar" aria-label="Journey progress" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100" aria-valuetext="${progress.completed} of ${progress.total} tasks completed"><i style="width:${progress.percent}%"></i></div><span class="journey-progress-note">Skipped tasks are not counted</span></div></header>
${next?`<section class="next-up"><p class="next-up-label"><span>Next up</span><span class="next-up-stage">${e(nextStageLabel)}</span></p><h2>${e(next.title)}</h2><p class="next-up-copy">${e(next.what)}</p><div class="next-up-footer"><span class="next-up-time">Estimated ${e(next.time)}</span><div class="journey-actions"><button class="btn" data-a="openTask" data-taskid="${e(next.id)}">Open this task</button><button class="btn o" data-a="scrollTo" data-target="resource-finder">Find local support</button></div></div></section>`:''}
</div>
<section class="storage-notice notice">${S.demoProfile?'Saved in this browser on this device. Clearing browser data or switching devices will remove it.':'Not saved. If you reload this page, your progress will be cleared. Create a demo profile to keep it on this device.'} <button class="text-action" data-a="nav" data-v="acc">${S.demoProfile?'Details':'Create demo profile'}</button></section>

<div class="journey-roadmap-layout">

    <nav class="journey-roadmap" aria-label="Journey stages">

        ${JOURNEY.map((stage, index) => {

            const stats = stageProgress(stage);

            const isCurrent = stage.id === openStage;

            const isComplete =
                stats.total > 0 &&
                stats.completed === stats.total;

            const isInProgress =
                stats.completed > 0 ||
                stage.tasks.some(
                    task => taskState(task).status === 'in-progress'
                );

            const status =
                stats.total === 0 ? 'All tasks skipped' :
                isComplete ? 'Completed' :
                isInProgress ? 'In progress' :
                'Not started';

            return `
                <button
                    type="button"
                    class="roadmap-card
                        ${isComplete ? 'complete' : ''}
                        ${isCurrent ? 'current' : ''}"
                    data-step="${index + 1}"
                    data-a="toggleStage"
                    data-stageid="${e(stage.id)}"
                    data-v="${e(stage.id)}"
                    aria-expanded="${isCurrent}"
                    aria-controls="stage-${e(stage.id)}"
                >

                    <span class="roadmap-number" aria-hidden="true">
                        ${String(index + 1).padStart(2, '0')}
                    </span>

                    <span class="roadmap-copy">
                        <span class="roadmap-title">${e(stage.title)}</span>
                        <span class="roadmap-status">${status}</span>
                    </span>

                </button>
            `;

        }).join('')}

    </nav>

    <div class="roadmap-details">

        ${JOURNEY.map((stage, index) => {

            const stats = stageProgress(stage);
            const isCurrent = stage.id === openStage;

            return `
                <section
                    class="roadmap-stage-panel"
                    id="stage-${e(stage.id)}"
                    aria-labelledby="stage-title-${e(stage.id)}"
                    ${isCurrent ? '' : 'hidden'}
                >

                    <header class="roadmap-detail-header">

                        <span class="roadmap-detail-number">
                            Stage ${String(index + 1).padStart(2, '0')}
                        </span>

                        <h2 id="stage-title-${e(stage.id)}">
                            ${e(stage.title)}
                        </h2>

                        <p>${e(stage.summary)}</p>

                        <span class="roadmap-detail-count">
                            ${stats.completed} of ${stats.total} tasks completed
                        </span>

                    </header>

                    <div
                        class="stage-tasks"
                        id="stage-panel-${e(stage.id)}"
                    >
                        ${stage.tasks.map(
                            task => journeyTaskCard(task)
                        ).join('')}
                    </div>

                </section>
            `;

        }).join('')}
<section class="personal-stage">
    <h2>My personal tasks</h2>
<p>Add steps that matter to your own situation. Personal tasks are private to this browser.</p>${personalTasksView()||'<p class="empty-state">No personal tasks yet. Add one when you are ready.</p>'}<form data-f="personalTask"><label for="new-task-title">Your task</label><input class="inp" id="new-task-title" name="title" maxlength="100" required placeholder="e.g. Ask the library about computer access"><label for="new-task-notes">A short note (optional)</label><textarea class="inp" id="new-task-notes" name="notes" maxlength="240" placeholder="What would help you get started?"></textarea><button class="btn" type="submit">Add personal task</button></form></section></div></div>
${resourceFinder()}</div>`;
  const progress=stageProgress({tasks:JOURNEY.flatMap(stage=>stage.tasks)});
  const viewFromHash=location.hash==='#personal'?'personal':location.hash==='#local-help'?'local':null;
  if(viewFromHash==='personal'){S.activeView=0;replaceJourneyHash('stage-1')}
  else if(viewFromHash)S.activeView=viewFromHash;
  if(S.openTask){const task=findTask(S.openTask);if(task&&!task.custom)S.activeView=JOURNEY.findIndex(stage=>stage.id===stageForTask(task.id).id);else if(task?.custom){S.openTask='';S.pendingTaskOpen='';S.activeView=0;replaceJourneyHash('stage-1')}}
  if(S.activeView==='personal')S.activeView=0;
  if(S.openStage&&typeof S.activeView==='number'){const stageIndex=JOURNEY.findIndex(stage=>stage.id===S.openStage);const hashIndex=Number(S.openStage)-1;if(stageIndex>=0)S.activeView=stageIndex;else if(Number.isInteger(hashIndex)&&hashIndex>=0&&hashIndex<JOURNEY.length)S.activeView=hashIndex}
  if(typeof S.activeView==='number'&&(S.activeView<0||S.activeView>=JOURNEY.length))S.activeView=0;
  const activeStage=typeof S.activeView==='number';
  const stageIndex=typeof S.activeView==='number'?S.activeView:0;
  const selectedStage=JOURNEY[stageIndex];
  S.openStage=activeStage?selectedStage?.id||'':'';
  if(selectedStage&&location.hash.startsWith('#stage-')&&!/^#stage-\d+$/.test(location.hash))replaceJourneyHash(`stage-${stageIndex+1}`);
  const navRows=JOURNEY.map((stage,index)=>{
    const stats=stageProgress(stage),selected=activeStage&&index===stageIndex;
    return `<button type="button" class="journey-rail-row ${selected?'is-current':''}" data-a="selectJourneyView" data-view="${index}" ${selected?'aria-current="page"':''}><span class="journey-stage-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><span class="journey-stage-label">${e(stage.title)}</span><span class="journey-rail-count">${stats.completed}/${stats.total}</span></button>`;
  }).join('');
  const stageOptions=JOURNEY.map((stage,index)=>`<option value="${index}" ${activeStage&&index===stageIndex?'selected':''}>${e(stage.title)} · ${stageProgress(stage).completed}/${stageProgress(stage).total}</option>`).join('');
  const stageNext=activeStage?nextJourneyTask(selectedStage.tasks):null;
  const stageCompleted=activeStage?stageProgress(selectedStage).completed:0;
  const localSupport=activeStage&&!S.openTask?(stageNext?`<section class="next-up"><p class="next-up-label">${stageCompleted?'Next up in '+e(selectedStage.title):'A good place to start'}</p><div class="next-up-task"><strong>${e(stageNext.title)}</strong><span>${e(stageNext.time)}</span></div><button class="journey-text-link" data-a="openTask" data-taskid="${e(stageNext.id)}">See the steps <span aria-hidden="true">→</span></button></section>`:`<section class="next-up next-up-complete" role="status"><p>You’re all set with this stage. Revisit any task or choose another stage.</p></section>`):'';
  const stageView=`<section class="journey-stage-view" aria-labelledby="journey-stage-title"><header class="journey-stage-header"><p class="journey-stage-kicker">Stage ${String(stageIndex+1).padStart(2,'0')} / ${String(JOURNEY.length).padStart(2,'0')}</p><div class="journey-stage-heading"><h2 id="journey-stage-title">${e(selectedStage.title)}</h2><span>${stageProgress(selectedStage).completed} of ${stageProgress(selectedStage).total} complete</span></div><p>${e(selectedStage.summary)}</p></header>${localSupport}<div class="journey-task-list">${selectedStage.tasks.map(journeyTaskCard).join('')}</div></section>`;
  const localNav=`<button type="button" class="journey-rail-row journey-resource-nav ${S.activeView==='local'?'is-current':''}" data-a="selectJourneyView" data-view="local" ${S.activeView==='local'?'aria-current="page"':''}><span>Find local resources</span><span aria-hidden="true">→</span></button>`;
  const welcomeProgress=progress.completed?`<p class="journey-progress-summary">${progress.completed} ${progress.completed===1?'step':'steps'} completed</p>`:'';
  return `<div class="journey-page ${findTask(S.openTask)&&!findTask(S.openTask).custom?'has-open-task':''}">${journeyLanguageNote()}<header class="journey-title"><div class="journey-title-copy"><h1>My Journey</h1><p class="journey-intro">Start anywhere. Take one step at a time. Skip what doesn’t apply. No account required.</p></div>${welcomeProgress}</header><div class="journey-workspace"><nav class="journey-rail" aria-label="Journey stages"><span class="journey-rail-label">Choose a stage</span><div class="journey-rail-list">${navRows}</div><label class="visually-hidden" for="journey-stage-select">Choose a stage</label><select class="journey-stage-select" id="journey-stage-select" data-a="selectJourneyStage">${stageOptions}</select><div class="journey-rail-extra">${localNav}</div></nav><div class="journey-main">${activeStage?stageView:resourceFinder()}</div></div><div class="journey-live visually-hidden" aria-live="polite" aria-atomic="true">${e(S.journeyAnnouncement)}</div></div>`;
}
const journeyHashForView=view=>typeof view==='number'?`stage-${view+1}`:view==='local'?'local-help':'stage-1';
const replaceJourneyHash=hash=>history.replaceState(history.state,'',`${location.pathname}${location.search}#${encodeURIComponent(hash)}`);
function journeyHeaderHeight(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))||76}
function scrollJourneyRailToCurrentView(){
  if(!matchMedia('(max-width:1023px)').matches)return;
  document.querySelector('.journey-rail-row[aria-current="page"]')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
}
function focusAndScrollJourneyTask(taskId){
  const row=document.getElementById(`task-${CSS.escape(taskId)}`);
  const button=row?.querySelector('.task-toggle');
  if(!row||!button)return;
  const top=row.getBoundingClientRect().top+window.scrollY-journeyHeaderHeight()-16;
  window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  button.focus({preventScroll:true});
}
function openTask(taskId,{source='interaction'}={}){
  const task=findTask(taskId);
  if(!task)return;
  if(task.custom&&S.page==='journey'){selectJourneyView(0);return}
  const stage=stageForTask(taskId);
  const stageIndex=JOURNEY.findIndex(item=>item.id===stage.id);
  const view=task.custom?0:Math.max(0,stageIndex);
  if(S.page!=='journey'){
    S.activeView=view;
    S.openStage=stage.id;
    S.openTask=taskId;
    go('journey',null,`task-${taskId}`);
    return;
  }
  const alreadyOpen=S.openTask===taskId&&document.getElementById(`task-${CSS.escape(taskId)}`)?.querySelector('.task-detail.is-open');
  S.activeView=view;
  S.openStage=stage.id;
  S.openTask=taskId;
  replaceJourneyHash(`task-${taskId}`);
  if(alreadyOpen){
    requestAnimationFrame(()=>requestAnimationFrame(()=>focusAndScrollJourneyTask(taskId)));
    return;
  }
  S.pendingTaskOpen=taskId;
  render();
  const panel=document.getElementById(`task-panel-${CSS.escape(taskId)}`);
  if(!panel){S.pendingTaskOpen='';return}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(S.openTask!==taskId)return;
    panel.classList.add('is-open');
    panel.classList.remove('is-pending');
    panel.setAttribute('aria-hidden','false');
    let finished=false;
    const finish=()=>{
      if(finished)return;
      finished=true;
      clearTimeout(fallback);
      panel.removeEventListener('transitionend',onTransitionEnd);
      if(S.openTask===taskId)focusAndScrollJourneyTask(taskId);
      if(S.pendingTaskOpen===taskId)S.pendingTaskOpen='';
    };
    const onTransitionEnd=event=>{if(event.target===panel&&event.propertyName==='grid-template-rows')finish()};
    panel.addEventListener('transitionend',onTransitionEnd);
    const fallback=window.setTimeout(finish,300);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
  }));
}
function closeJourneyTask(taskId){
  if(S.openTask!==taskId)return;
  S.openTask='';
  S.pendingTaskOpen='';
  replaceJourneyHash(journeyHashForView(S.activeView));
  render();
}
function selectJourneyView(view){
  const main=document.querySelector('.journey-main');
  const shouldScroll=main&&main.getBoundingClientRect().top<journeyHeaderHeight();
  S.activeView=Number.isInteger(view)&&view>=0&&view<JOURNEY.length?view:view==='local'?'local':0;
  S.openTask='';
  S.pendingTaskOpen='';
  S.openStage=typeof S.activeView==='number'?JOURNEY[S.activeView]?.id||JOURNEY[0].id:'';
  replaceJourneyHash(journeyHashForView(S.activeView));
  render();
  requestAnimationFrame(()=>{
    scrollJourneyRailToCurrentView();
    const target=document.querySelector('.journey-stage-header,.journey-local-view h2');
    if(shouldScroll&&target){
      const top=target.getBoundingClientRect().top+window.scrollY-journeyHeaderHeight()-24;
      window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  });
}
function setJourneyTaskStatus(taskId,status){
  const state={...(S.journey[taskId]||{status:'not-started',notes:'',date:''}),status};
  if(status==='completed')state.completedAt=new Date().toISOString();
  S.journey[taskId]=state;
  save();
  const progress=stageProgress({tasks:JOURNEY.flatMap(stage=>stage.tasks)});
  S.journeyAnnouncement=status==='completed'?`Task marked done. ${progress.completed} of ${progress.total} tasks done.`:`Task marked not done. ${progress.completed} of ${progress.total} tasks done.`;
  S.toast=status==='completed'?'Task marked completed':'';
  render();
  requestAnimationFrame(()=>document.querySelector(`#task-${CSS.escape(taskId)} .task-toggle`)?.focus({preventScroll:true}));
}
window.addEventListener('hashchange',()=>{
  if(S.page!=='journey')return;
  const hash=decodeURIComponent(location.hash.slice(1));
  if(hash.startsWith('task-')){openTask(hash.slice(5),{source:'hash'});return}
  if(hash==='personal'||hash==='local-help'){selectJourneyView(hash==='personal'?0:'local');return}
  if(hash.startsWith('stage-')){
    const value=hash.slice(6),index=Number(value)-1;
    const stageIndex=Number.isInteger(index)&&index>=0&&index<JOURNEY.length?index:JOURNEY.findIndex(stage=>stage.id===value);
    if(stageIndex>=0)selectJourneyView(stageIndex);
  }
});
function timeline(){
 const plan=PLAN[S.goal]||PLAN.settle,n=plan.filter(isDone).length,active=plan.findIndex(x=>!isDone(x));
 return `<section class="timeline-intro"><header class="page-title"><h1>Personalize your timeline</h1><p class="lead">Choose what matters most to you. Imminent builds a flexible plan around your goals, English level, and general location.</p></header>
 <section class="label-section label-content"><div class="label"><span class="section-num">01</span><h2>My plan</h2><p>Choose a starting direction.</p></div><div class="content"><form class="personalize" data-f="personalize"><div class="personalize-grid"><div><label for="goal">I'm here to...</label><select class="inp" name="goal" id="goal">${Object.entries(GOALS).map(([k,v])=>`<option value="${k}" ${S.goal===k?'selected':''}>${e(v)}</option>`).join('')}</select></div><div><label for="tllevel">My English level</label><select class="inp" name="lv" id="tllevel">${LV.map(v=>`<option ${S.lv===v?'selected':''}>${v}</option>`).join('')}</select></div><div><label for="tlcounty">County and state (optional)</label><input class="inp" id="tlcounty" name="county" maxlength="80" value="${e(S.county)}" placeholder="e.g. Sacramento County, CA"></div><button class="btn">Update my timeline</button></div></form></div></section>
 <section class="label-section label-content"><div class="label"><span class="section-num">02</span><h2>Your next steps</h2><p>${e(GOALS[S.goal]||GOALS.settle)}${S.county?' · '+e(S.county):''} · Level ${e(S.lv)}</p></div><div class="content"><div class="timeline-progress"><span>${n} of ${plan.length} complete</span></div>
 <div class="bar" role="progressbar" aria-label="Personalized journey progress" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${plan.length}"><i style="width:${n/plan.length*100}%"></i></div>
 <section class="journey" aria-label="Your timeline">${plan.map((step,i)=>{
 const done=isDone(step),first=active===i;
 return `<article class="mile ${done?'complete':''}"><div class="mile-num" aria-hidden="true">${done?'✓':i+1}</div><div class="mile-body"><h3>${e(step.title)}</h3><p>${e(step.detail)}</p><span class="mile-status">${done?'Completed':first?'Suggested next step':'On your timeline'}</span></div><div class="mile-actions"><button class="btn ${first?'':'o'} s" data-a="nav" data-v="${step.page}" ${step.sub?`data-sub="${step.sub}"`:''}>${done?'Revisit':first?'Start here':'Explore'} →</button>${!['county','english','interview','level'].includes(step.id)?`<button class="btn o s" data-a="tmark" data-v="${step.id}" aria-pressed="${done}">${done?'Undo completion':'Mark done'}</button>`:''}</div></article>`}).join('')}</section>
 <p class="secure-tip">This is an optional learning and exploration timeline, not a legal-process timeline. Tasks can be revisited or marked complete at your pace.</p></div></section>
 </section>`;
}
function supportIcon(name){
 const paths={resource:'<path d="M5 3.75h9l5 5v11.5H5z"/><path d="M14 3.75v5h5M8.5 13h7M8.5 16.5h7"/>',learning:'<path d="M4 5.5c3-1.5 6-1.5 8 0v13c-2-1.5-5-1.5-8 0zM20 5.5c-3-1.5-6-1.5-8 0v13c2-1.5 5-1.5 8 0z"/><path d="M8 9h1.5M8 12h1.5M15 9h1.5M15 12h1.5"/>',community:'<path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M17 11a3.5 3.5 0 1 0-1.5-6.7M17 14.5h1a4 4 0 0 1 4 4V20"/>'};
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
function home(){
 const progress=journeyProgress(),next=nextJourneyTask();
 const current=next?JOURNEY.find(item=>item.tasks.some(task=>task.id===next.id)):JOURNEY[JOURNEY.length-1];
 const currentStage=current||JOURNEY[0],currentIndex=JOURNEY.findIndex(item=>item.id===currentStage.id);
 const currentStats=stageProgress(currentStage),currentFraction=currentStats.total?currentStats.completed/currentStats.total:0;
 const routeProgress=JOURNEY.length>1?Math.max(0,Math.min(1,(currentIndex+currentFraction)/(JOURNEY.length-1))):0;
 const firstResources=RES.filter(resource=>resource.s==='legal').slice(0,4);
 const hardTasks=JOURNEY.flatMap(item=>item.tasks).filter(task=>task.obstacle&&task.resources?.some(id=>JOURNEY_RESOURCES[id])).slice(0,5);
 const languageLessonCount=Object.keys(LS).length;
 return `<section class="home-hero" aria-labelledby="home-title"><div class="hero-glow" aria-hidden="true"></div><svg class="hero-contours" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="white" stroke-width="1"><path d="M-80 120C180 20 340 240 580 120S980 15 1190 120s310 180 520 45"/><path d="M-80 175C180 75 340 295 580 175s400-105 610 0 310 180 520 45"/><path d="M-80 230C180 130 340 350 580 230s400-105 610 0 310 180 520 45"/><path d="M-80 285C180 185 340 405 580 285s400-105 610 0 310 180 520 45"/><path d="M-80 340C180 240 340 460 580 340s400-105 610 0 310 180 520 45"/><path d="M-80 395C180 295 340 515 580 395s400-105 610 0 310 180 520 45"/><path d="M-80 450C180 350 340 570 580 450s400-105 610 0 310 180 520 45"/></g></svg><div class="container hero-layout"><div class="hero-heading"><h1 id="home-title" class="home-display"><span class="line-mask"><span>${progress.completed?'Continue where you left off.':'Know your next step in the United States.'}</span></span></h1></div><div class="hero-intro"><div class="hero-copy"><p class="lead">Imminent breaks settling in into clear tasks. Each task links to trusted resources, English practice for that situation, and communities near you.</p><p class="hero-privacy">Educational prototype. Progress is saved in this browser only if you create a demo profile.</p></div><div class="hero-actions">${progress.completed?'<button class="btn" data-a="nav" data-v="journey">Continue your journey <span aria-hidden="true">→</span></button>':'<button class="btn" data-a="nav" data-v="journey">Start your journey <span aria-hidden="true">→</span></button>'}<button class="text-action" data-a="nav" data-v="imm">Find legal help <span aria-hidden="true">→</span></button></div></div><div class="hero-route" aria-label="Journey route" style="--stage-count:${JOURNEY.length};--route-progress:${routeProgress}"><div class="route-track" aria-hidden="true"><span class="route-track-fill"></span></div>${JOURNEY.map((stage,index)=>{const stats=stageProgress(stage),isCurrent=stage.id===currentStage.id,isComplete=stats.total>0&&stats.completed===stats.total,stageNext=stage.tasks.find(task=>taskState(task).status!=='completed'&&taskState(task).status!=='skipped');return `<button class="route-stop ${isCurrent?'current':''} ${isComplete?'complete':''} home-reveal" data-a="stageNav" data-stageid="${e(stage.id)}" style="--route-index:${index}" aria-label="${e(stage.title)} — ${stats.completed} of ${stats.total} tasks"><span class="route-flag-slot">${isCurrent?`<span class="route-here">${progress.completed?'You are here':'Start here'}</span>`:''}</span><span class="route-numeral">${String(index+1).padStart(2,'0')}</span><span class="route-node-slot"><span class="route-node" aria-hidden="true"><span class="route-node-core"></span></span></span><span class="route-label"><strong>${e(stage.title)}</strong><small>${stats.completed} of ${stats.total} tasks</small>${isCurrent&&stageNext?`<span class="route-next">Next: ${e(stageNext.title)}</span><span class="route-continue">Continue <i aria-hidden="true">→</i></span>`:''}</span></button>`}).join('')}<div class="route-preview" role="tooltip" aria-hidden="true"><div class="route-preview-content"></div></div></div><a class="hero-chevron" href="#stage-index" aria-label="Scroll to all journey stages"><span></span></a></div></section>
 <section class="stage-index" id="stage-index"><div class="container"><div class="stage-index-head"><h2>Every task has a way forward</h2></div><div class="stage-rows">${JOURNEY.map((stage,index)=>{const stats=stageProgress(stage),tasks=stage.tasks.slice(0,3);return `<article class="stage-index-item home-reveal" style="--reveal-index:${index}"><div class="stage-index-row" data-a="stageNav" data-stageid="${e(stage.id)}" data-stage-row aria-expanded="false"><span class="stage-index-num">${String(index+1).padStart(2,'0')}</span><span class="stage-index-name">${e(stage.title)}</span><span class="stage-index-count">${stats.completed}/${stats.total} tasks</span><button class="stage-index-arrow" data-a="stageNav" data-stageid="${e(stage.id)}" aria-label="Go to ${e(stage.title)}">→</button></div><div class="stage-index-details"><div class="stage-index-details-inner"><p>${e(stage.summary)}</p><div class="stage-index-tasks">${tasks.map(task=>`<button class="stage-task-link" data-a="openTask" data-taskid="${e(task.id)}"><i class="${taskState(task).status==='completed'?'done':''}"></i><span>${e(task.title)}</span><small>${e(task.time)}</small></button>`).join('')}</div><div class="stage-progress-dots" aria-label="${stats.completed} of ${stats.total} tasks complete">${stage.tasks.map(task=>`<i class="${taskState(task).status==='completed'?'done':''}"></i>`).join('')}</div></div></div></article>`}).join('')}</div></div></section>
 ${hardTasks.length?`<section class="hard-band"><div class="container"><h2>When a task gets hard</h2><div class="hard-layout"><div class="hard-task-list">${hardTasks.map((task,index)=>`<button class="hard-task ${index===0?'selected':''}" data-hard-task="${index}" aria-pressed="${index===0}">${e(task.title)}</button>`).join('')}</div><div class="hard-links">${hardTasks.map((task,index)=>`<div class="hard-resource-panel ${index===0?'selected':''}" data-hard-panel="${index}" aria-hidden="${index!==0}" ${index?'inert':''}><p>${e(task.obstacle.title)}</p>${task.resources.filter(id=>JOURNEY_RESOURCES[id]).slice(0,5).map(id=>`<a class="hard-row" href="${e(JOURNEY_RESOURCES[id].url)}" target="_blank" rel="noopener noreferrer"><small>Support</small><span>${e(JOURNEY_RESOURCES[id].name)}</span></a>`).join('')}</div>`).join('')}</div></div></div></section>`:''}
 <section class="support-bands"><div class="container"><article class="support-band immigration-band"><div><h2>Immigration Support</h2><button class="text-action" data-a="nav" data-v="imm">Go to Immigration Support <span aria-hidden="true">→</span></button></div><div>${firstResources.map(resource=>`<a class="support-resource" href="${e(resource.u)}" target="_blank" rel="noopener noreferrer"><span>${e(resource.t)}</span><small>${e(resource.org)}</small><i aria-hidden="true">→</i></a>`).join('')}</div></article>
 <article class="support-band language-band"><div><h2>Language Learning</h2><button class="text-action" data-a="nav" data-v="lang">Go to Language Learning <span aria-hidden="true">→</span></button></div><div><div class="level-staircase" role="group" aria-label="English level">${LV.map((level,index)=>`<button data-a="lv" data-v="${level}" data-level="${level}" class="${S.demoProfile&&S.lv===level?'selected':''}" style="--level-height:${72+index*32}px;--level-index:${index}" aria-label="${level}${S.demoProfile&&S.lv===level?', your level':''}" aria-pressed="${S.demoProfile&&S.lv===level}"><span>${level}</span><small>${languageLessonCount} lessons</small>${S.demoProfile&&S.lv===level?'<i class="level-you">You</i>':''}</button>`).join('')}</div><button class="plain-link" data-a="nav" data-v="lang">Choose a lesson <span aria-hidden="true">→</span></button></div></article>
 <article class="support-band communities-band"><div><h2>Communities</h2><button class="text-action" data-a="nav" data-v="com">Go to Communities <span aria-hidden="true">→</span></button></div><div><form class="home-location" data-f="cloc"><label class="visually-hidden" for="home-location">City, county, or ZIP code</label><div class="giant-search"><input id="home-location" name="county" value="${e(S.county)}" placeholder="City, county, or ZIP"><input type="hidden" name="cult" value="${e(S.cult)}"><input type="hidden" name="language" value="${e(S.communityLanguage)}"><input type="hidden" name="category" value="${e(S.communityCategory)}"><button class="round-arrow" type="submit" aria-label="Search communities">→</button></div></form></div></article></div></section>
 <section class="ice-band"><div class="container"><div><h2>What to do if immigration agents contact you</h2><p>The ICE information page brings together official agency information and independent rights and legal-help resources.</p></div><button class="ice-button" data-a="nav" data-v="ice">Read ICE information</button></div></section>`;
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
function setupHomeEnhancements(){
 const hero=document.querySelector('.home-hero');
 if(!hero)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stageItems=[...document.querySelectorAll('.stage-index-item')];
 const revealItems=[...document.querySelectorAll('.home-reveal,.language-band,.ice-band')];
 const hardButtons=[...document.querySelectorAll('[data-hard-task]')];
 let activeHard=0,hardTimer=0,scrollFrame=0,pointerFrame=0;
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
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
 }),{threshold:.1});
 revealItems.forEach(item=>revealObserver.observe(item));
 const heroObserver=new IntersectionObserver(entries=>entries.forEach(entry=>hero.classList.toggle('is-visible',entry.isIntersecting)),{threshold:0});
 heroObserver.observe(hero);
 const glowTarget={x:hero.clientWidth*.7,y:hero.clientHeight*.3},glowCurrent={...glowTarget};
 let heroRect={left:0,top:0};
 const cacheHeroRect=()=>{heroRect=hero.getBoundingClientRect()};
 cacheHeroRect();
 if(typeof ResizeObserver==='function')new ResizeObserver(cacheHeroRect).observe(hero);
 window.addEventListener('resize',cacheHeroRect,{passive:true});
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
 if(typeof ResizeObserver==='function'&&rows)new ResizeObserver(cacheScrollRects).observe(rows);
 window.addEventListener('resize',cacheScrollRects,{passive:true});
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
 window.addEventListener('scroll',onScroll,{passive:true});
 onScroll();
 document.addEventListener('click',event=>{
  if(event.target.closest('.stage-index-item'))return;
  document.querySelectorAll('.stage-index-item.is-expanded').forEach(item=>{
   item.classList.remove('is-expanded');
   item.querySelector('[data-stage-row]')?.setAttribute('aria-expanded','false');
  });
 });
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
   if(hardInteracted||!hardVisible||hardTimer)return;
   hardTimer=window.setInterval(()=>selectHard((activeHard+1)%hardButtons.length),6000);
  };
  const hardSection=document.querySelector('.hard-band');
  if(typeof IntersectionObserver==='function'){
   const hardObserver=new IntersectionObserver(entries=>{
    hardVisible=entries[0]?.isIntersecting||false;
    if(hardVisible)startHardAdvance();else stopHardAdvanceTimer();
   },{threshold:.1});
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
 return `<header class="page-title"><h1>Immigration Support</h1><p class="lead">Clear starting points for legal help, rights information, work, and English learning. Each resource opens the named organization’s own website.</p></header>
 <section class="notice">General information, not legal advice. Imminent cannot assess your case, eligibility, or what to file. For individual advice, contact a licensed attorney or DOJ-accredited representative.</section>
 <section class="imm-layout"><aside class="imm-rail"><p class="nav-group-label">Topics</p><button class="imm-topic ${S.immCategory==='all'?'selected':''}" data-a="immCategoryRail" data-v="all">All categories</button><button class="imm-topic ${S.immCategory==='legal'?'selected':''}" data-a="immCategoryRail" data-v="legal">Legal help and rights</button><button class="imm-topic ${S.immCategory==='jobs'?'selected':''}" data-a="immCategoryRail" data-v="jobs">Work and learning</button></aside><div class="imm-results"><div class="resource-filters"><div><label for="imm-query">Search by name or topic</label><input class="inp" id="imm-query" type="search" data-a="immSearch" value="${e(S.immQuery)}" placeholder="Try legal help or English classes"></div><div><label for="imm-category">Filter by category</label><select class="inp" id="imm-category" data-a="immCategory"><option value="all" ${S.immCategory==='all'?'selected':''}>All categories</option><option value="legal" ${S.immCategory==='legal'?'selected':''}>Legal help and rights</option><option value="jobs" ${S.immCategory==='jobs'?'selected':''}>Work and learning</option></select></div><p class="resource-count" data-resource-count aria-live="polite">Showing ${RES.length} of ${RES.length} resources</p></div>
 <div class="imm-resource-list"><section data-resource-group><h2>Legal help and rights</h2>${group('legal')}</section><section data-resource-group><h2>Work and learning</h2>${group('jobs')}</section></div><p class="empty-state" data-resource-empty hidden>No resources match that search. Try another word or choose all categories.</p><p class="sm">These organizations are independent sources, not endorsements by Imminent. Check current services, languages, and eligibility directly with each provider.</p></div></section>
 <section class="local-support" aria-labelledby="local-support-title"><h2 id="local-support-title">Find help in your area</h2><p>Enter a broad location such as a county and state. This site has no live provider database; the directory below is a national starting point.</p><form data-f="county" class="location-form"><div><label for="cty">County and state</label><input class="inp" id="cty" name="county" maxlength="80" value="${e(S.county)}" placeholder="e.g. Sacramento County, California"></div><button class="btn" type="submit">Update location</button></form><ol><li>Open the nonprofit legal-services directory.</li><li>Search by ${e(location)} and the type of help you need.</li><li>Confirm the provider’s services, language access, fees, and credentials directly.</li></ol><div class="resource-actions">${ext(RES.find(resource=>resource.id==='dir').u,'Open legal-services directory')}${ext('https://www.google.com/search?q='+encodeURIComponent('immigration legal services nonprofit '+location),'Search the web (unverified results)','o')}<button class="btn o" data-a="nav" data-v="com">Explore local community spaces</button></div></section>`;
}
function ice(){return `<header class="page-title"><h1>ICE information and support</h1><p class="lead">A separate place to find official agency information, independent rights materials, and nonprofit legal-help directories.</p></header>
<div class="notice">General information only, not legal advice. This page cannot assess an individual situation or tell you what to do. For advice about a specific case, contact a licensed attorney or a DOJ-accredited representative. Do not post case details or identity documents here.</div>
<section class="resource-section"><h2>Official information</h2><div class="resource-rows"><article><span class="source-label">U.S. government source</span><h3>U.S. Immigration and Customs Enforcement</h3><p>Visit ICE's official website for agency information, announcements, and contact resources.</p>${ext('https://www.ice.gov/','Visit ICE.gov','o')}</article><article><span class="source-label">U.S. government source</span><h3>Avoid immigration scams</h3><p>USCIS explains how to identify immigration-services scams and find authorized legal help.</p>${ext('https://www.uscis.gov/avoid-scams','Read USCIS guidance','o')}</article></div></section>
<section class="resource-section"><h2>Independent rights and legal-help resources</h2><div class="resource-rows">${['rights','red','dir','doj'].map(id=>resCard(RES.find(r=>r.id===id))).join('')}</div></section>
<p class="sm">Resources are provided for general education and are not endorsements. Confirm current details directly with each organization.</p>`}
/* Language Support has its own navigation so pronunciation is a
   dedicated subpage, rather than a section at the end of lessons. */
function languageNav(){return `<nav class="subnav" aria-label="Language Support pages"><button data-a="sub" data-v="lessons" class="${S.langView==='lessons'?'on':''}" aria-current="${S.langView==='lessons'?'page':'false'}">Everyday lessons</button><button data-a="sub" data-v="pron" class="${S.langView==='pron'?'on':''}" aria-current="${S.langView==='pron'?'page':'false'}">Pronunciation Studio</button></nav>`}
/* Standalone Pronunciation Studio subpage (browser audio demo). */
function pron(){
 const l=lesson();
 return `<header class="page-title"><h1>Practice being understood.</h1><p class="lead">Every accent is welcome. Listen, speak at your own pace, and compare your recording with the example. This is a separate learning space, not a speech-scoring tool.</p></header>
 ${languageNav()}
 <section class="level-section"><div class="level-staircase level-staircase-large" role="group" aria-label="English level">${LV.map((level,index)=>`<button data-a="lv" data-v="${level}" class="${level===S.lv?'selected':''}" style="--level-height:${56+index*56}px" aria-pressed="${level===S.lv}">${level}</button>`).join('')}</div></section>
 <nav class="situation-tabs" aria-label="Situation">${CX.map(category=>`<button data-a="cx" data-v="${e(category)}" class="${category===S.cx?'selected':''}" ${category===S.cx?'aria-current="page"':''}>${e(category)}</button>`).join('')}</nav>
 <section class="lesson-stage"><h2>${e(l[0])}</h2><div class="lesson-phrase" lang="en">“${e(l[1])}”</div><div class="listen-row"><button class="listen-button" data-a="say" data-v="${e(l[1])}" aria-label="Listen to the phrase">▶</button><div><strong>Listen to the phrase</strong><p>Repeat the phrase at your own pace.</p></div></div><div class="lesson-detail"><h3>Practice options</h3><div class="resource-actions"><button class="btn o s" data-a="say" data-v="${e(l[1])}" data-slow="1">Listen slower</button><button class="btn o s" data-a="rec">${rec&&rec.state==='recording'?'■ Stop recording':'● Record yourself'}</button></div>${S.clip?`<div><label>Your recording</label><audio controls src="${e(S.clip)}"></audio></div>`:''}<p class="sm">Microphone permission may be required. Recordings stay in your browser session; nothing is uploaded or automatically graded.</p></div><button class="btn o s" data-a="tmark" data-v="pron" aria-pressed="${!!S.done.pron}">${S.done.pron?'Practice marked complete':'Mark practice complete'}</button></section>
 <section class="language-followups"><a class="language-followup" href="${e(RES[6].u)}" target="_blank" rel="noopener noreferrer"><small>More free lessons</small><span>USAHello</span><b>↗</b></a></section>`;
}
function lang(){
 if(S.langView==='pron')return pron();
 const l=lesson(),i=LV.indexOf(S.lv),total=Object.values(LS).reduce((sum,lessons)=>sum+lessons.length,0),completed=Object.keys(S.ld).length,p=S.pick;
 const categoryCount=category=>Object.keys(S.ld).filter(key=>key.startsWith(category)).length;
 return `<header class="page-title"><h1>Everyday English, for everyday life.</h1><p class="lead">Practice useful phrases for situations you may encounter. Choose a level and a topic; you can change either whenever you like.</p></header>
 ${languageNav()}<section class="level-section"><div class="level-staircase level-staircase-large" role="group" aria-label="English level">${LV.map((level,index)=>`<button data-a="lv" data-v="${level}" class="${level===S.lv?'selected':''}" style="--level-height:${56+index*56}px" aria-pressed="${level===S.lv}">${level}</button>`).join('')}</div><div class="learning-progress"><div class="bar" role="progressbar" aria-label="Lessons completed" aria-valuenow="${completed}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${total?completed/total*100:0}%"></i></div><p>${completed} of ${total} lessons completed</p></div><p class="sm">This is for browsing, not an assessment. Choose the level that feels right for you.</p></section>
 <nav class="situation-tabs" aria-label="Lesson situations">${CX.map(category=>`<button data-a="cx" data-v="${e(category)}" class="${category===S.cx?'selected':''}" ${category===S.cx?'aria-current="page"':''}>${e(category)}${categoryCount(category)?` <span>· ${categoryCount(category)} done</span>`:''}</button>`).join('')}</nav>
 <section class="lesson-stage" aria-label="Practice phrase"><h2>${e(l[0])}</h2><div class="lesson-phrase" lang="en">“${e(l[1])}”</div><div class="listen-row"><button class="listen-button" data-a="say" data-v="${e(l[1])}" aria-label="Listen to the phrase">▶</button><div><strong>Listen to the phrase</strong><p>Take your time and repeat it aloud.</p></div></div><div class="lesson-detail"><h3>Useful words</h3><p>${e(l[6])}</p></div><div class="lesson-detail"><h3>Why this phrase works</h3><p>${e(l[7])}</p></div><div class="practice-check"><h3 id="lesson-check-title">${e(l[2])}</h3><div class="quiz-grid" role="group" aria-labelledby="lesson-check-title">${l[3].map((choice,index)=>`<button class="quiz-option ${p===null?'':index===l[4]?'correct':index===p?'incorrect':''}" data-a="pick" data-v="${index}" ${p!==null?'aria-disabled="true"':''}><span>${String.fromCharCode(65+index)}</span>${e(choice)}</button>`).join('')}</div>${p!==null?`<div class="${p===l[4]?'ok':'warn'}" role="status"><b>${p===l[4]?'Correct.':'Not quite. The answer is '+e(l[3][l[4]])+'.'}</b> ${e(l[5])}</div><button class="btn o s" data-a="pick" data-v="-1">Try again</button>`:''}</div></section>
 <section class="language-followups"><a class="language-followup" data-a="sub" data-v="pron"><small>Practice speaking</small><span>Pronunciation Studio</span><b>→</b></a><a class="language-followup" href="${e(RES[6].u)}" target="_blank" rel="noopener noreferrer"><small>More free lessons</small><span>USAHello</span><b>↗</b></a></section>`;
}
function fitems(){const q=S.q.trim().toLowerCase();const a=S.posts.filter(p=>(S.fl==='All'||p.l===S.fl)&&(S.ft==='All'||p.t===S.ft)&&(!q||(p.h+' '+p.b).toLowerCase().includes(q)));
return a.length?a.map(p=>`<article class="fi"><div class="meta"><span class="tag">${e(p.t)}</span><span>${e(p.l)}</span>${p.createdAt?`<time datetime="${e(p.createdAt)}">${e(new Date(p.createdAt).toLocaleDateString())}</time>`:''}</div><h3>${e(p.h)}</h3><p style="margin:0 0 8px;color:var(--mut)">${e(p.b)}</p><div class="meta">By ${e(p.a)}</div></article>`).join(''):'<div class="empty-state"><b>No posts yet.</b><br>Start the first discussion, or adjust the filters.</div>'}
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
function circle(){return `<header class="page-title"><h1>Community Circle</h1><p class="lead">Start a conversation about everyday life, language learning, housing, and new beginnings.</p></header>
<section class="label-section label-content"><div class="label"><span class="section-num">01</span><h2>Write a post</h2><p>Share a question or experience.</p></div><div class="content"><div class="notice">${S.demoProfile?'Saved in this browser on this device. Clearing browser data or switching devices will remove it.':'Not saved. If you reload this page, create a demo profile to keep posts on this device.'} <button class="text-action" data-a="nav" data-v="acc">Create demo profile</button></div><div class="warn"><b>Community guidelines:</b> Be kind. Never post names of others, addresses, ID or case numbers, or legal documents. Posts stay in this browser only.</div><div class="community-tools"><div><label for="fq">${e(t('find'))}</label><input class="inp" id="fq" data-a="q" value="${e(S.q)}"></div><div><label for="fl">Language</label><select class="inp" id="fl" data-a="fl">${['All',...LANGS].map(x=>`<option ${x===S.fl?'selected':''}>${x}</option>`).join('')}</select></div><div><label for="ft">Topic</label><select class="inp" id="ft" data-a="ft">${['All',...TOPICS].map(x=>`<option ${x===S.ft?'selected':''}>${x}</option>`).join('')}</select></div><button class="btn" data-a="compose">${e(t('newp'))}</button></div>${S.compose?(S.name?`<form data-f="post" class="composer"><label for="ph">Title</label><input class="inp" id="ph" name="h" maxlength="110" required><label for="pb">Post</label><textarea class="inp" id="pb" name="b" maxlength="800" rows="4" required></textarea><div class="composer-options"><div><label for="pl">Language</label><select class="inp" id="pl" name="l">${LANGS.map(x=>`<option ${x===S.pref?'selected':''}>${x}</option>`).join('')}</select></div><div><label for="pt">Topic</label><select class="inp" id="pt" name="t">${TOPICS.map(x=>`<option>${x}</option>`).join('')}</select></div><button class="btn">Publish post</button></div>${S.err?`<div class="warn" role="alert">${e(S.err)}</div>`:''}</form>`:`<div class="warn">Choose a display name to post. <button class="btn s" data-a="nav" data-v="acc">Go to profile →</button></div>`):''}</div></section>
<section class="label-section label-content"><div class="label"><span class="section-num">02</span><h2>Posts</h2></div><div class="content"><div id="fl-list">${fitems()}</div></div></section>`}
function acc(){const sv=RES.filter(r=>S.saved[r.id]);return `<header class="page-title"><h1>Profile</h1><p class="lead">${S.demoProfile?'Saved in this browser on this device. Clearing browser data or switching devices will remove it.':'Demo profile only. Create one to keep progress and posts on this device.'}</p></header>
<section class="label-section label-content"><div class="label"><span class="section-num">01</span><h2>Profile</h2><p>Your preferred settings.</p></div><div class="content"><form data-f="acct" class="profile-form"><div><label for="nm">Display name</label><input class="inp" id="nm" name="name" minlength="2" maxlength="30" required value="${e(S.name)}" autocomplete="off"></div><div><label for="pf">Preferred language</label><select class="inp" id="pf" name="pref">${LANGS.map(x=>`<option ${x===S.pref?'selected':''}>${x}</option>`).join('')}</select></div><div><label for="pc">County (general location)</label><input class="inp" id="pc" name="county" maxlength="80" value="${e(S.county)}"></div><div><label for="pv">English level</label><select class="inp" id="pv" name="lv">${LV.map(x=>`<option ${x===S.lv?'selected':''}>${x}</option>`).join('')}</select></div><div class="profile-actions"><button class="btn">${S.name?'Save profile':'Continue with demo profile'}</button>${S.name?'<button type="button" class="btn o" data-a="out">Sign out</button>':''}</div></form></div></section>
<section class="label-section label-content"><div class="label"><span class="section-num">02</span><h2>Saved resources</h2><p>${sv.length} saved</p></div><div class="content">${sv.length?sv.map(r=>`<a class="resource-row" href="${e(r.u)}" target="_blank" rel="noopener noreferrer"><span>${e(r.t)}</span><b>Open →</b></a>`).join(''):'<p class="sm">Nothing saved yet. Use Save on resource cards.</p>'}</div></section>
<section class="label-section label-content"><div class="label"><span class="section-num">03</span><h2>Learning progress</h2></div><div class="content"><p>${Object.keys(S.ld).length} ${Object.keys(S.ld).length===1?'lesson':'lessons'} completed</p></div></section>
<section class="label-section label-content"><div class="label"><span class="section-num">04</span><h2>What Imminent stores</h2></div><div class="content"><p>Demo-profile data is kept in this browser. Guest changes remain in memory until reload. The interface language may be stored separately as a preference.</p></div></section>
<section class="label-section label-content"><div class="label"><span class="section-num">05</span><h2>Privacy</h2></div><div class="content"><div class="notice">Imminent never asks for immigration status, passport or A-numbers, or legal documents. Only a display name, language, level, and broad location are used.</div>${S.name?' <button type="button" class="btn o" data-a="out">Log out and delete saved data</button>':''}</div></section>`}
/* Keep navigation labels localized independently of page content. */
function navText(k){const labels={home:{en:'Home',es:'Inicio',ko:'홈',zh:'首页'},timeline:{en:'My Timeline',es:'Mi cronología',ko:'나의 타임라인',zh:'我的时间线'},journey:{en:'My Journey',es:'Mi recorrido',ko:'나의 여정',zh:'我的旅程'},imm:{en:'Immigration Support',es:'Apoyo migratorio',ko:'이민 지원',zh:'移民支持'},lang:{en:'Language Learning',es:'Aprendizaje de idiomas',ko:'언어 학습',zh:'语言学习'},com:{en:'Communities',es:'Comunidades',ko:'커뮤니티',zh:'社区'},ice:{en:'ICE information',es:'Información sobre ICE',ko:'ICE 정보',zh:'ICE 信息'},circle:{en:'Community Circle',es:'Círculo comunitario',ko:'커뮤니티 모임',zh:'社区交流'},acc:{en:'Profile',es:'Perfil',ko:'프로필',zh:'个人资料'},more:{en:'More',es:'Más',ko:'더 보기',zh:'更多'}};return labels[k]?.[S.lang]||t(k)}
function pageFooter(){
 const storage=S.demoProfile?'Saved in this browser on this device. Clearing browser data or switching devices will remove it.':'Not saved. If you reload this page, your progress will be cleared. Create a demo profile to keep it on this device.';
 return `<footer class="site-footer"><div><h2>Main</h2><button data-a="nav" data-v="home">Home</button><button data-a="nav" data-v="journey">My Journey</button><button data-a="nav" data-v="timeline">My Timeline</button></div><div><h2>Quick help</h2><button data-a="nav" data-v="imm">Immigration Support</button><button data-a="nav" data-v="ice">ICE information</button><button data-a="nav" data-v="com">Communities</button></div><div><h2>Account</h2><button data-a="nav" data-v="acc">${S.name?'Profile':'Log In'}</button><button data-a="nav" data-v="timeline">Personalize timeline</button></div><div><h2>Information</h2><button data-a="nav" data-v="lang">Language Learning</button><button data-a="nav" data-v="circle">Community Circle</button><div class="footer-languages"><button data-a="footerLang" data-v="en" lang="en">English</button><button data-a="footerLang" data-v="es" lang="es">Español</button><button data-a="footerLang" data-v="ko" lang="ko">한국어</button><button data-a="footerLang" data-v="zh" lang="zh-Hans">中文</button></div></div><p class="prototype-line">Imminent is an educational prototype, not immigration or legal advice. ${storage}</p></footer>`;
}
let initialHashScroll=true;
function render(){
 if (window.ImminentCommunityMap) {
      window.ImminentCommunityMap.destroy();
  }
 closeActiveRoutePreview?.();
 closeActiveRoutePreview=null;
 const V={home,timeline,journey,imm,ice,lang,com,circle,acc};
 const primaryNav=['home','journey','imm','lang','com'];
 const page=S.page==='pron'?'lang':S.page;
 const nextTask=nextJourneyTask();
 const nextStage=nextTask?stageForTask(nextTask.id):null;
 const progress=journeyProgress();
 const continueCopy=nextTask?'Next:':'Next:';
 const continueLabel=progress.completed?continueCopy:'Start';
 const continueTitle=nextTask?.title||JOURNEY[0]?.tasks[0]?.title||'Your first task';
 const titles={home:'Imminent — Newcomer support and resources',timeline:'My Timeline — Imminent',journey:'My Journey — Imminent',imm:'Immigration Support — Imminent',ice:'ICE Information and Support — Imminent',lang:S.langView==='pron'?'Pronunciation Studio — Imminent':'Language Learning — Imminent',com:'Communities — Imminent',circle:'Community Circle — Imminent',acc:'Log In / Profile — Imminent'};
 document.documentElement.lang=S.lang;
 document.title=titles[S.page]||titles.home;
 document.body.classList.toggle('menu-open',S.menuOpen);
 document.documentElement.classList.toggle('menu-open',S.menuOpen);
 $('#app').innerHTML=`<a class="skip" href="#main">Skip to content</a><div class="app"><header class="side site-header ${S.menuOpen?'menu-open':''}"><div class="header-inner">
 <button class="menu-toggle" data-a="menu" aria-label="${S.menuOpen?'Close menu':'Menu'}" aria-expanded="${S.menuOpen}" aria-controls="main-nav"><span class="menu-lines" aria-hidden="true"><span class="menu-line"></span><span class="menu-line"></span><span class="menu-line"></span></span><span>Menu</span></button>
 <button class="brand" data-a="nav" data-v="home" aria-label="Imminent home"><img class="brand-logo" src="assets/imminent-heart-logo.png" alt=""><span class="brand-name">Imminent</span></button>
 <button class="profile-toggle" data-a="nav" data-v="acc" aria-label="${e(navText('acc'))}" lang="${S.lang==='zh'?'zh-Hans':S.lang}">${S.name?'Profile':'Log In'}</button></div>
 <nav class="nav ${S.menuOpen?'is-open':''}" id="main-nav" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="${!S.menuOpen}" ${S.menuOpen?'':'inert'}>
 <svg class="nav-contours" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="white" stroke-width="1"><path d="M-80 120C180 20 340 240 580 120S980 15 1190 120s310 180 520 45"/><path d="M-80 175C180 75 340 295 580 175s400-105 610 0 310 180 520 45"/><path d="M-80 230C180 130 340 350 580 230s400-105 610 0 310 180 520 45"/><path d="M-80 285C180 185 340 405 580 285s400-105 610 0 310 180 520 45"/><path d="M-80 340C180 240 340 460 580 340s400-105 610 0 310 180 520 45"/><path d="M-80 395C180 295 340 515 580 395s400-105 610 0 310 180 520 45"/></g></svg>
 <div class="nav-inner">
 <div class="nav-primary"><h2>Explore</h2>${primaryNav.map((k,index)=>`<button data-a="nav" data-v="${k}" class="nav-link ${page===k?'on':''}" style="--nav-index:${index}" ${page===k?'aria-current="page"':''} lang="${S.lang==='zh'?'zh-Hans':S.lang}"><span class="nav-route" aria-hidden="true"><span class="nav-route-node"></span></span><span class="nav-number">${String(index+1).padStart(2,'0')}</span><span class="nav-label">${e(navText(k))}</span><span class="nav-arrow" aria-hidden="true">→</span></button>`).join('')}</div>
 <div class="nav-tools">${nextTask?`<div class="nav-continue" style="--progress:${progress.percent}%"><span class="nav-continue-label">${continueLabel}</span><h2 class="nav-continue-title">${e(continueTitle)}</h2><div class="nav-progress-copy">${progress.completed} of ${progress.total} tasks done</div><div class="nav-progress" role="progressbar" aria-label="Journey progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><i></i></div><button class="nav-continue-button" data-a="openTask" data-taskid="${e(nextTask.id)}">${progress.completed?'Continue':'Start'}</button></div>`:''}<div class="nav-group"><p class="nav-group-label">Quick help</p><button class="nav-link" data-a="nav" data-v="ice">${e(navText('ice'))}</button></div><div class="nav-group"><p class="nav-group-label">More</p><button class="nav-link ${page==='timeline'?'on':''}" data-a="nav" data-v="timeline">${e(navText('timeline'))}</button><button class="nav-link ${page==='circle'?'on':''}" data-a="nav" data-v="circle">${e(navText('circle'))}</button></div><div class="nav-group"><p class="nav-group-label">Account</p><button class="nav-link ${page==='acc'?'on':''}" data-a="nav" data-v="acc">${S.name?'Profile':'Log In'}</button></div></div>
 <div class="nav-language"><h2>Language</h2>${Object.keys(T).map(k=>`<button data-a="footerLang" data-v="${k}" class="nav-language-option ${S.lang===k?'on':''}" lang="${k==='zh'?'zh-Hans':k}" ${S.lang===k?'aria-current="true"':''}>${T[k].n}</button>`).join('')}<span class="nav-language-note">Imminent is an educational prototype, not immigration or legal advice.</span></div></div></nav>
 </header>
 <main class="main" id="main" tabindex="-1" ${S.menuOpen?'inert':''}><div class="${S.page==='home'?'home-content':'wrap'}"><div class="warn" role="status" data-storage-warning style="${S.storageIssue?'':'display:none'}">${e(S.storageIssue)}</div>${S.lang!=='en'&&t('untr')?`<div class="warn translation-note" lang="${S.lang==='zh'?'zh-Hans':S.lang}">${e(t('untr'))}</div>`:''}${S.toast?`<div class="ok toast" role="status">${e(S.toast)} <button class="btn o s" data-a="x">Dismiss</button></div>`:''}${V[S.page]()}</div>${pageFooter()}</main></div>`;
 document.body.append($('#main-nav'));
 $('.skip').inert=S.menuOpen;
 $('#main').inert=S.menuOpen;
 document.documentElement.classList.add('js');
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
 if(S.page==='journey')requestAnimationFrame(scrollJourneyRailToCurrentView);
 initialHashScroll=false;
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
    S.openTask = '';

    if (location.hash) {
        history.replaceState(
            history.state,
            '',
            location.pathname + location.search
        );
    }

    render();

    requestAnimationFrame(() => {
        document.querySelector(
            `.roadmap-card[data-stageid="${CSS.escape(S.openStage)}"]`
        )?.focus({ preventScroll: true });
    });

}
else if(a==='tmark'){S.done[v]=!S.done[v];save();render()}else if(a==='lv'){S.lv=v;S.done.level=true;S.pick=null;save();render()}else if(a==='cx'){S.cx=v;S.pick=null;render()}
else if(a==='pick'){if(+v===-1)S.pick=null;else if(S.pick===null){S.pick=+v;if(S.pick===lesson()[4]){S.ld[lk()]=1;S.done.english=true;save()}}render()}
else if(a==='say'){if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(v);u.lang='en-US';u.rate=el.dataset.slow?.6:.9;speechSynthesis.speak(u)}else toast('Audio is not supported in this browser.')}
else if(a==='save'){S.saved[v]=!S.saved[v];save();render()}else if(a==='compose'){S.compose=!S.compose;S.err='';render()}
else if(a==='out'){if(!globalThis.confirm('Log out and delete saved data? This will clear your saved journey, notes, resources, lessons, and profile data.'))return;S.demoProfile=false;S.name='';S.pref='English';S.county='';S.goal='settle';S.lv='A1';S.done={};S.ld={};S.saved={};S.journey={};S.customTasks=[];S.compose=false;try{sessionStorage.removeItem('imminent-profile');localStorage.removeItem(DEMO_PROFILE_KEY);localStorage.removeItem('imminent');localStorage.removeItem('immily');indexedDB.deleteDatabase?.('imminent-community')}catch(err){console.error('Imminent data could not be fully cleared.',err)}toast('Demo profile deleted. Guest mode is active.')}else if(a==='x'){S.toast='';render()}
else if(a==='rec'){if(rec&&rec.state==='recording'){rec.stop();return}if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Recording is not supported in this browser.');navigator.mediaDevices.getUserMedia({audio:true}).then(m=>{rec=new MediaRecorder(m);chunks=[];rec.ondataavailable=x=>chunks.push(x.data);rec.onstop=()=>{m.getTracks().forEach(k=>k.stop());S.clip=URL.createObjectURL(new Blob(chunks));render()};rec.start();el.textContent='■ Stop recording'}).catch(()=>toast('Microphone unavailable or permission denied.'))}});
document.addEventListener('change',ev=>{const el=ev.target,a=el.dataset.a;if(!a)return;
if(a==='chk'){S.done[el.dataset.v]=el.checked;save();render()}else if(a==='L'){S.lang=el.value;save();render()}else if(a==='cult'){S.cult=el.value;render()}
else if(a==='fl'){S.fl=el.value;$('#fl-list').innerHTML=fitems()}else if(a==='ft'){S.ft=el.value;$('#fl-list').innerHTML=fitems()}});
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
const post={id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,createdAt:new Date().toISOString(),a:S.name,l:d.l,t:d.t,h,b};try{await storeForumPost(post);S.posts.unshift(post);S.compose=false;S.err='';S.storageIssue='';toast('Your post was saved in this browser.')}catch(err){console.error('Community post could not be saved.',err);S.storageIssue='Your community post could not be saved. Check browser storage settings and try again.';S.err='The post was not saved. Please try again.';render()}}});

document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-a]');
 if(!el)return;
 const a=el.dataset.a,id=el.dataset.taskid;
 if(a==='immCategoryRail'){S.immCategory=el.dataset.v||'all';render()}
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
 }else if(a==='openTask'&&id){S.openTask=id;const task=findTask(id);if(task){const stage=stageForTask(id);S.openStage=stage?.id||''}if(S.menuOpen){closeMenu(false);window.setTimeout(()=>S.page==='journey'?refreshJourneyAt('task-'+id):go('journey',null,'task-'+id),140)}else if(S.page==='journey')refreshJourneyAt('task-'+id);else go('journey',null,'task-'+id)}
 else if(a==='skipTask'&&id){S.journey[id]={...(S.journey[id]||{}),status:'skipped'};if(S.openTask===id)S.openTask='';save();render()}
 else if(a==='restoreTask'&&id){S.journey[id]={...(S.journey[id]||{}),status:'not-started'};save();render()}
 else if(a==='openFinder'){S.rfCategory=el.dataset.category||'All services';S.openTask='';save();if(S.page==='journey')refreshJourneyAt('resource-finder');else go('journey',null,'resource-finder')}
 else if(a==='scrollTo'){document.getElementById(el.dataset.target)?.scrollIntoView({behavior:'smooth',block:'start'})}
});
document.addEventListener('change',ev=>{const el=ev.target,a=el.dataset.a,id=el.dataset.taskid;if(a==='taskStatus'&&id){const state=S.journey[id]||{status:'not-started',notes:'',date:''};state.status=el.value;if(el.value==='completed')state.completedAt=new Date().toISOString();S.journey[id]=state;save();S.toast=el.value==='completed'?'Task marked completed':'';render();if(el.value==='completed')requestAnimationFrame(()=>document.querySelector(`[data-taskid="${CSS.escape(id)}"]`)?.focus())}else if(a==='taskDate'&&id){S.journey[id]={...(S.journey[id]||{status:'not-started',notes:''}),date:el.value};save();render()}else if(a==='resource-language'){S.rfLanguage=el.value}else if(a==='resource-category'){S.rfCategory=el.value}});
document.addEventListener('input',ev=>{const el=ev.target;if(el.dataset.a==='taskNotes'&&el.dataset.taskid){const id=el.dataset.taskid;S.journey[id]={...(S.journey[id]||{status:'not-started',date:''}),notes:el.value};save()}else if(el.id==='resource-county'){S.rfCounty=el.value}});
document.addEventListener('submit',ev=>{const form=ev.target;if(form.dataset.f==='resourceSearch'){ev.preventDefault();const d=Object.fromEntries(new FormData(form));S.rfCounty=(d.county||'').trim().slice(0,80);S.rfLanguage=d.language||'All languages';S.rfCategory=d.category||'All services';save();render()}else if(form.dataset.f==='personalTask'){ev.preventDefault();const d=Object.fromEntries(new FormData(form)),title=(d.title||'').trim(),notes=(d.notes||'').trim();if(!title)return;const task={id:'personal-'+Date.now().toString(36),title,what:notes||title,why:'A personal reminder can help you focus on a step that matters to you.',how:['Choose one small next action.','Reach out to a trusted local organization if you need support.'],needs:'This depends on your situation. Avoid recording sensitive identity, immigration, or case details.',time:'Your choice',resources:['local'],related:[],custom:true};S.customTasks.unshift(task);S.journey[task.id]={status:'not-started',notes:'',date:''};S.openTask=task.id;save();if(S.page==='journey')refreshJourneyAt('task-'+task.id);else go('journey',null,'task-'+task.id)}});
 }else if(a==='openTask'&&id){if(S.menuOpen){closeMenu(false);window.setTimeout(()=>openTask(id,{source:'menu'}),140)}else openTask(id,{source:'related'})}
 else if(a==='selectJourneyView'){const value=el.dataset.view;selectJourneyView(value==='local'?value:Number(value))}
 else if(a==='toggleTask'&&id){if(S.openTask===id)closeJourneyTask(id);else openTask(id,{source:'row'})}
 else if(a==='toggleCompletion'&&id){const status=taskState(findTask(id)).status==='completed'?'not-started':'completed';setJourneyTaskStatus(id,status)}
 else if(a==='skipTask'&&id){S.journey[id]={...(S.journey[id]||{}),status:'skipped'};if(S.openTask===id)S.openTask='';S.pendingTaskOpen='';save();replaceJourneyHash(journeyHashForView(S.activeView));render()}
 else if(a==='restoreTask'&&id){S.journey[id]={...(S.journey[id]||{}),status:'not-started'};save();render()}
 else if(a==='openFinder'){S.rfCategory=el.dataset.category||'All services';selectJourneyView('local');save()}
 else if(a==='scrollTo'){document.getElementById(el.dataset.target)?.scrollIntoView({behavior:'smooth',block:'start'})}
});
document.addEventListener('change',ev=>{const el=ev.target,a=el.dataset.a;if(a==='selectJourneyStage'){selectJourneyView(Number(el.value))}else if(a==='resource-language'){S.rfLanguage=el.value}else if(a==='resource-category'){S.rfCategory=el.value}});
document.addEventListener('input',ev=>{const el=ev.target;if(el.id==='resource-county')S.rfCounty=el.value});
document.addEventListener('submit',ev=>{const form=ev.target;if(form.dataset.f==='resourceSearch'){ev.preventDefault();const d=Object.fromEntries(new FormData(form));S.rfCounty=(d.county||'').trim().slice(0,80);S.rfLanguage=d.language||'All languages';S.rfCategory=d.category||'All services';save();render()}});
const done=()=>{if(S.page==='imm'&&S.done)0};
if(S.page==='journey'&&S.openTask&&findTask(S.openTask))S.pendingTaskOpen=S.openTask;
render();
if(S.page==='journey'&&S.openTask)requestAnimationFrame(()=>openTask(S.openTask,{source:'hash'}));
loadForumPosts();
})();
