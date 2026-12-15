'use strict';
const StudyV42=(()=>{
 const P=Path42,book=()=>window.BOOK_ID;
 const state=()=>S.study42??={wins:{},mistakes:{},runs:{},tries:{}};
 const link=(path,label,cls='')=>`<a class="${cls}" href="#learn${path?'/'+esc(path):''}">${label}</a>`;
 const act=(name,label,value='',cls='',attrs='')=>`<button type="button" data-study="${name}" data-value="${esc(value)}" class="${cls}" ${attrs}>${label}</button>`;
 const num=n=>String(n).padStart(2,'0');
 const progress=(n,z)=>`<progress class="path-meter" max="${z||1}" value="${n}" aria-label="已完成 ${n} / ${z}"></progress>`;
 const ok=g=>!!state().wins[g.key];
 const done=s=>s.groups.filter(ok).length;
 const passed=s=>s.groups.length>0&&s.groups.every(ok);
 const complete=b=>b.groups.every(ok);
 const blockDone=s=>s.blocks.filter(complete).length;
 const counts=r=>r?.mode==='learn'||r?.mode==='test';
 const active=g=>{const r=state().runs[g.key];return r&&!r.done&&counts(r)};
 const firstGap=stages=>stages.find(s=>!passed(s))?.groups.find(g=>!ok(g));
 const goal=stages=>{
  const st=state(),saved=P.sections.get(st.resume43||st.last);
  if(saved&&stages.includes(saved.s)&&!ok(saved)&&(active(saved)||saved.key===st.resume43))return saved;
  return firstGap(stages)||stages[0].groups[0]
 };
 const currentGroup=s=>goal([s]);
 const roundCaption=g=>P.rounds(g).length>1?'第 '+(g.offset+1)+'–'+(g.offset+P.rounds(g).length)+' 轮':'第 '+(g.offset+1)+' 轮';
 const routeFor=g=>active(g)?'继续学习':ok(g)?'重新学习':'开始学习';
 const chapter=s=>s.main?'第'+s.lesson.id+'课 · 第'+s.ordinal+'关':s.lesson.title;
 const all=()=>P.course.flatMap(l=>l.stages);
 const nextGroup=g=>{
  const s=g.s,l=s.lesson;
  const gap=g.block.groups.find(v=>!ok(v))||s.groups.find(v=>!ok(v));
  if(gap||!s.main)return gap;
  return firstGap(l.stages)||firstGap(all().slice(s.ordinal))||firstGap(all());
 };
 const stepLabel=g=>'第 '+g.block.no+' 节';
 function following(g,r){
  if(!r.replay){
   if(!ok(g))return g.block.groups.find(x=>x!==g&&!ok(x));
   return nextGroup(g)
  }
  const s=g.s,b=g.block;
  if(r.replay==='section')return b.groups[b.groups.indexOf(g)+1];
  return s.groups[g.step]||s.lesson.stages[s.num]?.groups[0]||(r.replay==='book'?P.course[s.lesson.id]?.stages[0]?.groups[0]:null)
 }
 const roundRange=(g,r)=>{
  if(r.round==null)return {from:0,until:g.items.length,offset:0,end:r.queue.length};
  const rounds=P.rounds(g),part=rounds[r.round];
  return r.round===rounds.length-1?{...part,end:r.queue.length}:part
 };
 const misses=scope=>Object.keys(state().mistakes).filter(key=>{const t=P.bank.get(key.split('~')[0]);return t&&(!scope||t.group.s.key===scope||t.group.s.key.startsWith(scope+'/'))});
 let current=null,recording=null,stream=null,objectURL='',generation=0;
 function stopMic(){
  generation++;if(recording?.state==='recording')recording.stop();
  if(stream)for(const track of stream.getTracks())track.stop();stream=recording=null;
  if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';
 }
 function leave(){if(current)window.OfficialVoice?.stop?.();stopMic();current=null}
 function options(s,v){return s.map(([id,label])=>`<option value="${esc(id)}" ${String(id)===String(v)?'selected':''}>${esc(label)}</option>`).join('')}
 function board(l,s,caption=''){
  const lessonOptions=P.course.map(x=>[x.id,'第'+x.id+'课 · '+x.title]),special=P.more.map(m=>[m.id,m.title]);
  const select=`<select class="select section-select" aria-label="学习课次或专项" data-study-select="chapter"><option value="">全册关卡</option><optgroup label="课程">${options(lessonOptions,l?.id)}</optgroup><optgroup label="专项复习">${options(special,l?.id)}</optgroup></select>`;
  const sub=caption|| (s?.main?`<span>${link(String(l.id),'第'+l.id+'课','path-back')}</span><select class="select" data-study-select="stage" aria-label="切换关卡">${options(l.stages.map(v=>[v.key,'第'+v.ordinal+'关 · '+v.name]),s.key)}</select>`:'');
  return `<div class="learning-switchboard path-board"><div class="switchboard-top"><h1>${link('','学习')}</h1>${select}</div>${sub?'<div class="path-bar">'+sub+'</div>':''}</div>`;
 }
 function trail(l,focus){
  return `<div class="path-trail" style="--steps:${l.stages.length}">${l.stages.map(s=>{
   const won=passed(s),selected=focus===s&&!won;
   const status=won?'已过关':blockDone(s)+' / '+s.blocks.length+' 节';
   return link(s.key,`<span class="path-node">${won?'✓':num(s.ordinal)}</span><span>${s.name}</span><small>${status}</small>`,'path-stop '+(won?'complete':selected?'underway':''))
  }).join('')}</div>`
 }
 function header(l){
  return `<div class="path-title"><div class="path-overline">第 ${l.id} 课</div><h2>${jp(l.title,l.titleRuby)}</h2><p class="translation">${esc(l.titleZh)}</p>${romajiLineV10(l.titleRomaji||'')}</div>`
 }
 function overview(lesson){
  const levels=lesson?lesson.stages:all(),g=goal(levels),l=g.s.lesson;
  const total=levels.reduce((a,s)=>a+s.groups.length,0),count=levels.reduce((a,s)=>a+done(s),0);
  const remaining=levels.flatMap(s=>s.groups).reduce((a,g)=>a+(ok(g)?0:Math.max(0,P.queue(g.items).length-(state().runs[g.key]?.phase==='quiz'?state().runs[g.key].i:state().runs[g.key]?.round?P.rounds(g)[state().runs[g.key].round]?.offset||0:0))),0);
  const lead=levels.filter(passed).length,pending=misses(lesson?String(l.id):'').length;
  const wrong=link('wrong'+(lesson?'/'+l.id:''),'错题复习 · '+pending,'path-lite');
  const summary=`<div class="path-overview"><div class="path-line"><span>${lesson?'本课':esc(window.BOOK_CONFIG.label)} · ${lead} / ${levels.length} 关${remaining?' · 余 '+remaining+' 题':''}</span>${wrong}</div>${progress(count,total)}</div>`;
  const action=count===total?'重新学习':count||active(g)?'继续学习':'开始学习';
  const cta=`<div class="path-call">${link(g.key+(count===total?(lesson?'/lesson':'/book'):''),action+' · 第 '+g.s.ordinal+' 关 · '+stepLabel(g)+' →','path-primary')}</div>`;
  const jump=lesson?`<nav class="path-pager">${l.id>1?link(String(l.id-1),'← 上一课'):'<span></span>'}${link('','全册关卡')}${l.id<P.course.length?link(String(l.id+1),'下一课 →'):'<span></span>'}</nav>`:'';
  const shelf=`<section class="path-shelf"><h3>专项复习</h3><div class="path-special">${P.more.map(m=>link(m.id,esc(m.title))).join('')}</div></section>`;
  const list=`<section class="path-shelf"><h3>全册关卡</h3>${P.course.map(v=>link(String(v.id),`<span>${num(v.id)}</span><span>${jp(v.title,v.titleRuby)}</span><small>${v.stages.filter(passed).length} / ${v.stages.length}　›</small>`,'path-row')).join('')}</section>`;
  return board(lesson)+`<section class="path-main">${summary}${header(l)+trail(l,g.s)}${cta}${jump}${lesson?'':list+shelf}</section>`
 }
 function groupsPage(s,chosen){
  const l=s.lesson,g=P.sections.get(s.key+'/'+chosen)||currentGroup(s),b=g.block;
  const errs=misses(s.key).length;
  const info=`<div class="path-overview"><div class="path-line"><span>${s.main?(passed(s)?'已过关':'第 '+s.ordinal+' 关'):'专项复习'} · ${blockDone(s)} / ${s.blocks.length} 节</span>${link('wrong/'+s.key,'错题 · '+errs,'path-lite')}</div>${progress(done(s),s.groups.length)}</div>`;
  const choices=s.blocks.map(block=>{
   const first=block.groups.find(v=>!ok(v))||block.groups[0];
   const prefix=complete(block)?'✓ ':block.groups.some(ok)?'◐ ':'';
   const subtitle=s.blocks.some(x=>x!==block&&x.title===block.title)?' · '+P.short(block.groups[0].items[0].u.ja,9):'';
   return [block===b?g.id:first.id,prefix+'第 '+block.no+' 节 · '+block.title+subtitle]
  });
  const choose=`<select class="select" aria-label="切换小节" data-study-select="topic">${options(choices,g.id)}</select>`;
  const part=b.groups.length<2?'':`<select class="select" aria-label="本节进度" data-study-select="topic">${options(b.groups.map(v=>[v.id,(ok(v)?'✓ ':'')+roundCaption(v)+' · '+P.short(v.items[0].u.ja,10)]),g.id)}</select>`;
  const play=state().runs[g.key],range=play&&counts(play)?roundRange(g,play):P.rounds(g)[0];
  const primary=ok(g)&&!active(g)?link(g.key+'/section','从这里复习 →','path-primary'):link(g.key,routeFor(g)+' →','path-primary');
  const heading=b.count>1?'第 '+(1+g.offset+(play?.round||0))+' / '+b.count+' 轮 · ':'';
  const focus=`<section class="path-focus"><h2>${esc(g.name)}</h2><div class="path-count">${heading}${range.end-range.offset} 题 · 本节共 ${P.queue(g.items).length} 题</div><div class="path-call">${primary}</div></section>`;
  return board(l,s)+`<section class="path-main" data-group-page="${s.key}">${info}<div class="path-controls">${choose}${part}</div>${focus}</section>`
 }
 function source(q){
  const g=q.t.nearest44||q.t.group,s=g.s;
  return {book:book(),area:'学习',label:'学习 · '+chapter(s)+' · '+stepLabel(g)+' · '+g.name,route:'learn/q/'+qid(q),title:q.u.ja,titleJapanese:true,titleRuby:q.u.ruby}
 }
 function qid(q){return (q.label==='学习卡'?'s42-card-':'s42-')+q.key.replaceAll('/','-').replace('~','r')+'-v'+(q.seed||0)}
 function controls(q){
  const id=qid(q),saved=S.wrong.some(x=>x.type==='exam'&&x.id===id);
  return `<span class="bookmark-actions">${act('save',saved?'已收藏':'收藏','','text-button',saved?'aria-pressed="true"':'')}${act('note','笔记','','text-button')}</span>`
 }
 function snapshot(q){
  const {ja,kana,id,zh,romaji,ruby}=q.u;
  const answerNodes=q.japanese?optionNodesV42(q.answer):q.type==='gap'&&!q.useKana?targetRuby(q):null;
  return {id:qid(q),answerNodes,study42:true,key:q.key,seed:q.seed||0,source:source(q),prompt:q.label,answer:q.answer,reason:q.reason,u:{ja,kana,id,zh,romaji,ruby},question:q.prompt}
 }
 function targetRuby(q){
  let pos=0;
  const nodes=[];
  for(const n of (q.context||q.u).ruby||[]){
   const left=Math.max(q.start,pos),right=Math.min(q.end,pos+n.text.length);
   if(left<right)nodes.push(left===pos&&right===pos+n.text.length?n:{text:n.text.slice(left-pos,right-pos)});
   pos+=n.text.length
  }
  return nodes.map(n=>n.text).join('')===q.answer?nodes:null
 }
 function notebook(b,item){
  const u=item.u;if(!u)return '';const w=u.id?.startsWith('word:')?notebookWordV9(notebookDataV10(b),u.id.slice(5)):null,full=w||notebookUnitV10(b,u);
  return `<section class="notebook-study"><p class="path-overline">${esc(item.prompt)} · ${studyProseV18(item.question||'')}</p>${sentence(u)}${item.reason&&item.reason!==Guide44.text(u)?'<p>'+studyProseV18(item.reason)+'</p>':''}${item.answer!==u.ja&&item.answer!==u.zh?'<p>参考答案　'+(item.answerNodes?jp(item.answer,item.answerNodes):studyProseV18(item.answer))+'</p>':''}${notebookListenV9(b,u.id,u)}${Guide44.render(full,{explanation:item.reason,w})}</section>`
 }
 const listen=u=>voiceButton(u,u.id,'','听','sentence');
 function sentence(u){return `<div class="path-ja">${jp(u.ja,u.ruby)}</div><div class="translation">${esc(u.zh)}</div>${romajiLineV10(u)}`}
 function cardOps(t){
  const q={t,u:t.u,key:t.key,label:'学习卡',answer:t.u.ja,reason:P.explanation(t),prompt:'学习卡'};
  return `<div class="path-tools" data-card-key="${esc(t.key)}">${listen(t.u)}${controls(q)}</div>`
 }
 function inlineUnit(u,owner){
  const pair=owner?.neighbors?.find(t=>t.u.id===u.id);
  return `<div class="path-example">${u.speaker?'<p class="path-overline">'+jp(u.speaker,u.speakerRuby)+'</p>':''}${sentence(u)}${pair?cardOps(pair):listen(u)}${Guide44.render(u)}</div>`
 }
 function modelCard(t,review=false){
  const u=t.u,g=t.g||{},w=t.w;
  const title=t.kind==='form'?t.pos+' · '+u.label:w?w.pos:t.k?'假名':g.title||u.topic||t.c?.point||({dialogue:'会话',body:'课文',extension:'精读补论',particle:'助词',speak:'口语表达',write:'写作练习',phonetic:'发音要点'})[t.kind]||'例句';
  const tag=t.kind==='form'?jp(t.base,t.baseRuby)+' → '+jp(u.ja,u.ruby):'';
  const formula=g.formula&&!t.k?`<div class="path-formula">${mixedJapaneseV18(g.formula,g.formulaRuby,'formula')}</div>`:'';
  const explanation=P.explanation(t),note=!w&&!t.k&&t.kind!=='form'&&explanation&&explanation!==u.zh?`<p class="path-explain">${studyProseV18(explanation)}</p>`:'';
  const caution=g.commonMistake?`<p class="path-tip">易错点　${studyProseV18(g.commonMistake)}</p>`:'';
  const context=t.previous||w?.contexts?.find(v=>v?.ja&&v.ja!==u.ja);
  const example=context&&!t.passage44&&(!w||review||!t.goal||!t.group.s.readIDs?.has(context.id))?inlineUnit(context):'';
  const more=[...(t.c?.section==='reading'?t.units.slice(1):[]),...(t.also||[])].map(v=>inlineUnit(v,t)).join('');
  if(t.passage44&&!review)return `<div class="path-study path-lines">${t.passage44.map(v=>inlineUnit(v,t)).join('')}</div>`;
  const origin=w?.studyOrigin,mark=origin?.teacher?'老师讲义':origin?.sup?.[t.group.s.lesson.id]||origin?.copy?.length&&'五十音字帖'||'';
  return `<div class="path-study"><div class="path-overline">${studyProseV18(title)}${mark?' · '+esc(mark):''}</div>${formula}${tag?'<div class="path-ja">'+tag+'</div><div class="translation">'+esc(u.zh)+'</div>'+romajiLineV10(u):sentence(u)}${cardOps(t)}${note}${Guide44.render(u,{t,explanation})}${caution}${example}${more}</div>`
 }
 function exerciseGroup(g,mode='learn',keys,forced){
  const st=state(),reuse=mode==='learn'&&st.runs[g.key];
  if(reuse&&!reuse.done)return reuse;
  const seed=forced??(st.tries[g.key]||0);
  const queue=keys||P.queue(g.items,mode==='kanji');
  const r={key:g.key,mode,seed,phase:mode==='learn'?'learn':'quiz',i:0,queue,initial:queue.length,errors:[],correct:0,picks:[],draft:'',finished:0};
  if(mode==='learn'&&!keys)r.round=0;
  return r
 }
 function start(g,mode){
  const r=exerciseGroup(g,mode);
  if(mode!=='learn'&&state().runs[g.key]?.mode==='learn'&&!state().runs[g.key].done){state().pause??={};state().pause[g.key]=state().runs[g.key]}
  state().runs[g.key]=r;state().last=g.key;save();navigateV8('learn/'+g.key)
 }
 function resolve(r){
  const key=r.queue[r.i],seed=r.seeds?.[key]??r.seed,q=P.question(key,seed);
  if(q)q.seed=seed;return q
 }
 function check(r,q,value,override=null){
  if(r.review||r.done)return;
  const hit=override==null?P.correct(q,value):override;
  const key=q.key,st=state();
  if(hit){r.correct++;delete st.mistakes[key]}
  else{
   if(!r.errors.includes(key))r.errors.push(key);
   st.mistakes[key]=q.seed||0;
   if(!r.queue.slice(r.i+1).includes(key))r.queue.push(key)
  }
  r.review={hit,value:String(value||'').slice(0,1100)};r.reveal=false;save()
 }
 function finish(g,r){
  if(r.done)return;
  r.done=true;const st=state(),key=g.key;
  if(counts(r)){
   if(g.fullItems){g.items=g.fullItems;g.rounds=g.fullRounds;g.block.count=g.rounds.length;delete g.fullItems;delete g.fullRounds}
   st.wins[key]=(st.wins[key]||0)+1;st.tries[key]=r.seed+1;
   st.results43??={};st.results43[key]=[r.initial,r.errors.length];
   const next=following(g,r);
   if(g.s.main&&!r.replay)st.resume43=next?.key||'';
   st.receipt43={key,mode:r.mode,initial:r.initial,errors:r.errors,round:r.round,phase:'quiz',done:true,replay:r.replay};
  }
  if(r===st.runs[key]&&st.pause?.[key]){st.runs[key]=st.pause[key];delete st.pause[key]}
  else if(r===st.runs[key])delete st.runs[key];
  if(r.mode==='wrong')delete st.correction;
  save()
 }
 function advance(g,r){
  if(r.done||!r.review)return;
  const range=roundRange(g,r);
  r.i++;r.picks=[];r.draft='';delete r.review;delete r.reveal;
  if(r.i===r.queue.length)finish(g,r);
  else if(r.i===range.end&&r.round!=null&&r.round+1<P.rounds(g).length){
   r.round++;r.phase='learn';r.i=P.rounds(g)[r.round].from;
  }
  save()
 }
 function saved(id){
  const q=S.examItems?.[id]||S.wrong.find(i=>i.type==='exam'&&i.id===id)?.exam;
  if(!q)return overview();
  if(!q.study42)return board()+notebookExamV29(book(),q)+examQuestionActionsV29(q);
  const t=P.bank.get(q.key.split('~')[0]);
  if(!t)return board()+notebook(book(),q);
  const g=t.nearest44||t.group;if(q.prompt==='学习卡'){current={g,q:{key:q.key,u:t.u,t,answer:t.u.ja,label:'学习卡',prompt:g.name,seed:0,reason:P.explanation(t)},r:{done:true}};return board(g.s.lesson,g.s)+'<div class="path-main">'+modelCard(t)+link(g.s.key+'/set/'+g.id,'回到本节 →','path-lite')+'</div>'}
  const r=exerciseGroup(g,'single',[q.key],q.seed);
  return run(g,r)
 }
 function wrong(scope=''){
  const keys=misses(scope),st=state(),old=st.correction;
  if(old?.scope===scope&&old.queue?.[old.i]&&!old.done){
   const t=P.bank.get(old.queue[old.i].split('~')[0]),g=t?.nearest44||t?.group;
   if(g)return run(g,old)
  }
  const sub=scope?P.byKey.get(scope)?.name||'第 '+scope+' 课':'全册';
  return board()+`<section class="path-main"><div class="path-line"><h2>${esc(sub)} · 错题 ${keys.length}</h2>${link(scope,'返回','path-lite')}</div>${keys.length?`<div class="path-call">${act('wrong','重练 '+Math.min(10,keys.length)+' 题 →',scope,'path-primary')}</div>${keys.slice(0,80).map(k=>{let q=P.question(k,st.mistakes[k]);return act('one',`<small>${esc(chapter(q.t.group.s))} · ${esc(q.label)}</small><span>${jp(q.u.ja,q.u.ruby)}</span>`,k,'path-missed')}).join('')}`:'<p class="path-empty">这里还没有待复习的题。</p>'}</section>`
 }
 function practiceWrong(scope,one){
  const st=state(),keys=one?[one]:misses(scope).slice(0,10);if(!keys.length)return;
  const t=P.bank.get(keys[0].split('~')[0]),g=t.nearest44||t.group,r=exerciseGroup(g,'wrong',keys);
  r.seeds=Object.fromEntries(keys.map(k=>[k,st.mistakes[k]]));r.scope=scope;st.correction=r;save();navigateV8('learn/wrong'+(scope?'/'+scope:''))
 }
 function view(a,b,c,d){
  P.init();const st=state();
  if(a==='q'&&b)return saved(decodeURIComponent(b));
  if(a==='wrong')return wrong([b,c].filter(Boolean).join('/'));
  const l=P.lessons.get(a);if(!l)return overview();
  const s=P.byKey.get(a+'/'+b)||(!l.titleZh?l.stages[0]:null);if(!s)return overview(l);
  if(!c||c==='set')return groupsPage(s,d);
  const g=P.sections.get(s.key+'/'+c);if(!g)return groupsPage(s);
  let r=st.runs[g.key];
  const replay=['section','lesson','book'].includes(d)?d:'';
  if(!r&&st.receipt43?.key===g.key&&!replay)return run(g,st.receipt43);
  if(!r||r.done||!r.queue?.length||!P.bank.has(r.queue[0].split('~')[0])){delete st.runs[g.key];st.runs[g.key]=r=exerciseGroup(g)}
  if(replay&&counts(r)&&ok(g))r.replay=replay;
  if(g.s.main&&!ok(g)&&counts(r)&&!r.replay)st.resume43=g.key;
  st.last=g.key;save();return run(g,r)
 }
 function masked(q){
  const u=q.useKana?{ja:q.text,ruby:[{text:q.text}]}:q.context||q.u;
  const inside=q.type==='reading'?'<mark lang="ja">'+esc(q.reading.text)+'</mark>':'<span class="path-blank" aria-label="空格"></span>';
  return examSliceV29(u,0,q.start)+inside+examSliceV29(u,q.end,u.ja.length)
 }
 function runnerTools(q,r){
  if(q.type==='speak')return `<div class="path-record" data-recorder>${act('record','录音','','path-secondary')}<span data-rec-state role="status"></span><audio controls playsinline hidden></audio></div>`;
  if(q.type==='write')return `<textarea data-answer lang="ja" class="path-writing" aria-label="写作答案" rows="3" placeholder="写下你的表达" maxlength="700" spellcheck="false">${esc(r.draft)}</textarea>`;
  if(q.type==='order')return `<div class="path-built" aria-label="已选词块">${r.picks.map((n,i)=>act('undo',jp(q.chunks[n].text,q.chunks[n].ruby),i,'path-tile placed')).join('')||'<small>按顺序点选词块</small>'}</div><div class="path-tiles">${q.chunks.map((x,i)=>act('pick-word',jp(x.text,x.ruby),i,'path-tile',r.picks.includes(i)?'disabled':'')).join('')}</div>`;
  if(q.type==='choice')return `<div class="path-options">${q.options.map((o,i)=>act('choose',`<small>${i+1}</small><span>${q.paired?'<span class="paired-kana" lang="ja">'+esc(o.split('　')[0])+'</span>'+esc(o.split('　').slice(1).join('　')):q.japanese?jp(o,optionNodesV42(o)):esc(o)}</span>`,i,'path-option')).join('')}</div>`;
  return `<input class="path-answer" data-answer lang="ja" aria-label="${esc(q.label)}答案" value="${esc(r.draft)}" autocorrect="off" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${q.type==='reading'||q.type==='dictate'?'填写假名':q.label==='助词填空'?'填写助词':'填写日语或假名'}" maxlength="150">`
 }
 function questionBody(q,r){
  let text='';
  if(q.type==='gap'||q.type==='reading')text=masked(q);
  if(q.base)text=jp(q.base,q.baseRuby);
  if(q.show)text=q.hideReading?'<span class="jp" lang="ja">'+esc(q.show)+'</span>':jp(q.show,q.show===q.u.ja?q.u.ruby:null);
  if(q.passage)text=q.passage.map(u=>q.gap&&u.id===q.gap.unitId?examSliceV29(u,0,q.gap.start)+'<span class="path-blank"></span>'+examSliceV29(u,q.gap.end,u.ja.length):jp(u.ja,u.ruby)).join('<br>');
  const prompt=q.t.kind==='phonetic'&&q.prompt.includes('鼻血')?'「'+examSliceV29(q.u,0,1)+'<span lang="ja">血</span>」的末尾怎么写？':studyProseV18(q.prompt);
  const label=`<div class="path-overline">${esc(q.label)}${r.i>=r.initial?' · 再练一次':''}</div><h2>${prompt}</h2>`;
  const prev=q.type==='speak'?q.t.previous:null;const stimulus=`${prev?'<div class="path-example">'+sentence(prev)+listen(prev)+Guide44.render(prev)+'</div>':''}${text?'<div class="path-ja">'+text+'</div>':''}${q.listen?'<div class="path-call">'+listen(q.u)+'</div>':''}${q.cue?'<p class="path-cue">'+esc(q.cue)+'</p>':''}`;
  const next=q.self?act('reveal','对照示范','','path-primary'):q.type==='choice'?'':act('check','检查答案','','path-primary',ready(q,r)?'':'disabled');
  const skip=q.self?'':act('skip','想不起来','','path-lite');
  const hint=q.hint?act('hint','看提示','','path-lite'):'';
  return `<div class="path-question">${label}${stimulus}${runnerTools(q,r)}<div class="path-call">${next}${hint}${skip}</div></div>`
 }
 function ready(q,r){return q.type==='order'?r.picks.length===q.chunks.length:!!r.draft?.trim()}
 function solution(q,r){
  const rev=r.review||{},pending=!r.review;
  const result=pending?'自评 · 对照示范':rev.hit?(q.self?'已掌握':'回答正确'):'再练一次';
  const attempt=q.self?r.draft:rev.value;
  const compare=attempt&&(!rev.hit||q.self)?`<p class="path-own">${q.type==='write'?'我的表达':'我的答案'}　<span lang="ja">${esc(attempt)}</span></p>`:'';
  const target=q.type==='reading'?'<p class="path-answer-key">'+jp(q.reading.text,[{text:q.reading.text,reading:q.answer}])+'　'+esc(q.answer)+'</p>':q.t.kanaMode?'<p class="path-answer-key">'+q.t.kanaMode+'　'+jp(q.answer)+'</p>':!q.self&&q.answer!==q.u.ja&&q.answer!==q.u.zh?`<p class="path-answer-key">答案　${q.japanese?jp(q.answer,optionNodesV42(q.answer)):q.type==='gap'&&!q.useKana?examSliceV29(q.context||q.u,q.start,q.end):q.type==='dictate'?jp(q.answer):esc(q.answer)}</p>`:'';
  const why=q.t.kind!=='form'&&!q.t.k&&!q.t.w&&q.reason&&q.type!=='reading'&&q.reason!==q.u.zh?`<div class="path-explain">${studyProseV18(q.reason)}</div>`:'';
  const g=q.t.group;
  const text=r.i+1===r.queue.length?(counts(r)?(following(g,r)?.block===g.block?'下一轮 →':'完成本节 →'):'完成复习 →'):r.i+1===roundRange(g,r).end?'下一轮 →':'继续 →';
  const op=pending?act('hit','我能做到','','path-primary')+act('miss','还要再练','','path-secondary'):act('next',text,'','path-primary');
  return `<section class="path-solution"><div class="path-overline ${pending?'':rev.hit?'right':'wrong'}" role="status">${result}</div>${compare}${target}${sentence(q.u)}<div class="path-tools">${listen(q.u)}${controls(q)}</div>${q.context?inlineUnit(q.context):''}${why}${Guide44.render(q.u,{t:q.t,explanation:q.reason})}${(q.passage||[]).filter(v=>v.id!==q.u.id).map(v=>inlineUnit(v)).join('')}${q.self?'<p class="path-tip">'+(q.type==='speak'?'核对用词、停顿和句尾。说法不同但意思自然，也可以通过。':'核对意思、助词和时态。表达自然即可。')+'</p>':''}<div class="path-call">${op}</div></section>`
 }
 function completed(g,r){
  const s=g.s,usual=counts(r),scope=r.mode==='wrong'?r.scope:s.key,missed=misses(scope).length;
  const full=usual&&passed(s),block=usual&&complete(g.block);
  const next=usual?following(g,r):null;
  const heading=!usual?(r.mode==='wrong'?'本轮复习完成':r.mode==='kanji'?'读音练习完成':'复习完成'):
   r.replay&&!next?'复习完成':full&&(!r.replay||next?.s!==s)?(s.main?'第 '+s.ordinal+' 关通过':'专项完成'):block&&next?.block!==g.block?stepLabel(g)+'完成':'本轮完成';
  let take;
  if(!usual){
   take=r.mode==='wrong'?link(scope||'',scope?'返回学习':'全册关卡','path-primary'):link(s.key+'/set/'+g.id,'回到本节','path-primary');
  }else if(next){
   const label=next.block===g.block?'下一轮':next.s===s?(next.block.no===g.block.no+1?'下一节':'继续第 '+next.block.no+' 节'):
    next.s.lesson!==s.lesson?(next.s.lesson.id===s.lesson.id+1?'下一课':'继续第 '+next.s.lesson.id+' 课'):
    next.s.ordinal===s.ordinal+1?'下一关':'继续第 '+next.s.ordinal+' 关';
   take=link(next.key+(r.replay?'/'+r.replay:''),label+' →','path-primary');
  }else if(r.replay==='section'){
   const dest=goal(s.main?all():[s]);
   take=ok(dest)?link(s.key,'返回本关','path-primary'):link(dest.key,'继续学习 →','path-primary');
  }else take=link('','全册关卡','path-primary');
  const hint=next?`<p class="path-tip">${next.s===s?'':esc(chapter(next.s))+' · '}${stepLabel(next)} · ${esc(next.name)}</p>`:'';
  const retry=usual?act('repeat','重学本节',g.key,'path-lite'):'';
  let total=r.initial,errors=r.errors.length;
  if(usual&&block){
   const scores=g.block.groups.map(x=>state().results43?.[x.key]).filter(Boolean);
   total=scores.reduce((n,x)=>n+x[0],0);errors=scores.reduce((n,x)=>n+x[1],0)
  }
  const fix=missed?link('wrong'+(scope?'/'+scope:''),'错题复习 · '+missed,'path-lite'):'';
  return `<section class="path-finish"><span class="path-stamp">✓</span><h2>${usual&&s.main&&!next&&!r.replay?'本册全部通关':heading}</h2><p>首答通过 ${total-errors} / ${total}${errors?'　重练通过 '+errors:''}</p>${hint}<div class="path-call">${take}${retry}${fix}</div></section>`
 }
 function run(g,r){
  const study=r.phase==='learn'&&!r.done,q=r.done||study?null:resolve(r);if(q&&r.mode==='wrong')g=q.t.nearest44||q.t.group;
  const s=g.s,l=s.lesson,range=r.done?null:roundRange(g,r);
  const start=study?range.from:range?.offset||0,total=r.done?1:(study?range.until:range.end)-start,index=r.i-start;
  current={g,r,q};
  const back=link(s.key+'/set/'+g.id,'← '+esc(s.main?'第 '+s.ordinal+' 关':'专项'),'path-back');
  const batch=study&&g.items[range.from]?.kind==='word'&&g.items[range.until-1]?.kind==='word'&&range.until>range.from+1;
  const phase=r.mode==='wrong'?'错题':r.mode==='kanji'?'读音':study?'学习':'检测';
  const title=counts(r)?stepLabel(g)+(g.block.count>1&&!r.done?' · '+(g.offset+(r.round||0)+1)+' / '+g.block.count+' 轮':''):esc(g.name);
  const caption=back+`<span>${title}</span>`+(r.done?'':`<small>${batch?'语汇 · '+total+' 词':phase+' '+(index+1)+' / '+total}</small>`);
  const trail=progress(r.done?1:index+(r.review?1:0),total);
  let html;
  if(r.done)html=completed(g,r);
  else if(study){
   const t=g.items[r.i];current.q={key:t.key,t,u:t.u,reason:P.explanation(t),answer:t.u.ja,label:'学习卡',prompt:g.name,seed:0};
   const next=index+1===total?act('begin','开始检测 →','','path-primary'):act('next-card','下一张 →','','path-primary');
   html=batch?'<section class="study-list">'+g.items.slice(range.from,range.until).map(x=>'<article>'+modelCard(x)+'</article>').join('')+'</section><div class="path-call">'+act('begin','开始检测 →','','path-primary')+'</div>':modelCard(t)+`<div class="path-call">${next}${index>0?act('prev-card','上一张','','path-lite'):''}</div>`
  }else html=r.review||r.reveal?solution(q,r):questionBody(q,r);
  const name=counts(r)&&!r.done?`<div class="path-topic">${esc(g.name)}</div>`:'';
  return board(l,s,caption)+`<div class="path-main path-run" data-study-phase="${r.done?'done':study?'study':r.review?'feedback':r.reveal?'compare':'quiz'}">${name}${trail}${html}</div>`
 }
 function redraw(instant=false){
  const v=current;if(!v)return;
  const go=()=>{if(v!==current)return;$('#main').innerHTML=run(v.g,v.r)+'<footer class="page-footer">'+button('回到顶端 ↑','back-top','','text-button')+'</footer>';syncStickyHeadersV29();window.OfficialVoice?.sync()};
  if(instant)go();else{window.OfficialVoice?.stop?.();stopMic();withStudyStartV37(go)}
 }
 async function mic(button){
  const box=button.closest('[data-recorder]'),label=box.querySelector('[data-rec-state]'),a=box.querySelector('audio');
  if(recording?.state==='recording'){recording.stop();return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){label.textContent='当前浏览器无法录音，可以直接口述后对照。';return}
  stopMic();window.OfficialVoice?.stop();const token=generation;
  try{
   button.disabled=true;label.textContent='等待麦克风…';
   const input=await navigator.mediaDevices.getUserMedia({audio:true});
   if(token!==generation||!box.isConnected){input.getTracks().forEach(t=>t.stop());return}
   stream=input;const rec=recording=new MediaRecorder(input),blobs=[];a.hidden=true;
   rec.ondataavailable=e=>{if(e.data.size)blobs.push(e.data)};
   rec.onstop=()=>{input.getTracks().forEach(t=>t.stop());if(token!==generation)return;
    if(blobs.length){objectURL=URL.createObjectURL(new Blob(blobs,{type:rec.mimeType}));a.src=objectURL;a.hidden=false;label.textContent='仅本次回听';button.textContent='重录'}
    else label.textContent='未录到声音，请重试。'
   };
   rec.start();button.textContent='停止';label.textContent='录音中';setTimeout(()=>{if(token===generation&&rec.state==='recording')rec.stop()},90000)
  }catch{stopMic();label.textContent='麦克风不可用，可以直接口述后对照。'}finally{button.disabled=false}
 }
 function dispatch(b){
  const a=b.dataset.study,v=b.dataset.value;
  if(a==='repeat'){
   const g=P.sections.get(v).block.groups[0];
   return navigateV8('learn/'+g.key+'/section')
  }
  if(a==='wrong'||a==='one')return practiceWrong(a==='wrong'?v:location.hash.split('/').slice(2).join('/'),a==='one'?v:'');
  if(!current)return;
  const {g,r,q}=current;
  if(a==='save'||a==='note'){
   const key=b.closest?.('[data-card-key]')?.dataset?.cardKey,t=key&&P.bank.get(key);
   const item=snapshot(t?{key,t,u:t.u,label:'学习卡',answer:t.u.ja,reason:P.explanation(t),prompt:'学习卡'}:q),id=item.id;
   if(a==='save'){addSaved({type:'exam',id,source:item.source,exam:item});b.textContent='已收藏';b.setAttribute('aria-pressed','true')}
   else{S.examItems??={};S.examItems[id]=item;save();openNotePanelV29(b,{book:book(),key:'exam:'+id,source:item.source,text:noteTextV9('exam',id)})}
   return
  }
  if(a==='record')return mic(b);
  if(a==='hint'){b.textContent=q.hint;b.disabled=true;return}
  if(r.done)return;
  if(a==='next-card'||a==='prev-card'){const range=roundRange(g,r);r.i=Math.max(range.from,Math.min(range.until-1,r.i+(a==='next-card'?1:-1)))}
  else if(a==='begin'&&r.phase==='learn'){const range=roundRange(g,r);if(r.i+1!==range.until&&!g.items[range.from]?.w)return;r.phase='quiz';r.i=range.offset}
  else if(a==='pick-word'||a==='undo'){
   if(a==='pick-word'&&!r.picks.includes(+v))r.picks.push(+v);else if(a==='undo')r.picks.splice(+v,1);
   save();redraw(true);return
  }else if(a==='reveal'){
   if(q.type==='speak'){
    const rec=$('[data-recorder]');if(recording?.state==='recording')recording.stop();
    const container=$('.path-question');window.OfficialVoice?.stop?.();r.reveal=true;save();container.innerHTML=solution(q,r);if(rec)container.querySelector('.path-tools').after(rec);window.OfficialVoice?.sync();return;
   }
   r.reveal=true
  }else if(a==='hit'||a==='miss'){check(r,q,r.draft,a==='hit');advance(g,r)}
  else if(a==='check'||a==='choose'||a==='skip'){
   if(a==='check'&&!ready(q,r))return;
   const val=a==='choose'?q.options[+v]:a==='skip'?'':q.type==='order'?r.picks.map(i=>q.chunks[i].text).join(''):r.draft;
   check(r,q,val);
   if(a==='choose'&&r.review?.hit&&counts(r)&&(q.t.kind==='word'||q.paired)){
    advance(g,r);
    if(!r.done&&r.phase==='quiz'&&r.i<r.initial){
     window.OfficialVoice?.stop?.();redraw(true);
     const sc=document.querySelector('.path-question');if(sc?.getBoundingClientRect&&sc.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'});
     return
    }
   }
  }else if(a==='next'&&r.review)advance(g,r);else return;
  save();
  if(r.done&&counts(r)){
   const next=following(g,r);
   if(next?.block===g.block)return navigateV8('learn/'+next.key+(r.replay?'/'+r.replay:''))
  }
  redraw()
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-study]');if(!b||b.disabled||!b.isConnected)return;
  if(current?.busy)return;
  if(current&&!['note','save','record','pick-word','undo','hint','reveal'].includes(b.dataset.study)){
   current.busy=true;const old=current;setTimeout(()=>{old.busy=false},800)
  }
  dispatch(b)
 });
 document.addEventListener('input',e=>{
  if(current&&e.target.matches('[data-answer]')){current.r.draft=e.target.value;const check=$('[data-study="check"]');if(check)check.disabled=!ready(current.q,current.r);save()}
 });
 document.addEventListener('keydown',e=>{
  if(!current||e.isComposing||e.keyCode===229||e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.target.closest('textarea,select,dialog,[role="dialog"],button,a'))return;
  if(e.key==='Enter'){
   const btn=$('[data-study="check"],[data-study="next-card"],[data-study="begin"].path-primary,[data-study="next"]');if(btn&&!btn.disabled){e.preventDefault();btn.click()}
  }else if(/^[1-4]$/.test(e.key)&&!e.target.matches('input'))$('[data-study="choose"][data-value="'+(Number(e.key)-1)+'"]')?.click()
 });
 document.addEventListener('change',e=>{
  const t=e.target,s=t.dataset.studySelect;
  if(s==='chapter'||s==='stage')navigateV8('learn'+(t.value?'/'+t.value:''));
  if(s==='topic')navigateV8('learn/'+$('[data-group-page]').dataset.groupPage+'/set/'+t.value)
 });
 window.addEventListener('pagehide',stopMic);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&recording?.state==='recording')recording.stop()});
 return {view,leave,notebook,exerciseGroup,start,resolve,check,advance,finish,run,questionBody,modelCard,solution,groupsPage,state,misses,overview};
})();
