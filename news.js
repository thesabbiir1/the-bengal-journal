import Parser from 'rss-parser';
const parser = new Parser({timeout:10000,headers:{'User-Agent':'TheBengalJournal/2.0 news digest'}});
const SOURCES=[
{name:'প্রথম আলো',feeds:['https://www.prothomalo.com/feed/']},
{name:'The Daily Star',feeds:['https://www.thedailystar.net/frontpage/rss.xml','https://www.thedailystar.net/feeds/latest']},
{name:'bdnews24.com',feeds:['https://bdnews24.com/?widgetName=rssfeed&widgetId=1150&getXmlFeed=true','https://bdnews24.com/rss/rss.xml']},
{name:'বাংলানিউজ২৪',feeds:['https://www.banglanews24.com/rss/rss.xml']},
{name:'যুগান্তর',feeds:['https://www.jugantor.com/feed/rss.xml','https://www.jugantor.com/rss.xml']},
{name:'জাগো নিউজ২৪',feeds:['https://www.jagonews24.com/rss/rss.xml']},
{name:'কালের কণ্ঠ',feeds:['https://www.kalerkantho.com/rss.xml']},
{name:'The Business Standard',feeds:['https://www.tbsnews.net/feed']},
{name:'Dhaka Tribune',feeds:['https://www.dhakatribune.com/feed','https://www.dhakatribune.com/rss.xml']},
{name:'Bangla Tribune',feeds:['https://www.banglatribune.com/feed/']},
{name:'The Financial Express',feeds:['https://thefinancialexpress.com.bd/feed']},
{name:'New Age',feeds:['https://www.newagebd.net/feed']}
];
const TZ='Asia/Dhaka';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/\s+/g,' ').trim();
const norm=s=>clean(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function category(s){const t=s.toLowerCase();const rules=[['খেলাধুলা',/cricket|football|sport|খেলা|ক্রিকেট|ফুটবল|বিপিএল|বিশ্বকাপ/],['বিজ্ঞান ও প্রযুক্তি',/science|technology|\bai\b|artificial intelligence|বিজ্ঞান|প্রযুক্তি|কৃত্রিম বুদ্ধিমত্তা|মহাকাশ/],['বিনোদন',/entertainment|movie|film|cinema|series|সিনেমা|চলচ্চিত্র|বিনোদন|সিরিজ/],['ব্যবসা ও অর্থনীতি',/business|econom|market|bank|finance|বাণিজ্য|অর্থনীতি|বাজার|ব্যাংক|রপ্তানি/],['রাজনীতি',/politic|election|government|parliament|রাজনীতি|নির্বাচন|সরকার|সংসদ|মন্ত্রী/],['বাংলাদেশ',/bangladesh|বাংলাদেশ|জাতীয়|ঢাকা|শিক্ষা|স্বাস্থ্য|আদালত|দুর্ঘটনা/],['বিশ্ব',/world|international|global|বিদেশ|বিশ্ব|আন্তর্জাতিক|যুক্তরাষ্ট্র|ভারত|চীন/]];for(const [n,r] of rules)if(r.test(t))return n;return 'অন্যান্য';}
function isToday(s,day){if(!s)return false;const d=new Date(s);return !Number.isNaN(d.getTime())&&new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(d)===day;}
function summary(item){const s=clean(item.contentSnippet||item.summary||item.content||'');if(!s)return 'প্রকাশকের RSS ফিডে সংক্ষিপ্ত বিবরণ পাওয়া যায়নি। বিস্তারিত জানতে মূল প্রতিবেদনের লিংকে যান।';return s.length>350?s.slice(0,347)+'…':s;}
async function fetchSource(src){let error='No working feed';for(const url of src.feeds){try{const f=await parser.parseURL(url);const items=(f.items||[]).map(x=>({source:src.name,title:clean(x.title),url:x.link||x.guid||'',published:x.isoDate||x.pubDate||x.published||'',summary:summary(x)})).filter(x=>x.title&&/^https?:\/\//i.test(x.url));if(items.length)return{name:src.name,ok:true,items};error='Feed returned no usable items';}catch(e){error=String(e.message||e).slice(0,100);}}return{name:src.name,ok:false,error,items:[]};}
function score(a){const t=(a.title+' '+a.summary).toLowerCase();return (a.sources.length-1)*8+(/election|government|parliament|budget|inflation|economy|war|crisis|disaster|court|নির্বাচন|সরকার|সংসদ|বাজেট|মূল্যস্ফীতি|অর্থনীতি|যুদ্ধ|দুর্যোগ|আদালত/.test(t)?10:0)+(['রাজনীতি','বাংলাদেশ','ব্যবসা ও অর্থনীতি','বিশ্ব'].includes(a.category)?4:0);}
export default async function handler(req,res){res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Cache-Control','s-maxage=180, stale-while-revalidate=300');if(req.method==='OPTIONS')return res.status(204).end();const day=today();const results=await Promise.all(SOURCES.map(fetchSource));const map=new Map();for(const a of results.flatMap(x=>x.items).filter(x=>isToday(x.published,day))){const k=norm(a.title).slice(0,125);if(!k)continue;if(!map.has(k))map.set(k,{...a,sources:[a.source]});else{const old=map.get(k);if(!old.sources.includes(a.source))old.sources.push(a.source);if(a.summary.length>old.summary.length&&!a.summary.startsWith('প্রকাশকের RSS'))old.summary=a.summary;}}
const all=[...map.values()].map(a=>({...a,category:category(a.title+' '+a.summary)})).map(a=>({...a,score:score(a)})).sort((a,b)=>b.score-a.score||new Date(b.published)-new Date(a.published));const top=all.slice(0,10),keys=new Set(top.map(a=>norm(a.title).slice(0,125))),more=all.filter(a=>!keys.has(norm(a.title).slice(0,125))).slice(0,10);return res.status(200).json({date:day,updatedAt:new Date().toISOString(),total:top.length+more.length,sourcesConfigured:SOURCES.length,sourcesWorking:results.filter(x=>x.ok).length,sourceStatus:results.map(x=>({name:x.name,ok:x.ok,error:x.error||null})),top,more,rankingNote:'শীর্ষ তালিকা বহুসূত্রে প্রকাশ ও বিষয়গত গুরুত্বের ভিত্তিতে সাজানো; এটি প্রকৃত Most Read পরিসংখ্যান নয়।',summaryNote:'সারাংশ প্রকাশকের RSS বিবরণ থেকে নেওয়া; RSS বিবরণ না থাকলে তা স্পষ্টভাবে জানানো হয়।'});}
