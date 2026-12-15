'use strict';
const D=window.STUDY_DATA,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
applyStudyQualityV35(D,window.STUDY_REFERENCE,window.BOOK_ID);
applyVocabularyAudioV39(window.BOOK_ID,window.STUDY_AUDIO);
applyCoursePathV42(D,window.STUDY_REFERENCE,window.STUDY_AUDIO,window.BOOK_ID);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY=window.BOOK_ID==='beginner'?'nihongo-study-v1':'nihongo-study-v1-'+window.BOOK_ID,DEFAULT={version:1,learned:[],cards:{},wrong:[],notes:{},itemNotes:{},font:18,furi:true,lastLesson:1,points:{},readings:{},readingLayout:'sentence',readingTranslation:true};
let S;try{S={...JSON.parse(JSON.stringify(DEFAULT)),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{S=JSON.parse(JSON.stringify(DEFAULT))}
for(const [old,id] of Object.entries(D.vocabAliases||{})){if(S.cards[old]&&!S.cards[id])S.cards[id]=S.cards[old];for(const w of S.wrong)if(w.type==='word'&&w.id===old)w.id=id;}
function retireScopeV27(){delete S.scope;delete S.preset;delete S.lastCourseRoute;delete S.lastCourseY;if(S.vocabularyLesson==='custom')S.vocabularyLesson='all'}
retireScopeV27();
let activeExamples=[],labCategory='',labPattern='',labExample=0,kanaMode='pair',kanaGroup='basic',reviewIndex=0,flipped=false,quiz=null,wordPage=0;
const byLesson=id=>D.lessons.find(l=>l.id===Number(id)),byWord=id=>D.vocab.find(w=>w.id===(D.vocabAliases?.[id]||id)),route=(s,options={})=>navigateV8(s,options);
const hana=/[\u3400-\u9fff々〆ヶヵA-Za-z0-9]/,hanOnly=/[\u3400-\u9fff々〆ヶヵ]/;
const norm=s=>String(s).normalize('NFKC').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,'').replace(/[〜～]/g,'~');
function align(text,reading){const ts=text.match(/[\u3400-\u9fff々〆ヶヵA-Za-z0-9]+|[^\u3400-\u9fff々〆ヶヵA-Za-z0-9]+/g)||[],k=norm(reading),memo=new Map();function walk(i,p){const key=i+':'+p;if(memo.has(key))return memo.get(key);if(i===ts.length)return p===k.length?[]:null;const t=ts[i],lit=norm(t);let answer=null;if(!hana.test(t)){if(k.startsWith(lit,p)){const rest=walk(i+1,p+lit.length);if(rest)answer=[{text:t},...rest]}if(answer===null&&['~','-',''].includes(lit)){const rest=walk(i+1,p);if(rest)answer=[{text:t},...rest]}}else{if(k.startsWith(lit,p)){const rest=walk(i+1,p+lit.length);if(rest)answer=[{text:t},...rest]}if(answer===null)for(let q=p+1;q<=k.length;q++){const rest=walk(i+1,q);if(rest){answer=[{text:t,reading:k.slice(p,q)},...rest];break}}}memo.set(key,answer);return answer}return walk(0,0)}
const annotationKeys=Object.keys(D.annotations||{}).filter(k=>hanOnly.test(k)&&k.length<35).sort((a,b)=>b.length-a.length);
function inferred(text){if(D.annotations[text])return D.annotations[text];const out=[];for(let i=0;i<text.length;){const key=annotationKeys.find(k=>text.startsWith(k,i));if(key){out.push(...D.annotations[key].map(n=>({...n})));i+=key.length}else{if(out.length&&!out[out.length-1].reading)out[out.length-1].text+=text[i];else out.push({text:text[i]});i++}}return out}
function jp(text,nodes){return `<span class="jp" lang="ja">${(nodes||inferred(text)).map(n=>n.reading?`<ruby>${esc(n.text)}<rt>${esc(n.reading)}</rt></ruby>`:esc(n.text)).join('')}</span>`}

function studyProseV18(text){
 const source=String(text??''),pattern=/「[^」]*」|『[^』]*』|[ぁ-ゖァ-ヺー]+/g;let html='',position=0;
 for(const match of source.matchAll(pattern)){let token=match[0],start=match.index;const quoted=/^[「『]/.test(token);if(!quoted){const prefix=source.slice(position,start).match(/[一-鿿々]+$/)?.[0]||'';for(let n=prefix.length;n>0;n--){const candidate=prefix.slice(-n)+token;if(D.annotations?.[candidate]){token=candidate;start-=n;break}}}html+=esc(source.slice(position,start));const value=quoted?token.slice(1,-1):token;
  const japanese=/[ぁ-ゖァ-ヺー]/.test(value)||!!D.annotations?.[value];
  html+=japanese?(quoted?esc(token[0])+jp(value)+esc(token.at(-1)):jp(token)):esc(token);position=start+token.length;
 }return html+esc(source.slice(position));
}
function mixedJapaneseV18(text,nodes,kind='label'){
 text=String(text??'');if(kind==='label'&&!/[ぁ-ゖァ-ヺー]/.test(text))return esc(text);
 const labels=['名词判断句','五段动词','一段动词','形容词','名词','动词','普通形','礼貌形','辞书形','过去形','否定形','意向形','时间点','时间','地点','主题','对象','谓语','句子','词尾','词干','前项','后项','原因','结果','条件','范围','工具','语言','疑问词','也可用','去掉','后接','去','变'];
 const pattern=new RegExp('('+labels.sort((a,b)=>b.length-a.length).join('|')+')','g'),segments=text.split(pattern);
 return segments.map(part=>labels.includes(part)?esc(part):/[ぁ-ゖァ-ヺー]/.test(part)?jp(part):esc(part)).join('');
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('记录未保存，可在菜单中导出备份。')}}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function button(t,a,attrs='',cls=''){return `<button type="button" class="${cls}" data-action="${a}" ${attrs}>${t}</button>`}
function boundaryPagerV38(previous,next,cls='pager'){return previous||next?`<div class="${cls}">${previous||'<span aria-hidden="true"></span>'}${next||'<span aria-hidden="true"></span>'}</div>`:''}
// Help and handwriting open from another view. A new word, kana or question
// replaces the current view instead, so one dismissal still ends the exercise.
const dialogParentsV47=[];
function modal(title,body,onOpen,from){
 window.OfficialVoice?.stop();closeNotePanelV29(false);
 const dialog=$('#dialog'),content=$('#dialog-content'),opening=!dialog.open;
 if(opening)dialogParentsV47.length=0;
 const child=!opening&&from&&content.contains(from);
 const show=()=>{
  if(child)dialogParentsV47.push({nodes:[...content.childNodes],top:$('.dialog-body').scrollTop,from});
  content.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${esc(title)}</h2><div class="dialog-tools"><button class="close" data-action="close" aria-label="关闭">×</button></div></div><div class="dialog-body">${body}</div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;content.scrollTop=0;$('.dialog-body').scrollTop=0;
  if(!opening)content.querySelector('.close').focus({preventScroll:true});
  window.OfficialVoice?.sync();onOpen?.();
 };
 // Mount a new layer immediately so a quick Escape always acts on it.
 if(opening||child){
  withStudyTransitionV9(show,'#dialog-content',true);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const a=content.animate([{opacity:0},{opacity:1}],{duration:140,easing:'ease-out'});a.id='study-enter';
  }
 }else withStudyTransitionV9(show,'#dialog-content');
}
function closeModalV9(){
 const dialog=$('#dialog');if(!dialog.open)return;
 withStudyTransitionV9(()=>{
  const parent=dialogParentsV47.pop();
  if(!parent){dialog.close();return}
  $('#dialog-content').replaceChildren(...parent.nodes);
  $('.dialog-body').scrollTop=parent.top;
  parent.from.focus({preventScroll:true});window.OfficialVoice?.sync();
 },'#dialog-content');
}
function dismissPopupV47(){
 if(notePanelV29)closeNotePanelV29(true,true);
 else closeModalV9();
}
function installPopupsV47(){
 const dialog=$('#dialog');
 containPopupScrollV47(dialog);
 dialog.addEventListener('click',e=>{if(e.target===dialog)closeModalV9()});
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismissPopupV47()});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  dialogParentsV47.length=0;
  if(notePanelV29&&dialog.contains(notePanelV29))closeNotePanelV29(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing||e.keyCode===229||e.defaultPrevented||(!notePanelV29&&!dialog.open))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)dismissPopupV47();
 },true);
 window.addEventListener('hashchange',()=>{
  closeNotePanelV29(false);
  if(dialog.open){
   withStudyTransitionV9(()=>dialog.close(),'#dialog-content',true);
   dialogParentsV47.length=0;
  }
  activeExamples=[];render();
 });
}
function nav(r){const active=r==='lesson'?'lessons':['home','reader','resources'].includes(r)?'lessons':r;$('#main-nav').innerHTML=[['kana','五十音'],['lessons','课程'],['vocabulary','语汇'],['grammar','语法'],['learn','学习'],['notebook','收藏夹·笔记本']].map(([id,t])=>`<a class="nav-item ${active===id?'active':''}" href="#${id}">${t}</a>`).join('')}
if(!S.typographyV18){if(S.font===17)S.font=18;S.typographyV18=true;save()}
function furiState(){document.body.classList.toggle('no-furi',S.furi===false);document.documentElement.style.setProperty('--font',S.font+'px');document.documentElement.style.setProperty('--jp',Math.max(29,Math.min(43,S.font+15))+'px')}
function courseRow(l){return `<a class="list-row" href="#lesson/${l.id}/notes/${S.points[l.id]||0}"><span class="num">${String(l.id).padStart(2,'0')}</span><span class="title">${jp(l.title,l.titleRuby)}<span class="translation course-title-zh">${esc(l.titleZh||'')}</span>${romajiLineV10(l.titleRomaji||'','course-title-romaji','span')}</span><span class="quiet">→</span></a>`}
function courses(){return `<div class="learning-switchboard course-switchboard"><div class="switchboard-top"><h1>课程</h1>${courseSelectorV9()}</div></div><div id="course-results">${D.lessons.map(courseRow).join('')}</div>`}
function audioLabel(){return '听'}
function voiceButton(value,explicit='',cls='',label='',audioScope=''){const V=window.OfficialVoice,id=explicit||(value?.id&&V?.clip(value.id)?value.id:V?.textId(typeof value==='string'?value:value?.ja));if(audioScope==='sentence'&&(!V?.clip(id)?.clipUrl||V.clip(id).includeChinese))return '';return id&&V?.clip(id)?`<span class="listen-control ${esc(cls)}" data-listen-control="${esc(id)}">${button('听','audio-play',`data-audio-id="${esc(id)}" data-label="听" data-audio-scope="${esc(audioScope)}" aria-label="听当前条目" aria-pressed="false" title="听"`,'listen-button')}${playbackRateSelectV9()}</span>`:''}
function voiceStrip(id,label=''){const V=window.OfficialVoice,c=V?.clip(id);return c?`<div class="voice-strip" data-voice-strip="${esc(id)}">${voiceButton('',id,'voice-play')}${label?`<span class="audio-caption">${esc(label.replace(/^听/,''))}</span>`:''}<input type="range" min="0" max="${c.end-c.start}" value="0" step="0.1" data-voice-seek="${esc(id)}" aria-label="音频播放进度" disabled><time>0:00 / ${V.clock(c.end-c.start)}</time></div>`:''}
function sentence(ex,index=0,opts={}){activeExamples[index]=ex;return `<section class="sentence-block" data-ex="${index}" data-source-sentence="${esc(ex.id||'')}"><div class="sentence">${jp(ex.ja,ex.ruby)}</div><div class="translation">${esc(ex.zh)}</div>${romajiLineV10(ex)}<div class="sentence-actions">${voiceButton(ex,'','','听','sentence')}<span class="bookmark-actions">${button('收藏','save-sentence',`data-index="${index}"`)}${noteActionV9('sentence',ex.id)}</span></div>${Guide44.render(ex,{inline:true})}<div class="chunk-notes">${(ex.parts||[]).map(p=>`<article class="chunk-note"><div class="chunk-heading">${jp(p.chunk,p.ruby)}<small>${esc(p.role)}</small></div><p class="translation">${studyProseV18(p.note||'')}</p>${romajiLineV10(p)}</article>`).join('')}</div></section>`}
function readingSections(l){const r=D.readings.find(r=>r.lesson===l.id);return r?.sections||[]}
function readingRoute(l,section,index){return `lesson/${l}/reading/${section}/${index}`}
function readingBackground(sec,index,continuous){const contexts=sec.contexts||[],global=contexts.filter(c=>!c.beforeEntry);if(continuous)return global;const positioned=contexts.map(c=>({c,i:sec.entries.findIndex(e=>e.id===c.beforeEntry)})).filter(x=>x.i>=0&&x.i<=index),latest=Math.max(-1,...positioned.map(x=>x.i));return [...global,...positioned.filter(x=>x.i===latest).map(x=>x.c)]}
function readingContextLines(sec,ex){return (sec.contexts||[]).filter(c=>c.beforeEntry===ex.id).map(c=>`<p class="passage-context">${esc(c.text)}</p>`).join('')}
function readingView(l,section,index){
 const sections=readingSections(l);if(!sections.length)return l.grammar.flatMap(g=>g.examples).map((e,j)=>`<article class="reading">${sentence(e,j)}</article>`).join('');
 const remembered=S.readings?.[l.id]||{},sec=sections.find(s=>s.type===section)||sections.find(s=>s.type===remembered.section)||sections[0];
 let n=Number(index??(remembered.section===sec.type?remembered.index:0));n=Number.isFinite(n)?Math.max(0,Math.min(sec.entries.length-1,Math.trunc(n))):0;
 S.readings??={};S.readings[l.id]={section:sec.type,index:n};save();const ex=sec.entries[n],continuous=S.readingLayout==='continuous';
 const controls=`<div class="reading-controls"><div class="reading-sections">${sections.map(s=>`<a class="${s.type===sec.type?'active':''}" href="#${readingRoute(l.id,s.type,0)}">${esc(s.title||({body:'课文',dialogue:'会话'}[s.type]))}</a>`).join('')}</div><div class="reading-modes">${button('逐句','reading-layout','data-mode="sentence"',!continuous?'active':'')}${button('通读','reading-layout','data-mode="continuous"',continuous?'active':'')}</div></div>`+voiceStrip(sec.id,'听全文');
 const bg=readingBackground(sec,n,continuous),context=bg.length?`<section class="learning-section reading-context"><h3>背景</h3>${bg.map(c=>`<p>${esc(typeof c==='string'?c:c.text)}</p>`).join('')}</section>`:'';
 if(continuous)return controls+context+`<div class="passage">${sec.entries.map((e,i)=>readingContextLines(sec,e)+`<article class="reading-row" data-reading-entry="${e.id}"><button class="reading-line ${e.kind==='stage'||e.kind==='heading'||e.kind==='credit'?'stage':''}" data-action="reading-focus" data-lesson="${l.id}" data-section="${sec.type}" data-index="${i}">${e.speaker&&(i===0||sec.entries[i-1].speaker!==e.speaker)?`<span class="speaker">${jp(e.speaker,e.speakerRuby)}</span>`:''}<span class="line-ja">${jp(e.ja,e.ruby)}</span><span class="line-translation translation">${esc(e.zh)}</span>${romajiLineV10(e,'line-romaji','span')}</button><div class="reading-row-actions">${voiceButton(e,e.id,'sentence-listen','听','sentence')}<span class="bookmark-actions">${button('收藏','save-reading-sentence',`data-sentence-id="${e.id}"`,'text-button')}${noteActionV9('sentence',e.id)}</span></div>${Guide44.render(e)}</article>`).join('')}</div>${sourceCaptionV9(sec.sourcePages)}`;
 return controls+context+`<div class="point-nav reading-picker"><select class="select" data-change="reading-sentence" data-lesson="${l.id}" data-section="${sec.type}" aria-label="精读句子">${sec.entries.map((e,i)=>`<option value="${i}" ${i===n?'selected':''}>${i+1}. ${esc((e.speaker?e.speaker+'：':'')+e.ja.slice(0,28))}${e.ja.length>28?'…':''}</option>`).join('')}</select><span class="point-counter">${n+1} / ${sec.entries.length}</span></div>${ex.speaker?`<div class="speaker focused-speaker">${jp(ex.speaker,ex.speakerRuby)}</div>`:''}${sentence(ex,0)}${sourceCaptionV9([ex.sourcePage])}`+boundaryPagerV38(n>0?button('← 上一句','reading-step',`data-lesson="${l.id}" data-section="${sec.type}" data-index="${n}" data-step="-1"`):'',n+1<sec.entries.length?button('下一句 →','reading-step',`data-lesson="${l.id}" data-section="${sec.type}" data-index="${n}" data-step="1"`):'','pager reading-pager');
}
function readingStep(t){
 const lesson=byLesson(t.dataset.lesson);if(!lesson)return;const section=readingSections(lesson).find(s=>s.type===t.dataset.section),step=Number(t.dataset.step),i=Number(t.dataset.index)+step;
 if(!section||![-1,1].includes(step)||!Number.isInteger(i)||i<0||i>=section.entries.length)return;
 route(readingRoute(lesson.id,section.type,i));
}
function pointPicker(l,i){return `<div class="point-nav"><select class="select" aria-label="本课知识点" data-change="point" data-lesson="${l.id}">${l.grammar.map((g,j)=>`<option value="${j}" ${i===j?'selected':''}>${j+1}. ${esc(g.title)}</option>`).join('')}</select><span class="point-counter">${i+1} / ${l.grammar.length}</span></div>`}
function lessonView(id,tab='notes',number=0,readingNumber){const l=byLesson(id);if(!l)return courses();S.lastLesson=l.id;save();const tabs=[['notes','讲解'],['reading',(window.BOOK_ID==='beginner'&&l.id<5)?'发音练习':'精读'],['vocab','语汇'],['practice','练习']];if(tab==='source')tab='reading';
 let body='';if(tab==='notes'){let i=Math.max(0,Math.min(l.grammar.length-1,Number(number)||0));S.points[l.id]=i;save();const g=l.grammar[i];body=`<div class="point-action-row">${button('收藏','save-course-point',`data-lesson="${l.id}" data-point="${i}"`,'text-button')}${noteActionV9('course',l.id+':'+i)}</div><div class="formula">${mixedJapaneseV18(g.formula,g.formulaRuby,'formula')}</div><p class="explanation">${studyProseV18(g.explanation)}</p>${romajiLineV10(g.formulaRomaji||'','formula-romaji')}${g.examples.map((e,j)=>sentence(e,j)).join('')}${g.commonMistake?`<section class="learning-section"><h3>易错点</h3><p>${studyProseV18(g.commonMistake)}</p></section>`:''}${boundaryPagerV38(i>0?button('← 上一节','course-step',`data-lesson="${l.id}" data-point="${i-1}"`):'',i+1<l.grammar.length?button('下一节 →','course-step',`data-lesson="${l.id}" data-point="${i+1}"`):'')}`;}
 if(tab==='reading')body=readingView(l,number,readingNumber);
 if(tab==='vocab'){const words=number==='word'&&byWord(readingNumber)?[byWord(readingNumber)]:D.vocab.filter(w=>lessonHasWordV8(w,l.id));body=`<div id="word-results">${wordList(words,S.wordPages?.[l.id]||0)}${number==='word'&&byWord(readingNumber)?wordDetailPagerV39(byWord(readingNumber),D.vocab.filter(w=>lessonHasWordV8(w,l.id)),l.id):''}</div>`;}
 if(tab==='practice')body=`<div class="actions"><a class="action primary" href="#learn/${l.id}">本课闯关</a>${button('例句自测','lesson-quiz',`data-lesson="${l.id}"`,'action')}${button('本课词卡','lesson-cards',`data-lesson="${l.id}"`,'action')}</div>`;
 if(tab==='vocab'&&window.BOOK_ID!=='beginner')body=voiceStrip('words:'+l.id)+body;
 if(tab==='practice'&&window.BOOK_ID==='intermediate')body=voiceStrip('I'+l.id+'-listening')+body;

 return `<div class="learning-switchboard course-switchboard"><div class="switchboard-top"><h1><a href="#lessons">课程</a></h1>${courseSelectorV9(l.id,tab)}</div><nav class="tabs" aria-label="本课内容">${tabs.map(([key,t])=>`<a class="tab ${key===tab?'active':''}" href="#lesson/${l.id}/${key}/${key==='notes'?(S.points[l.id]||0):''}">${t}</a>`).join('')}</nav>${tab==='notes'?pointPicker(l,S.points[l.id]||0):''}</div><div class="lesson-head"><h2>${jp(l.title,l.titleRuby)}</h2><div class="translation">${esc(l.titleZh||'')}</div>${romajiLineV10(l.titleRomaji||'')}</div>${body}`;
}
function wordRow(w){return `<article class="vocab-row study-word" data-word-id="${esc(w.id)}"><div class="word-heading"><div class="word">${jp(w.word,w.ruby)}</div><span class="pos">${esc(w.pos)}</span></div><div class="translation meaning">${studyProseV18(w.meaning)}</div>${romajiLineV10(w)}<div class="word-line word-actions">${voiceButton(w,window.OfficialVoice?.wordId(w.id)||'unavailable')}<span class="bookmark-actions">${button('收藏','save-word',`data-id="${w.id}"`,'word-button')}${noteActionV9('word',w.id)}</span></div>${Guide44.render(w)}${w.contexts?.length?`<section class="word-context"><h3>用例</h3>${w.contexts.filter((e,i,a)=>a.findIndex(x=>x.ja===e.ja&&x.zh===e.zh)===i).slice(0,2).map(e=>`<div class="context-example"><p class="context-jp">${jp(e.ja,e.ruby)}</p><div class="translation">${esc(e.zh)}</div>${romajiLineV10(e)}<div class="context-listen">${voiceButton(e,e.id,'','听','sentence')}<span class="bookmark-actions">${button('收藏','save-reading-sentence',`data-sentence-id="${e.id}"`,'text-button')}${noteActionV9('sentence',e.id)}</span></div>${Guide44.render(e)}</div>`).join('')}</section>`:''}${notePreviewV9('word',w.id)}</article>`}
function wordList(words,pg){const size=30,max=Math.max(0,Math.ceil(words.length/size)-1);pg=Math.max(0,Math.min(pg,max));wordPage=pg;window.filteredWords=words;return `${words.slice(pg*size,(pg+1)*size).map(wordRow).join('')}${words.length?'':'<div class="empty">没有匹配词语</div>'}<div class="vocab-footer">${pg>0?button('← 上一页','word-page',`data-page="${pg-1}"`):'<span aria-hidden="true"></span>'}<span>${words.length}词 · ${pg+1}/${max+1}</span>${pg<max?button('下一页 →','word-page',`data-page="${pg+1}"`):'<span aria-hidden="true"></span>'}</div>`}
const voiced=[['が','ガ','ga'],['ぎ','ギ','gi'],['ぐ','グ','gu'],['げ','ゲ','ge'],['ご','ゴ','go'],['ざ','ザ','za'],['じ','ジ','ji'],['ず','ズ','zu'],['ぜ','ゼ','ze'],['ぞ','ゾ','zo'],['だ','ダ','da'],['ぢ','ヂ','ji'],['づ','ヅ','zu'],['で','デ','de'],['ど','ド','do'],['ば','バ','ba'],['び','ビ','bi'],['ぶ','ブ','bu'],['べ','ベ','be'],['ぼ','ボ','bo'],['ぱ','パ','pa'],['ぴ','ピ','pi'],['ぷ','プ','pu'],['ぺ','ペ','pe'],['ぽ','ポ','po']].map(([hira,kata,romaji])=>({hira,kata,romaji}));
const yon=[['き','キ','ky'],['し','シ','sh'],['ち','チ','ch'],['に','ニ','ny'],['ひ','ヒ','hy'],['み','ミ','my'],['り','リ','ry'],['ぎ','ギ','gy'],['じ','ジ','j'],['ぢ','ヂ','j'],['び','ビ','by'],['ぴ','ピ','py']].flatMap(([h,k,r])=>[['ゃ','ャ','a'],['ゅ','ュ','u'],['ょ','ョ','o']].map(([y,Y,v])=>({hira:h+y,kata:k+Y,romaji:r+v})));
const kanaSet=()=>kanaGroup==='basic'?D.history.kana:kanaGroup==='voiced'?voiced:yon;
function kanaRowsV39(){const set=kanaSet();return kanaGroup==='basic'?[['あ','い','う','え','お'],['か','き','く','け','こ'],['さ','し','す','せ','そ'],['た','ち','つ','て','と'],['な','に','ぬ','ね','の'],['は','ひ','ふ','へ','ほ'],['ま','み','む','め','も'],['や','','ゆ','','よ'],['ら','り','る','れ','ろ'],['わ','','','','を'],['ん','','','','']]:Array.from({length:kanaGroup==='voiced'?5:12},(_,i)=>kanaGroup==='voiced'?set.slice(i*5,i*5+5).map(k=>k.hira):[set[i*3].hira,'',set[i*3+1].hira,'',set[i*3+2].hira])}
function kanaView(){const set=kanaSet(),rows=kanaRowsV39();
 return `<div class="learning-switchboard kana-switchboard"><div class="switchboard-top"><h1>五十音</h1>${kanaGroupSelectorV9()}</div><div class="switchboard-bottom"><div class="kana-modes">${button('平假名·片假名','kana-mode','data-mode="pair"',kanaMode==='pair'?'active':'')}${button('平假名','kana-mode','data-mode="hira"',kanaMode==='hira'?'active':'')}${button('片假名','kana-mode','data-mode="kata"',kanaMode==='kata'?'active':'')}</div>${button('自测','kana-quiz','','text-button')}</div></div>${voiceStrip('lesson:0','全表')}<div class="kana-table"><div></div>${['a','i','u','e','o'].map(x=>`<div class="kana-head">${x}</div>`).join('')}${rows.map(row=>`<div></div>${row.map(h=>{const k=set.find(k=>k.hira===h);return k?`<button class="kana-cell ${h.length>1?'is-digraph':''}" data-action="kana" data-kana="${h}" aria-label="${kanaMode==='pair'?k.hira+' / '+k.kata:k[kanaMode]} ${kanaRomanV10(k.hira)}"><span class="glyph ${kanaMode==='pair'?'kana-pair':''}">${kanaMode==='pair'?`<span>${k.hira}</span><span>${k.kata}</span>`:k[kanaMode]}</span><small>${kanaRomanV10(k.hira)}</small></button>`:'<div class="kana-grid-void"></div>'}).join('')}`).join('')}</div><div class="history">${D.history.articles.map(a=>`<section class="learning-section"><h2>${esc(a.title)}</h2>${a.body.map(p=>`<p>${esc(p)}</p>`).join('')}</section>`).join('')}</div>`;
}
let currentKanaCardV39='';
function kanaCard(h){const k=kanaSet().find(x=>x.hira===h);if(!k)return;currentKanaCardV39=h;modal('五十音',`<div class="kana-card-switches">${kanaGroupSelectorV9(true)}<select class="select" aria-label="当前假名" data-change="kana-card-character">${kanaSet().map(x=>`<option value="${x.hira}" ${x.hira===h?'selected':''}>${x.hira} / ${x.kata} · ${kanaRomanV10(x.hira)}</option>`).join('')}</select></div><div class="kana-card"><div class="pair" lang="ja">${k.hira} ${k.kata}</div><div class="kana-reading-support"><div class="translation">${esc(kanaMeaningV10(k))}</div>${romajiLineV10(kanaRomanV10(k.hira))}<div class="actions">${button('书写','write-kana',`data-kana="${k.hira}"`,'text-button')}<span class="bookmark-actions">${button('收藏','save-kana',`data-kana="${k.hira}"`,'text-button')}${noteActionV9('kana',k.hira)}</span>${voiceButton(k.hira,window.OfficialVoice?.kanaId(k.hira))}</div></div>${k.hiraOrigin?`<div class="origins"><div><span class="quiet">平假名</span><b>${esc(k.hiraOrigin)} → ${k.hira}</b></div><div><span class="quiet">片假名</span><b>${esc(k.kataOrigin)} → ${k.kata}</b></div></div><p>${studyProseV18(k.shapeNote)}</p>`:`<p>${studyProseV18(Guide44.kana(k))}</p>`}${notePreviewV9('kana',k.hira)}${kanaDirectionsV39(k.hira)}</div>`)}

function kanaNeighborV39(h,direction){const rows=kanaRowsV39(),r=rows.findIndex(row=>row.includes(h));if(r<0)return '';const c=rows[r].indexOf(h),step=['left','up'].includes(direction)?-1:1;if(['left','right'].includes(direction)){for(let i=c+step;i>=0&&i<rows[r].length;i+=step)if(rows[r][i])return rows[r][i]}else if(['up','down'].includes(direction)){for(let i=r+step;i>=0&&i<rows.length;i+=step)if(rows[i][c])return rows[i][c]}return ''}
function kanaDirectionsV39(h){return `<nav class="kana-direction-pad" aria-label="按五十音表切换">${[['up','↑ 上'],['left','← 左'],['right','右 →'],['down','下 ↓']].map(([d,label])=>{const target=kanaNeighborV39(h,d);return target?button(label+' · '+target,'kana-direction',`data-direction="${d}" aria-label="${label}：${target}"`,'kana-direction-'+d):''}).join('')}</nav>`}
function wordDetailPagerV39(word,words,lesson){const i=words.findIndex(w=>w.id===word.id),url=w=>lesson?`#lesson/${lesson}/vocab/word/${w.id}`:`#vocabulary/word/${w.id}/${S.vocabularyLesson||'all'}`;return boundaryPagerV38(i>0?`<a href="${url(words[i-1])}">← 上一词</a>`:'',i>=0&&i+1<words.length?`<a href="${url(words[i+1])}">下一词 →</a>`:'','pager sequence-pager')}

function labView(){return grammarViewV8()}

function dueWords(lessonId){return D.vocab.filter(w=>(!lessonId||lessonHasWordV8(w,lessonId))&&(!S.cards[w.id]||S.cards[w.id].due<=Date.now()))}
function reviewView(mode,id){return reviewViewV8(mode==='lesson'?id:null)}

function savedView(){return notebookViewV9()}
function settings(){modal('设置与资料',`<div class="settings-list"><div class="settings-row"><span>显示假名</span><input type="checkbox" aria-label="显示假名" data-change="furi" ${S.furi!==false?'checked':''}></div><div class="settings-row"><label for="font-select">正文字号</label><select class="select" id="font-select" data-change="font">${[15,16,17,18,20,22].map(n=>`<option value="${n}" ${S.font===n?'selected':''}>${n}</option>`).join('')}</select></div><div class="settings-row"><span>朗读速度</span>${playbackRateSelectV9()}</div><div class="setting-divider"></div><div class="settings-row"><span>学习记录</span><div class="actions">${button('导出','export','','text-button')}<label class="text-button import-label">导入<input type="file" accept="application/json,.json" id="import-state" hidden></label></div></div>${button('使用说明','help','','text-button')}<div class="setting-divider"></div>${button('清除本机记录','reset','','text-button')}</div>`)}
function help(from){modal('使用说明',`<div class="help-copy"><p>各栏目右侧选择分组、课次或来源，下一行切换当前内容。</p><p>日语下方依次显示中文和罗马音。罗马音用空格分词，用 / 提示意群停顿。</p><p>“听”播放当前条目；通读进度条播放全文。在“听”旁可选择0.25、0.5、1、1.5、2倍速。</p><p>在“学习”里，读完本轮学习卡再答题。错题会再次出现。做完本关各节才能过关，退出后点“继续学习”可接着上次的进度。</p><p>各处收藏与笔记汇总到“收藏夹·笔记本”，按册别和原来的课程、模块标注。学习记录保存在本设备，换设备可导出和导入。</p><p>初级和中级优先采用教材原声，补充条目与高级内容采用预先生成的男声。</p><h3>开放词典授权</h3><p>补充释义来自 <a href="https://github.com/tomoshi-app/tomoshi-dict-data" target="_blank" rel="noopener">Tomoshi 开放词典</a>，上游含 JMdict / EDRDG，按 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> 分享。<a href="dictionary-derived-lexicon.json" download>下载采用的词典释义</a>。</p></div>`,null,from)}
function addSaved(item){if(item.type==='sentence'&&!item.id&&item.example?.id)item.id=item.example.id;const exists=S.wrong.some(x=>savedNoteKeyV32(x)===savedNoteKeyV32(item));if(!exists){S.wrong.push(savedSnapshotV9(item));save()}toast('已收藏')}
function startQuiz(kind,id){
 if(kind==='kana'){
  const pool=kanaSet(),k=pool[Math.floor(Math.random()*pool.length)],sound=x=>kanaRomanV10(x.hira),choices=[sound(k),...new Set(pool.filter(x=>sound(x)!==sound(k)).sort(()=>Math.random()-.5).map(sound))].slice(0,4).sort(()=>Math.random()-.5),mode=kanaMode==='pair'?(Math.random()<.5?'hira':'kata'):kanaMode;
  quiz={kind,prompt:k[mode],answer:sound(k),choices,kana:k};
 }else{
  const l=byLesson(id),pool=l.grammar.flatMap((g,gi)=>g.examples.map(e=>({e,gi}))),row=pool[Math.floor(Math.random()*pool.length)],others=D.lessons.flatMap(l=>l.grammar.flatMap(g=>g.examples.map(e=>e.zh))).filter(zh=>zh!==row.e.zh).sort(()=>Math.random()-.5);
  quiz={kind,id:l.id,gi:row.gi,ex:row.e,prompt:row.e.ja,answer:row.e.zh,choices:[row.e.zh,...new Set(others)].slice(0,4).sort(()=>Math.random()-.5)};
 }
 modal(quiz.kind==='kana'?'五十音自测':'例句自测',`<div class="quiz-prompt" lang="ja">${quiz.ex?jp(quiz.prompt,quiz.ex.ruby):esc(quiz.prompt)}</div><div class="quiz-options">${quiz.choices.map((s,i)=>button(esc(s),'quiz-answer',`data-index="${i}"`,'quiz-option')).join('')}</div><div class="feedback" id="feedback" role="status"></div><div id="quiz-explanation"></div><div class="actions"><span id="quiz-review-audio"></span>${button('下一题','quiz-next','','text-button')}</div>`);
}
function answerQuizV27(t){
 if(!quiz||quiz.answered)return;quiz.answered=true;
 const i=Number(t.dataset.index),correct=quiz.choices[i]===quiz.answer;
 $$('.quiz-option').forEach(el=>{el.disabled=true;el.classList.toggle('good',quiz.choices[Number(el.dataset.index)]===quiz.answer)});
 if(!correct){t.classList.add('bad');if(quiz.kind!=='kana')addSaved({type:'grammar',lesson:quiz.id,gi:quiz.gi})}
 $('#feedback').textContent=correct?'正确':'正确答案：'+quiz.answer;
 $('#quiz-explanation').innerHTML=quiz.ex?`<div class="translation">${esc(quiz.ex.zh)}</div>${romajiLineV10(quiz.ex)}${Guide44.render(quiz.ex)}`:`<div class="translation">${esc(kanaMeaningV10(quiz.kana))}</div>${romajiLineV10(quiz.answer)}<p>${studyProseV18(Guide44.kana(quiz.kana))}</p>`;
 $('#quiz-review-audio').innerHTML=voiceButton(quiz.ex||quiz.kana.hira,'','text-button');window.OfficialVoice?.sync();
}
function exportRecords(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({...S,bookId:window.BOOK_ID,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}));a.href=url;a.download='新世纪日本语-'+window.BOOK_CONFIG.label+'-学习记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}
const verbs=[['食べる','たべる',2],['見る','みる',2],['書く','かく',1],['読む','よむ',1],['話す','はなす',1],['泳ぐ','およぐ',1],['遊ぶ','あそぶ',1],['待つ','まつ',1],['買う','かう',1],['帰る','かえる',1],['行く','いく',1],['ある','ある',1],['する','する',3],['来る','くる',3]];
function forms(v){function make(base,group){const stem=base.slice(0,-1),last=base.slice(-1),i={う:'い',く:'き',ぐ:'ぎ',す:'し',つ:'ち',ぬ:'に',ぶ:'び',む:'み',る:'り'},a={う:'わ',く:'か',ぐ:'が',す:'さ',つ:'た',ぬ:'な',ぶ:'ば',む:'ま',る:'ら'},e={う:'え',く:'け',ぐ:'げ',す:'せ',つ:'て',ぬ:'ね',ぶ:'べ',む:'め',る:'れ'},o={う:'お',く:'こ',ぐ:'ご',す:'そ',つ:'と',ぬ:'の',ぶ:'ぼ',む:'も',る:'ろ'};if(base==='する')return ['します','しません','しました','しませんでした','しない','した','して','できる','しよう'];if(base==='来る'||base==='くる')return base==='来る'?['来ます','来ません','来ました','来ませんでした','来ない','来た','来て','来られる','来よう']:['きます','きません','きました','きませんでした','こない','きた','きて','こられる','こよう'];if(group===2)return [stem+'ます',stem+'ません',stem+'ました',stem+'ませんでした',stem+'ない',stem+'た',stem+'て',stem+'られる',stem+'よう'];const m=stem+i[last];let te=stem+({う:'って',つ:'って',る:'って',む:'んで',ぶ:'んで',ぬ:'んで',く:'いて',ぐ:'いで',す:'して'}[last]);if(base==='行く'||base==='いく')te=stem+'って';return [m+'ます',m+'ません',m+'ました',m+'ませんでした',base==='ある'?'ない':stem+a[last]+'ない',te.replace(/て$/,'た').replace(/で$/,'だ'),te,base==='ある'?'—':stem+e[last]+'る',stem+o[last]+'う']};const ja=make(v[0],v[2]),kana=make(v[1],v[2]);return ja.map((s,i)=>({ja:s,kana:kana[i]}))}
function verbTable(index=0){verbTableV8(index)}
function nounBuilder(){const subjects=[['私','わたし','我'],['田中さん','たなかさん','田中先生／女士'],['兄','あに','哥哥']],nouns=[['学生','がくせい','学生'],['先生','せんせい','老师'],['会社員','かいしゃいん','公司职员']],endings=[['です','是'],['でした','以前是'],['ではありません','不是'],['ではありませんでした','以前不是']];window.nounSlots={subjects,nouns,endings};modal('名词判断',`<div class="noun-picker"><select class="select" aria-label="替换话题" id="noun-subject" data-change="noun">${subjects.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')}</select><select class="select" aria-label="替换身份" id="noun-noun" data-change="noun">${nouns.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')}</select></div><select class="select" aria-label="句尾形式" id="noun-form" data-change="noun">${endings.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')}</select><div id="noun-output" style="margin-top:25px"></div>`,updateNoun)}
function updateNoun(){const {subjects,nouns,endings}=window.nounSlots,s=subjects[Number($('#noun-subject').value)],n=nouns[Number($('#noun-noun').value)],e=endings[Number($('#noun-form').value)],ja=s[0]+'は'+n[0]+e[0]+'。',kana=s[1]+'は'+n[1]+e[0]+'。';$('#noun-output').innerHTML=`<div class="sentence">${jp(ja,align(ja,kana))}</div><div class="translation">${s[2]}${e[1]}${n[2]}。</div>${romajiLineV10(['Watashi','Tanaka-san','Ani'][Number($('#noun-subject').value)]+' wa / '+['gakusei','sensei','kaishain'][Number($('#noun-noun').value)]+' '+['desu.','deshita.','de wa arimasen.','de wa arimasen deshita.'][Number($('#noun-form').value)])}${voiceButton(ja)}<div class="study-guide"><p>${jp(s[0])} 后加「は」，提出话题。${jp(n[0])} 说明这个人的身份。${['「です」表示礼貌的肯定判断。','把「です」换成「でした」，表示过去是这个身份。','把「です」换成「ではありません」，表示现在不是这个身份。','把「です」换成「ではありません」表示否定，再加「でした」，表示过去不是这个身份。'][Number($('#noun-form').value)]}</p></div>`}
function render(options={}){if(location.hash==='#main'){$('#main').focus();return}const first=!shownRouteV8;if(first){renderV8();if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const a=$('#main').animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease-out'});a.id='study-enter'}}else return withStudyStartV37(()=>renderV8())}
document.addEventListener('click',e=>{const t=e.target.closest('[data-action]');if(!t||t.disabled)return;const act=t.dataset.action;if(act==='close')closeModalV9();else if(act==='settings')settings();else if(act==='help')help(t);else if(act==='part'){const ex=activeExamples[Number(t.dataset.ex)],p=ex?.parts[Number(t.dataset.part)];if(!p)return;const box=t.closest('.sentence-block');box.querySelectorAll('.chunk').forEach(el=>el.classList.toggle('active',el===t));box.querySelector('.part-note').textContent=p.note;}
 else if(act==='reading-layout'){S.readingLayout=t.dataset.mode;save();render()}else if(act==='reading-translation'){S.readingTranslation=!S.readingTranslation;save();render()}else if(act==='reading-focus'){S.readingLayout='sentence';save();route(readingRoute(t.dataset.lesson,t.dataset.section,t.dataset.index))}else if(act==='reading-step')readingStep(t);
 else if(act==='course-step'){const l=byLesson(t.dataset.lesson),p=Number(t.dataset.point);if(l&&Number.isInteger(p)&&p>=0&&p<l.grammar.length)route(`lesson/${l.id}/notes/${p}`)}

 else if(act==='save-sentence'){const ex=activeExamples[Number(t.dataset.index)];if(ex)addSaved({type:'sentence',ja:ex.ja,zh:ex.zh,example:ex})}else if(act==='save-word')addSaved({type:'word',id:t.dataset.id});
 else if(act==='word-page')switchWordPageV9(t);
 else if(act==='kana-direction'){const target=kanaNeighborV39(currentKanaCardV39,t.dataset.direction);if(target)kanaCard(target)}else if(act==='review-step'){const n=Number(t.dataset.index);if(Number.isInteger(n)&&n>=0&&n<(window.reviewWords||[]).length){reviewIndex=n;render()}}else if(act==='conjugation-step'){const n=Number(t.dataset.index),g=window.STUDY_REFERENCE.conjugations.find(x=>x.id===conjugationKindV8)||window.STUDY_REFERENCE.conjugations[0];if(Number.isInteger(n)&&n>=0&&n<g.entries.length)verbTableV8(n)}
 else if(act==='kana-mode'){kanaMode=t.dataset.mode;render()}else if(act==='kana')kanaCard(t.dataset.kana);else if(act==='write-kana')writeKanaPairV29(t.dataset.kana,t);else if(act==='clear-writing'){const c=document.getElementById(t.dataset.canvas);if(c)c.getContext('2d').clearRect(0,0,c.width,c.height);}
 else if(act==='kana-quiz')startQuiz('kana');else if(act==='lesson-quiz')startQuiz('lesson',t.dataset.lesson);else if(act==='quiz-answer')answerQuizV27(t);else if(act==='quiz-next')startQuiz(quiz.kind,quiz.id);
 else if(act==='lab-pattern'){labPattern=t.dataset.id;labExample=0;render()}else if(act==='lab-example'){labExample+=Number(t.dataset.step);render()}else if(act==='verb-table')verbTable();else if(act==='noun-builder')nounBuilder();
 else if(act==='flip'){flipped=!flipped;const w=window.reviewWords[reviewIndex];withStudyTransitionV9(()=>{t.innerHTML=`<span class="word">${jp(w.word,w.ruby)}</span>${flipped?`<span class="meaning">${studyProseV18(w.meaning)}</span><span class="pos">${esc(w.pos)}</span>`:''}`},'.flashcard')}
 else if(act==='review-word'){const id=t.dataset.id;if(t.dataset.result==='good'){const level=Math.min(5,(S.cards[id]?.level||0)+1);S.cards[id]={level,due:Date.now()+[0,1,3,7,14,30][level]*86400000}}else{S.cards[id]={level:0,due:Date.now()};addSaved({type:'word',id});reviewIndex=Math.min(reviewIndex+1,window.reviewWords.length-1)}flipped=false;save();render()}
 else if(act==='lesson-cards')route('vocabulary/lesson/'+t.dataset.lesson);else if(act==='remove-saved'){S.wrong.splice(Number(t.dataset.index),1);save();render()}
 else if(act==='export')exportRecords();else if(act==='reset'){if(confirm('清除本设备的学习记录？')){S=JSON.parse(JSON.stringify(DEFAULT));save();$('#dialog').close();render()}}
 else if(act==='show-course-example'){const [l,g,x]=t.dataset.key.split(':').map(Number),ex=byLesson(l).grammar[g].examples[x];modal('第'+l+'课',sentence(ex,1000))}
});
document.addEventListener('change',async e=>{const t=e.target,key=t.dataset.change;if(key==='reading-sentence')route(readingRoute(t.dataset.lesson,t.dataset.section,t.value));else if(key==='point')route(`lesson/${t.dataset.lesson}/notes/${t.value}`);else if(key==='kana-group'){kanaGroup=t.value;if(location.hash.startsWith('#kana/'))route('kana');else render()}else if(key==='lab-category'){labCategory=t.value;labPattern='';labExample=0;render()}else if(key==='furi'){S.furi=t.checked;save();furiState()}else if(key==='font'){S.font=Number(t.value);save();furiState()}else if(key==='verb')verbTable(Number(t.value));else if(key==='noun')updateNoun();else if(t.id==='import-state'){try{const file=t.files[0];if(!file)return;if(file.size>10e6)throw Error();const state=JSON.parse(await file.text());if((state.bookId&&state.bookId!==window.BOOK_ID)||(!state.bookId&&window.BOOK_ID!=='beginner')){toast('请切换到这份记录对应的册别后再导入；旧版记录属于初级。');return}if(state.version!==1||!Array.isArray(state.learned)||!Array.isArray(state.wrong)||typeof state.notes!=='object'||typeof state.cards!=='object')throw Error();try{localStorage.setItem(KEY+'-before-import',JSON.stringify(S))}catch{}S={...JSON.parse(JSON.stringify(DEFAULT)),...state};retireScopeV27();save();$('#dialog').close();render();toast('已导入')}catch{toast('文件格式不正确')}}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.note){S.notes[t.dataset.note]=t.value;save()}});
function setupCanvas(id='writing'){const canvas=document.getElementById(id),ctx=canvas.getContext('2d');let down=false;ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle='#355b70';const pos=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*canvas.width/b.width,(e.clientY-b.top)*canvas.height/b.height]};canvas.addEventListener('pointerdown',e=>{down=true;canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...pos(e))});canvas.addEventListener('pointermove',e=>{if(down){ctx.lineTo(...pos(e));ctx.stroke()}});canvas.addEventListener('pointerup',()=>down=false);canvas.addEventListener('pointercancel',()=>down=false)}
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.isComposing)return;if($('#dialog').open){if(!document.querySelector('.kana-direction-pad'))return;const direction={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key],target=direction&&kanaNeighborV39(currentKanaCardV39,direction);if(direction){e.preventDefault();if(target)kanaCard(target)}return;}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const next=$(`.reading-pager button:${e.key==='ArrowRight'?'last-child':'first-child'}`)||$(`.pager button[data-action="course-step"]:${e.key==='ArrowRight'?'last-child':'first-child'}`)||$(`.reference-pager a:${e.key==='ArrowRight'?'last-child':'first-child'}`)||$(`.sequence-pager a:${e.key==='ArrowRight'?'last-child':'first-child'}`)||$(`.sequence-pager button:${e.key==='ArrowRight'?'last-child':'first-child'}`);if(next&&!next.disabled){e.preventDefault();next.click()}}});
installV8Navigation();
installPopupsV47();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js?v=47').catch(()=>{});render();

document.addEventListener('official-audio-error',e=>toast(e.detail));
