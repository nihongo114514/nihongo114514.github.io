
'use strict';
const Guide44=(()=>{
 const db=guideData44,canon=id=>String(id||'').replace(/^[IBA]([89]-(?:REF|COL|EXT)-)/,'$1');
 const read=(x,u)=>{
  if(x===(u?.ja||u?.word)&&u.ruby?.length)return jp(x,u.ruby);
  const nodes=db.annot[x]?.map(n=>typeof n==='string'?{text:n}:{text:n[0],reading:n[1]});
  return jp(x,nodes)
 };
 const plain=s=>String(s||'').replace(/[；：]/g,c=>c==='；'?'。':'，');
 function prose(s,u){
  return plain(s).split(/(「[^」]*」|『[^』]*』)/g).map((v,i)=>i%2&&v.length>2?(db.annot[v.slice(1,-1)]||v.slice(1,-1)===(u.ja||u.word)?v[0]+read(v.slice(1,-1),u)+v.at(-1):studyProseV18(v)):studyProseV18(v)).join('')
 }
 const unitID=u=>canon(u.word&&!u.ja?'word:'+u.id:u.id);
 const rules=u=>db.byId[unitID(u)]||(!u.id||u.id.startsWith('word:')&&!u.pos&&!u.word?db.legacy[u.ja]:null)||[];
 const context=(u,w)=>{
  const x=w.word||u.ja,z=w.meaning||u.zh||'',pos=w.pos||'',gloss=(z.replace(/^（[^）]*）/,'').split(/[。；;（]/)[0]||z).slice(0,54);
  const example=w.contexts?.find(e=>e.ja?.includes(x)&&e.ja!==x);
  const part=example?.parts?.find(p=>p.chunk.includes(x)&&p.note);
  if(part&&part.chunk.replace(/[，。、「」？！]/g,'')!==x&&part.chunk.length<34&&part.note.length>4&&!/助词|数量|数词|形容|助动词/.test(pos))return '「'+part.chunk.replace(/[、。？！]$/,'')+'」'+(part.role?'在句中表示'+part.role+'。':'。')+part.note;
  if(/^～|^~/.test(x)||pos.includes('接尾'))return '把「'+x.replace(/^[～~]/,'')+'」接在前面的词后，给它补上“'+gloss+'”这层含义。'+(/^[～~]/.test(x)?'波浪线所在的位置留给前面的词。':'');
  if(/[～~]$/.test(x)||pos.includes('接头'))return '「'+x.replace(/[～~]$/,'')+'」放在后一个词前面，给它添上“'+gloss+'”这层意思。';
  if(/接续|接続/.test(pos))return '接续词连接前后两句话。读到「'+x+'」时，用“'+gloss+'”把后一句和刚才说的内容连起来理解。';
  if(/助词|助詞/.test(pos))return ({
   は:'「は」作助词时读 wa。放在要谈的人、事或时间后面，后半句再说明它的情况。',
   が:'「が」跟在名词后，常标出谁做了某事或什么具有某种性质。放在一句话后面时，还可引出转折。',
   の:'「の」常把两个名词连起来。前一个说明归属或种类，后一个是实际要说的事物。',
   を:'「を」作助词读 o。放在名词后，标出动作的对象。与移动动词连用时也可以标出经过或离开的地方。',
   へ:'助词「へ」读 e，跟在地点或方向后面，说明人或物朝哪里移动。',
   で:'把「で」放在地点后可以说明动作在哪儿发生，放在交通工具或方法后可以说明怎样做。',
   に:'「に」跟在时间、地点或人后，分别可以说明何时发生、在哪里存在或向谁做这个动作。'
  })[x]||'助词跟在词或句子后面，说明它和后文的关系。这里「'+x+'」的作用是'+gloss+'。';
  if(/副/.test(pos))return '副词用来补充后面的动作或状态。「'+x+'」表示“'+gloss+'”，它本身不用随过去、否定改变词尾。';
  if(/连体|連体/.test(pos))return '连体词专门用来修饰后面的名词。把「'+x+'」直接放在所说的人或事物前，表示“'+gloss+'”。';
  if(/助动词|助動詞/.test(pos))return '助动词接在前面的词后，补充时间、肯否或语气。「'+x+'」在这里表示'+gloss+'。';
  if(/な形|形動|形动/.test(pos))return db.classes.a+'这里在「'+x+'」后加「な」就可以修饰名词。';
  if(/量词|数词|数量/.test(pos))return '「'+x+'」在这里表示“'+gloss+'”。按照这个单位的读法，整个数量读作「'+w.kana+'」。';
  if(/人名|姓氏|称呼/.test(pos))return '「'+x+'」读「'+w.kana+'」。'+(/さん$|君$/.test(x)?'末尾的「'+(x.endsWith('さん')?'さん':'君')+'」是对人的称呼，自己报姓名时省去。':'称呼对方时，通常在姓氏后面加「さん」。自己介绍姓名时直接说姓名，再加「です」。');
  if(/名|代词|代名|地名/.test(pos))return '「'+x+'」是用来指人、事物或概念的名词。放在「は」前可提出话题，放在「です」前可作礼貌判断。名词本身不随过去或否定改变词尾。';
  if(/寒暄|口语|常用|感叹|感動/.test(pos))return '「'+x+'」作为一个整体使用，表达“'+gloss+'”。'+(x.endsWith('ます')||x.endsWith('です')?'末尾是礼貌说法，适合对不熟悉的人说。':'说话时按「'+w.kana+'」连贯读出，结合对话场合理解。');
  return '「'+x+'」这里读「'+(w.kana||u.kana||x)+'」，表示“'+gloss+'”。'+(w.contexts?.[0]?.zh?'在例句里结合“'+w.contexts[0].zh+'”这层意思来理解。':'')
 };
 function kana(k){
  if(k.shapeNote)return k.shapeNote;
  const h=k.hira||'',a=k.kata||'';
  if(h.length>1)return '把「'+h[0]+'」和小写的「'+h[1]+'」合起来念成一拍，这叫拗音。片假名写作「'+a+'」，后一个字同样要小写。';
  const mark=h.normalize('NFD');
  if(mark.length>1)return '「'+mark[0]+'」右上加'+(mark.endsWith('\u309a')?'小圆圈「゜」，叫半浊点':'两点「゛」，叫浊点')+'，就得到「'+h+'」。片假名同样加记号，写作「'+a+'」。这两个字表示同一个音，各占一拍。';
  return '「'+h+'」是平假名，「'+a+'」是它的片假名写法。两种写法表示同一个音，各占一拍。'
 }
 function text(u,opts={}){
  return rules(u).map(n=>{const [b,x,c,step,why]=db.rules[n];return (b&&b!==x?'「'+b+'」 → 「'+x+'」。':'')+(db.classes[c]||'')+db.notes[step]+db.notes[why]}).join(' ')||opts.t?.tip||u.tip||u.note||''
 }
 function render(u,o={}){
  if(!u)return '';
  const t=o.t,w=o.w||t?.w||(u.word?u:null),x=u.ja||u.word||'',rs=rules(u),out=[];
  const line=v=>v&&out.push('<p>'+prose(v,u)+'</p>');
  const k=t?.k||o.k;
  if(k)line(kana(k));
  if(w&&!k){
   const p=w.pos||'';
   if(p.includes('自他动词'))line('这个词有两种用法。说事情自身的变化时叫自动词，说人对某个对象做动作时叫他动词。');
   else if(p.includes('自动词'))line('自动词说明谁做了动作，或什么发生了变化。用「が」可以指出动作或变化的主体。');
   else if(p.includes('他动词'))line('他动词说明对谁或对什么做动作。动作直接涉及的对象一般用「を」标出。');
   if(/上一段|下一段/.test(p))line(p.includes('上一段')?'「る」前的音在い段。い段排在う段上面，所以叫上一段。':'「る」前的音在え段。え段排在う段下面，所以叫下一段。');
  }
  const table=t?.g?.id?.startsWith('num-')?t.g:t?.related44?.find(g=>g.id.startsWith('num-'));
  if(table&&t?.variants44?.length>1)out.push('<a class="guide-index text-button" href="#grammar/numbers/'+esc(table.id)+'">'+esc(table.title)+' →</a>');
  const intro=db.notes[db.concept[unitID(u)]];
  if(intro&&!o.inline&&intro!==o.explanation)line(intro);
  for(const n of rs){
   const [b,a,c,step,why]=db.rules[n],steps=db.notes[step],meaning=db.notes[why];
   const title=b?(b===a?(a===x?'':read(b,u)):read(b,u)+'<span class="guide-arrow"> → </span>'+read(a,u)):'';
   const detail=steps===o.explanation?'':steps;
   if(!title&&!detail&&!meaning)continue;
   out.push('<div class="guide-rule">'+(title?'<div class="guide-change">'+title+'</div>':'')+(c?'<p>'+prose(db.classes[c],u)+'</p>':'')+(detail||meaning?'<p>'+prose(detail+meaning,u)+'</p>':'')+'</div>')
  }
  if(w&&!rs.length&&!k)line(context(u,w));
  if(t?.means44)for(const v of t.means44)if(v.meaning!==w.meaning)line(v.meaning);
  for(const g of [...(t?.related44||[]),...(t?.points||[])])if(g.explanation||g.summary)line(g.explanation||g.summary);
  if((u.tip||t?.tip)&&o.explanation!==(u.tip||t?.tip))line(u.tip||t.tip);
  const parts=(u.parts||[]).filter(p=>p.chunk&&p.note);
  if(!o.inline&&parts.length){
   out.push('<div class="guide-parts">'+parts.map(p=>'<div>'+jp(p.chunk,p.ruby)+(p.role?'<small>'+esc(p.role)+'</small>':'')+'<p>'+prose(p.note,u)+'</p></div>').join('')+'</div>')
  }
  if(!out.length&&o.inline&&parts.length)return '';
  if(!out.length)line(u.note||t?.c?.explanation||o.explanation||o.summary||'「'+x+'」读作「'+(u.kana||x)+'」，这里表示“'+(u.zh||u.meaning||'')+'”。');
  return '<div class="study-guide" data-guide="'+esc(unitID(u))+'">'+out.join('')+'</div>'
 }
 return {render,text,kana,rules,read,prose};
})();
