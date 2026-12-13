let entries=[],category='全部',savedOnly=false,statusFilter='all',shown=24,activeId=null,lastRandom=null,featuredId=null;
const $=id=>document.getElementById(id),escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storageOK=true;function loadSet(key){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(a)?a.map(String):[]);}catch{storageOK=false;return new Set();}}
const saved=loadSet('zhijian-template-saved'),readIds=loadSet('zhijian-template-read');
function persist(key,set){try{localStorage.setItem(key,JSON.stringify([...set]));}catch{storageOK=false;}}
function notify(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600);}
const isRead=e=>readIds.has(String(e.id)),unread=()=>entries.filter(e=>!isRead(e));
function toggleSaved(id){id=String(id);saved.has(id)?saved.delete(id):saved.add(id);persist('zhijian-template-saved',saved);queueChange(id,'saved',saved.has(id));render();updateDialogControls();notify(saved.has(id)?'已夹好这一页':'已移出收藏');}
function toggleRead(id){id=String(id);readIds.has(id)?readIds.delete(id):readIds.add(id);persist('zhijian-template-read',readIds);queueChange(id,'read',readIds.has(id));render();updateDialogControls();notify(readIds.has(id)?'已标为已读，将从推荐与随机中跳过':'已恢复未读，可以再次被推荐');}
function updateDialogControls(){if(activeId===null)return;const id=String(activeId);if($('modalSave'))$('modalSave').textContent=saved.has(id)?'已收藏 · 点击取消':'收藏这一页 ＋';if($('modalRead')){$('modalRead').textContent=readIds.has(id)?'已读 ✓ · 改为未读':'标为已读 ○';$('modalRead').setAttribute('aria-pressed',String(readIds.has(id)));}}
function updateFeature(){const pool=unread();if(!pool.some(e=>String(e.id)===featuredId))featuredId=pool.length?String(pool[0].id):null;const e=entries.find(x=>String(x.id)===featuredId);$('featureRead').hidden=!e;$('featureRead').disabled=!e;$('featureNumber').textContent=pool.length?String(pool.length).padStart(2,'0'):'✓';$('featureCaption').textContent=pool.length?'则尚未读':'等新一页';$('random').disabled=!pool.length;$('random').innerHTML=pool.length?'随意翻一页 <span>↗</span>':'未读已全部读完 <span>✓</span>';
if(!e){$('featuredTitle').textContent=entries.length?'这一辑，你已全部读过。':'正在翻开小册子……';$('featureSummary').textContent=entries.length?'新内容入库后会出现在这里。也可以在列表里把喜欢的篇目改为未读。':'稍等片刻，读一点旧时光。';return;}$('featuredTitle').textContent=e.quote;$('featureSummary').textContent=e.summary;$('featureRead').innerHTML=`${escapeHTML(e.author)} ·《${escapeHTML(e.work)}》 <span>读一读 ↗</span>`;}
function render(){const q=$('search').value.trim().toLowerCase();const list=entries.filter(e=>(category==='全部'||e.cat===category)&&(!savedOnly||saved.has(String(e.id)))&&(statusFilter==='all'||(statusFilter==='read'?isRead(e):!isRead(e)))&&[e.title,e.quote,e.author,e.work,e.summary,e.era].join(' ').toLowerCase().includes(q));
$('cards').innerHTML=list.slice(0,shown).map(e=>`<article class="card ${isRead(e)?'is-read':''}"><div class="card-top"><span class="tag">${e.cat==='诗词'?'诗词几行':e.cat==='古文'?'古文小品':'旧事拾趣'}</span><button class="read-mark" data-mark="${escapeHTML(e.id)}" aria-pressed="${isRead(e)}" aria-label="${isRead(e)?'改为未读':'标为已读'}：${escapeHTML(e.title)}">${isRead(e)?'已读 ✓':'未读 ○'}</button></div><button class="card-main" data-read="${escapeHTML(e.id)}" aria-label="阅读：${escapeHTML(e.title)}"><h3>${escapeHTML(e.title)}</h3><p>${escapeHTML(e.summary)}</p></button><div class="card-bottom"><span class="card-author">${escapeHTML(e.author)} · ${escapeHTML(e.era)}</span><button class="save" data-save="${escapeHTML(e.id)}" aria-pressed="${saved.has(String(e.id))}" aria-label="${saved.has(String(e.id))?'取消收藏':'收藏'}：${escapeHTML(e.title)}">${saved.has(String(e.id))?'已藏 ▰':'收藏 ＋'}</button></div></article>`).join('');
$('empty').hidden=list.length>0;$('loadMore').hidden=list.length<=shown;$('loadMore').textContent=`再展开 ${Math.min(24,Math.max(0,list.length-shown))} 则 ↓`;$('savedCount').textContent=entries.filter(e=>saved.has(String(e.id))).length;$('totalCount').textContent=entries.length;$('readProgress').textContent=`已读 ${entries.filter(isRead).length} / ${entries.length}`;$('results').textContent=`${savedOnly?'我的收藏':statusFilter==='unread'?'未读推荐':statusFilter==='read'?'已读内容':'随手翻读'} · ${list.length} 则${list.length>shown?` · 已展开 ${shown} 则`:''}`;document.querySelectorAll('[data-category]').forEach(b=>{b.classList.toggle('selected',b.dataset.category===category);b.setAttribute('aria-pressed',String(b.dataset.category===category));});$('navAll').classList.toggle('active',!savedOnly);$('navSaved').classList.toggle('active',savedOnly);updateFeature();}
function showDialog(type,html){$('dialogType').textContent=type;$('readerBody').innerHTML=html;if(!$('reader').open)$('reader').showModal();$('reader').scrollTop=0;}
function read(id){const e=entries.find(x=>String(x.id)===String(id));if(!e)return;activeId=String(id);showDialog(`${e.cat} / 纸间`, `<h2>${escapeHTML(e.title)}</h2><p class="byline">${escapeHTML(e.author)} · ${escapeHTML(e.era)} ·《${escapeHTML(e.work)}》</p><blockquote>${escapeHTML(e.quote)}</blockquote><h4>${e.original===false?'说白一点':'读成白话'}</h4><p>${escapeHTML(e.plain)}</p><h4>再看一眼</h4><p>${escapeHTML(e.detail)}</p><div class="reader-actions"><button class="primary" id="modalRead" aria-pressed="${isRead(e)}"></button><button class="outline-button" id="modalSave"></button><button class="text-link" id="nextUnread">再翻一则未读 ↗</button></div><p class="manual-note">打开不自动标记，由你选择是否已读。登录后，标记与收藏会同步到同一账号；未联网时暂存本机。</p><p class="source">${e.original===false?'说明依据':'原文出处'}：<a href="${escapeHTML(e.source)}" target="_blank" rel="noopener noreferrer">${escapeHTML(e.sourceLabel||`维基文库 ·《${e.work}》`)} ↗</a><br>白话与阅读札记由纸间模板整理；古典原文转为简体，标点酌作整理。</p>`);$('modalSave').onclick=()=>toggleSaved(id);$('modalRead').onclick=()=>toggleRead(id);$('nextUnread').onclick=()=>randomRead(activeId);updateDialogControls();if($('readerBody')?.append)deskEntry(e);}
function randomRead(exclude=null){const all=unread();if(!all.length){notify('未读已经全部读完，可以在内容管理中补充。');return;}const pool=all.filter(e=>String(e.id)!==String(exclude??lastRandom));if(!pool.length&&exclude!==null){notify('其他未读已看完；当前这一则仍由你手动标记。');return;}const choices=pool.length?pool:all;const e=choices[Math.floor(Math.random()*choices.length)];lastRandom=String(e.id);read(e.id);}
function reset(){category='全部';savedOnly=false;statusFilter='all';shown=24;$('statusFilter').value='all';$('search').value='';render();}
$('cards').onclick=event=>{const r=event.target.closest('[data-read]'),s=event.target.closest('[data-save]'),m=event.target.closest('[data-mark]');if(r)read(r.dataset.read);if(s)toggleSaved(s.dataset.save);if(m)toggleRead(m.dataset.mark);};
document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{category=b.dataset.category;shown=24;render();});$('search').oninput=()=>{shown=24;render();};$('statusFilter').onchange=()=>{statusFilter=$('statusFilter').value;shown=24;render();};$('loadMore').onclick=()=>{shown+=24;render();};$('random').onclick=()=>randomRead();$('featureRead').onclick=()=>{if(featuredId)read(featuredId);};$('close').onclick=()=>$('reader').close();$('reader').addEventListener('click',e=>{if(e.target===$('reader')){const r=$('reader').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('reader').close();}});$('navSaved').onclick=()=>{savedOnly=true;statusFilter='all';$('statusFilter').value='all';category='全部';shown=24;$('search').value='';render();$('collection').scrollIntoView();};$('navAll').onclick=reset;$('reset').onclick=reset;
function about(){activeId=null;showDialog('纸间 / 关于这本小册子',`<h2>读一点旧时光。</h2><p>这里已有 ${entries.length} 则诗词、古文与历史日常，每页都有简短白话、阅读札记和可追溯的出处。</p><h4>内容与上新</h4><p>你可以在服务器填写自己的 AI API 密钥，抓取维基文库原典并生成短解读。每日生成默认关闭；生成结果默认进入待确认草稿。引文会与原典比对，作者、译文与札记仍需人工核对。每则底部都能打开出处。</p><p>历史笔记中的轶事与诗文情境，不一概当作已证实的生平事实。译文与札记为本站整理；本站拟句会单独标明。</p><h4>由你决定是否读过</h4><p>打开文章不会自动计入已读。点击“标为已读”后，这一则会从首页推荐和随机翻阅中排除，但仍可在全部内容或已读列表中重看；改回未读即可重新进入推荐。</p><h4>阅读记录</h4><p>收藏与已读标记绑定此实例的独立访问密码，手机与电脑可共用。首次连接会自动合并本机已有标记；同一实例下其他设备已明确取消的状态不会被旧记录恢复。回到网页或点击“同步记录”即可拉取最新状态，打开期间约每30秒检查一次。未联网时暂存本机，恢复网络后继续同步。</p>`);}
$('about').onclick=about;$('sources').onclick=about;
let refreshing=false,contentReady=false,contentAccount=null,seedEntries=[];
const contentCacheKey=account=>'zhijian-template-content-cache-v1-'+account;
function resetContentView(){entries=seedEntries;contentReady=false;contentAccount=null;render();}
function rememberContent(data,account){if(typeof account==='string')putLocal(contentCacheKey(account),{version:1,account,entries:data.entries,updatedAt:data.updatedAt||null});}
function restoreContentFor(account){
  if(contentReady&&contentAccount&&contentAccount!==account)resetContentView();
  if(contentReady)return;
  const cached=getLocal(contentCacheKey(account),null);
  if(cached?.version===1&&cached.account===account&&validContent(cached)&&cached.entries.length){entries=cached.entries;contentReady=true;contentAccount=account;render();$('updateStatus').textContent='已显示上次内容 · 正在后台检查上新';}
}
async function syncContent(manual=false){if(refreshing)return;refreshing=true;$('syncContent').disabled=true;try{
  const r=await fetch('/api/content',{cache:'no-store'});if(r.status===401){resetContentView();throw new Error('请先登录');}if(!r.ok)throw new Error('内容同步暂不可用');const data=await r.json();if(!validContent(data))throw new Error('内容格式无效');const n=data.entries.length-entries.length;
  entries=data.entries.sort((a,b)=>(b.addedAt||'').localeCompare(a.addedAt||''));contentReady=true;contentAccount=typeof data.account==='string'?data.account:profileAccount;rememberContent(data,contentAccount);render();
  $('updateStatus').textContent=data.updatedAt?'最近上新 '+new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(data.updatedAt)):'内容库已就绪';if(manual)notify(n>0?'新收录 '+n+' 则，已同步':'已经是最新内容');
}catch{if(manual)notify('同步暂时失败，已保留可阅读内容，请稍后重试。');else $('updateStatus').textContent='暂未连上更新，当前内容仍可阅读';}finally{refreshing=false;$('syncContent').disabled=false;}}

$('syncContent').onclick=()=>syncContent(true);
let profileAccount=null,profileRecords={},profilePending=[],profileBusy=null,profileClock=Date.now(),retryTimer=null;
// Remember only the queue's owner here; authentication still comes from the server.
let profileScope=getLocal('zhijian-template-last-account',getLocal('zhijian-template-imported-account',null));
if(typeof profileScope!=='string')profileScope=null;
function pendingFor(scope){const value=getLocal('zhijian-template-pending-'+(scope||'local'),[]);return Array.isArray(value)?value:[];}
function mergePending(...lists){return [...new Map(lists.flat().map(op=>[op.id,op])).values()];}
profilePending=pendingFor(profileScope);
for(const op of profilePending)profileClock=Math.max(profileClock,op.at||0);
for(const record of Object.values(getLocal('zhijian-template-profile-'+profileScope,{})))for(const field of ['read','saved'])profileClock=Math.max(profileClock,record[field]?.at||0);
function getLocal(key,fallback){try{const value=localStorage.getItem(key);return value?JSON.parse(value):fallback;}catch{storageOK=false;return fallback;}}
function putLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{storageOK=false;}}
function opId(){return 'op_'+(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));}
function profileNotice(text,login=false){$('profileStatus').textContent=text;$('profileLogin').hidden=!login;}
function cachePending(){putLocal('zhijian-template-pending-'+(profileScope||'local'),profilePending);}
function applyProfile(records){profileRecords=records||{};const merged=JSON.parse(JSON.stringify(profileRecords));for(const op of profilePending){const r=merged[op.entryId]||{},old=r[op.field];if(!old||op.at>old.at||(op.at===old.at&&op.id>old.id))r[op.field]={value:op.value,at:op.at,id:op.id};merged[op.entryId]=r;}saved.clear();readIds.clear();for(const [id,r]of Object.entries(merged)){if(r.saved?.value)saved.add(id);if(r.read?.value)readIds.add(id);for(const field of ['saved','read'])if(r[field])profileClock=Math.max(profileClock,r[field].at);}persist('zhijian-template-saved',saved);persist('zhijian-template-read',readIds);if(profileAccount)putLocal('zhijian-template-profile-'+profileAccount,profileRecords);render();updateDialogControls();}
function queueChange(entryId,field,value){profileClock=Math.max(Date.now(),profileClock+1);profilePending.push({id:opId(),entryId,field,value,at:profileClock});cachePending();profileNotice(profileAccount?'有新标记，正在同步…':'标记已暂存本机，联网登录后继续同步',!profileAccount);scheduleProfileSync();}
function scheduleProfileSync(){clearTimeout(retryTimer);retryTimer=setTimeout(()=>syncProfile(),350);}
async function syncProfile(manual=false){if(profileBusy)return profileBusy;profileBusy=(async()=>{try{
  const response=await fetch('/api/profile',{cache:'no-store'});if(response.status===401){profileAccount=null;resetContentView();profileNotice('登录此实例后同步收藏与已读',true);return;}if(!response.ok)throw new Error();const data=await response.json();if(typeof data.account!=='string'||!data.records)throw new Error();
  if(profileAccount!==data.account){
    const previousScope=profileScope,previousPending=profilePending;
    profileAccount=data.account;profileScope=data.account;
    // Never move a known account's offline changes to a different account.
    profilePending=mergePending(pendingFor(profileScope),previousScope===profileScope||previousScope===null?previousPending:[]);
    if((previousScope===null||previousScope===profileScope)&&!getLocal('zhijian-template-imported-account',null)){for(const [field,set]of [['saved',saved],['read',readIds]])for(const id of set)if(!profilePending.some(o=>o.field===field&&o.entryId===String(id)))profilePending.push({id:opId(),entryId:String(id),field,value:true,at:0});}
    cachePending();putLocal('zhijian-template-last-account',profileScope);
    if(previousScope===null)putLocal('zhijian-template-pending-local',[]);
  }
  restoreContentFor(data.account);applyProfile(data.records);let sent=0;
  while(profilePending.length&&sent<10){const batch=profilePending.slice(0,500),ids=new Set(batch.map(o=>o.id));const r=await fetch('/api/profile',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ops:batch})});if(!r.ok)throw new Error();const updated=await r.json();if(updated.account!==profileAccount)throw new Error();profilePending=profilePending.filter(o=>!ids.has(o.id));cachePending();applyProfile(updated.records);sent++;}
  if(!profilePending.length){putLocal('zhijian-template-imported-account',profileAccount);profileNotice('已同步到此实例 · 手机电脑共用');}else{profileNotice('正在合并其余记录…');scheduleProfileSync();}
  if(manual)notify('收藏与已读记录已同步');
}catch{profileNotice('暂时未同步，记录已保留，将自动重试');if(manual)notify('同步暂不可用，标记仍保留在本机。');clearTimeout(retryTimer);retryTimer=setTimeout(()=>syncProfile(),15000);}finally{profileBusy=null;}})();return profileBusy;}
$('syncProfile').onclick=()=>syncProfile(true);
function validContent(data){return data&&Array.isArray(data.entries)&&data.entries.length<=10000&&data.entries.every(e=>e&&['string','number'].includes(typeof e.id)&&['title','quote','author','era','work','summary','plain','detail','source','cat'].every(k=>typeof e[k]==='string')&&(!e.addedAt||typeof e.addedAt==='string'))&&(!data.updatedAt||Number.isFinite(Date.parse(data.updatedAt)));}
async function init(){
  const cachedSeed=getLocal('zhijian-template-seed-cache-v1',null);
  if(cachedSeed?.version===1&&validContent(cachedSeed)){seedEntries=cachedSeed.entries;entries=seedEntries;render();}
  // Public examples may display immediately; private snapshots require server-confirmed identity.
  const seedTask=(async()=>{try{const r=await fetch('/seed.json');if(!r.ok)throw new Error();const seed=await r.json();if(!validContent({entries:seed}))throw new Error();seedEntries=seed;putLocal('zhijian-template-seed-cache-v1',{version:1,entries:seed});if(!contentReady){entries=seed;render();}}catch{if(!entries.length)$('results').textContent='内容暂时没有加载成功，请刷新页面重试。';}})();
  await Promise.allSettled([seedTask,syncContent(),syncProfile()]);
}
window.addEventListener('focus',()=>{syncContent();syncProfile();});window.addEventListener('online',()=>syncProfile());window.addEventListener('storage',()=>syncProfile());document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncContent();syncProfile();}});setInterval(()=>{if(!document.hidden)syncContent();},300000);setInterval(()=>{if(!document.hidden)syncProfile();},30000);render();init();

// Appearance is local to this device and independent of reading-profile synchronization.
const appearanceKey='zhijian-template-appearance-v1';
const appearanceFonts={classic:'"Zhijian Reader Classic","Songti SC",serif',song:'"Zhijian Reader Song","Songti SC",serif',hei:'"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',kai:'"Zhijian Reader Wen","Kaiti SC",serif'};
const appearanceDefault={font:'song',size:18,ink:'#302e28',paper:'#f6f3ec'};
const appearancePresets={paper:{ink:'#302e28',paper:'#f6f3ec'},warm:{ink:'#49392b',paper:'#f2e4cc'},green:{ink:'#273d32',paper:'#e4edde'},night:{ink:'#ded8cb',paper:'#202421'}};
function validAppearance(value){const v=value&&typeof value==='object'?value:{};const color=(c,fallback)=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():fallback;return {font:['yuan','mono'].includes(v.font)?'hei':Object.hasOwn(appearanceFonts,v.font)?v.font:appearanceDefault.font,size:Number.isFinite(v.size)?Math.max(14,Math.min(30,Math.round(v.size))):18,ink:color(v.ink,appearanceDefault.ink),paper:color(v.paper,appearanceDefault.paper)};}
let appearanceState=validAppearance(getLocal(appearanceKey,appearanceDefault));
function appearanceRGB(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function appearanceMix(a,b,fraction){const x=appearanceRGB(a),y=appearanceRGB(b);return '#'+x.map((v,i)=>Math.round(v*(1-fraction)+y[i]*fraction).toString(16).padStart(2,'0')).join('');}
function appearanceLuminance(hex){return appearanceRGB(hex).map(n=>{const s=n/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);}
function applyAppearance(){const root=document.documentElement;if(!root?.style)return;const s=appearanceState;const vars={'--paper':s.paper,'--ink':s.ink,'--muted':appearanceMix(s.ink,s.paper,.22),'--line':appearanceMix(s.paper,s.ink,.19),'--red':appearanceLuminance(s.paper)<.15?'#e6b19b':'#963f31','--serif':appearanceFonts[s.font],'--reading-font':appearanceFonts[s.font],'--read-size':s.size+'px','--card-paper':appearanceMix(s.paper,s.ink,.025),'--quote-paper':appearanceMix(s.paper,s.ink,.065)};for(const [key,value]of Object.entries(vars))root.style.setProperty(key,value);const meta=document.querySelector?.('meta[name="theme-color"]');if(meta)meta.setAttribute('content',s.paper);loadAppearanceFont();}
let appearanceFontLoad=0;
function loadAppearanceFont(){
  const current=++appearanceFontLoad,font=appearanceState.font,family={classic:'Zhijian Reader Classic',song:'Zhijian Reader Song',kai:'Zhijian Reader Wen'}[font],help=$('appearanceHelp');
  if(!family){help.textContent='已切换为系统黑体。外观设置自动保存在这台设备。';return;}
  if(!document.fonts?.load){help.textContent='网页字库正在按需加载，完成后会自动换字形。';return;}
  help.textContent='正在加载'+({classic:'宋体',kai:'文楷',song:'小薇宋'}[font])+'字库，完成后会自动换字形…';
  Promise.resolve(document.fonts.load('18px "'+family+'"','纸间山河古文')).then(faces=>{if(current!==appearanceFontLoad)return;help.textContent=faces.length?'字库已加载。字体、字号和配色已应用，设置自动保存在这台设备。':'字库暂未生效，请检查网络后重新选择，或先使用系统黑体。';}).catch(()=>{if(current===appearanceFontLoad)help.textContent='字库加载失败，请检查网络后重新选择，或先使用系统黑体。';});
}
function appearanceControls(){const s=appearanceState;for(const [id,value]of Object.entries({appearanceFont:s.font,appearanceSize:s.size,appearanceInk:s.ink,appearancePaper:s.paper}))$(id).value=value;$('appearanceSizeValue').textContent=s.size+' px';const a=appearanceLuminance(s.ink),b=appearanceLuminance(s.paper),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);$('appearanceContrast').textContent=ratio<3?'文字和背景比较接近，换深一点或浅一点会更清楚。':'';document.querySelectorAll('[data-look]').forEach(button=>button.setAttribute('aria-pressed',String(appearancePresets[button.dataset.look].ink===s.ink&&appearancePresets[button.dataset.look].paper===s.paper)));}
function saveAppearance(next){appearanceState=validAppearance(next);applyAppearance();appearanceControls();try{localStorage.setItem(appearanceKey,JSON.stringify(appearanceState));}catch{$('appearanceHelp').textContent='当前调整已生效；本机暂时无法保存，关闭后可能恢复默认。';}}
function initAppearance(){if(!document.documentElement?.style)return;applyAppearance();appearanceControls();document.querySelectorAll('[data-open-appearance]').forEach(button=>button.onclick=()=>{$('appearance').showModal();});$('closeAppearance').onclick=()=>$('appearance').close();for(const id of ['appearanceFont','appearanceSize','appearanceInk','appearancePaper'])$(id).oninput=$(id).onchange=()=>saveAppearance({font:$('appearanceFont').value,size:Number($('appearanceSize').value),ink:$('appearanceInk').value,paper:$('appearancePaper').value});document.querySelectorAll('[data-look]').forEach(button=>button.onclick=()=>saveAppearance({...appearanceState,...appearancePresets[button.dataset.look]}));$('resetAppearance').onclick=()=>saveAppearance(appearanceDefault);window.addEventListener('storage',event=>{if(event.key===appearanceKey){appearanceState=validAppearance(getLocal(appearanceKey,appearanceDefault));applyAppearance();appearanceControls();}});}
initAppearance();



// Reading desk: short excerpts and dates stay on this browser.
function deskData(){
 const key='zhijian-desk-v1:'+String(typeof profileScope==='string'?profileScope:'local');
 let data;try{data=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 if(!data||!Array.isArray(data.notes)||!data.days)data={notes:[],days:{}};
 return {data,save(){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{alert('本机空间不足，摘抄或记录无法保存。');return false}}}
}
function deskDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const deskTopics={'想静一静':/静|山|水|月|独|闲|云|雪/,'想念远方':/思|故|乡|别|客|相逢|友|寄/,'想再出发':/路|行|志|风|春|起|远|归|生/,'留一点欢喜':/酒|茶|笑|乐|雨|花|稻|喜/};
function deskMatch(e,re){return re.test([e.quote,e.plain,e.summary,e.title].join(' '))}
function deskLink(e){return '<button class="paper-row" data-book="'+escapeHTML(e.id)+'"><b>'+escapeHTML(e.quote||e.title)+'</b><small>'+escapeHTML([e.era,e.author,e.work].filter(Boolean).join(' · '))+'</small></button>'}
function deskPanel(topic='想静一静',offset=0){
 const {data,save}=deskData(),d=new Date();d.setDate(1);d.setMonth(d.getMonth()+offset);
 const year=d.getFullYear(),month=d.getMonth(),last=new Date(year,month+1,0).getDate();
 const picks=entries.filter(e=>deskMatch(e,deskTopics[topic])).sort((a,b)=>Number(isRead(a))-Number(isRead(b)));
 const eras=new Set(),choices=picks.filter(e=>{if(!e.era||eras.has(e.era))return false;eras.add(e.era);return true}).slice(0,4);
 const days=Array.from({length:last},(_,i)=>{const key=deskDate(new Date(year,month,i+1)),n=data.days[key]?.length||0;return '<button data-date="'+key+'" '+(n?'':'disabled')+' aria-label="'+key+' 阅读 '+n+' 则">'+(i+1)+(n?' ·':'')+'</button>'}).join('');
 activeId=null;
 showDialog('纸间 / 私人书桌','<div class="paper-desk"><h2>此刻，想读什么？</h2><div class="paper-actions">'+Object.keys(deskTopics).map(t=>'<button data-mood="'+t+'" aria-pressed="'+(t===topic)+'">'+t+'</button>').join('')+'</div><h4>不同时代，同一种心境</h4>'+choices.map(deskLink).join('')+(choices.length<2?'<p>暂时没有更多朝代的匹配篇目。</p>':'')+
 '<h4>我的摘抄 · 仅存本机</h4>'+data.notes.map((n,i)=>'<div class="paper-note">'+deskLink(n)+'<p>'+escapeHTML(n.note)+'</p><button data-remove="'+i+'">删除摘抄</button></div>').join('')+(data.notes.length?'':'<p>在文章末尾选择「摘抄」保存喜欢的句子。</p>')+
 '<h4>阅读日历 · '+year+' 年 '+(month+1)+' 月</h4><div class="paper-actions"><button data-shift="-1">上月</button><button data-shift="1" '+(offset>=0?'disabled':'')+'>下月</button></div><div class="paper-calendar">'+Array.from('一二三四五六日',x=>'<span>'+x+'</span>').join('')+'<span hidden></span>'+'<i></i>'.repeat((d.getDay()+6)%7)+days+'</div><div id="deskDay"></div></div>');
 const box=$('readerBody').querySelector('.paper-desk');
 box.onclick=ev=>{const b=ev.target.closest?.('button');if(!b)return;const a=b.dataset;
 if(a.book)read(a.book);
 if(a.mood)deskPanel(a.mood,offset);
 if(a.shift)deskPanel(topic,offset+Number(a.shift));
 if(a.date)$('deskDay').innerHTML=entries.filter(e=>data.days[a.date].includes(String(e.id))).map(deskLink).join('')||'当前书库中没有这些篇目。';
 if(a.remove!==undefined&&confirm('删除这条本机摘抄？')){data.notes.splice(+a.remove,1);if(save())deskPanel(topic,offset)}
 }
}
function deskEntry(e){
 const {data,save}=deskData(),day=deskDate(),id=String(e.id);
 if(!data.days[day]?.includes(id)){data.days[day]=[...(data.days[day]||[]),id];save()}
 const text=String(e.quote||e.title||''),box=document.createElement('section');box.className='paper-desk';
 const safe=/^https:\/\//i.test(e.source||'');
 const citation=[e.author,e.work].every(v=>typeof v==='string'&&v.trim());
 const others=entries.filter(v=>v!==e&&v.quote&&v.quote.replace(/[，。？！、\s]/g,'')===text.replace(/[，。？！、\s]/g,'')&&(v.author!==e.author||v.work!==e.work));
 const check=others.length?'同句存在不同署名或篇名，请核对后再引用。':!citation?'署名或篇名缺失，请核对。':safe?'作者、篇名和出处链接齐全。请对照原文核实字句。':'暂缺原文链接，引用前请另行核实。';
 box.innerHTML='<h4>摘抄与核对</h4><p>'+ check+'</p><label>保留想摘抄的连续原句<textarea maxlength="1500">'+escapeHTML(text)+'</textarea></label><label>批注<textarea maxlength="2000"></textarea></label><div class="paper-actions"><button>保存摘抄</button><button>生成图片</button><button>我的书桌</button></div><p role="status"></p>';
 $('readerBody').append(box);const [q,n]=box.querySelectorAll('textarea'),[keep,share,home]=box.querySelectorAll('button'),hint=box.querySelector('[role=status]');
 const valid=()=>{if(!q.value.trim()||!text.includes(q.value.trim())){hint.textContent='请保留原句中的连续文字，改写可放入批注。';return false}return true};
 keep.onclick=()=>{if(!valid())return;const current=deskData(),row={id,quote:q.value.trim(),note:n.value,author:e.author,era:e.era,work:e.work};current.data.notes=[row,...current.data.notes.filter(v=>v.id!==id||v.quote!==row.quote)];if(current.save())hint.textContent='已保存到本机书桌。'};
 share.onclick=()=>{if(!valid())return;const c=document.createElement('canvas'),ctx=c.getContext('2d');if(!ctx)return;
 const lines=[];function wrap(t,w,font){ctx.font=font;let line='';for(const ch of t){if(ch==='\n'||ctx.measureText(line+ch).width>w){lines.push(line);line=''}if(ch!=='\n')line+=ch}if(line)lines.push(line)}
 c.width=1080;wrap(q.value.trim(),860,'54px serif');const cut=lines.length;wrap([e.era,e.author,'《'+e.work+'》'].filter(Boolean).join('  '),860,'32px serif');if(lines.length>38){hint.textContent='请缩短摘抄后再生成图片。';return}
 c.height=Math.max(1100,450+lines.length*88);ctx.fillStyle='#f9f5ea';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#9a4637';ctx.font='32px serif';ctx.fillText('纸  间    /    '+(e.cat==='旧事'?'阅读摘录':'摘抄'),106,128);
 lines.forEach((line,i)=>{ctx.font=i<cut?'54px serif':'32px serif';ctx.fillStyle=i<cut?'#302e27':'#8c473b';ctx.fillText(line,106,300+i*88+(i>=cut?80:0))});
 const a=document.createElement('a');a.download='纸间-'+day+'.png';a.href=c.toDataURL();a.click();hint.textContent='已生成图片，不含私人批注。'};
 home.onclick=()=>deskPanel()
}
if(typeof document.createElement==='function'&&$('collection')?.prepend){const b=document.createElement('button');b.className='desk-launch';b.textContent='按心境读 · 摘抄与日历';b.onclick=()=>deskPanel();$('collection').prepend(b)}
