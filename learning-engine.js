'use strict';
const choiceRubyV42={寒:'さむ',静:'しず',読:'よ',書:'か',行:'い',過:'す',終:'お',美味:'おい',貼:'は',降:'ふ',調:'しら',前:'まえ',間:'あいだ',帰:'かえ',励:'はげ',合:'あ',向:'む',代:'か',先立:'さきだ',対:'たい',応:'おう',抜:'ぬ',加:'くわ',引:'ひ',換:'か',否:'いな',思:'おも',反:'はん',伴:'ともな',最中:'さいちゅう',得:'え',比:'くら',沿:'そ',除:'のぞ',反面:'はんめん',結果:'けっか',上:'うえ',初:'はじ',決:'き',違:'ちが',通:'つう',忍:'しの',踏:'ふ',至:'いた',前提:'ぜんてい',皮切:'かわき',条件:'じょうけん'};
function optionNodesV42(text){
 const nodes=[];
 for(const m of text.matchAll(/[一-鿿々]+|[^一-鿿々]+/g)){
  const t=m[0],r=choiceRubyV42[t];if(!r){nodes.push({text:t});continue}
  const split={先立:['さき','だ'],前提:['ぜん','てい'],皮切:['かわ','き'],条件:['じょう','けん'],反面:['はん','めん'],結果:['けっ','か'],最中:['さい','ちゅう']}[t];
  if(split)nodes.push(...[...t].map((c,i)=>({text:c,reading:split[i]})));else nodes.push({text:t,reading:r})
 }
 return nodes
}
const learningExtrasV42=new WeakMap();
function applyCoursePathV42(data,ref,audio,book){
 if(learningExtrasV42.has(data))return;
 const ext=learnMaterialsV42[book];learningExtrasV42.set(data,ext);
 if(book==='intermediate'){
  const pos={'身の丈に合う':'常用表达','只今':'副词','随分':'副词','細かい':'い形容词','伝える':'动词'};
  for(const w of data.vocab){
   if(!w.pos)w.pos=pos[w.word]||'名词';
   if(w.id==='I14-W072')Object.assign(w,{word:'超～',ruby:[{text:'超',reading:'ちょう'},{text:'～'}],kana:'ちょう',romaji:'chou'})
  }
 }
 const year=ref.categories.find(c=>c.id==='numbers')?.entries.flatMap(e=>e.examples||[]).find(e=>e.id.endsWith('num-year-e0'));
 if(year){
  const date=[{text:'二',reading:'に'},{text:'千',reading:'せん'},{text:'四',reading:'よ'},{text:'年',reading:'ねん'},{text:'に'}];
  const subject=[{text:'私',reading:'わたし'},{text:'は'}];
  Object.assign(year.parts[0],{ruby:subject,kana:'わたしは',romaji:'watashi wa'});
  Object.assign(year.parts[1],{chunk:'二千四年に',ruby:date,kana:'にせんよねんに',romaji:'ni.sen yo.nen ni',role:'时间',note:'2004 年读作「にせんよねん」。年份的末位是 4 时，「四年」读「よねん」。'});
  Object.assign(year,{ja:'私は二千四年に生まれました。',kana:'わたしはにせんよねんにうまれました。',romaji:'Watashi wa / ni.sen yo.nen ni / umaremashita.',ruby:year.parts.flatMap(p=>p.ruby)});
 }
 const words=new Map(data.vocab.map(w=>[w.id,w]));
 for(const w of ext.add)if(!words.has(w.id)){const copy={...w};data.vocab.push(copy);words.set(w.id,copy)}
 for(const [id,ls] of Object.entries(ext.links)){
  const w=words.get(id);if(!w)continue;
  w.lessons=[...new Set([...(w.lessons||[]),...ls])].sort((a,b)=>a-b);w.lesson||=w.lessons[0];
 }
 for(const [id,meta] of Object.entries(ext.meta)){
  const w=words.get(id);if(!w)continue;w.studyOrigin=meta;if(meta.pos)w.pos=meta.pos;
 }
 // Normalize abbreviated labels only after the lesson and supplemental vocabulary have merged.
 if(typeof guideData44!=='undefined')for(const w of data.vocab){
  const label=guideData44.labels?.[w.id];
  if(label)w.pos=label
 }
 for(const l of data.lessons)l.vocabCount=data.vocab.filter(w=>w.lessons.includes(l.id)).length;
 for(const row of ext.forms){
  const w=words.get(row.wordId);w.studyForms=row.forms;
  for(const form of row.forms)form.zh='「'+w.studyOrigin.gloss+'」的'+form.label;
  const group=ref.conjugations.find(g=>g.id===(w.studyOrigin.kind==='い形容词'?'i-adjective':'verb'));
  if(!group.entries.some(e=>e.title===w.word))group.entries.push({title:w.word,titleRomaji:w.romaji,titleZh:w.studyOrigin.gloss,ruby:w.ruby,forms:[{id:'word:'+w.id,ja:w.word,kana:w.kana,zh:w.studyOrigin.gloss,ruby:w.ruby,romaji:w.romaji,label:'原形'},...row.forms]});
 }
 for(const [id,v] of Object.entries(ext.voices)){
  if(typeof v==='string'){audio.clips[id]=audio.clips[v];continue}
  const packaged=v[0].length===20&&/^[a-f0-9]+$/.test(v[0]);
  const url=packaged?'voice42:'+v[2]+'/'+v[0]:v[0],duration=v[1],file='s42-'+id,generated=packaged||!!v[2];
  audio.tracks[file]={url,duration,generated};
  audio.clips[id]={file,kind:id.startsWith('word:')?'word':'sentence',start:0,end:duration,generated,clipUrl:url,clipDuration:duration};
 }
 for(const w of ext.add)audio.byText[w.word.normalize('NFKC').replace(/[\s、。！？]/g,'')]??='word:'+w.id;
}
const Path42=(()=>{
 const aBook=()=>window.BOOK_ID,ref=()=>window.STUDY_REFERENCE,extra=()=>learningExtrasV42.get(D);
 const lessons=new Map(),byKey=new Map(),bank=new Map(),unitIndex=new Map(),more=[],course=[],sections=new Map();
 const lookup=(list,key)=>list.find(x=>x.id===key);
 const fnv=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 function random(seed){let n=fnv(seed);return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 const shuffled=(a,f)=>{const x=a.slice();for(let i=x.length-1;i>0;--i){let j=Math.floor(f()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const plain=x=>String(x||'').normalize('NFKC').replace(/[\s。、，,.!?！？」」「『』]/g,'');
 const normJa=x=>plain(x).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const short=(s,n=26)=>s.length>n?s.slice(0,n)+'…':s;
 const loc=(l,n)=>String(l)+'/'+n;
 const unit=(kind,u,opts={})=>({kind,u,...opts});
 function stage(lesson,num,name){
  const key=loc(lesson.id,num),s={key,lesson,num,name,groups:[],items:[],main:!!lesson.titleZh};
  byKey.set(key,s);lesson.stages.push(s);return s;
 }
 function add(s,name,rows,size=6,topic=''){
  if(!rows.length)return;
  const n=Math.ceil(rows.length/size),each=Math.ceil(rows.length/n);
  for(let i=0;i<rows.length;i+=each){
   const items=rows.slice(i,i+each),id=s.groups.length+1;
   const g={name,topic,id,part:1+i/each,parts:n,key:s.key+'/'+id,s,items};
   for(const [j,it] of items.entries()){it.key=g.key+'/'+j;it.group=g;bank.set(it.key,it)}
   s.groups.push(g);s.items.push(...items);
  }
 }
 function module(id,title){
  const l={id,title,stages:[]};lessons.set(id,l);more.push(l);return stage(l,1,title);
 }
 function word(w){return unit('word',{id:'word:'+w.id,ja:w.word,zh:w.studyOrigin?.gloss||w.meaning,kana:w.kana,ruby:w.ruby,romaji:w.romaji},{w})}
 function refGroup(s,c,g){
  const meta={g,cat:c};add(s,g.title,[...(g.forms||[]).map(u=>unit('table',u,meta)),...(g.examples||[]).map(u=>unit('ref',u,meta))],6,c.title)
 }
 function conjugation(base,row){
  return unit('form',row,{base:base.word,baseKana:base.kana,baseRuby:base.ruby,pos:base.studyOrigin?.kind||base.pos,zh:base.studyOrigin?.gloss||base.meaning});
 }
 function syntax(g,u){return unit('grammar',u,{g})}
 function speakPair(s,ex,tip){
  const l=s.lesson,n=s.num,early=aBook()==='beginner'&&l.id<5;
  const goals=early?['看中文，先读出这个词，注意每一拍。','看中文，试着说出对应的词。','听辨时长，自己读两遍。']:['把关键词放进一句话，先说给同学听。','留意词尾和助词，完整说一句。','先用自己的话复述，再跟读。','设想正在与对方交谈，说出这句话。','先说结论，再补充一个支持它的理由。'];
  const writing=early?['按中文提示，用平假名写出这个词。','用片假名写出读音。','写出词语，核对小写假名和音拍。']:['把今天的关键词用在一个短句里。','按提示写一句，检查接续和时态。','把这层意思写成一个完整句子。','把会话中的意思写成一句自然的日语。','用一到两句日语写下观点，标出依据或适用条件。'];
  return [unit('speak',ex,{instruction:goals[n-1],tip}),unit('write',ex,{instruction:writing[n-1],tip,kanaMode:early&&n<3?(n===1?'平假名':'片假名'):''})]
 }
 const greetings=[
  ['はい','老师点到你的名字，出声应答。','应答时把「あ」和「い」分成两拍。'],
  ['いいえ','对方问你是否也是新生。用一个词回答“不是”。','前两拍都是「い」，第三拍才是「え」。'],
  ['こんにちは','白天遇见同学，打声招呼。','结尾写「は」，说话时读 wa。'],
  ['おはようございます','早晨见到老师，礼貌地问好。','对同学可简短地说「おはよう」。'],
  ['こんばんは','晚上到朋友家，先问好。','「ん」各占一拍。结尾写「は」，读 wa。'],
  ['さようなら','学期结束，向老师道别。','「よう」读两拍，第二拍保持长音。'],
  ['どうぞ','把座位让给别人，请对方坐。','「ど」和「ぞ」都带浊点，「どう」读两拍。'],
  ['ありがとうございます','请老师帮了忙，礼貌地道谢。','「が」和「ざ」带浊点，注意「とう」的长音。'],
  ['どういたしまして','听到对方道谢，回答“不客气”。','先听完整的道谢，再接话。','ありがとうございます'],
  ['行ってきます','出门前，向家里人说一声。','小「っ」占一拍。'],
  ['行ってらっしゃい','家里人出门，回应对方。','两个小「っ」各占一拍，「しゃ」合为一拍。','行ってきます'],
  ['お帰りなさい','室友回来，听到招呼后回应。','「かえ」的两个元音都要发清楚。','ただいま']
 ];
 function everyday(i){
  const [ja,instruction,tip,before]=greetings[i],get=w=>word(D.vocab.find(v=>v.word===w)).u;
  const ex=get(ja),previous=before?get(before):null;
  return [unit('speak',ex,{tip,previous,instruction}),unit('write',ex,{tip,instruction:instruction+' 用平假名写下来。',kanaMode:'平假名'})]
 }
 const kana=()=>[...D.history.kana,...voiced,...yon];
 const ranges={1:[0,20],2:[20,38],3:[38,71],4:[71,107]};
 const earlyNames=[[],['元音与清音','假名与单词','音拍与问候'],['な行到や行','词例与听辨','字形与跟读'],['清音与浊音','浊音词例','半浊音与表达'],['拗音与直音','长短音与促音','音拍与语调']];
 const names={beginner:['语汇与读音','语法与活用','课文与会话'],intermediate:['语汇与搭配','语法与接续','课文与理解','会话与运用'],advanced:['语汇与语境','句式与辨析','课文与精读','讨论与应答','论证与写作']};
 let coverage44;

 // Keep the legacy bank intact so saved cards and old deep links still resolve.
 // Build the regular path by objective; a worksheet row is not a new objective.
 function condense(b){
  const beg=b==='beginner',stages=course.flatMap(l=>l.stages),raw=stages.flatMap(s=>s.items);
  const old=S.study42,credited=new Set(),origin=new Map(),targets=new Map(),hits=new Map(),lex=new Map(),vocab=new Map(),vread=new Set(),covered=new Set();
  const numberJa=digits=>{
   const n=Number(digits);if(n>9999||digits[0]==='0')return digits;
   const num='〇一二三四五六七八九',unit=['','十','百','千'];
   return [...digits].map((v,i)=>{const place=digits.length-i-1;return +v?(+v===1&&place?'':num[v])+unit[place]:''}).join('')
  };
  const spelling=t=>plain(t.u.ja).replace(/\d+/g,numberJa);
  const sound=v=>v.text+'|'+normJa(v.kana),wordID=t=>spelling(t)+'|'+normJa(t.u.kana),gramStage=l=>l.stages[beg&&l.id<5?2:1];
  const pick=(s,t,goal,rank=2)=>{
   if(targets.has(goal))return targets.get(goal);
   t.goal=goal;t.rank=rank;s.plan.push(t);targets.set(goal,t);return t
  };
  const attach=(t,u)=>{
   if(!t||!u||u.id===t.u.id)return;
   t.also??=[];if(!t.also.some(v=>v.id===u.id))t.also.push(u)
  };
  const by=(a,fn)=>{const m=new Map();for(const t of a){const k=fn(t);if(!m.has(k))m.set(k,[]);m.get(k).push(t)}return m};
  const distinctions=by(raw.filter(t=>t.w),wordID);
  const wordKey=t=>{
   const key=wordID(t),meanings=distinctions.get(key);
   const isSense=meanings.some(x=>x.w.id!==t.w.id&&x.w.pos!==t.w.pos&&plain(x.u.ja)===plain(t.u.ja)&&x.u.zh!==t.u.zh);
   return 'word|'+key+(isSense?'|'+t.w.pos:'')
  };
  const credit=k=>{if(!old?.mistakes||!(k in old.mistakes))credited.add(k)};
  for(const s of stages){
   s.plan=[];s.original=s.groups;s.groups=[];s.blocks=[];
   for(const g of s.original){
    const run=old?.runs?.[g.key];
    if(old?.wins?.[g.key])for(const t of g.items)credit(t.key);
    if(run?.queue){const end=run.phase==='learn'?(g.rounds?.[run.round]?.offset||0):run.i+Number(!!run.review?.hit);for(const k of run.queue.slice(0,end))credit(k)}
    for(const t of g.items)origin.set(t,g)
   }
  }
  for(const t of raw)if(t.w){
   const k=wordKey(t),group=t.group;
   if(credited.has(t.key))covered.add(k);
   if(group.topic!=='语汇')continue;
   const prev=vocab.get(k);
   if(prev&&prev.w.id!==t.w.id){
    if(!prev.means44)prev.means44=[];
    if(!prev.means44.some(v=>v.id===t.w.id))prev.means44.push(t.w);
    continue
   }
   if(!prev||t.w.lesson===group.s.lesson.id){if(prev?.means44)t.means44=prev.means44;vocab.set(k,t)}
  }
  for(const [id,t] of vocab){
   const s=t.group.s,spell=wordID(t);
   pick(s,t,id,1);
   for(const v of readings(t.u))vread.add(sound(v));
   if(!lex.has(spell))lex.set(spell,t);else t.senseOnly=true;
   hits.set(plain(t.u.ja),(hits.get(plain(t.u.ja))||0)+1);
  }
  for(const t of vocab.values())if(hits.get(plain(t.u.ja))>1)t.ambiguous=true;
  // The same case marker may perform quite different jobs.
  function role(t){
   const [at,p]=t.gap,ja=t.u.ja,left=ja.slice(0,at),right=ja.slice(at+p.length);
   let offset=0;const part=t.u.parts?.find(x=>{offset+=x.chunk.length;return at<offset});
   const tag=(part?.role||'')+' '+(part?.note||'');
   const kinds={
    'を':[/经过|离开|离开点|路径|移动路线|出发点/,/使役|使动/,/对象|宾语|客体/],
    'に':[/时间|时刻|日期/,/地点|存在场所/,/移动|方向|目的地|到达/,/对象|接受者|对方|受益/,/目的|为的是/,/结果|变化|变成/,/频率|比例|分配/,/被动|施事/],
    'で':[/手段|工具|材料|交通|方式|语言/,/原因|缘由/,/地点|场所/,/范围|之中/,/数量|合计|人数|合共/,/判断|连接/],
    'から':[/起点|来源|开始/,/原因|理由/,/先后|之后/],
    'と':[/引用|话语|内容|引语/,/共同|同伴|对方/,/并列|列举/,/条件|一旦/,/结果|变化/],
    'は':[/对比|对照|比较/,/时间/,/地点/],'が':[/转折|铺垫|逆接/,/对象|能力|好恶/,/主体|主语|新信息/],
    'の':[/名词化|代替|代词|省略/,/所属|归属|领属/,/修饰|限定/,/说明|解释/,/主语/],
    'か':[/选择|或者/,/不定|不确定/,/疑问|提问/],'も':[/强调|数量/,/否定|全面/,/添加|也|同类/],
    'まで':[/时间/,/地点/,/甚至/],'より':[/比较/,/起点/],'って':[/话题/,/引用/,/传闻/]
   };
   const shape=(p==='は'&&/[にでとへ]$/.test(left)?left.slice(-1)+'は':
    p==='と'&&/^(言|考|思|聞|呼)/.test(right)?'引语':p==='に'&&/(時|分|日|曜日|年|月)$/.test(left)?'时点':
    p==='の'&&/^で(す|は)/.test(right)?'说明':p==='が'&&/(です|ます|した)$/.test(left)?'接续':
    p==='から'&&/て$/.test(left)?'先后':'');
   return p+'|'+(shape||((kinds[p]||[]).findIndex(re=>re.test(tag))+1))
  }
  const usedGaps=new Set(),gapKey=(u,g)=>g&&plain(u.ja)+'|'+g[0]+'|'+g[1],partGoals=new Set();
  const allParts=raw.filter(t=>t.kind==='particle'&&t.group.topic==='逐句助词');
  const partByGap=new Map(allParts.map(t=>[gapKey(t.u,t.gap),role(t)]));
  const productions=new Set(),passages=new Set(),knownTitles=new Map(),normalizeTitle=x=>x.replace(/[～〜…・\s]/g,'');
  for(const s of stages){
   const l=s.lesson,rows=s.items.filter(t=>t.group.topic!=='综合');
   for(const t of rows){
    if(t.kind==='kana')pick(s,t,'kana|'+t.k.hira,1);
    if(t.kind==='phonetic')pick(s,t,'sound|'+t.c.prompt,1);
    if(t.kind==='curated'){
     pick(s,t,'applied|'+t.c.id,3);
     const gap=t.c.gap;if(gap)usedGaps.add(gapKey(t.u,[gap.start,t.u.ja.slice(gap.start,gap.end)]))
    }
    if(t.kind==='task'&&s.items.find(x=>x.group.id===2&&x.kind==='write')?.u.id!==t.u.id)pick(s,t,'task|'+t.u.id,6);
    if(t.group.id===2&&['speak','write'].includes(t.kind)){
     if(productions.has(t.kind+t.u.ja)){
      const alt=rows.find(x=>x.kind===t.kind&&!productions.has(t.kind+x.u.ja))||rows.find(x=>x.u.ja.length>6&&!productions.has(t.kind+x.u.ja));
      if(alt){t.u=alt.u;t.tip=alt.tip;t.previous=alt.previous}
     }
     productions.add(t.kind+t.u.ja);pick(s,t,t.kind+'|'+s.key,t.kind==='speak'?8:9)
    }
   }
   for(const [g,items] of by(rows.filter(t=>t.kind==='grammar'),t=>t.g)){
    const gap=t=>extra().gaps[t.u.id],t=items.find(t=>gap(t)&&!usedGaps.has(gapKey(t.u,gap(t))))||items[0];
    const k=gapKey(t.u,gap(t));let current=k&&targets.get('grammar|'+k);
    if(!current){
     current=pick(s,t,'grammar|'+(k||t.u.id),1);
     if(k){if(usedGaps.has(k))t.changeSkill=true;usedGaps.add(k);if(partByGap.has(k))partGoals.add(partByGap.get(k))}
    }else (current.points??=[]).push(g);
    knownTitles.set(normalizeTitle(g.title),current);
    for(const z of items)attach(current,z.u);
   }
   for(const [kind,items] of by(rows.filter(t=>['body','dialogue','extension'].includes(t.kind)),t=>t.kind)){
    // Consecutive lines remain in their original order, including stage directions.
    for(let at=0;at<items.length;){
     let end=at,chars=0;
     while(end<items.length&&end-at<6&&(end===at||chars+items[end].u.ja.length<=165)){chars+=items[end].u.ja.length;end++}
     const part=items.slice(at,end),fresh=t=>!passages.has(t.u.ja)&&!l.grammar.some(g=>g.examples.some(v=>v.ja===t.u.ja));
     const target=part.find(t=>t.u.ja.length>=7&&fresh(t)&&!/heading|stage|credit/.test(t.u.kind))||part.find(fresh)||part[0];
     if(!fresh(target))target.contextOnly=true;
     passages.add(target.u.ja);target.neighbors=part;
     target.passage44=part.map(t=>t.u);
     pick(s,target,'passage|'+part[0].u.id,1);at=end
    }
   }
  }
  for(const t of allParts){
   const roleKey=role(t),k=gapKey(t.u,t.gap);
   if(usedGaps.has(k)||partGoals.has(roleKey))continue;
   usedGaps.add(k);partGoals.add(roleKey);
   pick(t.group.s,t,'particle|'+roleKey,4)
  }
  const move=(s,t,goal,rank)=>{
   const copy={...t,key:s.key+'/x44/'+s.plan.length,group:null};
   if(targets.has(goal))return targets.get(goal);
   bank.set(copy.key,copy);return pick(s,copy,goal,rank)
  };
  // Group productive changes by ending and irregularity, not by every verb in a table.
  const labels={'否定':7,'过去肯定':7,'过去否定':13,'连接':8,'修饰动词':8,'ます形':9,'て形':11,'た形':12,'ない形':13,'ば形':14,'假定':14,'意向形':17};
  const formKey=t=>{
   const base=t.base,type=t.pos==='动词'?(D.vocab.find(w=>w.word===base&&w.studyForms)?.studyOrigin?.kind||t.pos):t.pos,label=t.u.label.replace('意向／推量形','意向形').replace('普通过去否定','过去否定');
   const cls=type.includes('五段')?(base==='行く'&&/て形|た形/.test(label)||base==='ある'&&/ない|否定/.test(label)?base:
     /て形|た形|ない形/.test(label)?base.at(-1):'五段'):type.includes('形容')&&base==='いい'?base:type;
   return cls+'|'+label
  };
  if(beg){
   for(const t of raw.filter(t=>t.kind==='form')){
    const early=t.pos.includes('形容')&&t.u.label==='过去否定';
    const lesson=t.group.topic==='老师讲义'?(early?7:labels[t.u.label]):t.group.s.lesson.id;
    if(!lesson)continue;
    const k='change|'+formKey(t);if(targets.has(k))continue;
    if(lesson===t.group.s.lesson.id)pick(t.group.s,t,k,2);
    else if(!raw.some(x=>x.kind==='form'&&x.group.s.lesson.id===lesson&&formKey(x)===formKey(t)))move(gramStage(course[lesson-1]),t,k,2)
   }
  }
  const toStage=(n,i=1)=>course[Math.min(n,course.length)-1].stages[i];
  const coveredExample=new Map(stages.flatMap(s=>s.plan.filter(t=>['grammar','body','dialogue','extension'].includes(t.kind)).map(t=>[t.u.ja+'|'+t.u.zh,t]))),refCovered=new Map(),numbers=new Map(lex);
  if(beg){
   const src=lessons.get('forms').stages[0].items;
   const where={'礼貌否定':10,'礼貌过去':10,'礼貌过去否定':10,'普通过去否定':13,'たら形':16,'命令形':17,'禁止':17,'意向／推量形':17,'礼貌意向':17,'可能形':27,'受身形':21,'使役形':24,'使役受身形':25};
   for(const t of src){
    const n=where[t.u.label];
    if(!n||t.pos!=='动词')continue;
    move(toStage(n),t,'change|'+formKey(t),2)
   }
  }
  function numKey(e,u){
   const id=e.id.slice(4),x=u.ja,k=u.kana;
   if(id==='cardinal')return x.length===1?x:x==='百'||x==='十一'||x==='二十'||x==='二十一'?x:'二十一';
   if(id==='variants'||id==='weekday'||id==='native'||id==='relative-time'||id==='month')return k;
   if(id==='hundred-thousand')return /[っびぜ]/.test(k)?k:x.endsWith('百')?'百':'千';
   if(id==='date'||id==='day-duration')return /^(?:一|二|三|四|五|六|七|八|九|十|十四|二十|二十四)日/.test(x)?k:'常规';
   if(/^(clock|hour-duration|ordinal|ranking|counter-|second)/.test(id)&&!id.endsWith('choice')){
    if(x.includes('何'))return '疑问';
    if(/^(?:一人|二人|二十歳|一歳|四人|[四七九]時|四年|四月|一日)/.test(x))return k;
    if(/っ/.test(k))return '促音'+k.slice(k.indexOf('っ')+1);
    if(/[ぼびばがぞぜぷぽぱ]/.test(k))return k.replace(/^(さん|よん|ご|なな|はち|きゅう|じゅう)/,'');
    return u.label||'规则'
   }
   if(id==='telephone'&&x.length===1)return /[〇零四七九]/.test(x)?x:'逐位';
   return u.label&&e.forms.filter(f=>f.label===u.label).length>5?u.label:x
  }
  for(const m of more)if(m.id.startsWith('ref-')){
   const cat=m.id.slice(4);
   const focus=beg||cat.startsWith('advanced-')||['academic-expression','reading-links','everyday-links','colloquial'].includes(cat);
   const shared=!focus;
   const all=by(m.stages[0].items,t=>t.g);let j=0;
   for(const [e,ts] of all){
    let n=beg?(refLessons[cat]?.[j]||Math.floor(j*21/all.size)+10):1+Math.floor(j*course.length/all.size);
    if(beg&&cat==='numbers'&&j>=20)n=j<22?6:7+Math.floor((j-22)*24/(all.size-22));
    j++;
    const target=knownTitles.get(normalizeTitle(e.title));
    const lesson=target?.group?.s.lesson.id||n;
    const s=toStage(lesson,cat==='academic-expression'?4:cat==='reading-links'?2:cat==='colloquial'&&!beg?3:1);
    const group=ts.filter(t=>t.kind==='table'),samples=ts.filter(t=>t.kind==='ref');
    if(!shared&&cat==='numbers'&&group.length){
     for(const [variant,list] of by(group,t=>numKey(e,t.u))){
      const row=list[0],same=numbers.get(wordID(row));
      const dest=same||move(s,row,'number|'+e.id+'|'+variant,5);
      numbers.set(wordID(row),dest);if(same)(same.related44??=[]).push(e);
      refCovered.set(e.id,dest);
      if(!same){dest.numeric=true;dest.ambiguous=e.forms.some(v=>v.ja===row.u.ja&&v.kana!==row.u.kana)}
      if(list.length>1&&!dest.variants44)dest.variants44=list.map(t=>t.u)
     }
    }else if(target){refCovered.set(e.id,target)}
    else if(samples.length||group.length){
     const pool=!shared&&group.length&&['particles','modality','aspect','clauses','giving-honorifics','discourse','adjectives','words'].includes(cat)?[...by(group,t=>t.u.label).values()].map(a=>a[0]):[samples[0]||group[0]];
     for(const row of pool){
      const id='use|'+e.id+'|'+(row.u.label||''),repeat=coveredExample.get(row.u.ja+'|'+row.u.zh)||numbers.get(wordID(row));
      const dest=repeat||move(s,row,id,5);refCovered.set(e.id,dest);
      if(repeat)(repeat.related44??=[]).push(e);coveredExample.set(row.u.ja+'|'+row.u.zh,dest)
     }
    }
   }
  }
  // Only new readings that aren't already checked by a word get a separate prompt.
  // Don't turn two adjacent, already known kanji words into a spurious third word.
  function composed(v){
   const a=v.text,k=normJa(v.kana),dp=Array.from({length:a.length+1},()=>new Set());dp[0].add(0);
   for(let i=0;i<a.length;i++)for(const p of dp[i])for(let j=i+1;j<=a.length;j++)
    for(let z=p+1;z<=k.length;z++)if(vread.has(a.slice(i,j)+'|'+k.slice(p,z)))dp[j].add(z);
   return dp[a.length].has(k.length)
  }
  const cross=new Map(),sampleRead=new Set();
  for(const s of stages)for(const t of s.plan){
   if(t.numeric)for(const v of readings(t.u))vread.add(sound(v));
   if(t.kind==='word'||t.k)continue;
   for(const u of [...(t.passage44||[t.u]),...(t.also||[]),...(t.units||[])])if(!cross.has(u.id))cross.set(u.id,{s,t,u})
  }
  const readings44=new Map();
  for(const {s,t,u} of cross.values()){
   for(const [i,v] of readings(u).entries()){
    const key=sound(v);if(vread.has(key)||sampleRead.has(key)||composed(v))continue;
    sampleRead.add(key);
    if(t.u===u&&t.kind!=='speak'&&t.kind!=='write'){
     (t.testRead??=[]).push(i);readings44.set(key,t.key+'~'+i);
    }else{
     const x=move(s,{u,kind:'reading44',readingIndex:i},'reading|'+key,7);readings44.set(key,x.key)
    }
   }
  }
  const readIDs=new Set(stages.flatMap(s=>s.plan.flatMap(t=>[...(t.passage44||[]),...(t.g?[t.u,...(t.also||[])]:[])].map(x=>x.id))));
  for(const s of stages){
   s.readIDs=readIDs;
   const rows=s.plan.sort((a,b)=>a.rank-b.rank),oldGroups=s.original;
   // Credits are frozen at migration. Replaying never loses the rest of a section.
   const active=rows.filter(t=>!credited.has(t.key)&&!covered.has(t.goal));
   const items=rows,done=new Set(rows.filter(t=>!active.includes(t)));
   const size=Math.ceil(items.length/Math.ceil(items.length/44));
   s.items=items;
   for(let at=0;at<items.length;at+=size){
    const batch=items.slice(at,at+size),no=s.groups.length+1,id='p'+no,key=s.key+'/'+id;
    const g={s,name:s.name,topic:s.name,key,id,part:no,step:no,offset:0,items:batch};
    g.block={title:s.name,no,groups:[g],count:rounds(g).length};
    for(const t of batch)t.group=g;
    s.groups.push(g);s.blocks.push(g.block);sections.set(key,g);
    if(old&&batch.every(t=>done.has(t)))old.wins[key]||=1;
    if(old&&!old.wins[key]&&batch.some(t=>done.has(t))){
     g.fullItems=batch;g.fullRounds=g.rounds;g.items=batch.filter(t=>!done.has(t));delete g.rounds;g.block.count=rounds(g).length
    }
   }
   for(const group of oldGroups){
    const rep=group.items.find(t=>t.group?.s===s&&s.groups.includes(t.group));
    for(const t of group.items)if(!t.goal)t.nearest44=rep?.group||s.groups[0];
    sections.set(group.key,rep?.group||s.groups[0]);
   }
  }
  if(old){
   const legacy=old.resume43||old.last,group=sections.get(legacy);
   if(group&&group.key!==legacy&&!old.wins[group.key])old.resume43=group.key
  }
  return {targets,lex,vocab,readings:readings44,refCovered,partGoals,credited,covered}
 }

 function init(){
  if(course.length)return;
  const b=aBook(),ext=extra(),beg=b==='beginner',adv=b==='advanced',R=ref(),curated=window.STUDY_EXAM_CURATED[b];
  const priority=(w,id)=>w.studyOrigin?.sup?.[id]?1:w.lesson===id&&/^[LIA]\d+[-]/.test(w.id)?0:w.lesson===id?2:3;
  const primary=(u)=>u.ja.length>5&&u.ja.length<65&&!!u.zh;
  const allRead=D.readings.flatMap(r=>r.sections.flatMap(s=>s.entries));
  for(const u of [...allRead,...D.lessons.flatMap(l=>l.grammar.flatMap(g=>g.examples)),...D.lab.flatMap(l=>l.patterns.flatMap(g=>g.examples)),...ext.practice])unitIndex.set(u.id,u);
  for(const l0 of D.lessons){
   const l={...l0,stages:[]},id=l.id,early=beg&&id<=4;
   lessons.set(String(id),l);course.push(l);
   const sts=(early?earlyNames[id]:names[b]).map((v,i)=>stage(l,i+1,v));
   const [first,second,third]=sts,wordsStage=early?second:first,grammar=early?third:second;
   const readings=D.readings.find(r=>r.lesson===id)?.sections||[];
   const body=readings.find(v=>v.type==='body')?.entries||[],dialogue=readings.find(v=>v.type==='dialogue')?.entries||[];
   const ws=D.vocab.filter(w=>lessonHasWordV8(w,id)).sort((a,c)=>priority(a,id)-priority(c,id)),work=ext.practice[id-1];
   const ka=early?kana().slice(...ranges[id]):[],kw=k=>unit('kana',{ja:k.hira+'　'+k.kata,id:'kana:'+k.hira,kana:k.hira,romaji:kanaRomanV10(k.hira)||k.romaji,zh:kanaMeaningV10(k)},{k});
   const points=l.grammar.flatMap(g=>g.examples.map(u=>syntax(g,u)));
   const coreWords=ws.filter(w=>w.word.length>1&&!/语法词例|助词|后缀/.test(w.pos));
   const best=ws.filter(w=>w.studyOrigin?.copy?.some(x=>x[0]===id));
   const gitems=l.grammar.map(g=>syntax(g,g.examples.find(u=>ext.gaps[u.id])||g.examples[0]));
   const curatedItems=curated.filter(c=>c.lesson===id).map(c=>unit('curated',unitIndex.get(c.unitIds[0]),{c,units:c.unitIds.map(k=>unitIndex.get(k)).filter(Boolean)}));
   const gramQ=curatedItems.filter(t=>t.c.section==='grammar'),readQ=curatedItems.filter(t=>t.c.section==='reading');
   const bodyCards=body.map(u=>unit('body',u)),dialogCards=dialogue.map(u=>unit('dialogue',u)),particles=[...points,...bodyCards,...dialogCards].flatMap(it=>(ext.particles[it.u.id]||[]).map(gap=>unit('particle',it.u,{gap})));
   const pick=(rows,count)=>rows.filter((_,i)=>i<count).map(it=>({...it}));
   const ga=points.filter(it=>primary(it.u)),speechRows=dialogue.filter(primary),readRows=body.filter(primary);
   const representative=[speechRows[0]||readRows[0]||work,ga[0]?.u||work,readRows[0]||work,speechRows[2]||speechRows.at(-1)||work,work];
   const opening=beg&&early?[best[0]&&word(best[0]).u,best.find(w=>/^[ァ-ヶー]+$/.test(w.word))&&word(best.find(w=>/^[ァ-ヶー]+$/.test(w.word))).u,work]:representative;
   for(const s of sts){
    s.ordinal=(id-1)*sts.length+s.num;
    const i=s.num-1;
    const example=early?(opening[i]||work):i===sts.length-1?work:opening[i];
    const tips=example===work?work.tip:i===1&&!early?ga[0]?.g.explanation:'';
    const oral=early?everyday(s.ordinal-1):speakPair(s,example,tips);
    const sample=early?[ka.slice(0,5).map(kw),pick((best.length?best:coreWords).map(word),5),pick(gitems,5)][i]:
     [pick(coreWords.map(word),5),[...pick(gramQ,1),...pick(gitems,3),...pick(particles,1)],
      [...pick(bodyCards.filter(t=>primary(t.u)),beg?2:3),...pick(readQ,1),...pick(beg?dialogCards:particles,beg?2:1)],
      [...pick(dialogCards,4),...pick(particles.slice(1),1)],
      [unit('task',work),...pick(gitems.slice(-2),2),...pick(readQ,1),...pick(bodyCards.slice(-1),1)]][i];
    if(!early&&i===sts.length-1&&!adv)sample.push(unit('task',work));
    if(!early&&i===0&&l.id>=5&&beg){
     const candidate=coreWords.find(w=>w.examGapsV35?.some(([id,start,end])=>unitIndex.get(id)?.ja.slice(start,end)===w.word));
     if(candidate)sample[2]=word(candidate)
    }
    if(i===1&&!early&&beg){
     const labels={5:'礼貌过去否定',7:'普通过去否定',8:'普通否定',9:'ます形',10:'礼貌过去否定',11:'て形',12:'た形',13:'ない形',14:'ば形',17:'意向／推量形',21:'受身形',24:'使役形',25:'使役受身形',27:'可能形'};
     const key=labels[l.id],cat=l.id===5?'noun':l.id===7?'i-adjective':l.id===8?'na-adjective':'verb';
     const group=lookup(R.conjugations,cat),e=group.entries.find(x=>x.title===({11:'行く',13:'ある',10:'読む',14:'書く',9:'話す',17:'買う'})[l.id])||group.entries[0];
     const form=e.forms.find(f=>f.label===key);
     if(form)sample.push(conjugation({word:e.title,ruby:e.ruby,pos:group.title,meaning:e.titleZh||e.forms[0].zh},form));
    }
    add(s,'综合运用',[...sample,...oral],10,'综合');
    add(s,'口语与写作',oral.map(it=>({...it})),2,'表达');
    if(early)add(s,'音拍与书写',speakPair(s,example,tips),2,'发音');
   }
   if(early){
    const units=ka.map(kw);
    const mono=ka.filter(k=>k.hira.length===1);
    if(mono.length)add(first,'听写平假名',mono.map(k=>({...kw(k),kind:'kana-write'})),5,'听写');
    for(let i=0;i<units.length;){
     let len=id===4?6:id===3&&i===5?3:5;
     if(id===2&&i===15)len=3;
     const row=units.slice(i,i+len);add(first,row[0].k.hira+' ～ '+row.at(-1).k.hira,row,6,'假名');i+=len;
    }
    add(third,'读音与书写',phonetic(id,ka,work),6,'发音');
   }
   const assigned=new Set();
   function wordsFor(name,test){
    const sub=ws.filter(w=>!assigned.has(w.id)&&test(w));sub.forEach(w=>assigned.add(w.id));add(wordsStage,name,sub.map(word),7,'语汇')
   }
   wordsFor('课后补充',w=>w.studyOrigin?.sup?.[id]==='课后补充');
   wordsFor('字帖词例',w=>w.studyOrigin?.copy?.some(x=>x[0]===id));
   wordsFor('课堂与题干',w=>!!w.studyOrigin?.sup?.[id]);
   wordsFor('本课新词',w=>w.lesson===id&&/^[LIA]\d+[-]/.test(w.id));
   wordsFor('助词与功能词',w=>/助词|助动词|接续|后缀|接头|接尾/.test(w.pos));
   wordsFor('日常表达',w=>/常用|寒暄|惯用|表达|词组|短语/.test(w.pos));
   wordsFor('动词',w=>/动词|動詞|[自他][一五サカ]/.test(w.pos));
   wordsFor('形容词与副词',w=>/形|副/.test(w.pos));
   wordsFor('数字与计量',w=>/数|量词|计数/.test(w.pos));
   wordsFor('课内与延伸语汇',()=>true);
   add(grammar,'本课要点',points,5,'语法');
   add(grammar,'辨析与接续',gramQ,5,'语法');
   if(beg)for(const mod of D.lab.filter(m=>m.lesson===id))add(grammar,mod.title,mod.patterns.flatMap(g=>g.examples.map(u=>syntax(g,u))),5,'句式');
   if(!early)for(const sec of readings){
    const s=sec.type==='body'?third:sec.type==='dialogue'?(beg?third:sts[3]):sts.at(-1);
    add(s,sec.title||'课文',sec.entries.map(u=>unit(sec.type,u)),5,'精读');
   }
   add(third,'段落理解',readQ,3,'精读');
   add(sts.at(-1),work.topic,[unit('task',work)],1,'表达');
   if(!early){
    const marked=new Set();
    const partRows=particles.filter(p=>{const id=p.u.id+'-'+p.gap[0];if(marked.has(id))return false;marked.add(id);return true});
    const unique=[],seen=new Set();
    for(const it of partRows)if(!seen.has(it.gap[1])){seen.add(it.gap[1]);unique.push({...it})}
    add(grammar,'助词填空',unique,6,'助词');
    for(const [name,test] of [['は・が・も',/^(は|が|も)$/],['に・で・へ・を',/^(に|で|へ|を)$/],['の・と・や',/^(の|と|や)$/],['接续与语气',null]]){
     const sel=partRows.filter(it=>test?test.test(it.gap[1]):!/^([はがもにでへをのとや])$/.test(it.gap[1]));
     add(grammar,name,sel,7,'逐句助词');
    }
    const phrases=dialogue.map((u,i)=>unit('speak',u,{instruction:'按会话中的语气说出这一句，再听示范。',previous:i?dialogue[i-1]:null}));
    const turns=dialogue.flatMap((u,i)=>i&&dialogue[i-1].speaker!==u.speaker?[unit('speak',u,{previous:dialogue[i-1],instruction:'先听对方说话，再按中文提示用日语回应。'})]:[]);
    add(sts[beg?2:3],'听问作答',turns,4,'口语');
    add(sts[beg?2:3],'情境应答',phrases,4,'口语');
    const written=body.filter(primary).map(u=>unit('write',u,{instruction:'根据中文写出这句话。核对助词、时态和语尾。'}));
    add(sts.at(-1),adv?'复述与论证':'短句写作',written,4,'写作');
   }
   if(beg&&!early){
    for(const [category,map] of Object.entries(refLessons)){
     const cat=lookup(R.categories,category);map.forEach((n,i)=>{if(n===id&&cat.entries[i])refGroup(grammar,cat,cat.entries[i])});
    }
    const allTeacher=D.vocab.filter(w=>w.studyForms);
    const labels=({7:['否定','过去肯定','过去否定'],8:['连接','修饰动词'],9:['ます形'],10:['ます形'],11:['て形','た形'],13:['ない形','过去否定'],14:['ば形','假定'],17:['意向形']})[id]||[];
    for(const name of labels){
     const rows=allTeacher.filter(w=>(id<=8||name==='假定')===w.studyOrigin.kind.includes('形容')).flatMap(w=>w.studyForms.filter(f=>f.label===name).map(f=>conjugation(w,f)));
     add(grammar,(id<=8||name==='假定'?'い形容词 · ':'动词 · ')+name,rows,7,'老师讲义');
    }
    const linked=ws.filter(w=>w.studyForms&&w.lesson===id).flatMap(w=>w.studyForms.map(f=>conjugation(w,f)));
    add(grammar,'本课词形变化',linked,7,'老师讲义');
   }
  }
  if(beg){
   const teachers=D.vocab.filter(w=>w.studyOrigin?.teacher).sort((a,b)=>a.studyOrigin.order-b.studyOrigin.order);
   for(const [id,name,title] of [['verbs','動詞若干','动词讲义'],['adjectives','形容詞','形容词讲义']]){
    const s=module(id,title),ws=teachers.filter(w=>w.studyOrigin.teacher===name);
    add(s,'原词与词义',ws.map(word),7,'原词');
    const byType=new Map();
    for(const w of ws)for(const f of w.studyForms||[]){
     const k=f.label;
     if(!byType.has(k))byType.set(k,[]);byType.get(k).push(conjugation(w,f));
    }
    for(const [label,rows] of byType)add(s,label,rows,7,'活用');
   }
   const copy=module('copy','字帖与寒暄');
   for(const l of course.slice(0,5))add(copy,l.id===5?'日常寒暄':'第'+l.id+'课词例',D.vocab.filter(w=>w.studyOrigin?.copy?.some(x=>x[0]===l.id)).map(word),6,'字帖');
  }
  const forms=module('forms','活用与肯否');
  for(const c of R.conjugations)for(const e of c.entries)if(e.forms[0]?.id.startsWith('CONJ-')){
   const w={word:e.title,ruby:e.ruby,kana:e.forms[0].kana,pos:c.title,meaning:e.titleZh||e.forms[0].zh};
   add(forms,e.title,e.forms.map(f=>conjugation(w,f)),6,c.title)
  }
  for(const c of R.categories){
   if(c.id==='course-grammar')continue;
   const s=module('ref-'+c.id,c.title);for(const e of c.entries)refGroup(s,c,e);
  }
  const supplement=module('supplement','补充语汇');
  const extraWords=D.vocab.filter(w=>!w.lessons.length);
  for(const pos of new Set(extraWords.map(w=>w.pos)))add(supplement,pos,extraWords.filter(w=>w.pos===pos).map(word),7,'语汇');
  for(const s of byKey.values())arrange(s);
  coverage44=condense(b);
 }
 // Stable IDs link to existing notes, missed questions and saved attempts.
 // Order lessons independently of those IDs. The mixed review comes last.
 function arrange(s){
  function order(g){
   if(g.topic==='语汇')return ({'本课新词':1,'字帖词例':2,'课堂与题干':4,'课后补充':6,'课内与延伸语汇':5})[g.name]||3;
   return ({'假名':1,'听写':2,'语法':1,'句式':2,'精读':1,'发音':3,'老师讲义':5,'助词':6,'逐句助词':7,'口语':8,'写作':9,'表达':10,'综合':12})[g.topic]||4;
  }
  if(s.main)s.groups.sort((a,b)=>order(a)-order(b)||a.id-b.id);
  s.blocks=[];
  for(const [i,g] of s.groups.entries()){
   g.step=i+1;sections.set(g.key,g);
   // Keep related drills together without turning a long vocabulary list or
   // number table into a second catalogue. One block is one checkpoint.
   const title=s.main&&['数词与计数','老师讲义','假名'].includes(g.topic)?g.topic:g.name;
   let block=s.blocks.at(-1);
   if(!block||block.title!==title||block.count+rounds(g).length>6){
    block={title,no:s.blocks.length+1,groups:[],count:0};
    s.blocks.push(block);
   }
   g.block=block;g.offset=block.count;
   block.groups.push(g);
   block.count+=rounds(g).length;
  }
 }
 const refLessons={
  'structure':[5,9,5,6,5,17,9,5],'words':[5,19,5,5,6,5,8,8,6,6,8,8],
  'adjectives':[7,8,7,8,7,7,8],'verb-forms':[9,10,13,11,11,14,17,17,27,21,24,25,9,19,11,19,9,28],
  'aspect':[11,23,25,21,21,20,21,18,12],'particles':[6,8,6,9,10,10,5,6,18,30,8,12],
  'numbers':[5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5,6,6,6,6,6,9,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6]
 };
 function phonetic(id,ka,work){
  const rows=[[],[['あおい有几拍？','三拍','一拍','两拍','四拍','三个假名各占一拍。'],['哪一项是「さ」行？','さしすせそ','たちつてと','かきくけこ','あいうえお','第二个音写作「し」，读 shi。']],
   [['「ふ」在五十音表中的位置是？','は行う段','は行お段','ま行う段','や行う段','は、ひ、ふ、へ、ほ 依次对应五个元音。'],['「ふゆ」有几拍？','两拍','一拍','三拍','四拍','这里的「ゆ」单独占一拍。']],
   [['「は」加半浊点后写成什么？','ぱ','ば','ぷ','は','圆圈是半浊点，两点才是浊点。'],['「鼻血」的末尾怎么写？','ぢ','じ','ち','し','血读「ち」，在这个复合词中浊化为「ぢ」。']],
   [['「きって」有几拍？','三拍','两拍','一拍','四拍','小「っ」占一拍，先停顿再发「て」。'],['「きょう」有几拍？','两拍','一拍','三拍','四拍','「きょ」合占一拍，「う」延长一拍。'],['「きゃ」和「きや」哪一个是拗音？','きゃ','きや','两者都是','都不是','拗音使用小「ゃ」，「きゃ」只占一拍。'],['「しんぶん」有几拍？','四拍','两拍','三拍','五拍','し・ん・ぶ・ん，两个拨音都各占一拍。']]];
  const focus=[[],['青い','さ'],['ふ','冬'],['ぱ','鼻血'],['切手','今日','きゃ','新聞']][id];
  return rows[id].map(([prompt,answer,b,c,d,explanation],i)=>{
   const k=ka.find(x=>x.hira===focus[i]),w=D.vocab.find(v=>v.word===focus[i]&&(v.word!=='今日'||v.kana==='きょう'));
   const u=w?word(w).u:k?{ja:k.hira+'　'+k.kata,id:'kana:'+k.hira,kana:k.hira,romaji:kanaRomanV10(k.hira)||k.romaji,zh:kanaMeaningV10(k)}:work;
   return unit('phonetic',u,{c:{prompt,answer,options:[answer,b,c,d],explanation}})
  })
 }
 // Read each contiguous kanji spelling as a unit. Keep okurigana in sight.
 const kanji=/[一-鿿々〇]/;
 function readings(u){
  const runs=[];let p=0,prev=null;
  for(const n of u.ruby||[]){
   const z=p+n.text.length;
   if(kanji.test(n.text)&&n.reading&&/^[ぁ-ゖァ-ヶー]+$/.test(n.reading)){
    if(prev&&prev.z===p){prev.z=z;prev.text+=n.text;prev.kana+=n.reading}
    else{prev={i:p,z,text:n.text,kana:n.reading};runs.push(prev)}
   }
   p=z;
  }
  return runs;
 }
 function queue(items,readingOnly=false){
  const list=[],seen=new Set();
  for(const t of items){
   if(!readingOnly)list.push(t.key);
   for(const [i,v] of readings(t.u).entries()){
    if(!readingOnly&&(!t.goal||!t.testRead?.includes(i)))continue;
    const k=v.text+' '+v.kana;if(seen.has(k))continue;seen.add(k);list.push(t.key+'~'+i);
   }
  }
  return list
 }
 // A round can finish only after its selected readings are checked.
 function rounds(g){
  if(g.rounds)return g.rounds;
  const result=[],keys=queue(g.items),starts=keys.reduce((a,k,i)=>{if(!k.includes('~'))a.push(i);return a},[]);
  starts.push(keys.length);
  for(let from=0;from<g.items.length;){
   let until=from+1;
   while(until<g.items.length&&starts[until+1]-starts[from]<=(g.items[from].w?8:6)&&!!g.items[from].w===!!g.items[until].w)until++;
   result.push({from,until,offset:starts[from],end:starts[until]});
   from=until;
  }
  return g.rounds=result;
 }
 function explanation(t){
  if(t.kind==='form')return Guide44.text(t.u);
  if(t.kind==='kana')return t.k.shapeNote||t.u.zh;
  if(t.kind==='word')return t.w.studyOrigin?.kind||t.w.pos;
  return t.c?.explanation||t.g?.explanation||t.g?.summary||t.tip||t.u.tip||t.u.note||'';
 }
 function choices(t,field,f,exclude=[]){
  const u=t.u,base=u[field],pool=t.kind==='word'?D.vocab:t.kind==='kana'?kana():[];
  const options=[base],strip=s=>String(s||'').split(/[、；，,（。]/)[0].trim()||String(s||'');
  const near=s=>options.some(v=>plain(v)===plain(s)||field==='zh'&&(strip(s).includes(strip(v))||strip(v).includes(strip(s))));
  const append=v=>{if(!v||options.length>=4||exclude.includes(v)||near(v)||v.length>92)return;options.push(v)};
  const related=t.group.s.items;
  for(const arr of [related,pool]){
   for(let j=0;arr.length&&j<65&&options.length<4;j++){
    const alt=arr[Math.floor(f()*arr.length)];const v=alt.u||{ja:alt.word,zh:alt.meaning,kana:alt.kana};
    if(v.ja===u.ja||v.kana===u.kana||v.zh===u.zh||!v.ja||!v.zh)continue;
    append(v[field])
   }
  }
  if(options.length<4){
   const alt=field==='zh'?D.vocab:[];for(let j=0;j<18&&options.length<4;j++)append(alt[Math.floor(f()*alt.length)]?.meaning)
  }
  return shuffled(options,f);
 }
 function partKind(g){return /^(?:は|が|を|へ|に|で|と|の|か|も|だけ|や|まで|より|でも|ほど|こそ|さえ|しか|ばかり|よ|ね|ずつ|から)$/.test(g)}
 function chunkQ(u,q,f){
  let chunks=(u.parts||[]).filter(p=>p.chunk&&plain(p.chunk)).map(p=>({text:p.chunk,ruby:p.ruby}));
  if(chunks.length<2||plain(chunks.map(p=>p.text).join(''))!==plain(u.ja))return null;
  while(chunks.length>8){let i=0;while(i+1<chunks.length-1&&chunks[i].text.length+chunks[i+1].text.length>chunks[i+1].text.length+chunks[i+2].text.length)i++;
   const a=chunks[i],b=chunks[i+1];chunks.splice(i,2,{text:a.text+b.text,ruby:[...(a.ruby||[{text:a.text}]),...(b.ruby||[{text:b.text}])]})}
  const order=shuffled(chunks,f);if(order.map(x=>x.text).join('')===u.ja)order.unshift(order.pop());
  if(plain(order.map(x=>x.text).join(''))===plain(u.ja))return null;
  return {...q,type:'order',label:'排列语序',prompt:'按原句顺序点选词块',cue:u.zh,chunks:order,answer:u.ja,reason:q.reason||u.parts.map(p=>p.role).filter(Boolean).join(' → ')};
 }
 function gapQ(q,u,[start,answer],label,tip='',useKana=false){
  const text=useKana?u.kana:u.ja;const end=start+answer.length;
  const accepted=[answer];let i=0,reading='',valid=true;
  if(!useKana)for(const n of u.ruby||[]){
   const z=i+n.text.length;if(z>start&&i<end){
    if(n.reading&&(i<start||z>end))valid=false;
    reading+=n.reading||n.text.slice(Math.max(0,start-i),Math.min(n.text.length,end-i))
   }i=z
  }
  if(reading&&valid&&kanji.test(answer))accepted.push(reading);
  let cursor=0;const matchPart=(u.parts||[]).find(p=>{const a=cursor;cursor+=p.chunk.length;return start>=a&&start<cursor&&p.note});
  const notes={'は':'「は」提出话题或形成对比。作助词时读 wa。','へ':'「へ」指示方向，作助词时读 e。','を':'「を」常标记动作的对象，也能表示经过、离开的场所。','に':'「に」可标出时间、归着点、存在地点或动作对象。','で':'「で」可提示动作地点、手段、范围或原因。','が':'「が」可以标出主语，也可接在谓语后连接分句。','と':'「と」可以引出同伴、引用的内容或假设条件。','の':'「の」可连接修饰语和名词，也可把小句名词化。','も':'「も」加入同类事物，或强调数量。','や':'「や」举出若干例子，暗示还有其他同类事物。','か':'「か」常用于提问、选择或表示不确定。'};
  return {...q,type:'gap',start,end,answer,accepted,label,cue:u.zh,prompt:'按原句补全空格',useKana,reason:tip||q.reason||[matchPart?.note,notes[answer]].filter(Boolean).join(' '),text};
 }
 function question(key,seed=0){
  const [path,suffix]=key.split('~'),t=bank.get(path);if(!t)return;const ri=suffix??t.readingIndex;
  const u=t.u,f=random(key+'|'+seed),reason=explanation(t),q={key,t,u,reason},canHear=!!window.OfficialVoice?.clip(u.id)?.clipUrl,alt=(+path.split('/').at(-1)+seed)%5;
  if(ri!=null){
   const v=readings(u)[+ri];if(!v)return;
   return {...q,type:'reading',label:'汉字读音',prompt:'写出画线部分的假名',cue:u.zh,start:v.i,end:v.z,answer:v.kana,reading:v,reason:'「'+v.text+'」在这里读作「'+v.kana+'」。'};
  }
  if(t.kind==='speak'||t.kind==='write'){
   const oral=t.kind==='speak',answer=t.kanaMode?(t.kanaMode==='平假名'?normJa(u.kana):normJa(u.kana).replace(/[ぁ-ゖ]/g,v=>String.fromCharCode(v.charCodeAt(0)+96))):u.ja;
   return {...q,type:oral?'speak':'write',prompt:t.instruction,label:oral?'口语表达':'写作练习',cue:u.zh,answer,self:true}
  }
  if(t.c){
   const c=t.c;
   return {...q,type:'choice',label:t.kind==='phonetic'?'语音辨析':c.section==='reading'?'阅读理解':'句型辨析',prompt:c.prompt,passage:t.units,gap:c.gap,options:shuffled(c.options,f),answer:c.answer,japanese:c.section==='grammar'};
  }
  if(t.kind==='kana-write'){
   const ambiguous={'じ':['じ','ぢ'],'ぢ':['ぢ','じ'],'ず':['ず','づ'],'づ':['づ','ず'],'お':['お','を'],'を':['を','お']};
   return {...q,type:'dictate',label:'假名听写',listen:true,prompt:'写出听到的平假名',answer:t.k.hira,accepted:ambiguous[t.k.hira]||[t.k.hira]}
  }
  if(t.kind==='kana'&&t.goal&&canHear&&t.k.hira.length===1&&alt===4&&!/[じぢずづおを]/.test(t.k.hira)){
   return {...q,type:'dictate',label:'假名听写',listen:true,prompt:'写出听到的平假名',answer:t.k.hira,accepted:[t.k.hira]}
  }
  if(t.kind==='kana'){
   const k=t.k,listen=canHear&&alt%2===0,toKata=alt!==3,field=toKata?'kata':'hira';
   const options=[k[field],...shuffled(kana().filter(x=>x.hira!==k.hira&&kanaRomanV10(x.hira)!==kanaRomanV10(k.hira)&&!(['お','を'].includes(k.hira)&&['お','を'].includes(x.hira))&&x.hira.length===k.hira.length),f).slice(0,3).map(x=>x[field])];
   return {...q,type:'choice',label:listen?'假名听辨':'假名配对',prompt:(listen?'听音，':'')+'选择对应的'+(toKata?'片假名':'平假名'),listen,show:listen?'':toKata?k.hira:k.kata,options:shuffled(options,f),answer:k[field],japanese:true};
  }
  if(t.kind==='form'){
   const stem=t.pos.includes('形容')||t.pos==='名词谓语',free=t.u.label==='名词修饰';
   return {...q,type:'form',prompt:'写出「'+u.label+'」'+(free?'，修饰「'+u.ja.slice(t.base.length+Number(!t.pos.includes('い形容')))+'」':''),label:!stem&&['て形','た形'].includes(u.label)?'音便与活用':/否定|ない形|肯定/.test(u.label)?'时态与肯否':'词形变化',base:t.base,baseRuby:t.baseRuby,cue:t.zh,answer:u.ja,accepted:[u.ja,u.kana],reason}
  }
  if((t.kind==='word'&&t.goal&&kanji.test(u.ja)&&!t.senseOnly) || t.numeric){
   const display=v=>v.kana+'　'+v.zh,answer=display(u),options=[answer];
   const altReadings=t.ambiguous?new Set(D.vocab.filter(w=>w.word===u.ja).map(w=>normJa(w.kana))):null;
   const source=t.numeric?t.g.forms:t.group.s.items.filter(x=>x.w).map(x=>x.u);
   const match=(a,b)=>a.split(/[；，。、,（]/)[0]===b.split(/[；，。、,（]/)[0];
   for(const pool of [source,D.vocab])for(let n=0;n<60&&options.length<4;n++){
    const o=pool[Math.floor(f()*pool.length)];if(!o)continue;
    const v=o.word?{ja:o.word,kana:o.kana,zh:o.meaning}:o;
    if(!v.kana||!v.zh||v.ja===u.ja||v.kana===u.kana||t.ambiguous&&altReadings.has(normJa(v.kana))||match(v.zh,u.zh)||options.includes(display(v))||v.zh.length>75)continue;
    options.push(display(v))
   }
   const hint=t.numeric?t.g.title.split('：')[0]:t.ambiguous?t.w.pos:'';
   // Include a competing reading and a competing definition so the two parts
   // of a word cannot be passed routinely by reading just one column.
   if(options.length===4&&kanji.test(u.ja)){
    const candidates=options.slice(1).map(v=>v.split('　'));
    const other=candidates.find(([k,z])=>k!==u.kana&&z!==u.zh&&!match(z,u.zh));
    if(other){
     const [k,z]=other;
     options.splice(1,3,k+'　'+u.zh,u.kana+'　'+z,k+'　'+z)
    }
   }
   return {...q,type:'choice',label:'读音与词义',prompt:'选出读音和意思',show:u.ja,hideReading:true,cue:hint,paired:true,options:shuffled(options,f),answer}
  }
  if(t.senseOnly)return {...q,type:'choice',label:'一词多义',prompt:'在这里表示什么意思？',show:u.ja,cue:t.w.pos,options:choices(t,'zh',f),answer:u.zh};
  if(t.kind==='word'){
   const w=t.w,raw=w.examGapsV35?.map(([id,i,j])=>[unitIndex.get(id),i,j]).filter(([e,i,z])=>e&&i>=0&&z<=e.ja.length&&plain(e.ja)!==plain(e.ja.slice(i,z))&&plain(e.ja.slice(i,z))===plain(w.word));
   if(alt===2&&raw?.length){
    const [v,i,z]=raw[Math.floor(f()*raw.length)];
    return {...gapQ(q,v,[i,v.ja.slice(i,z)],'单词填空','「'+w.word+'」表示'+u.zh+'。'),context:v};
   }
   if(alt===3&&canHear&&/^[ぁ-ゖァ-ヶー]+$/.test(w.kana)&&w.kana.length<24){
    return {...q,type:'dictate',label:'听写',listen:true,prompt:'听后写出假名',cue:'',answer:w.kana,accepted:[w.kana,...(w.acceptedAliasesV35||[]).filter(v=>!kanji.test(v))]};
   }
   const listen=canHear&&alt===1;
   if(alt===4&&!kanji.test(u.ja)&&u.ja.length<20&&u.ja.length>1)return {...q,type:'spell',label:'词汇拼写',cue:u.zh,prompt:'写出学过的词',answer:u.ja,accepted:[u.ja,u.kana],hint:u.ja[0]+'…'};
   return {...q,type:'choice',label:listen?'听音辨义':'词义辨析',listen,prompt:listen?'听录音，选择词义':'选择对应的中文意思',show:listen?'':u.ja,options:choices(t,'zh',f),answer:u.zh};
  }
  const gap=t.gap||extra().gaps[u.id];
  if(gap&&!t.changeSkill&&['task','particle','grammar'].includes(t.kind)){
   const useKana=t.kind==='task'&&t.group.s.lesson.id<5&&aBook()==='beginner';
   return gapQ(q,u,gap,useKana?'假名填空':t.kind==='particle'||partKind(gap[1])?'助词填空':'句型填空','',useKana);
  }
  if(!t.contextOnly&&(t.changeSkill||alt===0||alt===3)){
   const ordered=chunkQ(u,q,f);if(ordered)return ordered;
  }
  const parts=extra().particles[u.id];
  if(!t.goal&&parts?.length&&(alt===1||alt===4))return gapQ(q,u,parts[Math.floor(f()*parts.length)],'助词填空');
  const listen=canHear&&alt===2;
  return {...q,type:'choice',label:listen?'听力理解':t.kind==='table'?'用法辨析':'句意理解',listen,prompt:listen?'听后选择正确的意思':'选择对应的意思',show:listen?'':u.ja,options:choices(t,'zh',f),answer:u.zh}
 }
 function correct(q,value){
  if(!value)return false;
  if(q.type==='choice')return q.answer===value;
  if(q.type==='order')return plain(value)===plain(q.answer);
  if(q.type==='reading'&&q.t.kind==='word'&&q.u.ja===q.reading.text&&q.t.w.acceptedAliasesV35?.some(v=>normJa(v)===normJa(value)&&!kanji.test(v)))return true;
  if(q.type==='reading'||q.type==='dictate')return (q.accepted||[q.answer]).some(a=>normJa(a)===normJa(value));
  if(q.type==='form'){
   const variants=s=>[s,s.replace(/では/g,'じゃ'),s.replace(/じゃ/g,'では'),s.replace(/くないです$/,'くありません').replace(/くなかったです$/,'くありませんでした'),s.replace(/くありません$/,'くないです').replace(/くありませんでした$/,'くなかったです')];
   return q.accepted.some(a=>variants(a).some(v=>normJa(v)===normJa(value)));
  }
  return ExamEngineV29.correct({accepted:q.accepted||[q.answer]},value);
 }
 return {init,get coverage(){return coverage44},course,more,byKey,bank,sections,lessons,queue,rounds,question,correct,explanation,readings,short,plain,fnv,random,shuffled,refLessons};
})();
