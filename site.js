/* =================================================================
   CONFIG — every "connect later" value lives here. Edit and re-save.
   ================================================================= */
var CONFIG = {
  // Match Centre: paste the PUBLISHED Google Sheet CSV URL.
  // File ▸ Share ▸ Publish to web ▸ choose the sheet ▸ Comma-separated values (.csv).
  // Columns (header row, any order): Date, Time, Opponent, Competition, Location, Status, GrunionScore, OpponentScore
  // One row per match, every season on the same tab. The season is worked out from the
  // Date (August to July), so a Season column is only used if a row has no readable date.
  // Status can stay blank; Cancelled, Postponed and Event are the only values that matter.
  // Time is optional (e.g. "1:00 PM") — shown with the date on every match that has one.
  // With no source, show the same recovery links as a failed refresh.
  SHEET_CSV_URL: "https://docs.google.com/spreadsheets/d/1BN4ctNLbtoy1-bPNNRM3WFc2SbpmM_YYNHLmVHCU0tA/gviz/tq?tqx=out:csv&gid=0",

  // The '78 Club patron roster: paste a PUBLISHED Google Doc OR Google Sheet URL.
  //  • Google Doc:  File ▸ Share ▸ Publish to web ▸ copy the link. In the doc, put each
  //    tier name on its own line (Founders' XV / Second XV) and list
  //    that tier's patrons on the lines beneath it — one name per line.
  //  • Google Sheet: File ▸ Share ▸ Publish to web ▸ .csv. Two columns — Tier, Name.
  //    (A published Sheet is the most reliable source.)
  // If disconnected, show a single unavailable message on the plaque.
  // Connected to the Patrons tab of the "Website Sheet" spreadsheet (gid 299262421).
  PATRONS_DOC_URL: "https://docs.google.com/spreadsheets/d/1BN4ctNLbtoy1-bPNNRM3WFc2SbpmM_YYNHLmVHCU0tA/gviz/tq?tqx=out:csv&gid=299262421",

  // Hall of Fame (history.html ▸ Greatest Grunions): paste a PUBLISHED Google Sheet CSV URL.
  // File ▸ Share ▸ Publish to web ▸ choose the "Hall of Fame" sheet ▸ Comma-separated values (.csv).
  // Two columns (header row): Name, Year  — Year is the first year with the Grunions (e.g. 78),
  // and may be left blank. Rows render in sheet order, top to bottom.
  // Leave "" to keep the built-in list already printed on the page.
  HOF_CSV_URL: "https://docs.google.com/spreadsheets/d/1BN4ctNLbtoy1-bPNNRM3WFc2SbpmM_YYNHLmVHCU0tA/gviz/tq?tqx=out:csv&gid=1804498175",

  // Newsletter: handled by Campaign Monitor's embedded form (markup + script
  // live in index.html). Subscribers go straight to the MER List.

  // The '78 Club — Legacy Donor program
  JOIN_78_URL:        "https://www.zeffy.com/en-US/ticketing/the-78-club-grunion-rfc-legacy-donors",   // Zeffy membership form (pay-what-you-can tiers; webhook → netlify/functions/club78-webhook.mjs)

  // General donations (footer "Chip In") — Zeffy donation form (opens in a new tab)
  DONATE_URL:         "https://www.zeffy.com/en-US/donation-form/grunion-rfc",

  // Sponsorship inquiries (business deal — email, not checkout)
  // NOTE: all club mail goes to the gmail below until the @sbrfc.com inboxes are live;
  // swap in the specific addresses here later.
  SPONSOR_EMAIL:      "grunionrugby@gmail.com",

  PLAYER_PHONE:       "+18056186510",
  PITCH_MAP:          "https://maps.google.com/?q=Elings+Park,+1298+Las+Positas+Rd,+Santa+Barbara,+CA+93105",

  // Giving conversations (The '78 Club "Start a Conversation")
  GIVING_NAME:        "Josh Timpe",
  GIVING_EMAIL:       "treasurer@sbrfc.com",
  GIVING_PHONE:       "",

  // Legal
  EIN:                "93-4659131",

  // ---------------------------------------------------------------
  // THE '78 CLUB — THE MERchives (MERchives.html)
  // Photos + documents pulled live from a shared Google Drive folder.
  // See the "Members Library — Google setup" walkthrough for how to get
  // these values. Leave any value "" and that part shows a friendly
  // "not connected yet" state — nothing looks broken.
  //
  // One read-only Google Drive API key (restricted to the Drive API):
  MEMBERS_DRIVE_API_KEY:           "AIzaSyDf5tLVz5ciYtGLpp67xB1tFEudFB2I0cI",
  //
  // Folder IDs. A folder's ID is the long code in its URL when you open
  // it in Drive: drive.google.com/drive/folders/THIS_PART_HERE
  //   • ROOT = the TOP-LEVEL shared "MERchives" folder. Inside it live the
  //     "Recent Photos" and "Legacy Photos" master folders — every folder
  //     placed inside a master becomes a tile in that section of the page,
  //     DISCOVERED AUTOMATICALLY. Add / rename / remove folders in Drive
  //     and the archive page updates itself.
  //   • DOCS = the "Documents" sub-folder. PDFs / Word docs go loose in
  //     here → the "Documents" list. (Excluded from the photo tiles.)
  //   • CURRENT is only a fallback for the home-page "match gallery" strip, used
  //     when no folder in "Recent Photos" is named for a season ("2026-2027").
  MEMBERS_DRIVE_ROOT_FOLDER_ID:    "1s2U73wvfC4eJQTXX55xeMDJO4cI4LGcK",  // top-level "MERchives" folder (Grunion Website shared drive)
  MEMBERS_DRIVE_DOCS_FOLDER_ID:    "1EWzDYyqOUrA1UUTjvTtsw144Dpu1fOSW",  // "Documents" sub-folder
  MEMBERS_DRIVE_CURRENT_FOLDER_ID: "1XmNplA1lpLYUzgK70QLeulzEUSosaW71",  // fallback photo folder (home page only)

  // Where any MERchives link points — the in-site archive page.
  MEMBERS_AREA_URL:   "/merchives"
};

/* ---------- shared helpers ---------- */
/* CSV → rows of cells. Handles quoted fields, doubled quotes and (unlike a split on
   newlines) line breaks INSIDE a quoted cell, which Google's CSV export produces
   whenever someone types a multi-line note into a sheet. Blank rows are dropped. */
function csvRows(text){
  var rows=[], row=[], cur='', q=false, i, c;
  text=String(text||'').replace(/\r\n?/g,'\n');
  for(i=0;i<text.length;i++){ c=text[i];
    if(q){
      if(c==='"'){ if(text[i+1]==='"'){ cur+='"'; i++; } else q=false; }
      else cur+=c;
    } else if(c==='"'){ q=true; }
    else if(c===','){ row.push(cur); cur=''; }
    else if(c==='\n'){ row.push(cur); rows.push(row); row=[]; cur=''; }
    else cur+=c;
  }
  if(cur.length || row.length){ row.push(cur); rows.push(row); }
  return rows.filter(function(r){ return r.some(function(v){ return v.trim().length; }); });
}
/* fetch() that gives up after `ms` (default 12 s) instead of leaving a section on
   "Loading…" forever when a request stalls. Rejects like a network error. */
function fetchTimeout(url, ms, opts){
  var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
  var o=opts||{}; if(ctrl) o.signal=ctrl.signal;
  var t=ctrl?setTimeout(function(){ ctrl.abort(); }, ms||12000):null;
  return fetch(url, o).then(function(r){ if(t) clearTimeout(t); return r; }, function(e){ if(t) clearTimeout(t); throw e; });
}

/* ---------- apply CONFIG to the page ---------- */
function applyConfig(){
  var yearEl=document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear(); // not every page has a footer year

  // EIN everywhere
  document.querySelectorAll('[data-ein]').forEach(function(el){
    if(CONFIG.EIN && CONFIG.EIN.indexOf('XX')===-1) el.textContent = CONFIG.EIN;
  });
  // giving contact
  setText('[data-giving-name]', CONFIG.GIVING_NAME, '[Contact Name]');
  setText('[data-giving-email]', CONFIG.GIVING_EMAIL, '[email]');
  setText('[data-giving-phone]', CONFIG.GIVING_PHONE, '[phone]');

  // wire data-link buttons
  document.querySelectorAll('[data-link]').forEach(function(a){
    var key = a.getAttribute('data-link');
    if(key==='playerText') setHref(a, 'sms:'+CONFIG.PLAYER_PHONE);
    if(key==='playerCall') setHref(a, 'tel:'+CONFIG.PLAYER_PHONE);
    if(key==='pitch') setHref(a, CONFIG.PITCH_MAP);
    if(key==='join78')  setHref(a, CONFIG.JOIN_78_URL);
    if(key==='members') setHref(a, CONFIG.MEMBERS_AREA_URL);
    if(key==='donate')  setHref(a, CONFIG.DONATE_URL);
    if(key==='sponsorMail'){
      a.href = 'mailto:'+CONFIG.SPONSOR_EMAIL+'?subject='+encodeURIComponent('Grunion Sponsorship');
    }
    if(key==='givingEmail'){
      var em = (CONFIG.GIVING_EMAIL && CONFIG.GIVING_EMAIL.indexOf('[')===-1) ? CONFIG.GIVING_EMAIL : CONFIG.SPONSOR_EMAIL;
      a.href = 'mailto:'+em+'?subject='+encodeURIComponent('The \'78 Club — Giving Conversation');
    }
  });
  function setHref(a,url){ if(url && url!=='#'){ a.href=url; if(url.indexOf('http')===0){a.target='_blank';a.rel='noopener';} } }
  function setText(sel,val,ph){ document.querySelectorAll(sel).forEach(function(el){ if(val && val!==ph && val.indexOf('[')===-1) el.textContent=val; }); }
}
applyConfig();

/* ---------- header: solid on scroll + mobile nav ---------- */
(function(){
  var head=document.getElementById('siteHead'), burger=document.getElementById('burger');
  var links=document.getElementById('navLinks');
  if(!head || !burger || !links) return;
  function onScroll(){ head.classList.toggle('solid', window.scrollY>20); }
  function menu(open){
    head.classList.toggle('open',open);
    burger.setAttribute('aria-expanded',String(open));
    if(open){ links.scrollTop=0; links.querySelector('a').focus({preventScroll:true}); }
  }
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});
  burger.addEventListener('click',function(){ menu(!head.classList.contains('open')); });
  links.addEventListener('click',function(e){ if(e.target.closest('a')) menu(false); });
  function outside(e){ if(head.classList.contains('open') && !head.contains(e.target)) menu(false); }
  document.addEventListener('focusin',outside);
  document.addEventListener('pointerdown',outside);
  window.addEventListener('resize',function(){ if(!burger.offsetWidth) menu(false); });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape' && head.classList.contains('open')){ menu(false); burger.focus(); }
  });
})();

/* ---------- hero variant via ?hero=fullbleed|split|duotone ---------- */
(function(){
  var v = new URLSearchParams(location.search).get('hero');
  if(v==='split'||v==='duotone'||v==='fullbleed') document.body.setAttribute('data-hero', v);
})();

/* ============================ MATCH CENTRE ============================ */
(function(){
  var listEl=document.getElementById('mcList'),
      toggleEl=document.getElementById('seasonToggle'),
      metaEl=document.getElementById('mcMeta');
  if(!listEl) return; // Match Centre lives on the homepage only

  var ticker=document.getElementById('ticker');
  var statusEl=document.getElementById('mcStatus');
  var staleTs=null;
  listEl.setAttribute('aria-busy','true');
  listEl.textContent='';
  var loading=document.createElement('div');
  loading.className='mc-state';
  loading.textContent='Loading fixtures…';
  listEl.appendChild(loading);

  function start(){
    if(CONFIG.SHEET_CSV_URL){
      // Google's published-CSV endpoint can be slow (1–10s). Render the last-seen
      // sheet from localStorage instantly, then fetch fresh data in the background
      // and only re-render if it actually changed.
      var CACHE_KEY='grunion-fixtures-csv', TS_KEY='grunion-fixtures-ts', cached=null, cachedTs=null;
      try{ cached=localStorage.getItem(CACHE_KEY); cachedTs=parseInt(localStorage.getItem(TS_KEY),10)||null; }catch(e){}
      if(cached){
        var cachedRows=parseCSV(cached);
        if(cachedRows.length){ render(cachedRows); } else { cached=null; }
      }
      // 10s timeout so a stalled Google request can't hang the section forever
      var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
      if(ctrl) setTimeout(function(){ ctrl.abort(); }, 10000);
      fetch(CONFIG.SHEET_CSV_URL, ctrl?{signal:ctrl.signal}:undefined)
        .then(function(r){ if(!r.ok) throw 0; return r.text(); })
        .then(function(txt){
          var rows=parseCSV(txt);
          if(rows.length){
            staleTs=null;
            try{ localStorage.setItem(CACHE_KEY, txt); localStorage.setItem(TS_KEY, String(Date.now())); }catch(e){}
            if(txt!==cached) render(rows); else stampMeta(); // unchanged data → no need to redraw
          } else throw new Error("No usable fixtures");
        })
        .catch(function(){
          if(cached){ staleTs=cachedTs||-1; stampMeta(); } // keep last-known-good, note its age
          else unavailable();
        });
    } else {
      unavailable();
    }
  }

  // Honest failure state — never present sample data as if it were real.
  function unavailable(){
    ticker.hidden=true;
    listEl.removeAttribute('aria-busy');
    statusEl.textContent='Fixtures temporarily unavailable.';
    toggleEl.innerHTML='';
    metaEl.hidden=true;
    listEl.innerHTML='<div class="mc-state">Fixtures are temporarily unavailable — please try again in a minute. '+
      'Game-day updates also post to <a href="https://www.facebook.com/GrunionRugby" target="_blank" rel="noopener">Facebook</a> and '+
      '<a href="https://www.instagram.com/santabarbaragrunionrugby" target="_blank" rel="noopener">Instagram</a>.</div>';
  }

  // "Updated <date>" tag on the record line while showing cached data whose
  // background refresh failed. Cleared again after a successful fetch.
  function stampMeta(){
    var el=metaEl.querySelector('.mc-updated');
    if(!staleTs){ if(el) el.remove(); return; }
    var txt=staleTs<1?'Update time unknown':'Updated '+new Date(staleTs).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    var age=ticker.querySelector('.ticker-date');
    if(!age){ age=document.createElement('small'); age.className='ticker-date'; ticker.appendChild(age); }
    age.textContent=txt;
    if(!el){ el=document.createElement('span'); el.className='mc-updated'; metaEl.appendChild(el); }
    el.textContent=txt;
  }

  function parseCSV(text){
    var lines=csvRows(text);
    if(lines.length<2) return [];
    var headers=lines[0].map(function(h){return h.trim().toLowerCase();});
    if(headers.indexOf('date')<0 || headers.indexOf('opponent')<0) return [];
    var map={season:'Season',division:'Division',date:'Date',time:'Time',kickoff:'Time',kickofftime:'Time',opponent:'Opponent',competition:'Competition',location:'Location',status:'Status',grunionscore:'GrunionScore',opponentscore:'OpponentScore'};
    var out=[];
    for(var i=1;i<lines.length;i++){
      var cells=lines[i]; var o={};
      headers.forEach(function(h,idx){ var key=map[h.replace(/[^a-z]/g,'')]; if(key) o[key]=(cells[idx]||'').trim(); });
      if(o.Opponent && (!isNaN(parseDate(o.Date)) || (!o.Date && o.Season))) out.push(o);
    }
    return out;
  }
  // Season from the match date: August to July, e.g. 12/5/2026 -> "2026-2027".
  function seasonOf(r){
    var d=parseDate(r.Date);
    if(isNaN(d)) return r.Season||'';
    var y=d.getFullYear()-(d.getMonth()<7?1:0);
    return y+'-'+(y+1);
  }
  function seasonsOf(rows){
    var s=[]; rows.forEach(function(r){ var k=seasonOf(r); if(k && s.indexOf(k)===-1) s.push(k); });
    s.sort().reverse(); return s;
  }
  // Local midnight today. Add ?asof=YYYY-MM-DD to the URL to preview another day.
  function todayDate(){
    var m=/[?&]asof=(\d{4}-\d{1,2}-\d{1,2})/.exec(location.search);
    var d=m?parseDate(m[1]):new Date(); d.setHours(0,0,0,0); return d;
  }
  // Parse dates as LOCAL time. new Date('2025-04-12') is treated as UTC midnight,
  // which displays as the previous day in California — so YYYY-MM-DD is parsed by hand.
  function parseDate(d){
    if(!d) return new Date(NaN);
    var m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(d).trim());
    var us=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(d).trim());
    if(us) m=[d,us[3],us[1],us[2]];
    if(m){
      var date=new Date(+m[1],+m[2]-1,+m[3]);
      return date.getFullYear()===+m[1] && date.getMonth()===+m[2]-1 && date.getDate()===+m[3] ? date : new Date(NaN);
    }
    return new Date(d);
  }
  function fmtDate(d){
    var dt=parseDate(d); if(isNaN(dt)) return d||'';
    return dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  }
  // Kickoff time, tidied: "1pm", "1:00pm" and "1 PM" all show as "1:00 PM".
  // Anything else (e.g. "Noon") shows as typed.
  function fmtTime(r){
    var t=String(r.Time||'').trim(), m=/^(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?$/i.exec(t);
    return m ? (+m[1])+':'+(m[2]||'00')+' '+m[3].toUpperCase()+'M' : t;
  }
  function result(r){
    var st=(r.Status||'').toLowerCase();
    if(st.indexOf('cancel')===0) return {cls:'r-off', badge:'Cancelled', score:''};
    if(st.indexOf('postpone')===0) return {cls:'r-off', badge:'Postponed', score:''};
    var t=fmtTime(r), past=parseDate(r.Date)<todayDate();
    if(st.indexOf('event')===0) return past ? {cls:'r-event', badge:'Event', score:''}
                                            : {cls:'r-up', badge:'Upcoming', score:(t?'':'Time TBD')};
    if(!r.GrunionScore&&!r.OpponentScore){
      // date has gone by but nobody has entered a score yet
      if(past) return {cls:'r-event', badge:'Score to come', score:''};
      return {cls:'r-up', badge:'Upcoming', score:(t?'':'Kickoff TBD')};
    }
    if(!/^\d+$/.test(r.GrunionScore) || !/^\d+$/.test(r.OpponentScore)){
      return {cls:'r-event', badge:'Score to come', score:''};
    }
    var g=Number(r.GrunionScore), o=Number(r.OpponentScore);
    var cls='r-draw', b='Draw';
    if(g>o){cls='r-win';b='Win';} else if(g<o){cls='r-loss';b='Loss';}
    return {cls:cls, badge:b, score:g+'–'+o};
  }

  // Win/loss/draw count. Only matches with a final score count.
  function record(list){
    var w=0,l=0,d=0;
    list.forEach(function(r){ var c=result(r).cls; if(c==='r-win')w++; else if(c==='r-loss')l++; else if(c==='r-draw')d++; });
    return {n:w+l+d, txt:w+'W–'+l+'L–'+d+'D'};
  }
  function inSeason(rows, season){ return rows.filter(function(r){ return (seasonOf(r)||'—')===season; }); }

  var picked=null; // season the visitor chose; kept when fresh sheet data arrives
  function render(rows){
    var seasons=seasonsOf(rows);
    if(!seasons.length) seasons=['—'];
    // Always open on the newest season in the sheet, unless the visitor picked another.
    var current=seasons.indexOf(picked)!==-1?picked:seasons[0];
    // season dropdown: newest first, each with its record
    toggleEl.innerHTML='';
    var sel=document.createElement('select');
    sel.setAttribute('aria-label','Select season');
    seasons.forEach(function(s){
      var rec=record(inSeason(rows,s)), o=document.createElement('option');
      o.value=s; o.textContent=s+(rec.n?' · '+rec.txt:'');
      sel.appendChild(o);
    });
    sel.value=current;
    sel.addEventListener('change', function(){ picked=sel.value; paint(rows, picked, seasons); });
    toggleEl.appendChild(sel);
    paint(rows, current, seasons);
    // ticker: last result + next upcoming from full set
    fillTicker(rows);
    ticker.hidden=false;
  }

  function paint(rows, season, seasons){
    var list=inSeason(rows, season);
    listEl.removeAttribute('aria-busy');
    statusEl.textContent=season+' · '+list.length+' fixtures';
    if(!list.length){ listEl.innerHTML='<div class="mc-state">No fixtures posted yet — check back soon.</div>'; metaEl.hidden=true; return; }
    // Still to come: soonest first. Everything else: latest first.
    var today=todayDate();
    function ahead(r){ var c=result(r).cls; return c==='r-up' || (c==='r-off' && parseDate(r.Date)>=today); }
    var next=list.filter(ahead).sort(function(a,b){ return parseDate(a.Date)-parseDate(b.Date); });
    var done=list.filter(function(r){ return !ahead(r); }).sort(function(a,b){ return parseDate(b.Date)-parseDate(a.Date); });

    // running total across every season in the sheet (each season's own record is in the dropdown)
    var division='';
    for(var di=0; di<list.length; di++){ if(list[di].Division){ division=list[di].Division; break; } }
    var rec=record(list), all=record(rows), bits=[];
    if(division) bits.push(esc(division));
    if(rec.n && seasons.length<2) bits.push('<span class="mc-rec"><b>'+rec.txt+'</b></span>');
    if(all.n && seasons.length>1) bits.push('<span class="mc-rec">Record since \''+esc(seasons[seasons.length-1].slice(2,4))+': <b>'+all.txt+'</b></span>');
    metaEl.hidden=false;
    metaEl.innerHTML=bits.join('<span class="mc-dot"> · </span>');

    var html='';
    function row(r){
      var res=result(r), t=fmtTime(r);
      html+='<div class="mc-row '+res.cls+'">'+
        '<div class="m-date">'+esc(fmtDate(r.Date))+(t?' <span class="m-time">'+esc(t)+'</span>':'')+'</div>'+
        '<div class="m-opp">'+esc(r.Opponent||'TBD')+'</div>'+
        '<div class="m-comp">'+esc(r.Competition||'')+'</div>'+
        '<div class="m-loc">'+locLabel(r.Location)+'</div>'+
        '<div class="m-res">'+(res.score?'<span class="m-score">'+res.score+'</span>':'')+'<span class="badge">'+res.badge+'</span></div>'+
      '</div>';
    }
    if(next.length){ html+='<h3 class="mc-group">Upcoming</h3>'; next.forEach(row); }
    if(done.length){ html+='<h3 class="mc-group">Results</h3>'; done.forEach(row); }
    listEl.innerHTML=html;
    stampMeta(); // re-apply the "Updated" tag if we're on cached data
  }

  function fillTicker(rows){
    // Compare against today's date (local midnight) so LAST/NEXT track the calendar,
    // not just the sheet's Status column.
    var today=todayDate();
    function dayOf(r){ var d=parseDate(r.Date); if(isNaN(d)) return null; d.setHours(0,0,0,0); return d; }
    function played(r){ return /^r-(win|loss|draw)$/.test(result(r).cls); } // has a final score

    // LAST = most recent game that has been played and is on/before today.
    var last=rows.filter(function(r){ var d=dayOf(r); return d && played(r) && d<=today; })
                 .sort(function(a,b){ return dayOf(b)-dayOf(a); })[0];
    var lastScoreEl=document.getElementById('lastScore'),
        lastOppEl=document.getElementById('lastOpp');
    if(lastScoreEl && lastOppEl){
      if(last){ lastScoreEl.textContent=result(last).score; lastOppEl.textContent=last.Opponent||'TBD'; }
      else    { lastScoreEl.textContent='—'; lastOppEl.textContent='TBD'; }
    }

    // NEXT = next unplayed game on/after today. None left (e.g. season over) -> TBD.
    var next=rows.filter(function(r){ var d=dayOf(r); return d && result(r).cls==='r-up' && d>=today; })
                 .sort(function(a,b){ return dayOf(a)-dayOf(b); })[0];
    var nextOppEl=document.getElementById('nextOpp'),
        nextDateEl=document.getElementById('nextDate');
    var venue=next && /^(home|away)$/i.test(next.Location) ? ' · '+next.Location : '';
    document.getElementById('nextVenue').textContent='Next'+venue;
    if(nextOppEl && nextDateEl){
      if(next){ nextOppEl.textContent=next.Opponent||'TBD'; nextDateEl.textContent=fmtDate(next.Date)+(next.Time?' · '+fmtTime(next):''); }
      else    { nextOppEl.textContent='—'; nextDateEl.textContent='TBD'; }
    }
  }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  // Venue label: explicit Home/Away; anything else (Neutral, Tournament, …)
  // renders as written in the sheet instead of being guessed as Home.
  function locLabel(v){
    v=String(v||'').trim();
    if(!v) return '';
    if(/^h/i.test(v)) return 'Home';
    if(/^a/i.test(v)) return 'Away';
    return esc(v);
  }

  start();
})();

/* Date switch. Elements marked data-when="name" are alternate versions of the same line. In each
   group the first version whose data-from / data-until dates (YYYY-MM-DD, both days included, the
   reader's local date) cover today is shown and the others stay hidden. A version with no dates is
   the everyday one: it shows whenever no dated version applies, and it is what shows with JS off.
   To preview another day, add ?asof=YYYY-MM-DD to the URL. Season dates: see CLAUDE.md. */
(function(){
  var d=new Date(), m=/[?&]asof=(\d{4}-\d{2}-\d{2})/.exec(location.search);
  var today=m?m[1]:d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  var groups={}, els=document.querySelectorAll('[data-when]');
  for(var i=0;i<els.length;i++){ var k=els[i].getAttribute('data-when'); (groups[k]=groups[k]||[]).push(els[i]); }
  Object.keys(groups).forEach(function(k){
    var pick=null, plain=null;
    groups[k].forEach(function(el){
      var from=el.getAttribute('data-from'), until=el.getAttribute('data-until');
      if(!from && !until){ if(!plain) plain=el; return; }
      if(!pick && (!from || from<=today) && (!until || today<=until)) pick=el;
    });
    pick=pick||plain;
    groups[k].forEach(function(el){ el.hidden=(el!==pick); });
  });
})();

// Catch provider failures before parsing the newsletter form. Never post a
// subscriber to the provider's error URL if the helper didn't load.
var newsletterReady=false;
function newsletterUnavailable(){
  var error=document.getElementById('nlError');
  if(error){
    error.hidden=false;
    var form=document.getElementById('nlForm');
    if(form && !Array.from(form.querySelectorAll('input')).some(function(el){ return el.value; })) form.hidden=true;
  }
}
document.addEventListener('load', function(e){
  if(e.target.id==='newsletterHelper') newsletterReady=true;
},true);
document.addEventListener('error',function(e){
  if(e.target.id==='newsletterHelper') newsletterUnavailable();
},true);
document.addEventListener('submit',function(e){
  if(e.target.id==='nlForm' && !newsletterReady){ e.preventDefault(); newsletterUnavailable(); }
},true);

function initLowerPage(){
  if(document.getElementById('mcList')) applyConfig(); // the remaining home links now exist
/* ---------- newsletter form ----------
   Handled entirely by Campaign Monitor's embedded-form script
   (copypastesubscribeformlogic.js, loaded in index.html). It validates
   the email and submits directly to the MER List — no code needed here. */

/* ---------- newsletter archive (past issues) ---------- */
/* The Campaign Monitor script in index.html document.writes one
   <div class="campaign">DATE — <a href>NAME</a></div> per sent issue.
   This restyles each into a document-style row (icon / title / date / read link).
   If the markup ever changes, parsing fails safely and the raw list stays visible. */
(function(){
  var list=document.getElementById('nlArchiveList');
  if(!list) return; // archive lives on the homepage only
  function enhance(){
    var items=list.querySelectorAll('div.campaign');
    if(!items.length){
      // script blocked or no campaigns sent yet — show a quiet note
      if(!list.querySelector('.nl-archive-empty') && !list.querySelector('.nl-issue')){
        var empty=document.createElement('p');
        empty.className='nl-archive-empty';
        empty.textContent='The archive is temporarily becalmed. Subscribe above and stand by; the next MerMers will surface when the Fish get their act together.';
        list.appendChild(empty);
      }
      return;
    }
    items.forEach(function(item){
      var link=item.querySelector('a');
      if(!link) return; // leave unrecognized markup untouched
      // date = the campaign div's text minus the link text and separator dashes
      var date=(item.textContent||'').replace(link.textContent||'',
        '').replace(/[–—-]\s*$/,'').replace(/^\s*[–—-]/,'').trim();
      var row=document.createElement('a');
      row.className='nl-issue';
      row.href=link.href;
      row.target='_blank'; row.rel='noopener';
      row.innerHTML='<span class="nli-icon" aria-hidden="true">MER</span>'+
        '<span class="nli-main"><span class="nli-title"></span>'+
        (date?'<span class="nli-date"></span>':'')+'</span>'+
        '<span class="nli-read">Read</span>';
      row.querySelector('.nli-title').textContent=link.textContent||'Untitled issue';
      if(date) row.querySelector('.nli-date').textContent=date;
      item.replaceWith(row);
    });
  }
  // the archive script is synchronous document.write, so its output exists by
  // DOMContentLoaded; run now if ready, otherwise wait.
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', enhance);
  else enhance();
})();

/* ---------- Facebook Page plugin (graceful: fallback shown only if SDK blocked) ----------
   The SDK is heavy, so it only loads once the news section scrolls near the viewport.
   The fallback starts hidden (see index.html) and is revealed only when the feed
   fails to render — blocked SDK, network error — so normal visitors see no flash. */
(function(){
  var fb=document.querySelector('.fb-page');
  if(!fb) return; // FB plugin lives on the homepage only
  var loaded=false;
  function showFallback(){
    var fbk=document.getElementById('fbFallback');
    if(fbk){ fbk.hidden=false; fb.closest('.fb-block').classList.add('feed-offline'); }
  }
  function loadSDK(){
    if(loaded) return; loaded=true;
    var s=document.createElement('script');
    s.async=true; s.defer=true; s.crossOrigin='anonymous';
    s.src='https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v19.0';
    s.onload=function(){
      setTimeout(function(){
        if(fb.offsetHeight<=60) showFallback(); // SDK loaded but feed didn't render
      }, 1800);
    };
    s.onerror=showFallback; // SDK blocked or unreachable
    document.body.appendChild(s);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      if(entries.some(function(e){return e.isIntersecting;})){ loadSDK(); io.disconnect(); }
    }, {rootMargin:'600px'});
    io.observe(fb.closest('.fb-shell')||fb);
  } else {
    loadSDK();
  }
})();

/* ============================ '78 CLUB PATRON ROSTER ============================ */
/* Names on the clubhouse plaque auto-update from CONFIG.PATRONS_DOC_URL.
   Do not display a contact address even if it is in a public name column. */
(function(){
  var slots=document.querySelectorAll('[data-patrons-tier]');
  if(!slots.length) return;
  var roll=document.querySelector('.ph-roll'), message=document.getElementById('plaqueStatus');
  function unavailable(){ message.textContent='The roster is temporarily unavailable. Please check back soon.'; }
  if(!CONFIG.PATRONS_DOC_URL){ unavailable(); return; }
  message.textContent='Loading patrons…';
  fetchTimeout(CONFIG.PATRONS_DOC_URL).then(function(r){ if(!r.ok) throw 0; return r.text(); })
    .then(function(txt){
      var groups=parsePatrons(txt), count=0;
      slots.forEach(function(el){
        var names=(groups[norm(el.dataset.patronsTier)]||[]).filter(function(n){ return n && !/[@＠]/.test(n); });
        count+=names.length;
        el.textContent=names.length?names.join(' · '):'';
        el.closest('.ph-tier').hidden=!names.length;
      });
      if(!count){ unavailable(); return; }
      message.hidden=true;
      roll.hidden=false;
    }).catch(unavailable);

  function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z]/g,''); }

  function parsePatrons(text){
    text = text.replace(/\r/g,'');
    // Published Google Sheet (CSV): header row with a "Tier" column, then Tier,Name rows.
    // The gviz CSV export wraps every field in quotes, so match a quoted header too.
    if(/(^|\n)\s*"?tier"?\s*,/i.test(text)){
      var out={}, lines=csvRows(text);
      for(var i=1;i<lines.length;i++){
        var c=lines[i], t=norm(c[0]), n=(c[1]||'').trim();
        if(t&&n){ (out[t]=out[t]||[]).push(n); }
      }
      return out;
    }
    // Published Google Doc (HTML export or plain text): tier headings, then names.
    // "reserves" is kept as a legacy alias for the renamed "Second XV" tier.
    var tierKeys={foundersxv:1,secondxv:1,reserves:1,supportersunion:1};
    var plain = text.indexOf('<')>-1 ? text.replace(/<[^>]+>/g,'\n') : text;
    plain = plain.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ');
    var rows = plain.split('\n').map(function(l){return l.trim();}).filter(Boolean);
    var groups={}, cur=null;
    rows.forEach(function(l){
      var k=norm(l);
      if(tierKeys[k]){ cur=k; groups[cur]=groups[cur]||[]; }
      else if(cur){ groups[cur].push(l); }
    });
    // legacy alias: a doc still using a "Reserves" heading fills the Second XV slot
    if(groups.reserves && !groups.secondxv) groups.secondxv = groups.reserves;
    return groups;
  }
})();

/* ============================ HALL OF FAME — GREATEST GRUNIONS ============================ */
/* The list on history.html auto-updates from CONFIG.HOF_CSV_URL (published Google Sheet, CSV).
   Until that's connected, the names already printed in the page stay put. */
(function(){
  var list = document.getElementById('greatsList');
  if(!list) return;                // only on the history page
  if(!CONFIG.HOF_CSV_URL) return;  // not connected yet — keep the built-in list

  fetchTimeout(CONFIG.HOF_CSV_URL).then(function(r){ if(!r.ok) throw 0; return r.text(); })
    .then(function(txt){
      var people = parseHOF(txt);
      if(!people.length) throw new Error("Empty roll");
      list.innerHTML='';
      people.forEach(function(p){
        var li=document.createElement('li');
        li.textContent = p.year ? p.name+" ('"+p.year+")" : p.name;
        list.appendChild(li);
      });
    })
    .catch(function(){ document.getElementById('hofSaved').hidden=false; });

  function parseHOF(text){
    var lines=csvRows(text);
    if(lines.length<2) return [];
    var headers=lines[0].map(function(h){return h.trim().toLowerCase().replace(/[^a-z]/g,'');});
    var ni=headers.indexOf('name'); var yi=headers.indexOf('year');
    if(ni===-1) ni=0;                // no header? assume column 1 is the name
    var out=[];
    for(var i=1;i<lines.length;i++){
      var cells=lines[i];
      var name=(cells[ni]||'').trim();
      var year=yi>-1?(cells[yi]||'').trim().replace(/^'+/,''):'';
      if(name) out.push({name:name, year:year});
    }
    return out;
  }
})();

/* ============================ PHOTO SEASONS (automatic rollover) ============================ */
/* Drive folders named for a season ("2026-2027") sort themselves by today's date.
   Seasons run August to July, the same as the Match Centre. Add ?asof=YYYY-MM-DD to
   the URL to preview another day. Any other folder name is left alone. */
var PhotoSeasons={
  // first year of a season folder's name, or null: "2026-2027" / "2026-27" -> 2026
  startYear:function(name){
    var m=/^(\d{4})\s*[-\u2013\/]\s*(\d{2}|\d{4})$/.exec((name||'').trim());
    if(!m) return null;
    var y=+m[1], e=String(y+1);
    return (m[2]===e || m[2]===e.slice(2)) ? y : null;
  },
  current:function(){
    var m=/[?&]asof=(\d{4})-(\d{1,2})-(\d{1,2})/.exec(location.search);
    var d=m?new Date(+m[1],+m[2]-1,+m[3]):new Date();
    return d.getFullYear()-(d.getMonth()<7?1:0);
  }
};

/* ============================ MATCH GALLERY (arrow scroll) ============================ */
(function(){
  var strip=document.getElementById('galStrip');
  if(!strip) return;

  /* Photo auto-load: each .ph[data-photo] probes for its image file.
     If the file exists, it becomes the slot's background and the placeholder label hides.
     If not, the labeled placeholder stays — so the gallery never looks broken.
     To update a photo, just upload the matching filename to assets/ (overwrite); to add
     a slot, copy a <figure class="g-item"> in index.html with a new data-photo name. */
  function loadStaticSlots(){
    document.querySelectorAll('.ph[data-photo]').forEach(function(ph){
      var url=ph.getAttribute('data-photo');
      if(!url || ph.dataset.requested) return;
      ph.dataset.requested='1';
      var probe=new Image();
      probe.onload=function(){
        ph.style.backgroundImage="url('"+url+"')";
        ph.style.backgroundSize='cover';
        ph.style.backgroundPosition='center';
        ph.classList.add('photo');
        ph.classList.remove('green');
        var tag=ph.querySelector('.ph-tag');
        if(tag){ ph.setAttribute('role','img'); ph.setAttribute('aria-label',tag.textContent); tag.hidden=true; }
      };
      probe.src=url;
    });
  }

  /* Nothing in the gallery is fetched until the strip is within ~400px of the
     viewport, so the hero photo and the fixtures get the connection first. */
  function whenNear(el, fn){
    if(!('IntersectionObserver' in window)){ fn(); return; }
    var io=new IntersectionObserver(function(entries){
      if(entries.some(function(e){ return e.isIntersecting; })){ io.disconnect(); fn(); }
    }, {rootMargin:'400px 0px'});
    io.observe(el);
  }

  document.querySelectorAll('[data-gal]').forEach(function(b){
    b.addEventListener('click', function(){
      var item=strip.querySelector('.g-item');
      var dx=(item?item.offsetWidth:320)+16;
      strip.scrollBy({left:b.getAttribute('data-gal')==='next'?dx:-dx, behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  });

  /* Live photos: pull 5 random shots from the newest MERchives season folder that
     has photos (named like "2026-2027", inside "Recent Photos"), never a future one.
     If no folder is named that way, the CURRENT folder ID in CONFIG is used. Every page load gets a fresh random selection. If the Drive API is
     unreachable (or the folder is empty), the static slots above stay put —
     so the gallery never looks broken. */
  var fallbackTimer;
  function fallback(){ clearTimeout(fallbackTimer); loadStaticSlots(); }
  function loadLivePhotos(){
    var KEY=CONFIG.MEMBERS_DRIVE_API_KEY, FID=CONFIG.MEMBERS_DRIVE_CURRENT_FOLDER_ID, ROOT=CONFIG.MEMBERS_DRIVE_ROOT_FOLDER_ID;
    if(!KEY || !(FID||ROOT)) return fallback();
    function list(q, fields){
      return fetchTimeout('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)
        +'&pageSize=200&fields='+encodeURIComponent(fields)
        +'&supportsAllDrives=true&includeItemsFromAllDrives=true'  // folders live in a shared drive
        +'&key='+encodeURIComponent(KEY))
        .then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(j){ return (j&&j.files)||[]; });
    }
    function folders(id){ return list("'"+id+"' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false", 'files(id,name)'); }
    function photos(id){
      return list("'"+id+"' in parents and mimeType contains 'image/' and trashed=false", 'files(id,description,thumbnailLink)')
        .then(function(fs){ return fs.filter(function(f){ return f.thumbnailLink; }); });
    }
    // IDs to try, newest season first, then the fixed CONFIG folder
    function candidates(){
      var fixed=FID?[FID]:[];
      if(!ROOT) return Promise.resolve(fixed);
      return folders(ROOT).then(function(top){
        var recent=top.filter(function(f){ return /^recent photos$/i.test((f.name||'').trim()); })[0];
        return recent?folders(recent.id):[];
      }).then(function(subs){
        var now=PhotoSeasons.current();
        var ids=subs.filter(function(f){ var y=PhotoSeasons.startYear(f.name); return y!==null && y<=now; })
          .sort(function(a,b){ return PhotoSeasons.startYear(b.name)-PhotoSeasons.startYear(a.name); })
          .map(function(f){ return f.id; });
        return ids.length?ids:fixed;
      }).catch(function(){ return fixed; });
    }
    function firstWithPhotos(ids){
      if(!ids.length) return Promise.resolve([]);
      return photos(ids[0]).then(function(fs){ return fs.length?fs:firstWithPhotos(ids.slice(1)); });
    }
    candidates().then(firstWithPhotos)
      .then(function(files){
        if(!files.length) return fallback();
        // Fisher–Yates shuffle
        for(var i=files.length-1;i>0;i--){
          var k=Math.floor(Math.random()*(i+1)); var t=files[i]; files[i]=files[k]; files[k]=t;
        }
        /* Google's thumbnailLink URLs (lh3.googleusercontent.com) are short-lived
           and rate-limited, so some randomly fail — and a failed CSS background
           renders as a blank white card. Fix: preload each thumbnail first, fall
           back to the stable drive.google.com/thumbnail endpoint if it fails,
           skip the file if both fail, and only swap the strip in once we have
           real, loaded images. */
        var WANT=Math.min(5,files.length), queue=files.slice(0,10), got=[], inflight=0, done=false;

        function finish(){
          if(done) return; done=true;
          clearTimeout(fallbackTimer);
          if(!got.length) return fallback();
          strip.innerHTML='';
          got.forEach(function(g,i){
            var fig=document.createElement('figure'); fig.className='g-item';
            var a=document.createElement('a');
            a.className='ph photo';
            a.href='https://drive.google.com/thumbnail?id='+encodeURIComponent(g.id)+'&sz=s0'; // full-size original, no Drive viewer / sign-in
            a.target='_blank'; a.rel='noopener';
            a.setAttribute('aria-label','Open match photo '+(i+1)+' of '+got.length+(g.description?' — '+g.description:''));
            a.style.backgroundImage="url('"+g.src+"')";
            fig.appendChild(a);
            strip.appendChild(fig);
          });
        }

        function load(f){
          inflight++;
          var probe=new Image(), triedAlt=false;
          probe.onload=function(){
            inflight--; got.push({id:f.id, src:probe.src, description:f.description});
            if(got.length>=WANT) finish(); else pump();
          };
          probe.onerror=function(){
            if(done) return;
            if(!triedAlt){ triedAlt=true;
              probe.src='https://drive.google.com/thumbnail?id='+encodeURIComponent(f.id)+'&sz=w900';
              return;
            }
            inflight--; pump(); // both URLs failed — try the next file instead
          };
          probe.src=f.thumbnailLink.replace(/=s\d+$/,'=s900');
        }

        function pump(){
          while(!done && inflight<(WANT-got.length) && queue.length) load(queue.shift());
          if(!inflight && (got.length>=WANT || !queue.length)) finish();
        }
        setTimeout(finish,5000);
        pump();
      })
      .catch(fallback);
  }

  whenNear(strip, function(){ fallbackTimer=setTimeout(loadStaticSlots,1800); loadLivePhotos(); });
})();

/* ============================ HISTORY ASIDE — ARCHIVE SLIDESHOW ============================ */
/* Cross-fades through assets/history-1.jpg … history-3.jpg. Each file is probed first;
   only files that actually exist become slides. If none exist, the labeled green
   placeholder stays put — so the section never looks broken. To change the photos,
   just overwrite history-1.jpg / history-2.jpg / history-3.jpg in assets/. */
(function(){
  var box=document.getElementById('hofSlideshow');
  if(!box) return;
  var urls=(box.getAttribute('data-slideshow')||'').split(',').map(function(s){return s.trim();}).filter(Boolean);
  if(!urls.length) return;

  var slides=[], loaded=0, total=urls.length;
  urls.forEach(function(url){
    var probe=new Image();
    probe.onload=function(){
      var s=document.createElement('div');
      s.className='ph photo hof-slide';
      s.style.backgroundImage="url('"+url+"')";
      slides.push(s);
      done();
    };
    probe.onerror=done;
    probe.src=url;
  });

  function done(){
    loaded++;
    if(loaded<total) return;       // wait until every file resolved
    if(!slides.length) return;     // none exist — keep the placeholder
    // swap the placeholder for the real slides
    box.innerHTML='';
    slides.forEach(function(s){ box.appendChild(s); });

    var dots=null, i=0;
    if(slides.length>1){
      dots=document.createElement('div');
      dots.className='hof-dots';
      slides.forEach(function(_,idx){
        var d=document.createElement('button');
        d.type='button'; d.setAttribute('aria-label','Show photo '+(idx+1));
        d.addEventListener('click', function(){ show(idx); });
        dots.appendChild(d);
      });
      box.appendChild(dots);
    }

    function show(n){
      i=n;
      slides.forEach(function(s,idx){ s.classList.toggle('is-on', idx===i); });
      if(dots) dots.querySelectorAll('button').forEach(function(b,idx){ b.setAttribute('aria-current', idx===i?'true':'false'); });
    }
    show(0);

    if(slides.length>1){
      var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
      if(!reduce) setInterval(function(){ show((i+1)%slides.length); }, 4500);
    }
  }
})();

/* ============================ '78 CLUB — MEMBERS LIBRARY ============================ */
/* Lives on MERchives.html only. Pulls photos + documents live from a shared Google
   Drive folder via the Drive API (read-only key in CONFIG).

   Drive layout — pure drag-and-drop, nothing here ever needs editing:
     TOP-LEVEL "MERchives" FOLDER
       ├─ Recent Photos ........... MASTER: each folder inside it is a tile
       │    ├─ 2026-2027               under RECENT PHOTOS. Season folders roll
       │    └─ 2025-2026, …            over by themselves every August 1)
       ├─ Legacy Photos ........... MASTER: each folder inside it is a tile
       │    ├─ 2022, 2020, 2015, …     under LEGACY PHOTOS (years newest-
       │    └─ (any other folder)      first, then others A-Z)
       └─ Documents ............... PDFs / Word docs → the "Documents" list

   Folders are DISCOVERED AUTOMATICALLY on every page load:
     • photos loose in a master folder (not in any sub-folder) get the
       master's own tile, shown last in its section — so photos dropped
       straight into "Legacy Photos" appear under a "Legacy Photos" tile.
     • any folder loose in the top-level MERchives folder (outside the
       masters) still shows under RECENT PHOTOS, so nothing goes missing.
     • add, rename, or remove a folder in Drive and the page follows along —
       tile names come straight from the Drive folder names.

   If the API key or the top-level folder ID is blank, the page shows a calm
   "not connected yet" message instead of a broken grid. */
(function(){
  var galleryHost = document.getElementById('memberGallery');
  var docsHost    = document.getElementById('memberDocs');
  if(!galleryHost && !docsHost) return;   // only on MERchives.html
  // decade folders ("1970s", "1980s") are shown as typed — the tiles and headings are
  // uppercase via CSS, which would turn the trailing s into "1970S"
  function isDecade(name){ return /^\d{4}s$/i.test((name||'').trim()); }

  var KEY  = CONFIG.MEMBERS_DRIVE_API_KEY;
  var ROOT = CONFIG.MEMBERS_DRIVE_ROOT_FOLDER_ID;   // top-level "MERchives" folder

  /* ---------- PHOTO GALLERIES (auto-discovered sub-folders) ---------- */
  var recentTiles = document.getElementById('recentTiles');
  var legacyTiles = document.getElementById('legacyTiles');

  function foldersReady(){ document.dispatchEvent(new Event('mlib:folders-ready')); }
  function unavailableFolders(){
    tilesMessage(recentTiles,'Photos are temporarily unavailable. Try again shortly.');
    tilesMessage(legacyTiles,'Photos are temporarily unavailable.');
    foldersReady();
  }
  if(galleryHost && recentTiles && legacyTiles){
    if(!KEY || !ROOT) unavailableFolders();
    else {
      listFolders(ROOT, function(err, rootFolders){
        if(err){ unavailableFolders(); return; }
        // find the master folders; anything else loose in the root files
        // under RECENT PHOTOS (so a folder dropped in the wrong level still shows)
        var recentMaster=null, legacyMaster=null, rootExtras=[];
        rootFolders.forEach(function(f){
          var name=(f.name||'').trim();
          if(f.id===CONFIG.MEMBERS_DRIVE_DOCS_FOLDER_ID || /^documents$/i.test(name)) return;
          if(!recentMaster && /^recent photos$/i.test(name)){ recentMaster=f; return; }
          if(!legacyMaster && /^legacy photos$/i.test(name)){ legacyMaster=f; return; }
          rootExtras.push(f);
        });

        // pull each master's sub-folders (a master may not exist yet)
        var failures=new Set(), used=new Set(['documents','grunion-news','top','memberlib','news-h']);
        var work=[], running=0;
        function pump(){
          while(running<4 && work.length){ running++; work.shift()(); }
        }
        var recentSubs=[], legacySubs=[], toFetch=0, fetched=0, totalPhotos=0, pending=0;
        if(recentMaster){ toFetch++; listFolders(recentMaster.id, function(e, fs){ if(e) failures.add(recentTiles); recentSubs=e?[]:fs; fetched++; maybeBuild(); }); }
        if(legacyMaster){ toFetch++; listFolders(legacyMaster.id, function(e, fs){ if(e) failures.add(legacyTiles); legacySubs=e?[]:fs; fetched++; maybeBuild(); }); }
        maybeBuild();
        function maybeBuild(){ if(fetched>=toFetch){ toFetch=-1; buildAll(); } }

        function buildAll(){
        // Season folders ("2026-2027") file themselves by date: this season shows as
        // "Current Season", the one before as "Last Season", older ones move down to
        // LEGACY PHOTOS, and future ones stay hidden. Empty ones never show.
        var nowY=PhotoSeasons.current();
        function season(f){ return PhotoSeasons.startYear(f.name); }
        function isOld(f){ var y=season(f); return y!==null && y<nowY-1; }
        function isFuture(f){ var y=season(f); return y!==null && y>nowY; }
        var pool=rootExtras.concat(recentSubs), aged=pool.filter(isOld);
        pool=pool.filter(function(f){ return !isOld(f) && !isFuture(f); });
        pool.forEach(function(f){
          var y=season(f); if(y===null) return;
          f.season=f.name.trim(); f.name=(y===nowY)?'Current Season':'Last Season';
        });

        // Recent: Current Season first, then Last Season, then A-Z
        var lead={'current season':0,'last season':1};
        var recent=pool;
        recent.sort(function(a,b){
          var ra=lead[(a.name||'').trim().toLowerCase()], rb=lead[(b.name||'').trim().toLowerCase()];
          ra=(ra===undefined)?9:ra; rb=(rb===undefined)?9:rb;
          if(ra!==rb) return ra-rb;
          return (a.name||'').localeCompare(b.name||'', undefined, {numeric:true});
        });
        // Legacy: year and season folders newest-first, then other folders A-Z
        // (a season sorts by its second year: "2024-2025" sits with 2025)
        var legacy=legacySubs.concat(aged);
        function yearOf(f){ var n=(f.name||'').trim(), s=season(f); return /^\d{4}$/.test(n)?+n:(s!==null?s+1:null); }
        legacy.sort(function(a,b){
          var ya=yearOf(a), yb=yearOf(b);
          if(ya!==null && yb!==null) return yb-ya;
          if((ya!==null)!==(yb!==null)) return ya!==null?-1:1;
          return (a.name||'').localeCompare(b.name||'');
        });

        recentTiles.innerHTML=''; legacyTiles.innerHTML='';

        pending = recent.length + legacy.length + (recentMaster?1:0) + (legacyMaster?1:0);
        recent.forEach(function(f){ buildFolder(f, recentTiles, !!f.season); });
        legacy.forEach(function(f){ buildFolder(f, legacyTiles, season(f)!==null); });
        // photos loose in a master folder get the master's own tile, shown
        // last in its section (and removed again if the master has none)
        if(recentMaster) buildFolder(recentMaster, recentTiles, true);
        if(legacyMaster) buildFolder(legacyMaster, legacyTiles, true);
        if(!pending) finishCount();

        // views exist now \u2014 let the page's hash router re-check the URL
        foldersReady();
        pump();
        }

        function buildFolder(folder, tileHost, removeIfEmpty){
          // Keep old links where unambiguous, plus a stable year link on rollover.
          var base=slugify(folder.season || folder.name);
          var slug=used.has(base)?base+'-'+folder.id.toLowerCase():base;
          while(used.has(slug)) slug+='-2';
          used.add(slug);
          var alias=folder.season?slugify(folder.name):'';
          if(used.has(alias)) alias='';
          if(alias) used.add(alias);

          // landing tile
          var tile=document.createElement('a');
          tile.className='mx-tile'; tile.href='#'+slug;
          var cover=document.createElement('span'); cover.className='mx-cover'; cover.setAttribute('aria-hidden','true');
          var body=document.createElement('span'); body.className='mx-body';
          var nm=document.createElement('span'); nm.className='mx-name'; nm.textContent=folder.name;
          if(isDecade(folder.name)) nm.classList.add('as-is');   // "1970s", not "1970S"
          var tMeta=document.createElement('span'); tMeta.className='mx-meta'; tMeta.textContent='Photo gallery';
          body.appendChild(nm); body.appendChild(tMeta);
          tile.appendChild(cover); tile.appendChild(body);
          tileHost.appendChild(tile);

          // gallery section (hidden until its hash is visited)
          var section=document.createElement('section');
          section.className='member-folder'; section.hidden=true;
          section.setAttribute('data-view',slug);
          if(alias) section.dataset.alias=alias;
          section.innerHTML=
            '<div class="folder-head">'+
              '<h3 class="folder-name'+(isDecade(folder.name)?' as-is':'')+'">'+esc(folder.name)+'</h3>'+
              '<span class="folder-meta" data-folder-count aria-live="polite"></span>'+
            '</div>'+
            '<div class="member-gallery" data-folder-grid role="list">'+
              '<div class="member-gallery-loading">'+
                '<span class="gl-label">Loading photos\u2026</span>'+
                '<span class="gl-sub">Opening '+esc(folder.name)+'…</span>'+
              '</div>'+
            '</div>';
          galleryHost.appendChild(section);
          var grid=section.querySelector('[data-folder-grid]');
          var metaEl=section.querySelector('[data-folder-count]');

          var loaded=null, drawn=false;
          function draw(){
            if(section.hidden || !loaded || drawn) return;
            drawn=true;
            renderPhotos(grid,loaded,folder.name);
          }
          section.addEventListener('mlib:show',draw);
          function read(){
            listImages(folder.id,function(err,files,partial){
              running--; pending--; pump();
              if(err || partial) failures.add(tileHost);
              if(err){
                emptyGrid(grid,metaEl,'Photos unavailable','Please try again shortly.');
                tMeta.textContent='Temporarily unavailable';
                addRetry(section);
                finishCount(); return;
              }
              if(!files.length && removeIfEmpty){
                var wasActive=!section.hidden;
                tile.remove(); section.remove();
                if(wasActive) foldersReady();
                finishCount(); return;
              }
              if(!files.length){
                emptyGrid(grid,metaEl,'No photos yet','Check back after the next upload.');
                tMeta.textContent='No photos yet'; finishCount(); return;
              }
              if(partial) addRetry(section);
              loaded=files;
              draw();
              totalPhotos += files.length;
              var label = (folder.season?folder.season+' \u00b7 ':'') + files.length + (files.length===1?' photo':' photos');
              if(partial) label+=' · partial';
              if(metaEl) metaEl.textContent = label;
              tMeta.textContent = label;
              var pick=files[Math.floor(Math.random()*files.length)];
              if(pick && pick.thumbnailLink){
                cover.style.backgroundImage="url('"+pick.thumbnailLink.replace(/=s\d+$/,'=s600')+"')";
              }
              finishCount();
            });

          }
          var hash=location.hash.slice(1).toLowerCase();
          if(hash && (hash===slug || hash===alias)) work.unshift(read);
          else work.push(read);
        }

        function finishCount(){
          if(pending>0) return;
          [recentTiles,legacyTiles].forEach(function(host){
            if(failures.has(host)){
              var msg=document.createElement('p');
              msg.className='mx-loading';
              msg.textContent='Some photos could not be loaded. ';
              retryLink(msg);
              host.appendChild(msg);
            }else if(!host.querySelector('.mx-tile')) tilesMessage(host,'No galleries published yet.');
          });
          var press=document.getElementById('news-h');
          if(press && document.activeElement===press) press.scrollIntoView({block:'start'});
          var count=document.getElementById('memberGalleryCount');
          if(count && totalPhotos && !failures.size) count.textContent=totalPhotos+(totalPhotos===1?' photo':' photos');
        }
      });
    }
  }

  function retryLink(node){
    var link=document.createElement('a');
    link.href=location.href;
    link.textContent='Try again';
    link.addEventListener('click',function(e){ e.preventDefault(); location.reload(); });
    node.appendChild(link);
  }
  function addRetry(section){
    var note=document.createElement('p');
    note.className='folder-retry';
    note.textContent='Some items could not be loaded. ';
    retryLink(note);
    section.querySelector('.folder-head').after(note);
  }

  /* ---------- DOCUMENTS ---------- */
  if(docsHost){
    var DOCS_FID = CONFIG.MEMBERS_DRIVE_DOCS_FOLDER_ID;
    if(!KEY || !DOCS_FID){
      emptyDocs('Documents unavailable','Please try again later.');
    } else {
      listDocs(DOCS_FID, function(err, files, partial){
        if(err){ emptyDocs('Documents unavailable','Please try again shortly.'); return; }
        if(!files.length){ emptyDocs('No documents yet','Check back after the next upload.'); return; }
        if(partial) addRetry(docsHost.closest('.member-folder'));
        docsHost.removeAttribute('aria-busy');
        renderDocs(files);
        var c=document.getElementById('memberDocsCount');
        if(c) c.textContent = files.length + (files.length===1?' file':' files') + (partial?' · partial':'');
      });
    }
  }

  /* ---------- Drive API calls ---------- */
  // sub-folders of a folder (the archive sections), A-Z
  function listFolders(folderId, cb){
    var q = "'"+folderId+"' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false";
    driveList(q,'files(id,name)',function(err,files,partial){ cb(err || partial,files); },'name');
  }
  // images in a folder, newest first. "description" is the file's Description
  // field in Drive (select a photo → View details → Description) — when present
  // it renders as a caption below the photo; when blank, no caption shows.
  function listImages(folderId, cb){
    var q = "'"+folderId+"' in parents and mimeType contains 'image/' and trashed=false";
    driveList(q, 'files(id,name,description,thumbnailLink)', cb);
  }
  // PDFs + Word docs + slide decks + videos in a folder, newest first
  function listDocs(folderId, cb){
    var q = "'"+folderId+"' in parents and trashed=false and ("+
            "mimeType='application/pdf' or "+
            "mimeType='application/vnd.openxmlformats-officedocument.wordprocessingml.document' or "+
            "mimeType='application/msword' or "+
            "mimeType='application/vnd.openxmlformats-officedocument.presentationml.presentation' or "+
            "mimeType='application/vnd.ms-powerpoint' or "+
            "mimeType='application/vnd.google-apps.presentation' or "+
            "mimeType contains 'video/')";
    driveList(q, 'files(id,name,mimeType,modifiedTime)', cb);
  }
  // Follows Drive's paging, so a folder with more than 200 files still lists in full
  // Bound repeated tokens, and mark incomplete responses instead of claiming a total.
  function driveList(q, fields, cb, order){
    var base = 'https://www.googleapis.com/drive/v3/files'
      + '?q=' + encodeURIComponent(q)
      + '&orderBy=' + encodeURIComponent(order || 'modifiedTime desc')
      + '&pageSize=200'
      + '&fields=' + encodeURIComponent('nextPageToken,' + fields)
      + '&supportsAllDrives=true&includeItemsFromAllDrives=true'  // folders live in a shared drive
      + '&key=' + encodeURIComponent(KEY);
    var all=[], seen=new Set();
    async function read(){
      var token='';
      do {
        if(seen.has(token) || seen.size>=50) throw new Error('Incomplete listing');
        seen.add(token);
        var response=await fetchTimeout(base+(token?'&pageToken='+encodeURIComponent(token):''));
        if(!response.ok) throw new Error('Listing unavailable');
        var page=await response.json();
        if(!Array.isArray(page.files)) throw new Error('Invalid listing');
        all=all.concat(page.files);
        token=page.nextPageToken;
      } while(token);
    }
    read().then(function(){ cb(false,all,false); },function(){ cb(!all.length,all,true); });
  }

  /* ---------- renderers ---------- */
  var PER_PAGE = 32;   // 8 rows × 4 columns

  function renderPhotos(grid, files, folderName){
    var page = 0;
    var totalPages = Math.ceil(files.length / PER_PAGE);
    var folderSection = grid.closest('.member-folder');

    // pager controls (only built when there's more than one page)
    var pager = null, pageLabel = null, prevBtn = null, nextBtn = null;
    if(totalPages > 1){
      pager = document.createElement('div');
      pager.className = 'member-pager';
      prevBtn = document.createElement('button');
      prevBtn.type='button'; prevBtn.className='mpg-btn'; prevBtn.textContent='\u2190 Prev';
      pageLabel = document.createElement('span');
      pageLabel.className='mpg-label'; pageLabel.setAttribute('role','status');
      nextBtn = document.createElement('button');
      nextBtn.type='button'; nextBtn.className='mpg-btn'; nextBtn.textContent='Next \u2192';
      pager.appendChild(prevBtn); pager.appendChild(pageLabel); pager.appendChild(nextBtn);
      folderSection.appendChild(pager);

      prevBtn.addEventListener('click', function(){ if(page>0){ page--; drawPage(); scrollToFolder(); } });
      nextBtn.addEventListener('click', function(){ if(page<totalPages-1){ page++; drawPage(); scrollToFolder(); } });
    }

    function scrollToFolder(){
      var heading=folderSection.querySelector('.folder-name');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start'});
    }

    function drawPage(){
      var start = page * PER_PAGE;
      var slice = files.slice(start, start + PER_PAGE);
      grid.innerHTML='';
      slice.forEach(function(f){
        // Open the full-size original straight from Drive's image CDN (sz=s0 = original
        // pixels). The old file/d/{id}/view link opened Google's Drive viewer, which shows
        // "Could not preview the file" for visitors who aren't signed in to Google or who
        // run an ad-blocker — the image endpoint works for everyone, no sign-in needed.
        var full = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(f.id) + '&sz=s0';
        var thumb = f.thumbnailLink ? f.thumbnailLink.replace(/=s\d+$/, '=s600')
                                    : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(f.id) + '&sz=w600';
        // each grid cell is a <figure>: the photo tile plus (only when the Drive
        // file has a Description) a caption below it. No description, no caption.
        var cell=document.createElement('figure');
        cell.className='member-cell';
        var a=document.createElement('a');
        a.className='member-photo';
        a.href=full; a.target='_blank'; a.rel='noopener';
        cell.setAttribute('role','listitem');
        a.setAttribute('aria-label','Open photo: '+(f.description||f.name||'photo'));
        var img=document.createElement('img');
        img.loading='lazy'; img.width=600; img.height=600; img.src=thumb; img.alt=(f.description||cleanName(f.name))||'Club photo';
        img.onerror=function(){
          a.classList.add('missing');
          a.textContent='Preview unavailable · Open photo ↗';
        };
        a.appendChild(img);
        var open=document.createElement('span'); open.className='mp-open'; open.setAttribute('aria-hidden','true'); open.textContent='\u2197';
        a.appendChild(open);
        cell.appendChild(a);
        if(f.description){
          var cap=document.createElement('figcaption');
          cap.className='mp-desc';
          cap.textContent=f.description;
          cell.appendChild(cap);
        } else if(photoInfo){
          // no caption yet — quiet invitation to tell the club what this is
          var know=document.createElement('button');
          know.type='button'; know.className='mp-know';
          know.textContent='Know this photo? Tell us';
          know.addEventListener('click', function(){
            photoInfo.open(f, f.thumbnailLink?thumb:'', folderName, know);
          });
          cell.appendChild(know);
        }
        grid.appendChild(cell);
      });
      if(pager){
        pageLabel.textContent = 'Page ' + (page+1) + ' of ' + totalPages;
        prevBtn.disabled = page===0;
        nextBtn.disabled = page===totalPages-1;
      }
    }

    drawPage();
  }

  function renderDocs(files){
    docsHost.innerHTML='';
    files.sort(function(a,b){
      return cleanName(a.name).localeCompare(cleanName(b.name), undefined, {numeric:true, sensitivity:'base'});
    });
    files.forEach(function(f){
      var isVideo  = ((f.mimeType||'').indexOf('video/')===0);
      var isSlides = ((f.mimeType||'').indexOf('presentation')!==-1 || (f.mimeType||'').indexOf('powerpoint')!==-1);
      var type = (f.mimeType==='application/pdf') ? 'PDF' : (isVideo ? 'VIDEO' : (isSlides ? 'PPT' : 'DOC'));
      var a=document.createElement('a');
      a.className='member-doc';
      a.setAttribute('data-type', type);
      var item=document.createElement('div');
      item.setAttribute('role','listitem');
      // videos + slide decks open in the Drive viewer; papers download directly
      a.href = (isVideo || isSlides)
        ? 'https://drive.google.com/file/d/' + f.id + '/view'
        : 'https://drive.google.com/uc?export=download&id=' + f.id;
      a.target='_blank'; a.rel='noopener';
      a.setAttribute('aria-label', ((isVideo||isSlides)?'View ':'Download ')+(f.name||'document'));

      var icon=document.createElement('span'); icon.className='md-icon'; icon.setAttribute('aria-hidden','true');
      var crest=document.createElement('img'); crest.className='md-crest'; crest.src='assets/grunion-crest.png'; crest.alt='';
      crest.width=400; crest.height=400; crest.loading='lazy';
      crest.onerror=function(){ icon.textContent=type; };  // fall back to "PDF"/"DOC" text if crest missing
      icon.appendChild(crest);
      var main=document.createElement('span'); main.className='md-main';
      var title=document.createElement('span'); title.className='md-title'; title.textContent=cleanName(f.name)||'Document';
      var meta=document.createElement('span'); meta.className='md-meta';
      var tag=document.createElement('span'); tag.className='md-type'; tag.textContent=type;
      meta.appendChild(tag);
      if(f.modifiedTime){
        var note=document.createElement('span'); note.className='md-note'; note.textContent='Updated '+fmtModified(f.modifiedTime);
        meta.appendChild(note);
      }
      main.appendChild(title); main.appendChild(meta);
      var dl=document.createElement('span'); dl.className='md-dl'; dl.textContent=(isVideo||isSlides)?'View':'Download';

      a.appendChild(icon); a.appendChild(main); a.appendChild(dl);
      item.appendChild(a); docsHost.appendChild(item);
    });
  }

  /* ---------- "Know this photo?" — visitor info submissions ---------- */
  /* Uncaptioned photos get a quiet link (built in renderPhotos above) that
     opens the photo-info modal in MERchives.html. Submissions post to
     Netlify Forms, which stores them and emails the club along with the
     photo's filename, folder, and Drive link. Nothing a visitor types ever
     renders on the site: verified info is pasted into the photo's
     Description in Drive by hand, and that becomes the caption. */
  var photoInfo=(function(){
    var overlay=document.getElementById('photoInfoModal');
    if(!overlay) return null;
    var panel=overlay.querySelector('.pi-panel'),
        form=document.getElementById('piForm'),
        doneBox=document.getElementById('piDone'),
        errEl=document.getElementById('piErr'),
        sendBtn=document.getElementById('piSend'),
        thumbEl=document.getElementById('piThumb'),
        fileEl=document.getElementById('piFile'),
        opener=null, version=0;

    function open(f, thumbSrc, folderName, btn){
      version++;
      opener=btn||null;
      form.reset(); // clear any half-typed previous submission…
      // …then fill the hidden context fields (reset clears these too)
      document.getElementById('piPhoto').value=f.name||'';
      document.getElementById('piSubject').value='MERchives photo info: '+(f.name||'photo'); // email subject line
      document.getElementById('piFolder').value=folderName||'';
      document.getElementById('piLink').value='https://drive.google.com/file/d/'+f.id+'/view';
      fileEl.textContent=(f.name||'photo')+(folderName?' · '+folderName:'');
      thumbEl.hidden=!thumbSrc;
      thumbEl.onerror=function(){ thumbEl.hidden=true; };
      if(thumbSrc) thumbEl.src=thumbSrc;
      form.hidden=false; doneBox.hidden=true; errEl.hidden=true;
      sendBtn.disabled=false; sendBtn.textContent='Send it in';
      overlay.hidden=false;
      document.body.style.overflow='hidden';
      document.getElementById('piInfo').focus();
    }

    function close(){
      version++;
      overlay.hidden=true;
      document.body.style.overflow='';
      if(opener){
        var target=opener.disabled?opener.closest('figure').querySelector('a'):opener;
        if(target) target.focus();
      }
      opener=null;
    }

    overlay.addEventListener('click', function(e){ if(e.target===overlay) close(); });
    document.getElementById('piClose').addEventListener('click', close);
    document.getElementById('piDoneClose').addEventListener('click', close);
    document.addEventListener('keydown', function(e){
      if(overlay.hidden) return;
      if(e.key==='Escape'){ close(); return; }
      if(e.key==='Tab'){ // keep focus inside the dialog
        var els=Array.prototype.filter.call(
          panel.querySelectorAll('button:not(:disabled),textarea,input:not([type=hidden]),a[href]'),
          function(el){ return el.offsetParent!==null && el.tabIndex>-1; });
        if(!els.length) return;
        var first=els[0], last=els[els.length-1];
        if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
    });

    form.addEventListener('submit', function(e){
      e.preventDefault(); // AJAX submit — Netlify accepts the urlencoded POST
      errEl.hidden=true; sendBtn.disabled=true; sendBtn.textContent='Sending…';
      var request=++version;
      fetchTimeout('/',15000,{
        method:'POST',
        headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams(new FormData(form)).toString()
      }).then(function(r){
        if(request!==version) return;
        if(!r.ok) throw 0;
        form.hidden=true; doneBox.hidden=false;
        document.getElementById('piDoneClose').focus();
        if(opener){ opener.textContent='Sent. MER!'; opener.disabled=true; }
      }).catch(function(){
        if(request!==version) return;
        errEl.hidden=false;
        sendBtn.disabled=false; sendBtn.textContent='Send it in';
      });
    });

    return {open:open};
  })();

  /* ---------- empty / fallback states ---------- */
  function emptyGrid(grid, metaEl, label, sub){
    grid.innerHTML =
      '<div class="member-gallery-loading">'+
        '<span class="gl-label">'+esc(label)+'</span>'+
        '<span class="gl-sub">'+esc(sub)+'</span>'+
      '</div>';
    if(metaEl) metaEl.textContent='';
  }
  function emptyDocs(label, sub){
    docsHost.removeAttribute('aria-busy');
    docsHost.innerHTML =
      '<div class="member-doc-loading">'+
        '<span class="dl-dot" aria-hidden="true"></span>'+
        '<span>'+esc(label)+' \u2014 '+esc(sub)+'</span>'+
      '</div>';
  }

  function tilesMessage(host, text){
    host.innerHTML = '<div class="mx-loading">'+esc(text)+'</div>';
  }

  /* ---------- helpers ---------- */
  // "Current Season" → "current-season" (used as the tile's #hash)
  function slugify(n){
    return String(n||'').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'folder';
  }
  function cleanName(n){
    if(!n) return '';
    return n.replace(/\.(jpe?g|png|gif|webp|heic|pdf|docx?|pptx?|mp4|mov|m4v|)$/i,'').replace(/[_-]+/g,' ').trim();
  }
  function fmtModified(iso){
    var d=new Date(iso); if(isNaN(d)) return '';
    return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  }
  function esc(s){ return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c];}); }
})();


/* The jersey opens by invitation only. Native dialog handles focus and Escape. */
(function(){
  var ty=document.getElementById('ty');
  if(!ty) return;
  var flip=document.getElementById('tyFlip');
  var front=document.getElementById('tyFront'), back=document.getElementById('tyBack');
  function side(showBack){
    flip.classList.toggle('is-back',showBack);
    flip.setAttribute('aria-label',showBack?'Show jersey front':'Show jersey back');
    front.setAttribute('aria-pressed',String(!showBack));
    back.setAttribute('aria-pressed',String(showBack));
  }
  function open(){
    if(!ty.showModal){ location.hash='sponsors-2027'; return; }
    ty.querySelectorAll('img[data-src]').forEach(function(img){ img.src=img.dataset.src; img.removeAttribute('data-src'); });
    var d=new Date(),today=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    ty.querySelectorAll('[data-ty-until]').forEach(function(el){ el.hidden=today>el.dataset.tyUntil; });
    side(false);
    ty.showModal();
    document.documentElement.classList.add('ty-lock');
    ty.querySelector('.ty-card').scrollTop=0;
    ty.querySelector('.ty-x').focus({preventScroll:true});
  }
  ty.addEventListener('close',function(){ if(!ty.open) document.documentElement.classList.remove('ty-lock'); });
  ty.addEventListener('click',function(e){ if(e.target===ty || e.target.closest('[data-ty-close]')) ty.close(); });
  flip.addEventListener('click',function(){ side(!flip.classList.contains('is-back')); });
  front.addEventListener('click',function(){ side(false); });
  back.addEventListener('click',function(){ side(true); });
  document.querySelectorAll('[data-ty-open]').forEach(function(b){ b.addEventListener('click',open); });
  if(new URLSearchParams(location.search).has('thanks')) open();
})();
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initLowerPage,{once:true});
else initLowerPage();
