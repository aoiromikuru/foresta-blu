/* Foresta Blu - data loader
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
chars.sort(function(a,b){ return workIdx[a.workId]-workIdx[b.workId]; });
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
function viewHome(){
  var castNames=[['本村若菜',90],['星月悠斗',77],['グラウカ',83]];
  var cast=castNames.map(function(nm){
    var c=chars.filter(function(x){return x.name===nm[0]&&x.mainImageFile;})[0];
    if(!c) return '';
    return '<a href="#/char/'+c.id+'" aria-label="'+esc(c.name)+'（'+esc(c.workTitle)+'）" style="height:'+nm[1]+'%">'
      +'<img src="'+esc(c.mainImageFile)+'" alt="'+esc(c.name)+'">'
      +'<span class="nm">'+esc(c.name)+'</span></a>';
  }).join('');
  var featured=chars.filter(function(c){return c.catchphrase&&(c.iconFile||c.mainImageFile);}).slice(0,8);
  var recentStories=stories.slice(-6).reverse();
  return '<div class="kv"><div class="wrap">'
    +'<div class="kv-copy"><span class="catch-v">蒼い森の向こうで、物語が待っている。</span>'
    +'<h1>Foresta <span class="blu">Blu</span></h1>'
    +'<p class="subtitle">蒼色の庭</p>'
    +'<p class="world">異世界を逃げ続ける少女。図書室で出会った少年たち。妖の見える青年と、小さな神様。家族の食卓。華やかな学園の裏側。路地の奥の店。魔法を禁じられた国。魔女病にかかった魔法少女たち。<br>八つの世界で、それぞれの物語が息づいている。</p>'
    +'<div class="kv-menu">'
    +'<a class="main" href="#/works"><span class="en">WORKS</span><span class="jp">作品</span></a>'
    +'<a href="#/chars"><span class="en">CHARACTER</span><span class="jp">キャラクター</span></a>'
    +'<a href="#/stories"><span class="en">STORY</span><span class="jp">お話</span></a>'
    +'</div></div>'
    +'<div class="kv-cast">'+cast+'</div>'
    +'</div></div>'
    +'<div class="intro"><span class="en">INTRODUCTION</span><h2>蒼色の庭へ、ようこそ</h2>'
    +'<p>Foresta Blu ― 蒼色の庭。<br>ここは、八つの物語が集まる場所です。</p>'
    +'<p>舞台も、時代も、生き方も違う彼らが、それぞれの世界で笑って、悩んで、誰かと出会っていく。英雄になれない少女も、平凡な日常を守る家族も、居場所を探す少年も――みんな、この庭の住人です。</p>'
    +'<p>気になる扉を開いてみてください。その先で、きっと誰かが待っています。</p>'
    +'<div class="rule"></div></div>'
    +'<div class="wrap">'
    +'<section>'+secHead('WORKS','作品')
    +'<div class="world-grid">'+works.map(worldCard).join('')+'</div></section>'
    +'<section>'+secHead('CHARACTER','キャラクター','#/chars','全員を見る')
    +'<div class="chars">'+featured.map(charCard).join('')+'</div></section>'
    +'<section>'+secHead('STORY','お話','#/stories','すべて読む')
    +'<div class="story-list">'+recentStories.map(storyRow).join('')+'</div></section>'
    +'<section><div class="menu-tiles">'
    +'<a class="menu-tile" href="#/couples"><span class="en">COUPLE</span><span class="jp">公式カップリング</span><span class="go">見る ›</span></a>'
    +'<a class="menu-tile" href="#/songs"><span class="en">MUSIC</span><span class="jp">イメージソング</span><span class="go">聴く ›</span></a>'
    +'</div></section>'
    +'</div>';
}
function viewWorks(){
  return '<div class="wrap"><section>'+secHead('WORKS','作品')
    +'<div class="world-grid">'+works.map(worldCard).join('')+'</div></section></div>';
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
  var list=chars.filter(function(c){
    if(charFilter.work && c.workId!==charFilter.work) return false;
    if(!q) return true;
    var hay=(c.name+' '+c.reading+' '+c.catchphrase+' '+c.basicProfile+' '
      +c.profile.map(function(p){return p.label+' '+p.value;}).join(' ')).toLowerCase();
    return hay.indexOf(q)>=0;
  });
  var el=document.getElementById('charResults');
  if(!el) return;
  el.innerHTML='<div class="result-count">'+list.length+'人</div>'
    +(list.length?'<div class="chars">'+list.map(charCard).join('')+'</div>'
      :'<div class="empty">見つかりませんでした。<br>別の言葉で探してみてください。</div>');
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
  if(ws.length) html+='<section>'+secHead('STORY','お話')
    +'<div class="story-list">'+ws.map(storyRow).join('')+'</div></section>';
  if(wcp.length) html+='<section>'+secHead('COUPLE','公式カップリング')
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
    html+='<section>'+secHead('COUPLES','公式カップリング')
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
var storyFilter={work:0,kind:'all'};
function viewStories(){
  var chips='<button type="button" class="chip'+(storyFilter.work===0?' on':'')+'" data-swork="0">すべての作品</button>'
    +works.filter(function(w){return stories.some(function(s){return s.workId===w.id;});}).map(function(w){
      return '<button type="button" class="chip'+(storyFilter.work===w.id?' on':'')+'" data-swork="'+w.id+'">'+esc(w.title)+'</button>';
    }).join('');
  var kinds=[['all','すべて'],['main','本編'],['short','短編'],['settei','設定'],['paro','パロ'],['manga','漫画']];
  var kchips=kinds.map(function(k){
    return '<button type="button" class="chip'+(storyFilter.kind===k[0]?' on':'')+'" data-skind="'+k[0]+'">'+k[1]+'</button>';
  }).join('');
  return '<div class="wrap"><section>'+secHead('STORY','お話')
    +'<div class="toolbar"><div class="chips" id="storyWorkChips" style="margin-top:0">'+chips+'</div>'
    +'<div class="chips" id="storyKindChips">'+kchips+'</div></div>'
    +'<div id="storyResults"></div></section></div>';
}
function renderStoryResults(){
  var list=stories.filter(function(s){
    if(storyFilter.work && s.workId!==storyFilter.work) return false;
    var k=storyFilter.kind;
    if(k==='main'&&s.kind!=='main')return false;
    if(k==='short'&&s.kind!=='short')return false;
    if(k==='settei'&&s.badge!=='設定')return false;
    if(k==='paro'&&s.badge!=='パロ')return false;
    if(k==='manga'&&s.format!=='manga')return false;
    return true;
  });
  var el=document.getElementById('storyResults');
  if(!el)return;
  el.innerHTML='<div class="result-count">'+list.length+'話</div>'
    +(list.length?'<div class="story-list">'+list.map(storyRow).join('')+'</div>'
      :'<div class="empty">この条件のお話はありません。</div>');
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
  var html='<div class="wrap"><section>'+secHead('COUPLE','公式カップリング');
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
  ['#/stories','STORY','お話'],['#/couples','COUPLE','カップリング'],['#/songs','MUSIC','イメージソング']];
function renderNav(active){
  document.getElementById('nav').innerHTML='<a class="brand" href="#/">Foresta <span class="blu">Blu</span><span class="dot">.</span></a>'
    +NAV.slice(1).map(function(n){
      return '<a href="'+n[0]+'" class="mi'+(active===n[0]?' on':'')+'"><span class="en">'+n[1]+'</span><span class="jp">'+n[2]+'</span></a>';
    }).join('');
}
function route(){
  var hash=location.hash||'#/';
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
  document.getElementById('storyKindChips').addEventListener('click',function(e){
    var b=e.target.closest('[data-skind]'); if(!b)return;
    storyFilter.kind=b.getAttribute('data-skind');
    document.querySelectorAll('#storyKindChips .chip').forEach(function(x){x.classList.toggle('on',x===b);});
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
