/* Azzurra - data loader
   data/*.json を読み込んでからアプリを起動します。
   Pages CMS で JSON を編集して保存すると、GitHub Pages に自動反映されます。 */
var DATA = null;
function loadData(){
  var files = ['works','characters','stories','couples','songs'];
  return Promise.all(files.map(function(name){
    return fetch('data/' + name + '.json', {cache:'no-cache'}).then(function(r){
      if(!r.ok) throw new Error(name + '.json: ' + r.status);
      return r.json();
    });
  })).then(function(parts){
    DATA = {works:parts[0], characters:parts[1], stories:parts[2], couples:parts[3], songs:parts[4]};
  });
}
loadData().then(function(){ initApp(); }).catch(function(e){
  document.getElementById('app').innerHTML =
    '<div class="wrap"><section><p>データの読み込みに失敗しました。'
    + 'ローカルで開く場合は、README の手順で簡易サーバーを起動してください。</p>'
    + '<p>' + String(e && e.message || e) + '</p></section></div>';
});
function initApp(){
var works = DATA.works, chars = DATA.characters, stories = DATA.stories,
    couples = DATA.couples, songs = DATA.songs;
var workById = {}, charById = {}, storyById = {};
works.forEach(function(w){ workById[w.id]=w; });
var workIdx={}; works.forEach(function(w,i){ workIdx[w.id]=i; });
works.sort(function(a,b){return (a.sortOrder||0)-(b.sortOrder||0);});
workIdx={}; works.forEach(function(w,i){ workIdx[w.id]=i; });
chars.sort(function(a,b){ return workIdx[a.workId]-workIdx[b.workId] || (a.sortOrder||0)-(b.sortOrder||0); });
stories.sort(function(a,b){ return workIdx[a.workId]-workIdx[b.workId] || (a.sortOrder||0)-(b.sortOrder||0); });
chars.forEach(function(c,i){ c.no=i+1; charById[c.id]=c; });
stories.forEach(function(s){ storyById[s.id]=s; });
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(m){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }
function pad(n){ return ('00'+n).slice(-3); }
function workColor(wid){ var w=workById[wid]; return w? w.themeColor : '#7fb3d9'; }
function charImg(c){ return c.mainImageFile || c.iconFile || null; }
function faceHTML(c, cls){
  var img = c.iconFile || c.mainImageFile;
  if(img) return '<img src="'+esc(img)+'" alt="'+esc(c.name)+'" loading="lazy">';
  return '<span class="mono" style="--cc:'+esc(c.themeColor||workColor(c.workId))+'">'+esc(c.name.charAt(0))+'</span>';
}
function plateHTML(c){
  var img = charImg(c);
  if(img) return '<img src="'+esc(img)+'" alt="'+esc(c.name)+'" loading="lazy">';
  return '<span class="mono" style="--cc:'+esc(c.themeColor||workColor(c.workId))+'">'+esc(c.name.charAt(0))+'</span>';
}
function charCard(c){
  return '<a class="char-card" href="#/char/'+c.id+'">'
    +'<span class="plate">'+plateHTML(c)+'</span>'
    +'<span class="body"><span class="work" style="--wc:'+esc(workColor(c.workId))+'">'+esc(c.workTitle)+'</span>'
    +'<span class="name">'+esc(c.name)+'</span>'
    +(c.reading?'<span class="reading">'+esc(c.reading)+'</span>':'')
    +(c.catchphrase?'<span class="catch">「'+esc(c.catchphrase)+'」</span>':'')
    +'</span></a>';
}
function badgeHTML(s){
  var b='';
  if(s.badge==='パロ') b+='<span class="badge paro">パロ</span>';
  if(s.badge==='設定') b+='<span class="badge settei">設定</span>';
  return b;
}
function storyRow(s,i){
  return '<a class="story-row" href="#/story/'+s.id+'">'
    +'<span class="idx">'+(i+1)+'</span>'
    +'<span><span class="t">'+badgeHTML(s)+esc(s.title)+'</span>'
    +'<span class="s" style="display:block">'+esc(s.workTitle)+' ／ '+esc(s.kindLabel)+'・'+esc(s.formatLabel)
    +(s.characters.length?' ／ '+s.characters.map(function(x){return esc(x.name);}).join('、'):'')
    +'</span></span><span class="arrow">›</span></a>';
}
function coupleCard(cp){
  var a=charById[cp.characters[0].id], b=charById[cp.characters[1].id];
  if(!a||!b) return '';
  return '<div class="couple-card"><div class="faces">'
    +'<span class="face">'+faceHTML(a)+'</span><span class="heart">♥</span><span class="face">'+faceHTML(b)+'</span></div>'
    +'<h3>'+esc(cp.name)+'</h3>'
    +'<div class="pair"><a href="#/char/'+a.id+'">'+esc(a.name)+'</a> × <a href="#/char/'+b.id+'">'+esc(b.name)+'</a></div>'
    +'<div class="work">'+esc(cp.workTitle)+'</div></div>';
}
function songRow(s){
  var href = s.targetType==='character' ? '#/char/'+s.targetId
           : s.targetType==='work' ? '#/work/'+s.targetId : '#/couples';
  var title = s.url ? '<a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.title)+' ↗</a>' : esc(s.title);
  return '<div class="song-row"><span class="note">♪</span><span class="t">'+title
    +(s.artist?' <span style="color:var(--sub);font-size:.85em">/ '+esc(s.artist)+'</span>':'')
    +'</span><span class="who"><a href="'+href+'">'+esc(s.targetLabel)+'</a></span></div>';
}
function secHead(en,title,moreHref,moreLabel){
  return '<div class="sec-head"><span class="en">'+en+'</span><h2>'+title+'</h2>'
    +(moreHref?'<a class="more" href="'+moreHref+'">'+moreLabel+' ›</a>':'')+'</div>';
}

/* ---------- views ---------- */
function worldCard(w,i){
  var wc=chars.filter(function(c){return c.workId===w.id;});
  var faces=wc.slice(0,6).map(function(c){
    return '<span class="face">'+faceHTML(c)+'</span>';
  }).join('');
  return '<a class="world-card" style="--wc:'+esc(w.themeColor)+'" href="#/work/'+w.id+'">'
    +'<span class="wno">WORLD '+(i+1)+'</span>'
    +'<h3>'+esc(w.title)+'</h3>'
    +(w.description?'<p>'+esc(w.description)+'</p>':'')
    +'<span class="foot"><span class="faces">'+faces+'</span>'
    +'<span class="enter">この世界へ ›</span></span></a>';
}
function luceOmbraWorks(){
  function item(id,desc){
    var w=workById[id]; if(!w) return '';
    return '<a class="fr-work" href="#/work/'+w.id+'"><span class="fr-title">'+esc(w.title)+'</span><span class="fr-desc">'+desc+'</span></a>';
  }
  return '<section class="fairrain"><h2>『Luce』と『Ombra』について</h2>'
    +'<div class="fr-head"><div><h3>『Luce』</h3><p>平凡で退屈な日常<br>少しだけ不思議な何かが残っている</p></div>'
    +'<div><h3>『Ombra』</h3><p>刺激的で残酷な非日常<br>皆が当たり前に能力を持っている</p></div></div>'
    +'<div class="fr-center">'+item(3,'大正時代を舞台にした、妖と人間のお話')+'</div>'
    +'<div class="fr-cols"><div class="fr-col">'
    +item(2,'差がテーマのシリアスBL')
    +item(4,'とある四兄弟と隣人達のほのぼのBL')
    +item(5,'お嬢様学園が舞台の百合ミステリー')
    +'</div><div class="fr-col">'
    +item(1,'異世界転移した平凡な少女の<br>冒険ファンタジー')
    +item(8,'追放された魔法少女達の物語')
    +item(6,'裏社会に魅入られた少女と、神の子')
    +item(7,'魔法が禁止された世界で、<br>魔力と科学の歴史を巡る物語')
    +'</div></div>'
    +(works.filter(function(w){return [1,2,3,4,5,6,7,8].indexOf(w.id)<0;}).length?'<div class="fr-center">'+works.filter(function(w){return [1,2,3,4,5,6,7,8].indexOf(w.id)<0;}).map(function(w){return item(w.id,'');}).join('')+'</div>':'')
    +'<div class="fr-note"><p>特別なケースを除いて、両方の世界を行き来することは不可能である。<br>'
    +'また、世界の中の魔力が増幅すると日常が崩壊してしまい、<br>魔力そのものが無くなると世界が機能しなくなってしまう。<br>'
    +'その為、魔力を抑え込む役割の「神様」と<br>魔力を一定量放出し続ける「魔女」が<br>それぞれ世界に存在していなくてはならない。<br>'
    +'「神様」は概念として存在し、「魔女」は人間になり済まして現世で暮らしている</p>'
    +'</div></section>';
}
function viewHome(){
  return '<div class="top-visual"><div class="logo-slot"><img class="site-logo" src="images/logo-azzurra.png" alt="Azzurra"></div>'
    +'<div class="kv-slot"><img class="keyvisual" src="images/keyvisual.jpg" alt="Azzurra キービジュアル"></div></div>'
    +'<div class="wrap"><section class="world-intro">'
    +'<p class="wi-lead">『Luce』と『Ombra』の二つの世界から成る『Azzurra』<br>その中で紡がれる少年少女達の物語<br>それが『Azzurra』です。</p>'
    +'<div class="wi-box">'
    +'<p>むかしむかし、『大正』と呼ばれたその時代<br>森の奥の小さな神社に祭られていた神様がいました<br>大した力もない神様は、その土地に住む人間や妖怪達と仲良く暮らしていました</p>'
    +'<p>時は経ち、『平成』と名の付けられた時代が始まったばかりの頃<br>世間では奇妙な病気が流行り始めました</p>'
    +'<p class="wi-key">『魔女病』</p>'
    +'<p>それは若い少女に破壊の力を与えてしまう病気<br>その病にかかった少女は『魔法少女』と呼ばれ、与えられた能力で好き勝手に暴れました</p>'
    +'<p>そして患者の中に一人、『神』に等しい能力を持った少女が現れてしまいました。</p>'
    +'<p>小さな神様は、その少女による世界の崩壊を恐れました<br>かつて友人や愛しい人と過ごした世界を、守り続けたい。</p>'
    +'<p>神様は最期に少しだけ残っていた力で、魔女になった少女全員を世界から追放しました。</p>'
    +'<p>神様が守ろうとした世界、その名は『Luce』<br>不思議な力が少しだけ残る、平和主義者で溢れた退屈な世界</p>'
    +'<p>追放された少女達が作り上げた世界、その名は『Ombra』<br>特殊な能力を持った人類が争いを繰り返す、残酷な世界</p>'
    +'</div></section>'
    +luceOmbraWorks()
    +'<div class="sns-links">'
    +'<a href="https://x.com/mikurusosaku" target="_blank" rel="noopener" aria-label="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z"/></svg></a>'
    +'<a href="https://www.instagram.com/_mmmao_bear" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg></a>'
    +'<a href="https://www.pixiv.net/users/3008376" target="_blank" rel="noopener" aria-label="pixiv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.2 6.2c1.9 0 3.1 1.1 3.1 2.9 0 1.9-1.3 3-3.2 3h-1.6v3.4h-2.3V8.2h4zm-.2 4.2c.7 0 1-.5 1-1.3s-.4-1.2-1-1.2h-1.5v2.5H15z"/></svg></a>'
    +'</div>'
    +'</div>';
}
function viewWorks(){
  return '<div class="wrap"><section>'+secHead('WORKS','作品')
  +'<div class="work-text-list">'+works.map(function(w){
    var hasMain=stories.some(function(x){return x.workId===w.id&&x.kind==='main';});
    return '<article class="work-text" style="--wc:'+esc(w.themeColor)+'"><h3>'+esc(w.title)+'</h3>'
    +(w.description?'<p>'+esc(w.description)+'</p>':'')
    +'<div class="work-links"><a href="#/chars?work='+w.id+'">キャラクター一覧</a>'
    +(hasMain?'<a href="#/stories?work='+w.id+'&tab=main">本編を読む</a>':'')
    +'<a href="#/stories?work='+w.id+'&tab=short">短編</a>'
    +(w.links||[]).map(function(l){return '<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+' ↗</a>';}).join('')
    +'</div></article>';}).join('')+'</div></section></div>';
}
var charFilter={q:'',work:0};
function viewChars(){
  var chips='<button type="button" class="chip'+(charFilter.work===0?' on':'')+'" data-work="0">すべて<span class="n">'+chars.length+'</span></button>'
    +works.map(function(w){
      var n=chars.filter(function(c){return c.workId===w.id;}).length;
      return '<button type="button" class="chip'+(charFilter.work===w.id?' on':'')+'" data-work="'+w.id+'">'+esc(w.title)+'<span class="n">'+n+'</span></button>';
    }).join('');
  return '<div class="wrap"><section>'+secHead('CHARACTER','キャラクター')
    +'<div class="toolbar"><label class="search"><span aria-hidden="true">🔍</span>'
    +'<input id="charSearch" type="search" placeholder="名前・フリガナ・キーワードで探す" value="'+esc(charFilter.q)+'"></label>'
    +'<div class="chips" id="charChips">'+chips+'</div></div>'
    +'<div id="charResults"></div></section></div>';
}
function renderCharResults(){
  var q=charFilter.q.trim().toLowerCase();
  var el=document.getElementById('charResults'); if(!el) return;
  var html='', total=0;
  works.forEach(function(w){
    if(charFilter.work && w.id!==charFilter.work) return;
    var list=chars.filter(function(c){
      if(c.workId!==w.id) return false;
      if(!q) return true;
      var hay=(c.name+' '+c.reading+' '+c.catchphrase+' '+c.basicProfile+' '+c.profile.map(function(p){return p.label+' '+p.value;}).join(' ')).toLowerCase();
      return hay.indexOf(q)>=0;
    });
    if(!list.length) return;
    total+=list.length;
    html+='<div class="work-frame" style="--wc:'+esc(w.themeColor)+'"><h3><a href="#/work/'+w.id+'">'+esc(w.title)+'</a><span>'+list.length+'人</span></h3>'
      +'<div class="chars">'+list.map(charCard).join('')+'</div></div>';
  });
  el.innerHTML='<div class="result-count">'+total+'人</div>'
    +(total?html:'<div class="empty">見つかりませんでした。</div>');
}
function viewWork(w){
  var wc=chars.filter(function(c){return c.workId===w.id;});
  var ws=stories.filter(function(s){return s.workId===w.id;});
  var wcp=couples.filter(function(x){return x.workId===w.id;});
  var wsg=songs.filter(function(s){return s.targetType==='work'&&s.targetId===w.id;});
  var html='<div class="wrap"><div class="crumb"><a href="#/works">作品</a><span>›</span><span>'+esc(w.title)+'</span></div>'
    +'<div class="work-head" style="--wc:'+esc(w.themeColor)+'"><h1>'+esc(w.title)+'</h1>'
    +(w.description?'<p>'+esc(w.description)+'</p>':'')
    +'<div class="meta"><span class="pill">キャラ <b>'+wc.length+'人</b></span>'
    +(ws.length?'<span class="pill">お話 <b>'+ws.length+'話</b></span>':'')
    +(wcp.length?'<span class="pill">カップリング <b>'+wcp.length+'組</b></span>':'')+'</div>'
    +w.links.map(function(l){return '<a class="ext" href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+'で読む ↗</a>';}).join('')
    +'</div>'
    +'<section>'+secHead('CHARACTER','登場人物')
    +'<div class="chars">'+wc.map(charCard).join('')+'</div></section>';
  if(w.gallery&&w.gallery.length) html+='<section>'+secHead('GALLERY','ギャラリー')+'<div class="gallery">'
    +w.gallery.map(function(g){var f=typeof g==='string'?g:g.file;var cap=typeof g==='string'?'':(g.caption||'');
      return '<figure><img src="'+esc(f)+'" alt="'+esc(w.title)+'" loading="lazy">'
      +(cap?'<figcaption>'+esc(cap)+'</figcaption>':'')+'</figure>';}).join('')
    +'</div></section>';
  if(ws.length) html+='<section>'+secHead('STORY','お話')
    +'<div class="story-list">'+ws.map(storyRow).join('')+'</div></section>';
  if(wcp.length) html+='<section>'+secHead('COUPLE','カップリング')
    +'<div class="couple-grid">'+wcp.map(coupleCard).join('')+'</div></section>';
  if(wsg.length) html+='<section>'+secHead('MUSIC','作品のイメージソング')
    +'<div class="song-list">'+wsg.map(songRow).join('')+'</div></section>';
  return html+'</div>';
}
function viewChar(c){
  var w=workById[c.workId];
  var siblings=chars.filter(function(x){return x.workId===c.workId;});
  var idx=siblings.indexOf(c);
  var prev=siblings[idx-1], next=siblings[idx+1];
  var myCouples=couples.filter(function(cp){return cp.characters.some(function(x){return x.id===c.id;});});
  var mySongs=songs.filter(function(s){return s.targetType==='character'&&s.targetId===c.id;});
  var myStories=stories.filter(function(s){return s.characterIds.indexOf(c.id)>=0;});
  var html='<div class="wrap"><div class="crumb"><a href="#/chars">キャラクター</a><span>›</span>'
    +'<a href="#/work/'+w.id+'">'+esc(w.title)+'</a><span>›</span><span>'+esc(c.name)+'</span></div>'
    +'<div class="plate-head"><div class="plate-img">'+plateHTML(c)
    +'</div><div>'
    +'<a class="work-tag" style="--wc:'+esc(w.themeColor)+'" href="#/work/'+w.id+'">'+esc(w.title)+'</a>'
    +'<h1>'+esc(c.name)+'</h1>'
    +(c.reading?'<div class="reading">'+esc(c.reading)+'</div>':'')
    +(c.catchphrase?'<div class="catch-quote">「'+esc(c.catchphrase)+'」</div>':'')
    +(c.basicProfile?'<p class="basic">'+esc(c.basicProfile)+'</p>':'')
    +'</div></div>';
  if(c.profile.length){
    html+='<section>'+secHead('PROFILE','プロフィール')
      +'<table class="profile-table"><tbody>'
      +c.profile.map(function(p){return '<tr><th>'+esc(p.label)+'</th><td>'+esc(p.value)+'</td></tr>';}).join('')
      +'</tbody></table></section>';
  }
  if(c.sampleLines.length){
    html+='<section>'+secHead('VOICE','セリフ')
      +'<div class="lines">'+c.sampleLines.map(function(l){return '<div class="line">「'+esc(l)+'」</div>';}).join('')+'</div></section>';
  }
  if(c.gallery.length){
    html+='<section>'+secHead('GALLERY','ギャラリー')+'<div class="gallery">'
      +c.gallery.map(function(g){return '<figure><img src="'+esc(g.file)+'" alt="'+esc(c.name)+'" loading="lazy">'
        +(g.caption?'<figcaption>'+esc(g.caption)+'</figcaption>':'')+'</figure>';}).join('')
      +'</div></section>';
  }
  if(myCouples.length){
    html+='<section>'+secHead('COUPLES','カップリング')
      +'<div class="couple-grid">'+myCouples.map(coupleCard).join('')+'</div></section>';
  }
  if(mySongs.length){
    html+='<section>'+secHead('MUSIC','イメージソング')
      +'<div class="song-list">'+mySongs.map(songRow).join('')+'</div></section>';
  }
  if(myStories.length){
    html+='<section>'+secHead('STORY','登場するお話')
      +'<div class="story-list">'+myStories.map(storyRow).join('')+'</div></section>';
  }
  html+='<div class="prevnext">'
    +(prev?'<a href="#/char/'+prev.id+'"><span class="dir">← 前のキャラ</span><div class="t">'+esc(prev.name)+'</div></a>':'<span class="spacer"></span>')
    +(next?'<a class="next" href="#/char/'+next.id+'"><span class="dir">次のキャラ →</span><div class="t">'+esc(next.name)+'</div></a>':'<span class="spacer"></span>')
    +'</div></div>';
  return html;
}
var storyFilter={work:0,tab:'main'};
function viewStories(){
  var chips='<button type="button" class="chip'+(storyFilter.work===0?' on':'')+'" data-swork="0">すべての作品</button>'
    +works.filter(function(w){return stories.some(function(s){return s.workId===w.id;});}).map(function(w){
      return '<button type="button" class="chip'+(storyFilter.work===w.id?' on':'')+'" data-swork="'+w.id+'">'+esc(w.title)+'</button>';
    }).join('');
  var tabs=[['main','本編'],['short','短編']].map(function(k){
    return '<button type="button" class="chip tab'+(storyFilter.tab===k[0]?' on':'')+'" data-stab="'+k[0]+'">'+k[1]+'</button>';
  }).join('');
  return '<div class="wrap"><section>'+secHead('STORY','お話')
    +'<div class="toolbar"><div class="chips" id="storyTabs" style="margin-top:0">'+tabs+'</div>'
    +'<div class="chips" id="storyWorkChips">'+chips+'</div></div>'
    +'<div id="storyResults"></div></section></div>';
}
function renderStoryResults(){
  var el=document.getElementById('storyResults'); if(!el)return;
  var html='', total=0;
  works.forEach(function(w){
    if(storyFilter.work && w.id!==storyFilter.work) return;
    var list=stories.filter(function(s){return s.workId===w.id && s.kind===storyFilter.tab;});
    if(!list.length) return;
    total+=list.length;
    html+='<div class="work-frame" style="--wc:'+esc(w.themeColor)+'"><h3><a href="#/work/'+w.id+'">'+esc(w.title)+'</a><span>'+list.length+'話</span></h3>';
    if(storyFilter.tab==='main'){
      html+='<div class="ep-numbers">'+list.map(function(s,i){
        return '<a href="#/story/'+s.id+'" title="'+esc(s.title)+'">'+(i+1)+'<span>'+esc(s.title)+'</span></a>';
      }).join('')+'</div>';
    } else {
      html+='<div class="short-list">'+list.map(function(s){
        return '<article class="short-item"><h4><a href="#/story/'+s.id+'">'+badgeHTML(s)+esc(s.title)+'</a></h4>'
        +(s.synopsis?'<p>'+esc(s.synopsis)+'</p>':'')
        +(s.characters.length?'<div class="appear-names">登場：'+s.characters.map(function(x){return esc(x.name);}).join('、')+'</div>':'')
        +'</article>';
      }).join('')+'</div>';
    }
    html+='</div>';
  });
  el.innerHTML='<div class="result-count">'+total+'話</div>'
    +(total?html:'<div class="empty">この条件のお話はありません。</div>');
}
function viewStory(s){
  var w=workById[s.workId];
  var siblings=stories.filter(function(x){return x.workId===s.workId;});
  var idx=siblings.indexOf(s);
  var prev=siblings[idx-1], next=siblings[idx+1];
  var html='<div class="wrap"><div class="reader">'
    +'<div class="crumb"><a href="#/stories">お話</a><span>›</span>'
    +'<a href="#/work/'+w.id+'">'+esc(w.title)+'</a></div>'
    +'<h1>'+badgeHTML(s)+esc(s.title)+'</h1>'
    +'<div class="meta"><span class="badge kind">'+esc(s.kindLabel)+'・'+esc(s.formatLabel)+'</span><span>'+esc(w.title)+'</span></div>';
  if(s.characters.length){
    html+='<div class="appear">'+s.characters.map(function(x){
      var c=charById[x.id]; if(!c)return '';
      return '<a href="#/char/'+c.id+'"><span class="face">'+faceHTML(c)+'</span>'+esc(c.name)+'</a>';
    }).join('')+'</div>';
  }
  if(s.synopsis) html+='<div class="synopsis">'+esc(s.synopsis)+'</div>';
  if(s.format==='manga' && s.pageFiles.length){
    html+='<div class="manga-pages">'+s.pageFiles.map(function(f,i){
      return '<img src="'+esc(f)+'" alt="'+esc(s.title)+' '+(i+1)+'ページ目" loading="lazy">';
    }).join('')+'</div>';
  }
  if(s.body){
    var paras=s.body.split(/\n{2,}/).map(function(p){return '<p>'+esc(p)+'</p>';}).join('');
    html+='<div class="story-body">'+paras+'</div>';
  }
  html+='<div class="prevnext">'
    +(prev?'<a href="#/story/'+prev.id+'"><span class="dir">← 前のお話</span><div class="t">'+badgeHTML(prev)+esc(prev.title)+'</div></a>':'<span class="spacer"></span>')
    +(next?'<a class="next" href="#/story/'+next.id+'"><span class="dir">次のお話 →</span><div class="t">'+badgeHTML(next)+esc(next.title)+'</div></a>':'<span class="spacer"></span>')
    +'</div></div></div>';
  return html;
}
function viewCouples(){
  var html='<div class="wrap"><section>'+secHead('COUPLE','カップリング');
  works.forEach(function(w){
    var list=couples.filter(function(cp){return cp.workId===w.id;});
    if(!list.length)return;
    html+='<h3 style="font-family:\'Shippori Mincho\',serif;margin:26px 0 12px;color:'+esc(w.themeColor)+'">'+esc(w.title)+'</h3>'
      +'<div class="couple-grid">'+list.map(coupleCard).join('')+'</div>';
  });
  return html+'</section></div>';
}
var songQ='';
function viewSongs(){
  return '<div class="wrap"><section>'+secHead('MUSIC','イメージソング')
    +'<div class="toolbar"><label class="search"><span aria-hidden="true">♪</span>'
    +'<input id="songSearch" type="search" placeholder="曲名・キャラ名・作品名で探す" value="'+esc(songQ)+'"></label></div>'
    +'<div id="songResults"></div></section></div>';
}
function renderSongResults(){
  var q=songQ.trim().toLowerCase();
  var list=songs.filter(function(s){
    return !q || (s.title+' '+s.targetLabel).toLowerCase().indexOf(q)>=0;
  });
  var el=document.getElementById('songResults');
  if(!el)return;
  el.innerHTML='<div class="result-count">'+list.length+'曲</div>'
    +(list.length?'<div class="song-list">'+list.map(songRow).join('')+'</div>'
      :'<div class="empty">見つかりませんでした。</div>');
}

/* ---------- router ---------- */
var NAV=[['#/','TOP','トップ'],['#/works','WORKS','作品'],['#/chars','CHARACTER','キャラクター'],
  ['#/stories','STORY','お話']];
function renderNav(active){
  document.getElementById('nav').innerHTML='<a class="brand" href="#/">Azzurra<span class="dot">.</span></a>'
    +NAV.slice(1).map(function(n){
      return '<a href="'+n[0]+'" class="mi'+(active===n[0]?' on':'')+'"><span class="en">'+n[1]+'</span><span class="jp">'+n[2]+'</span></a>';
    }).join('');
}
function route(){
  var hash=location.hash||'#/';
  var qpos=hash.indexOf('?'); var query={};
  if(qpos>=0){ hash.slice(qpos+1).split('&').forEach(function(kv){var p=kv.split('=');query[p[0]]=decodeURIComponent(p[1]||'');}); hash=hash.slice(0,qpos); }
  if(query.work){ charFilter.work=+query.work; storyFilter.work=+query.work; }
  if(query.tab) storyFilter.tab=query.tab;
  var parts=hash.replace(/^#\//,'').split('/');
  var app=document.getElementById('app');
  var active='#/';
  if(parts[0]===''||parts[0]==null){ app.innerHTML=viewHome(); active='#/'; }
  else if(parts[0]==='works'){ app.innerHTML=viewWorks(); active='#/works'; }
  else if(parts[0]==='work'&&workById[parts[1]]){ app.innerHTML=viewWork(workById[parts[1]]); active='#/works'; }
  else if(parts[0]==='chars'){ app.innerHTML=viewChars(); active='#/chars'; bindChars(); }
  else if(parts[0]==='char'&&charById[parts[1]]){ app.innerHTML=viewChar(charById[parts[1]]); active='#/chars'; }
  else if(parts[0]==='stories'){ app.innerHTML=viewStories(); active='#/stories'; bindStories(); }
  else if(parts[0]==='story'&&storyById[parts[1]]){ app.innerHTML=viewStory(storyById[parts[1]]); active='#/stories'; }
  else if(parts[0]==='couples'){ app.innerHTML=viewCouples(); active='#/couples'; }
  else if(parts[0]==='songs'){ app.innerHTML=viewSongs(); active='#/songs'; bindSongs(); }
  else { app.innerHTML=viewHome(); }
  renderNav(active);
  window.scrollTo(0,0);
}
function bindChars(){
  renderCharResults();
  var input=document.getElementById('charSearch');
  input.addEventListener('input',function(){ charFilter.q=input.value; renderCharResults(); });
  document.getElementById('charChips').addEventListener('click',function(e){
    var b=e.target.closest('[data-work]'); if(!b)return;
    charFilter.work=+b.getAttribute('data-work');
    document.querySelectorAll('#charChips .chip').forEach(function(x){x.classList.toggle('on',x===b);});
    renderCharResults();
  });
}
function bindStories(){
  renderStoryResults();
  document.getElementById('storyWorkChips').addEventListener('click',function(e){
    var b=e.target.closest('[data-swork]'); if(!b)return;
    storyFilter.work=+b.getAttribute('data-swork');
    document.querySelectorAll('#storyWorkChips .chip').forEach(function(x){x.classList.toggle('on',x===b);});
    renderStoryResults();
  });
  document.getElementById('storyTabs').addEventListener('click',function(e){
    var b=e.target.closest('[data-stab]'); if(!b)return;
    storyFilter.tab=b.getAttribute('data-stab');
    document.querySelectorAll('#storyTabs .chip').forEach(function(x){x.classList.toggle('on',x===b);});
    renderStoryResults();
  });
}
function bindSongs(){
  renderSongResults();
  var input=document.getElementById('songSearch');
  input.addEventListener('input',function(){ songQ=input.value; renderSongResults(); });
}
window.addEventListener('hashchange',route);
route();
}
