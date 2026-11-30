
/* ===== Notulensi: fitur tambahan ala Word =====
   Menimpa ndToolbar, ndCleanNode, ndSyncTb, dan msBook dengan versi yang lebih lengkap.
   Tanpa pembungkus IIFE agar deklarasi function menjadi global dan bisa dipanggil dari onclick. */

/* ---------- 1. Tab ribbon: Beranda, Sisipkan, Tinjau, Tabel, Bagian ---------- */
ND_TABS.splice(0,ND_TABS.length,['home','Beranda'],['ins','Sisipkan'],['rev','Tinjau'],['tbl','Tabel'],['sec','Bagian']);

/* ---------- 2. Sanitasi: izinkan warna, sorotan, spasi baris, indentasi, tautan, garis, pemisah halaman ---------- */
['HR','S','STRIKE','A','SUP','SUB'].forEach(function(t){ND_OKTAG.add(t);});
const ND_OKCSS_X=new Set(['font-size','font-weight','font-family','font-style','text-decoration','text-decoration-line','text-align','color','background-color','line-height','margin-left','page-break-after']);
function ndCleanNode(src,dst){
 Array.from(src.childNodes).forEach(function(n){
  if(n.nodeType===3){dst.appendChild(document.createTextNode(n.nodeValue));return;}
  if(n.nodeType!==1)return;
  const tg=n.tagName;
  if(ND_DROP.has(tg))return;
  if(tg==='A'){
   const h=(n.getAttribute('href')||'').trim();
   if(!/^(https?:\/\/|mailto:)/i.test(h)){ndCleanNode(n,dst);return;}
   const a=document.createElement('a');a.setAttribute('href',h);ndCleanNode(n,a);dst.appendChild(a);return;
  }
  if(!ND_OKTAG.has(tg)){ndCleanNode(n,dst);return;}
  const e=document.createElement(tg.toLowerCase());
  if(tg==='FONT'){const sz=n.getAttribute('size');if(sz&&/^[1-7]$/.test(sz))e.setAttribute('size',sz);const fc=n.getAttribute('face');if(fc&&/^[\w\s,'"-]+$/.test(fc))e.setAttribute('face',fc);}
  if(tg==='TD'||tg==='TH'){['colspan','rowspan'].forEach(function(a){const v=n.getAttribute(a);if(v&&/^\d{1,2}$/.test(v))e.setAttribute(a,v);});}
  const st=n.getAttribute&&n.getAttribute('style');
  if(st){
   const keep=[];
   st.split(';').forEach(function(d){const i=d.indexOf(':');if(i<0)return;const k=d.slice(0,i).trim().toLowerCase(),v=d.slice(i+1).trim();
    if(ND_OKCSS_X.has(k)&&/^[\w\s.,%'"()#\-]+$/.test(v)&&!/url|expression/i.test(v))keep.push(k+':'+v);});
   if(keep.length)e.setAttribute('style',keep.join(';'));
  }
  ndCleanNode(n,e);dst.appendChild(e);
 });
}

/* ---------- 3. Util seleksi ---------- */
const ND_BLOCK=/^(DIV|P|LI|UL|OL|H[1-6]|TABLE|BLOCKQUOTE|HR)$/;
function ndSel(){const s=getSelection();return s&&s.rangeCount?s.getRangeAt(0):null;}
/* blok (baris/paragraf) yang tersentuh seleksi. Teks yang berdiri sendiri di kotak isi
   dibungkus <div> dulu, karena hanya isi anak elemen yang disimpan (kotak isi itu sendiri tidak). */
function ndBlocksOf(a){
 const r=ndSel()||a.range;if(!r)return [a.rt];
 const kids=Array.from(a.rt.childNodes).filter(function(n){try{return r.intersectsNode(n);}catch(e){return false;}});
 if(!kids.length)return [a.rt];
 const out=[];let grp=null;
 kids.forEach(function(n){
  if(n.nodeType===1&&ND_BLOCK.test(n.tagName)){grp=null;out.push(n);return;}
  if(!grp){grp=document.createElement('div');a.rt.insertBefore(grp,n);out.push(grp);}
  grp.appendChild(n);
 });
 return out;
}

/* ---------- 4. Format tambahan (Beranda) ---------- */
function ndSyncTb(){
 const tb=document.querySelector('.nd-tb');if(!tb)return;
 const hasSel=ND_SEL&&document.body.contains(ND_SEL.rt);
 const q=function(c){try{return document.queryCommandState(c);}catch(e){return false;}};
 const map={b:'bold',i:'italic',u:'underline',s:'strikeThrough',sup:'superscript',sub:'subscript'};
 Object.keys(map).forEach(function(k){const el=tb.querySelector('[data-c="'+k+'"]');if(el)el.classList.toggle('on',!!(hasSel&&q(map[k])));});
 const sz=tb.querySelector('.sz');if(sz&&hasSel)sz.textContent=Math.round(ndSizeNow()||14);
}
function ndColor(cmd,val){
 const a=ndAct();if(!a)return;
 document.execCommand('styleWithCSS',false,true);
 document.execCommand(cmd,false,val);
 ndFire(a.rt);ndSyncTb();
}
function ndLine(v){
 if(!v)return;const a=ndAct();if(!a)return;
 ndBlocksOf(a).forEach(function(el){el.style.lineHeight=v;});
 ndFire(a.rt);
}
function ndIndent(dl){
 const a=ndAct();if(!a)return;
 ndBlocksOf(a).forEach(function(el){const cur=parseFloat(el.style.marginLeft)||0;const nw=Math.max(0,Math.min(192,cur+dl*24));el.style.marginLeft=nw?nw+'px':'';});
 ndFire(a.rt);
}
function ndCase(mode){
 if(!mode)return;const a=ndAct();if(!a)return;
 const t=getSelection().toString();
 if(!t){showToast('Blok teks yang ingin diubah dulu');return;}
 const out=mode==='up'?t.toLocaleUpperCase('id'):mode==='low'?t.toLocaleLowerCase('id'):t.toLowerCase().replace(/(^|\s)(\S)/g,function(m,p,c){return p+c.toLocaleUpperCase('id');});
 document.execCommand('insertText',false,out);
 ndFire(a.rt);
}

/* ---------- 5. Sisipkan (tab Sisipkan) ---------- */
function ndDateIns(){const a=ndAct();if(!a)return;document.execCommand('insertText',false,fmDateLong(fmToday()));ndFire(a.rt);}
function ndRule(){const a=ndAct();if(!a)return;document.execCommand('insertHTML',false,'<hr><div><br></div>');ndFire(a.rt);}
function ndPageBreak(){const a=ndAct();if(!a)return;document.execCommand('insertHTML',false,'<div style="page-break-after:always"><br></div>');ndFire(a.rt);showToast('Pemisah halaman ditambahkan (berlaku saat dicetak)');}
function ndLink(){
 const a=ndAct();if(!a)return;
 const sel=ndSel();const saved=sel?sel.cloneRange():null,txt=sel?sel.toString():'';
 const u=(prompt(txt?'Alamat tautan untuk teks terpilih (https://…):':'Alamat tautan (https://…):','https://')||'').trim();
 if(!u)return;
 if(!/^(https?:\/\/|mailto:)/i.test(u)){showToast('Tautan harus diawali https:// atau mailto:');return;}
 if(saved){const s=getSelection();s.removeAllRanges();s.addRange(saved);}
 a.rt.focus();
 if(txt)document.execCommand('createLink',false,u);
 else document.execCommand('insertHTML',false,'<a href="'+u.replace(/"/g,'&quot;')+'">'+u.replace(/</g,'&lt;')+'</a>');
 ndFire(a.rt);
}

/* ---------- 6. Tinjau: ejaan, ringkasan, status bar ---------- */
function ndSpellOn(){return MS_UI.spell!==false;}
function ndSpellApply(){
 const on=ndSpellOn();
 document.querySelectorAll('.nd-paper .nd-rt').forEach(function(rt){rt.spellcheck=on;rt.lang='id';});
}
function ndSpell(){
 MS_UI.spell=!ndSpellOn();
 ndSpellApply();
 const b=document.querySelector('.nd-tb [data-c="ej"]');if(b)b.classList.toggle('on',ndSpellOn());
 ndStatusUpd();
}
function ndStats(){
 const roots=Array.from(document.querySelectorAll('.nd-paper .nd-rt'));
 const txt=roots.map(function(r){return r.innerText||r.textContent||'';}).join(' ').replace(/\u200b/g,'');
 const t=txt.trim();
 const words=t?t.split(/\s+/).length:0;
 const chars=t.replace(/\s+/g,' ').length;
 const paper=document.querySelector('.nd-paper');
 const pages=paper?Math.max(1,Math.ceil((paper.offsetHeight/(MS_UI.z||1))/1000)):1;
 const bahas=document.querySelectorAll('.nd-paper .nd-bhx').length;
 return {words:words,chars:chars,pages:pages,bahas:bahas};
}
function ndSummary(){
 const s=ndStats();
 showToast('Kata '+s.words+' · Karakter '+s.chars+' · ±'+s.pages+' halaman · '+s.bahas+' hasil pembahasan');
}
function ndStatusHtml(){
 return '<div id="ndStatus" class="nd-status"><span id="ndStTxt"></span><span id="ndStEj" class="nd-st-r"><i></i><span></span></span></div>';
}
function ndStatusUpd(){
 const tx=document.getElementById('ndStTxt');if(!tx)return;
 const s=ndStats();
 tx.textContent='Kata: '+s.words+'   ·   Karakter: '+s.chars+'   ·   Perkiraan halaman: '+s.pages+'   ·   Hasil pembahasan: '+s.bahas;
 const e=document.getElementById('ndStEj');
 if(e){e.classList.toggle('off',!ndSpellOn());e.querySelector('span').textContent='Pemeriksa ejaan '+(ndSpellOn()?'aktif':'nonaktif');}
}

/* ---------- 7. Cari & ganti ---------- */
const NDF={open:false,rep:false,hits:[],idx:-1};
function ndFindHtml(){
 return '<div id="ndFind" class="nd-find" role="dialog" aria-label="Cari dan ganti">'
  +'<div class="nd-find-row"><span class="nd-find-ic">'+icon('search','w-4 h-4')+'</span>'
  +'<input id="ndFq" type="text" placeholder="Cari di notulensi" autocomplete="off" aria-label="Cari teks">'
  +'<span id="ndFc" class="nd-find-c"></span>'
  +'<button type="button" class="nd-fb" onclick="ndFindStep(-1)" title="Sebelumnya (Shift+Enter)" aria-label="Sebelumnya">'+icon('chevron-up','w-4 h-4')+'</button>'
  +'<button type="button" class="nd-fb" onclick="ndFindStep(1)" title="Berikutnya (Enter)" aria-label="Berikutnya">'+icon('chevron-down','w-4 h-4')+'</button>'
  +'<button type="button" class="nd-fb" onclick="ndFindClose()" title="Tutup (Esc)" aria-label="Tutup">'+icon('x','w-4 h-4')+'</button></div>'
  +'<div class="nd-find-row nd-find-rep"><span class="nd-find-ic">'+icon('replace','w-4 h-4')+'</span>'
  +'<input id="ndFr" type="text" placeholder="Ganti dengan" autocomplete="off" aria-label="Ganti dengan">'
  +'<button type="button" class="nd-fbtn" onclick="ndReplaceOne()">Ganti</button>'
  +'<button type="button" class="nd-fbtn main" onclick="ndReplaceAll()">Ganti semua</button></div></div>';
}
function ndFindQ(){const e=document.getElementById('ndFq');return e?e.value:'';}
function ndFindRep(){const e=document.getElementById('ndFr');return e?e.value:'';}
/* semua kecocokan di kertas: teks di kotak isi + isi kotak input (judul, nama, tempat) */
function ndFindCollect(q){
 const out=[];if(!q)return out;const ql=q.toLowerCase();
 document.querySelectorAll('.nd-paper .nd-rt, .nd-paper input.nd-f').forEach(function(el){
  if(el.tagName==='INPUT'){
   if(el.type&&el.type!=='text')return;
   const v=(el.value||'').toLowerCase();let i=v.indexOf(ql);
   while(i>-1){out.push({kind:'input',el:el,s:i,e:i+ql.length});i=v.indexOf(ql,i+ql.length);}
   return;
  }
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
   const v=n.nodeValue.toLowerCase();let i=v.indexOf(ql);
   while(i>-1){out.push({kind:'text',rt:el,node:n,s:i,e:i+ql.length});i=v.indexOf(ql,i+ql.length);}
  }
 });
 return out;
}
/* sorotan semua hasil (kuning) dan hasil aktif (oranye) lewat CSS Custom Highlight API */
function ndFindPaint(cur){
 if(!window.CSS||!CSS.highlights||typeof Highlight==='undefined')return;
 const all=new Highlight(),c=new Highlight();
 NDF.hits.forEach(function(h,k){
  if(h.kind!=='text')return;
  const r=document.createRange();r.setStart(h.node,h.s);r.setEnd(h.node,h.e);
  (k===cur?c:all).add(r);
 });
 CSS.highlights.set('nd-find',all);CSS.highlights.set('nd-find-cur',c);
}
function ndFindUnpaint(){
 if(window.CSS&&CSS.highlights){CSS.highlights.delete('nd-find');CSS.highlights.delete('nd-find-cur');}
}
function ndFindCount(){
 const c=document.getElementById('ndFc');if(!c)return;
 const q=ndFindQ();
 c.textContent=!q?'':NDF.hits.length?((NDF.idx<0?0:NDF.idx)+1)+' dari '+NDF.hits.length:'Tidak ditemukan';
}
/* pindah ke hasil ke-i. Fokus dikembalikan ke kotak cari agar pengetikan & Enter tidak masuk ke teks notulen */
function ndFindSelect(i){
 const h=NDF.hits[i];if(!h)return false;
 const prev=document.activeElement;
 const keep=(prev&&(prev.id==='ndFq'||prev.id==='ndFr'))?prev:null;
 if(h.kind==='input'){
  h.el.scrollIntoView({block:'center',behavior:'smooth'});
  h.el.classList.add('nd-flash');setTimeout(function(){h.el.classList.remove('nd-flash');},900);
 }else{
  if(!document.body.contains(h.node))return false;
  const r=document.createRange();r.setStart(h.node,h.s);r.setEnd(h.node,h.e);
  const s=getSelection();s.removeAllRanges();s.addRange(r);
  ND_SEL={rt:h.rt,range:r.cloneRange()};
  const el=h.node.parentElement;if(el&&el.scrollIntoView)el.scrollIntoView({block:'center',behavior:'smooth'});
 }
 ndFindPaint(i);
 if(keep)keep.focus({preventScroll:true});
 return true;
}
function ndFindStep(dir){
 const q=ndFindQ();
 NDF.hits=ndFindCollect(q);
 if(!NDF.hits.length){NDF.idx=-1;ndFindUnpaint();ndFindCount();return;}
 const len=NDF.hits.length;
 NDF.idx=NDF.idx<0?(dir>0?0:len-1):(((NDF.idx+dir)%len)+len)%len;
 ndFindSelect(NDF.idx);ndFindCount();
}
function ndFindOpen(withRep){
 if(!document.querySelector('#modalBody .nd-app'))return;
 ndMount();
 NDF.open=true;NDF.rep=!!withRep;
 const p=document.getElementById('ndFind');if(!p)return;
 p.classList.add('open');p.classList.toggle('rep',NDF.rep);
 const sel=getSelection(),q=document.getElementById('ndFq');
 if(q&&!q.value&&sel&&sel.rangeCount){const t=sel.toString();if(t&&t.length<60&&!/\n/.test(t))q.value=t;}
 NDF.hits=ndFindCollect(ndFindQ());NDF.idx=NDF.hits.length?0:-1;ndFindCount();
 if(NDF.idx>=0)ndFindSelect(0);
 setTimeout(function(){const tgt=(NDF.rep&&document.getElementById('ndFr'))?document.getElementById('ndFr'):q;if(tgt){tgt.focus({preventScroll:true});if(tgt.select)tgt.select();}},30);
}
function ndFindClose(){
 const p=document.getElementById('ndFind');if(p)p.classList.remove('open');
 NDF.open=false;ndFindUnpaint();
 const rt=ND_SEL&&ND_SEL.rt;if(rt&&document.body.contains(rt))rt.focus({preventScroll:true});
}
function ndSetInput(h,rep){
 h.el.setRangeText(rep,h.s,h.e,'end');
 h.el.dispatchEvent(new Event('input',{bubbles:true}));
}
function ndReplaceOne(){
 const q=ndFindQ(),rep=ndFindRep();if(!q)return;
 NDF.hits=ndFindCollect(q);
 if(!NDF.hits.length){NDF.idx=-1;ndFindUnpaint();ndFindCount();return;}
 const i=NDF.idx>=0?NDF.idx%NDF.hits.length:0;
 NDF.idx=i;
 const h=NDF.hits[i];
 if(h.kind==='input'){ndSetInput(h,rep);}
 else{
  if(!ndFindSelect(i))return;
  h.rt.focus({preventScroll:true});
  document.execCommand('insertText',false,rep);
  ndFire(h.rt);
 }
 /* hasil ganti tidak dilompati bila mengandung kata yang dicari */
 const next=rep.toLowerCase().indexOf(q.toLowerCase())>-1?i+1:i;
 NDF.hits=ndFindCollect(q);
 NDF.idx=NDF.hits.length?(next%NDF.hits.length):-1;
 if(NDF.hits.length)ndFindSelect(NDF.idx);else ndFindUnpaint();
 ndFindCount();ndStatusUpd();
 const fq=document.getElementById('ndFq');if(fq)fq.focus({preventScroll:true});
}
function ndReplaceAll(){
 const q=ndFindQ(),rep=ndFindRep();if(!q)return;
 const hits=ndFindCollect(q);
 if(!hits.length){showToast('Tidak ada teks yang cocok');return;}
 const changed=new Set();
 /* dari belakang ke depan agar posisi kecocokan sebelumnya tetap benar */
 for(let k=hits.length-1;k>=0;k--){
  const h=hits[k];
  if(h.kind==='input'){h.el.setRangeText(rep,h.s,h.e,'end');changed.add(h.el);continue;}
  if(!h.rt.contains(h.node))continue;
  const r=document.createRange();r.setStart(h.node,h.s);r.setEnd(h.node,h.e);
  const s=getSelection();s.removeAllRanges();s.addRange(r);
  h.rt.focus({preventScroll:true});
  document.execCommand('insertText',false,rep);
  changed.add(h.rt);
 }
 changed.forEach(function(el){el.dispatchEvent(new Event('input',{bubbles:true}));});
 NDF.hits=[];NDF.idx=-1;ndFindUnpaint();
 showToast(hits.length+' teks diganti');
 ndFindCount();ndStatusUpd();
 const fq=document.getElementById('ndFq');if(fq)fq.focus({preventScroll:true});
}

/* ---------- 7b. Toolbar bisa diminimalkan + sembunyi otomatis saat menulis (layar kecil) ---------- */
const NDTB={min:false,lock:0,y:0};
try{NDTB.min=localStorage.getItem('sd_nd_tb')==='min';}catch(e){}
function ndSmall(){return window.matchMedia&&window.matchMedia('(max-width:820px)').matches;}
function ndTbSet(min){
 NDTB.min=!!min;NDTB.lock=Date.now()+350;
 const tb=document.querySelector('.nd-tb');if(tb)tb.classList.toggle('min',NDTB.min);
}
function ndTbToggle(){
 ndTbSet(!NDTB.min);
 try{localStorage.setItem('sd_nd_tb',NDTB.min?'min':'auto');}catch(e){}   // 'min' = tetap tersembunyi sampai dibuka lagi
}
(function(){
 const _tab=ndTab;
 ndTab=function(id){if(NDTB.min)ndTbSet(false);return _tab.apply(this,arguments);};
})();

/* ---------- 8. Ribbon (ndToolbar lengkap) ---------- */
function ndToolbar(d){
 const cur=MS_UI.rb||'home';
 const ic=function(n){return icon(n,'w-4 h-4');};
 const B=function(c,tip,inner,fn,cls){return '<button type="button" data-c="'+c+'"'+(cls?' class="'+cls+'"':'')+' title="'+tip+'" aria-label="'+tip+'" onclick="'+fn+'">'+inner+'</button>';};
 const G=function(x){return '<div class="rb-g">'+x+'</div>';};
 const spOn=ndSpellOn();
 const home=
  G(B('b','Tebalkan teks (Bold)','<b>B</b>','ndBold(true)')+B('t','Tipiskan teks (hapus tebal)','<span style="font-weight:300">B</span>','ndBold(false)')+B('u','Garis bawah','<u>U</u>',"ndCmd('underline')")+B('i','Miringkan teks (Italic)','<i>I</i>',"ndCmd('italic')")+B('s','Coret','<s>S</s>',"ndCmd('strikeThrough')")+B('sup','Superskrip (contoh: x²)','x<sup>2</sup>',"ndCmd('superscript')")+B('sub','Subskrip (contoh: H₂O)','H<sub>2</sub>',"ndCmd('subscript')"))
  +G(B('s-','Perkecil huruf','A−','ndSize(-1)')+'<span class="sz" title="Ukuran huruf (px)">14</span>'+B('s+','Perbesar huruf','A+','ndSize(1)'))
  +G('<select title="Font. Pilih teks lalu pilih font untuk bagian itu; tanpa pilihan = font seluruh dokumen" onchange="ndFont(this.value)">'+ND_FONTS.map(function(f){return '<option '+(f===(d.font||'Times New Roman')?'selected':'')+' style="font-family:\''+f+'\'">'+f+'</option>';}).join('')+'</select>')
  +G('<select class="rb-cs" title="Ubah huruf pada teks terpilih" aria-label="Ubah huruf" onchange="ndCase(this.value);this.value=\'\'">'
    +'<option value="">Ubah huruf</option><option value="up">HURUF BESAR</option><option value="low">huruf kecil</option><option value="title">Huruf Awal Besar</option></select>')
  +G('<label class="rb-col" title="Warna teks"><span class="rb-col-ic">'+ic('baseline')+'</span><input type="color" value="#173B70" aria-label="Warna teks" onchange="ndColor(\'foreColor\',this.value)"></label>'
    +'<label class="rb-col" title="Warna sorotan"><span class="rb-col-ic">'+ic('highlighter')+'</span><input type="color" value="#fff3a3" aria-label="Warna sorotan" onchange="ndColor(\'hiliteColor\',this.value)"></label>')
  +G(B('al','Rata kiri',ic('align-left'),"ndCmd('justifyLeft')")+B('ac2','Rata tengah',ic('align-center'),"ndCmd('justifyCenter')")+B('aj','Rata kiri-kanan',ic('align-justify'),"ndCmd('justifyFull')"))
  +G('<select class="rb-ls" title="Spasi baris" aria-label="Spasi baris" onchange="ndLine(this.value);this.value=\'\'"><option value="">Spasi</option><option value="1">1,0</option><option value="1.15">1,15</option><option value="1.5">1,5</option><option value="2">2,0</option></select>'
    +B('ind-','Kurangi indentasi',ic('indent-decrease'),'ndIndent(-1)')+B('ind+','Tambah indentasi',ic('indent-increase'),'ndIndent(1)'))
  +G(B('ul','Daftar poin',ic('list'),"ndCmd('insertUnorderedList')")+B('ol','Daftar bernomor',ic('list-ordered'),"ndCmd('insertOrderedList')"))
  +G(B('un','Urungkan (Ctrl+Z)',ic('undo-2'),"ndCmd('undo')")+B('re','Ulangi (Ctrl+Y)',ic('redo-2'),"ndCmd('redo')")+B('cf','Hapus format teks terpilih',ic('remove-formatting')+'<span>Bersihkan</span>',"ndCmd('removeFormat')"))
  +G(B('ai','Tulis ulang hasil pembahasan yang sedang aktif (kursor di dalamnya) dengan AI agar bahasanya profesional',ic('sparkles')+'<span>Tulis ulang AI</span>','aiRewriteCursor()','tx')+B('aia','Tulis ulang semua hasil pembahasan dengan AI',ic('sparkles')+'<span>Semua poin</span>','aiRewriteAll()','tx'));
 const ins=
  G(B('ib','Tambah hasil pembahasan',ic('message-square-plus')+'<span>Hasil pembahasan</span>',"msAdd('bahas')",'tx'))
  +G(B('id','Tambah informasi desa',ic('megaphone')+'<span>Informasi desa</span>',"msAdd('info','Desa')",'tx')+B('ir','Tambah informasi daerah',ic('megaphone')+'<span>Informasi daerah</span>',"msAdd('info','Daerah')",'tx'))
  +G(B('tp','Tambah tabel template Pengajian Muda Mudi Desa ke Pembahasan',ic('table')+'<span>Template Pengajian</span>',"msAdd('pmd')",'tx')+B('tc','Salin susunan kelas, penerobos, dan jam dari notulensi sebelumnya',ic('copy')+'<span>Salin template bulan lalu</span>',"pmdCopyPrev()",'tx'))
  +G(B('so','Urutkan hasil pembahasan dari tanggal terkecil (berdasarkan tanggal yang tertulis di isinya)',ic('arrow-up-narrow-wide')+'<span>Urutkan berdasarkan tanggal</span>','bhSort()','tx')+(MS_UI.bhPrev?B('su','Kembalikan urutan sebelum diurutkan',ic('undo-2')+'<span>Urungkan urutan</span>','bhUnsort()','tx'):''))
  +G(B('dt','Sisipkan tanggal hari ini',ic('calendar-days')+'<span>Tanggal</span>','ndDateIns()','tx')+B('hr','Sisipkan garis pemisah',ic('minus')+'<span>Garis</span>','ndRule()','tx'))
  +G(B('pb','Pemisah halaman: isi setelahnya mulai di halaman baru saat dicetak',ic('file-output')+'<span>Pemisah halaman</span>','ndPageBreak()','tx')+B('ln','Sisipkan tautan ke teks terpilih',ic('link')+'<span>Tautan</span>','ndLink()','tx'));
 const tbl=
  G(B('tb','Sisipkan tabel di teks',ic('table')+'<span>Sisipkan tabel</span>','ndTable()'))
  +G(B('ac','Tambah kolom di kanan sel',ic('columns-2')+'<span>+ Kolom</span>',"ndTbl('addCol')")+B('ar','Tambah baris di bawah sel',ic('rows-2')+'<span>+ Baris</span>',"ndTbl('addRow')"))
  +G(B('dc','Hapus kolom','<span>− Kolom</span>',"ndTbl('delCol')")+B('dr','Hapus baris','<span>− Baris</span>',"ndTbl('delRow')"))
  +'<span class="rb-hint">Letakkan kursor di dalam sel tabel untuk menambah atau menghapus baris dan kolom.</span>';
 const rev=
  G(B('fd','Cari teks (Ctrl+F)',ic('search')+'<span>Cari</span>','ndFindOpen(false)','tx')+B('rp','Cari dan ganti (Ctrl+H)',ic('replace')+'<span>Ganti</span>','ndFindOpen(true)','tx'))
  +G(B('ej','Pemeriksa ejaan: klik untuk mengaktifkan atau menonaktifkan',ic('spell-check')+'<span>Pemeriksa ejaan</span>','ndSpell()',spOn?'on':''))
  +G(B('rs','Tampilkan jumlah kata, karakter, dan perkiraan halaman',ic('bar-chart-3')+'<span>Ringkasan</span>','ndSummary()','tx'))
  +'<span class="rb-hint">Cari & ganti bekerja pada isi notulensi. Enter untuk hasil berikutnya, Shift+Enter untuk sebelumnya.</span>';
 const sec=G(ND_NAV.map(function(x){return B('go-'+x[0],'Ke bagian '+x[1],'<span>'+x[1]+'</span>',"ndGo('"+x[0]+"')");}).join(''));
 const P={home:home,ins:ins,rev:rev,tbl:tbl,sec:sec};
 return '<div class="nd-tb'+(NDTB.min?' min':'')+'" onmousedown="if(!event.target.closest(\'select,input,label\'))event.preventDefault()">'
  +'<div class="rb-tabs" role="tablist">'+ND_TABS.map(function(t){return '<button type="button" role="tab" class="rb-tab'+(t[0]===cur?' on':'')+'" data-t="'+t[0]+'" onclick="ndTab(\''+t[0]+'\')">'+t[1]+'</button>';}).join('')
  +'<button type="button" class="rb-min" onclick="ndTbToggle()" title="Sembunyikan / tampilkan toolbar" aria-label="Sembunyikan atau tampilkan toolbar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg></button></div>'
  +'<div class="rb-body">'+ND_TABS.map(function(t){return '<div class="rb-pn'+(t[0]===cur?' on':'')+'" data-t="'+t[0]+'" role="tabpanel">'+P[t[0]]+'</div>';}).join('')+'</div></div>';
}

/* ---------- 9. Pemasangan: status bar, panel cari, pintasan keyboard ---------- */
function ndMount(){
 const app=document.querySelector('#modalBody .nd-app');if(!app)return;
 if(!document.getElementById('ndStatus'))app.insertAdjacentHTML('beforeend',ndStatusHtml());
 if(!document.getElementById('ndFind'))app.insertAdjacentHTML('beforeend',ndFindHtml());
 if(NDF.open){const p=document.getElementById('ndFind');if(p){p.classList.add('open');p.classList.toggle('rep',NDF.rep);}}
 ndSpellApply();ndStatusUpd();
}
const _msBookOrig=msBook;

msBook=function(){const r=_msBookOrig.apply(this,arguments);ndMount();return r;};

const ndBody=document.getElementById('modalBody');
/* Layar kecil: toolbar menyembunyikan diri saat mengetik atau menggulir ke bawah, muncul lagi saat menggulir ke atas */
ndBody.addEventListener('scroll',function(e){
 const c=e.target;if(!c.classList||!c.classList.contains('nd-canvas')||!ndSmall())return;
 if(Date.now()<NDTB.lock){NDTB.y=c.scrollTop;return;}
 const dy=c.scrollTop-NDTB.y;
 if(dy>28){if(!NDTB.min)ndTbSet(true);NDTB.y=c.scrollTop;}
 else if(dy<-28){let pinned='';try{pinned=localStorage.getItem('sd_nd_tb');}catch(x){}
  if(NDTB.min&&pinned!=='min')ndTbSet(false);NDTB.y=c.scrollTop;}
},true);
ndBody.addEventListener('focusin',function(e){NDTB.y=(document.querySelector('.nd-canvas')||{}).scrollTop||0;});
ndBody.addEventListener('input',function(e){
 if(ndSmall()&&!NDTB.min&&e.target.closest&&e.target.closest('.nd-paper'))ndTbSet(true);
});
ndBody.addEventListener('input',function(e){
 const t=e.target;
 if(t.id==='ndFq'){NDF.hits=ndFindCollect(ndFindQ());NDF.idx=NDF.hits.length?0:-1;if(NDF.hits.length)ndFindSelect(0);ndFindCount();return;}
 if(t.closest&&t.closest('.nd-paper'))ndStatusUpd();
});
ndBody.addEventListener('keydown',function(e){
 const t=e.target;if(t.id!=='ndFq'&&t.id!=='ndFr')return;
 if(e.key==='Enter'){e.preventDefault();ndFindStep(e.shiftKey?-1:1);}
 else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();ndFindClose();}
});
document.addEventListener('keydown',function(e){
 const m=document.getElementById('modal');if(!m||!m.classList.contains('ms-mode'))return;
 const k=(e.key||'').toLowerCase();
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&(k==='f'||k==='h')){
  if(!document.querySelector('#modalBody .nd-app'))return;
  e.preventDefault();e.stopPropagation();ndFindOpen(k==='h');
 }else if(k==='escape'&&NDF.open){e.preventDefault();e.stopPropagation();ndFindClose();}
},true);

;

/* ===================================================================
   PENGUMUMAN & UNDANGAN — pembuat teks WhatsApp + database masjid + kirim via Fonnte
   Penyimpanan: simdeka_peng_v1 (masjid, riwayat, default) • simdeka_fonnte_v1 (token, jeda)
   =================================================================== */
const PG_KEY='simdeka_peng_v1', FON_KEY='simdeka_fonnte_v1';
const PG_HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const PG_BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const PG_NUM=['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟'];
const PG_MAPS_RX=/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\//i;
const PG_DALIL=[
 ['','— Tanpa dalil —',''],
 ['ilmu','Keutamaan menuntut ilmu (HR. Muslim)','مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ\n"Barangsiapa yang keluar menuju jalan dengan niat mencari ilmu, maka Allah akan memudahkan baginya jalan menuju Surga"\n[HR. Muslim]']
];
const PG_JENIS={
 kelompok:{l:'Pengajian Muda-Mudi Kelompok',fmt:'pengumuman',judul:'Pengajian Muda-Mudi Kelompok',sas:'seluruh Generus Pra Remaja, Remaja dan Muda-Mudi',ag:'Al-Qur’an\nHadist K. Ahkam\nNasehat Keimaman',cat:'Amal sholeh bisa datang tepat waktu'},
 desa:{l:'Pengajian Muda-Mudi Desa',fmt:'pengumuman',judul:'Pengajian Muda-Mudi Desa Karangmojo',sas:'seluruh Generus Pra Remaja, Remaja dan Muda-Mudi Desa Karangmojo',ag:'Al-Qur’an\nHadist K. Ahkam\nNasehat Keimaman',cat:'Amal sholeh bisa datang tepat waktu'},
 daerah:{l:'Pengajian Muda-Mudi Daerah',fmt:'pengumuman',judul:'Pengajian Muda-Mudi Daerah',sas:'seluruh Generus Pra Remaja, Remaja dan Muda-Mudi',ag:'Al-Qur’an\nNasehat Keimaman',cat:'Amal sholeh bisa datang tepat waktu'},
 musyawarah:{l:'Musyawarah Pengurus',fmt:'undangan',judul:'Musyawarah KMM Desa Karangmojo',yth:'Pengurus KMM Desa\nKetua MM Kelompok / Wakilnya\nKoordinator MT Desa\nKeputrian KMM Desa',ag:'',cat:'Amal sholeh untuk bisa hadir tepat waktu\nBagi yang izin, mohon berikan perwakilan'},
 undangan:{l:'Undangan Wajib / Rapat',fmt:'undangan',judul:'',yth:'Pengurus KMM Desa\nKetua MM Kelompok / Wakilnya',ag:'',cat:'Amal sholeh untuk bisa hadir tepat waktu\nBagi yang izin, mohon berikan perwakilan'},
 lain:{l:'Kegiatan Lainnya',fmt:'pengumuman',judul:'',sas:'seluruh Generus Pra Remaja, Remaja dan Muda-Mudi Desa Karangmojo',ag:'',cat:''},
 bebas:{l:'Pengumuman Bebas (tulis sendiri)',fmt:'bebas',judul:'',sas:'',yth:'',ag:'',cat:''}
};
function pgLoad(){
 try{const o=JSON.parse(localStorage.getItem(PG_KEY)||'null');
  if(o&&typeof o==='object')return {masjid:Array.isArray(o.masjid)?o.masjid:[],riwayat:Array.isArray(o.riwayat)?o.riwayat:[],grup:Array.isArray(o.grup)?o.grup:[],def:(o.def&&typeof o.def==='object')?o.def:{}};}catch(e){}
 return {masjid:[],riwayat:[],grup:[],def:{}};
}
let PGD=pgLoad();
function pgSave(){try{localStorage.setItem(PG_KEY,JSON.stringify(PGD));return true;}catch(e){showToast('Penyimpanan penuh — data pengumuman tidak tersimpan');return false;}}
function fonCfg(){try{const o=JSON.parse(localStorage.getItem(FON_KEY)||'null');if(o&&typeof o==='object')return Object.assign({token:'',delay:'10-20'},o);}catch(e){}return {token:'',delay:'10-20'};}
(function(){const _b=bkIsData;bkIsData=function(k){return _b(k)&&k!==FON_KEY;};})(); /* token Fonnte tidak ikut file cadangan */

/* ---------- penyusun teks (murni, mudah diuji) ---------- */
function pgTglId(iso){if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))return '';const p=iso.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]);return PG_HARI[d.getDay()]+', '+p[2]+' '+PG_BLN[p[1]-1]+' '+p[0];}
function pgJamId(t){return /^\d{1,2}:\d{2}$/.test(t||'')?t.replace(':','.')+' WIB':'';}
const PG_SALAM_BUKA='السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ';
const PG_SALAM_TUTUP='وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ';
const PG_PENUTUP='الْحَمْدُ لِلَّهِ جَزَاكُمُ اللَّهُ خَيْرًا';
const PG_JAM_RX=/^\d{1,2}:\d{2}$/;
function pgRdKosong(){return {jam:'',sel:'',materi:'',pem:''};}
function pgRd(f){return Array.isArray(f.rd)?f.rd:pgLines(f.ag).map(m=>({jam:'',sel:'',materi:m,pem:''}));}
function pgRdTeks(rows){
 return (rows||[]).filter(r=>(r.materi||'').trim()).map((r,i)=>{
  const no=i<10?PG_NUM[i]:(i+1)+'.';
  const a=PG_JAM_RX.test(r.jam||'')?r.jam.replace(':','.'):'',b=PG_JAM_RX.test(r.sel||'')?r.sel.replace(':','.'):'';
  const jam=a?(b?a+' – '+b:a):'';
  const pem=(r.pem||'').trim();
  return no+' '+(jam?jam+' | ':'')+r.materi.trim()+(pem?'\n    Pemateri: '+pem:'');
 });
}
function pgNomor(arr){return arr.map((x,i)=>(i<10?PG_NUM[i]:(i+1)+'.')+' '+x).join('\n');}
function pgLines(s){return String(s||'').split('\n').map(x=>x.replace(/^\s*(?:[-•*✅]|\d+[.)])\s*/,'').trim()).filter(Boolean);}
function pgMapsUrl(m){if(!m)return '';if(m.maps)return m.maps;const q=[m.nama,m.alamat].filter(Boolean).join(' ');return q?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q):'';}
function pgTempatBlok(list,mas){
 const rows=(list||[]).map(t=>{
  if(t.mid==='__m'||!t.mid)return t.man?{nama:t.man,ket:t.ket,alamat:'',maps:''}:null;
  const m=mas.find(x=>x.id===t.mid);if(!m)return null;
  return {nama:m.nama+(m.kel?' (Kelompok '+m.kel+')':''),ket:t.ket,alamat:m.alamat,maps:pgMapsUrl(m)};
 }).filter(Boolean);
 if(!rows.length)return '📍 Tempat : —';
 const det=r=>(r.alamat?'\n    🏠 '+r.alamat:'')+(r.maps?'\n    🗺 '+r.maps:'');
 if(rows.length===1)return '📍 Tempat : '+rows[0].nama+(rows[0].ket?' ('+rows[0].ket+')':'')+det(rows[0]);
 return '📍 Tempat :\n'+rows.map((r,i)=>(i+1)+'. '+r.nama+(r.ket?' ('+r.ket+')':'')+det(r)).join('\n');
}
function pgBangunBebas(f){
 const L=[],judul=(f.judul||'').trim(),leb=(f.lembaga||'').trim(),isi=String(f.isi||'').replace(/\r/g,'').trim(),sl=f.salam!==false;
 if(judul)L.push('📢 *'+judul.toUpperCase()+'* 📢');
 if(leb)L.push('_'+leb+'_');
 if(L.length)L.push('');
 if(sl){L.push(PG_SALAM_BUKA);L.push('');}
 L.push(isi||'(Tulis isi pengumuman di formulir…)');
 if(sl){L.push('');L.push(PG_PENUTUP);L.push(PG_SALAM_TUTUP);}
 if((f.ttd||'').trim()){L.push('');L.push('_'+f.ttd.trim()+'_');}
 return L.join('\n');
}
function pgBangun(f,mas){
 if(f.fmt==='bebas')return pgBangunBebas(f);
 const tgl=pgTglId(f.tgl)||'—',mulai=pgJamId(f.jam)||'—',akhir=f.selesai?pgJamId(f.selesai):'selesai';
 const waktu=mulai+' – '+akhir,judul=(f.judul||'').trim()||'Kegiatan',leb=(f.lembaga||'').trim();
 const ag=pgRdTeks(pgRd(f)),ct=pgLines(f.cat),tp=pgTempatBlok(f.tempat,mas),dalil=(f.dalil||'').trim();
 const L=[];
 if(f.fmt==='undangan'){
  L.push('📢 *UNDANGAN '+judul.toUpperCase()+'* 📢');
  if(leb)L.push('_'+leb+'_');
  L.push('');
  const y=pgLines(f.yth);
  if(y.length){L.push('Kepada Yth:');L.push(pgNomor(y));L.push('');}
  L.push(PG_SALAM_BUKA);
  L.push('Dengan hormat, kami mengharap kehadiran Saudara/i dalam acara:');
  L.push('🗓 Hari, Tanggal : '+tgl);
  L.push('⏰ Waktu : '+waktu);
  L.push(tp);
  L.push('📝 Acara : '+judul);
  if(ag.length){L.push('');L.push('📌 Rundown Acara:');L.push(ag.join('\n'));}
 }else{
  L.push('📣 *PENGUMUMAN '+judul.toUpperCase()+'* 📣');
  if(leb)L.push('_'+leb+'_');
  L.push('');
  L.push(PG_SALAM_BUKA);
  L.push('Diberitahukan kepada '+((f.sas||'').trim()||'seluruh Generus')+', insyaAllah akan dilaksanakan *'+judul+'* pada:');
  L.push('');
  L.push('🗓 Hari/Tanggal : '+tgl);
  L.push('⏰ Waktu : '+waktu);
  L.push(tp);
  if(ag.length){L.push('');L.push('📌 Rundown Acara:');L.push(ag.join('\n'));}
 }
 if(dalil){L.push('');L.push(dalil);}
 if(ct.length){L.push('');L.push('📝 Catatan:');L.push(ct.map(x=>'✅ '+x).join('\n'));}
 L.push('');
 L.push(f.fmt==='undangan'?'Kerjakan lillah, semoga barokah.':'Tetap semangat mencari ilmu 💪');
 L.push(PG_PENUTUP);
 L.push(PG_SALAM_TUTUP);
 if((f.ttd||'').trim()){L.push('');L.push('_'+f.ttd.trim()+'_');}
 return L.join('\n');
}

/* ---------- state form ---------- */
let PGU={tab:'buat',f:null,rq:'',manual:null};
function pgBaru(j,keep){
 const p=PG_JENIS[j]||PG_JENIS.lain,old=keep||{},d=PGD.def||{};
 return {jenis:j,fmt:p.fmt,judul:p.judul,sas:p.sas||'',yth:p.yth||'',ag:'',rd:pgLines(p.ag).map(m=>({jam:'',sel:'',materi:m,pem:''})),cat:p.cat||'',dalil:old.dalil||'',isi:old.isi||'',salam:old.salam!==false,
  tgl:old.tgl||'',jam:old.jam||(typeof KA!=='undefined'&&KA.jam)||'19:30',selesai:old.selesai||'',
  tempat:(old.tempat&&old.tempat.length)?old.tempat:[{mid:'',man:'',ket:''}],
  lembaga:d.lembaga||'KMM Desa Karangmojo',ttd:d.ttd||''};
}
function pgF(){if(!PGU.f)PGU.f=pgBaru('kelompok');return PGU.f;}
function pgSet(k,v){pgF()[k]=v;pgPrev();}
function pgJenis(j){PGU.manual=null;PGU.f=pgBaru(j,pgF());renderPengumuman();}
function pgFmt(v){pgF().fmt=v;renderPengumuman();}
function pgDalil(v){const d=PG_DALIL.find(x=>x[0]===v);pgF().dalil=d?d[2]:'';const t=document.getElementById('pgDalilTx');if(t)t.value=pgF().dalil;pgPrev();}
function pgTp(i,k,v){const t=pgF().tempat[i];if(!t)return;t[k]=v;if(k==='mid')renderPengumuman();else pgPrev();}
function pgRdEnsure(f){if(!Array.isArray(f.rd))f.rd=pgRd(f);return f.rd;}
function pgRdSet(i,k,v){const r=pgRdEnsure(pgF())[i];if(!r)return;r[k]=v;pgPrev();}
function pgRdAdd(){pgRdEnsure(pgF()).push(pgRdKosong());renderPengumuman();}
function pgRdDel(i){pgRdEnsure(pgF()).splice(i,1);renderPengumuman();}
function pgRdMove(i,d){const a=pgRdEnsure(pgF()),j=i+d;if(j<0||j>=a.length)return;const t=a[i];a[i]=a[j];a[j]=t;renderPengumuman();}
function pgTpAdd(){pgF().tempat.push({mid:'',man:'',ket:''});renderPengumuman();}
function pgTpDel(i){const t=pgF().tempat;t.splice(i,1);if(!t.length)t.push({mid:'',man:'',ket:''});renderPengumuman();}
function pgTeks(){return PGU.manual!=null?PGU.manual:pgBangun(pgF(),PGD.masjid);}
function pgOk(){const f=pgF();if(f.fmt==='bebas'){if(!String(f.isi||'').trim()){showToast('Tulis isi pengumuman dulu');return false;}return true;}if(!f.tgl){showToast('Isi tanggal kegiatan dulu');return false;}if(!f.jam){showToast('Isi jam mulai dulu');return false;}if(!(f.judul||'').trim()){showToast('Isi nama kegiatan dulu');return false;}return true;}
function pgWaHtml(t){return esc(t).replace(/\*([^*\n]+)\*/g,'<b>$1</b>').replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g,'$1<i>$2</i>');}
function pgPrev(keep){
 if(!keep&&PGU.manual!=null){PGU.manual=null;showToast('Isian formulir diubah — pratinjau dibuat ulang otomatis');}
 const e=document.getElementById('pgPrev');if(e){if(document.activeElement!==e)e.innerText=pgTeks();else e.innerText=pgTeks();}
 pgManualUi();
}
function pgManualUi(){const b=document.getElementById('pgReset'),h=document.getElementById('pgEditTag');if(b)b.classList.toggle('hidden',PGU.manual==null);if(h)h.textContent=PGU.manual==null?'klik teks untuk mengedit langsung':'diedit manual';}
function pgEdit(e){PGU.manual=(e.innerText||'').replace(/\u00a0/g,' ').replace(/\r/g,'');pgManualUi();}
function pgEditPaste(e){e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t);}
function pgReset(){PGU.manual=null;pgPrev(true);showToast('Pratinjau dikembalikan ke teks otomatis');}
function pgSimpanDef(){PGD.def=Object.assign({},PGD.def,{lembaga:pgF().lembaga,ttd:pgF().ttd});}
function pgSalin(){if(!pgOk())return;pgSimpanDef();fmCopyText(pgTeks(),'Teks disalin — tinggal tempel di WhatsApp');pgRiwayat(null);}
function pgWa(){if(!pgOk())return;pgSimpanDef();pgRiwayat(null);window.open('https://wa.me/?text='+encodeURIComponent(pgTeks()),'_blank','noopener');}
function pgRiwayat(sent){
 const f=JSON.parse(JSON.stringify(pgF())),teks=pgTeks();
 const last=PGD.riwayat[0];
 if(last&&last.teks===teks){if(sent)last.sent=sent;pgSave();return;}
 PGD.riwayat.unshift({id:'R'+Date.now().toString(36),at:new Date().toISOString(),judul:f.judul,tgl:f.tgl,teks:teks,f:f,sent:sent||null});
 PGD.riwayat=PGD.riwayat.slice(0,60);pgSave();
}

/* ---------- halaman ---------- */
function renderPengumuman(){
 const f=pgF(),tab=PGU.tab;
 const items=[{v:'buat',label:'Buat Pengumuman',n:''},{v:'riwayat',label:'Riwayat',n:PGD.riwayat.length},{v:'masjid',label:'Database Masjid',n:PGD.masjid.length}];
 const chips=`<div class="kchips" role="tablist">${items.map(it=>`<button type="button" role="tab" aria-selected="${it.v===tab}" onclick="pgTab('${it.v}')" class="kchip${it.v===tab?' on':''}">${it.label}${it.n!==''?' <i>'+it.n+'</i>':''}</button>`).join('')}</div>`;
 document.getElementById('content').innerHTML=`<div class="max-w-[1500px] mx-auto fade">
  ${pageHead('Buat <b>pengumuman &amp; undangan</b> pengajian, musyawarah, dan kegiatan lain dengan format baku, lalu bagikan ke WhatsApp atau kirim langsung ke nomor <b>generus &amp; pengurus</b> lewat Fonnte.','')}
  <div class="mb-4">${chips}</div>
  ${tab==='buat'?pgBuatHtml(f):tab==='riwayat'?pgRiwayatHtml():pgMasjidHtml()}
 </div>`;
 lucide.createIcons();
 if(tab==='buat')pgPrev(true);
}
function pgTab(t){PGU.tab=t;renderPengumuman();}
function pgBuatHtmlLama(f){
 const inp='mt-1.5 w-full border border-line rounded-xl px-3 py-2.5 text-sm bg-white',lb=t=>`<span class="text-xs font-bold text-slate-600">${t}</span>`;
 const jenisOpt=Object.keys(PG_JENIS).filter(k=>k!=='bebas').map(k=>`<option value="${k}" ${f.jenis===k?'selected':''}>${esc(PG_JENIS[k].l)}</option>`).join('');
 const masOpt=cur=>'<option value="">— Pilih masjid —</option>'+PGD.masjid.slice().sort((a,b)=>(a.kel+a.nama).localeCompare(b.kel+b.nama)).map(m=>`<option value="${esc(m.id)}" ${cur===m.id?'selected':''}>${esc((m.kel?m.kel+' — ':'')+m.nama)}</option>`).join('')+`<option value="__m" ${cur==='__m'?'selected':''}>✎ Tulis tempat manual…</option>`;
 const tp=f.tempat.map((t,i)=>`<div class="rounded-xl border border-line p-3 bg-slate-50/60"><div class="flex gap-2 items-center"><select onchange="pgTp(${i},'mid',this.value)" class="${inp} !mt-0 flex-1">${masOpt(t.mid)}</select>${f.tempat.length>1?`<button type="button" onclick="pgTpDel(${i})" class="u-btn danger" aria-label="Hapus tempat">${icon('trash-2','w-4 h-4')}</button>`:''}</div>
   ${t.mid==='__m'?`<input value="${esc(t.man)}" oninput="pgTp(${i},'man',this.value)" placeholder="Nama tempat / alamat" class="${inp}">`:''}
   <input value="${esc(t.ket)}" oninput="pgTp(${i},'ket',this.value)" placeholder="Keterangan, mis. Usia Muda-mudi (opsional)" class="${inp}"></div>`).join('');
 const noMas=!PGD.masjid.length?`<p class="text-[11px] text-amber-700 mt-2">Belum ada masjid di database. <button type="button" class="font-bold underline" onclick="pgTab('masjid')">Tambah masjid</button> supaya alamat dan link Google Maps otomatis masuk ke pengumuman.</p>`:'';
 const dl=PG_DALIL.map(d=>`<option value="${d[0]}">${esc(d[1])}</option>`).join('');
 return `<div class="grid lg:grid-cols-[1fr_420px] gap-5 items-start">
  <div class="u-card p-4 sm:p-5 space-y-4">
   <div class="grid sm:grid-cols-2 gap-3">
    <label class="block">${lb('Jenis kegiatan')}<select onchange="pgJenis(this.value)" class="${inp}">${jenisOpt}</select></label>
    <label class="block">${lb('Bentuk surat')}<select onchange="pgFmt(this.value)" class="${inp}"><option value="pengumuman" ${f.fmt==='pengumuman'?'selected':''}>Pengumuman (untuk semua generus)</option><option value="undangan" ${f.fmt==='undangan'?'selected':''}>Undangan (untuk pengurus tertentu)</option></select></label>
   </div>
   <label class="block">${lb('Nama kegiatan')}<input value="${esc(f.judul)}" oninput="pgSet('judul',this.value)" placeholder="Pengajian Muda-Mudi Desa Karangmojo" class="${inp}"></label>
   ${f.fmt==='undangan'
    ?`<label class="block">${lb('Kepada Yth (satu baris satu penerima)')}<textarea rows="4" oninput="pgSet('yth',this.value)" class="${inp}">${esc(f.yth)}</textarea></label>`
    :`<label class="block">${lb('Ditujukan kepada')}<input value="${esc(f.sas)}" oninput="pgSet('sas',this.value)" placeholder="seluruh Generus Pra Remaja, Remaja dan Muda-Mudi" class="${inp}"></label>`}
   <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
    <label class="block col-span-2 sm:col-span-1">${lb('Tanggal')}<input type="date" value="${esc(f.tgl)}" oninput="pgSet('tgl',this.value)" class="${inp}"></label>
    <label class="block">${lb('Jam mulai')}<input type="time" value="${esc(f.jam)}" oninput="pgSet('jam',this.value)" class="${inp}"></label>
    <label class="block">${lb('Selesai (opsional)')}<input type="time" value="${esc(f.selesai)}" oninput="pgSet('selesai',this.value)" class="${inp}"></label>
   </div>
   <div>${lb('Tempat')}<div class="space-y-2 mt-1.5">${tp}</div>${noMas}
    <button type="button" onclick="pgTpAdd()" class="u-btn mt-2">${icon('plus','w-4 h-4')} Tambah tempat lain</button></div>
   <div>${lb('Rundown acara (nomor, jam, materi, pemateri)')}<div class="space-y-2 mt-1.5">${pgRdEnsure(f).map((r,i)=>`<div class="rounded-xl border border-line p-3 bg-slate-50/60"><div class="flex items-center gap-2 mb-2"><span class="text-xs font-extrabold text-slate-500 w-6">${i+1}.</span><input type="time" value="${esc(r.jam)}" oninput="pgRdSet(${i},'jam',this.value)" class="${inp} !mt-0" aria-label="Jam mulai"><span class="text-xs text-slate-400">s/d</span><input type="time" value="${esc(r.sel)}" oninput="pgRdSet(${i},'sel',this.value)" class="${inp} !mt-0" aria-label="Jam selesai (opsional)"><button type="button" onclick="pgRdMove(${i},-1)" class="u-btn" aria-label="Naik">${icon('arrow-up','w-4 h-4')}</button><button type="button" onclick="pgRdMove(${i},1)" class="u-btn" aria-label="Turun">${icon('arrow-down','w-4 h-4')}</button><button type="button" onclick="pgRdDel(${i})" class="u-btn danger" aria-label="Hapus baris">${icon('trash-2','w-4 h-4')}</button></div>
    <div class="grid sm:grid-cols-2 gap-2"><input value="${esc(r.materi)}" oninput="pgRdSet(${i},'materi',this.value)" placeholder="Materi, mis. Al-Qur’an" class="${inp} !mt-0"><input value="${esc(r.pem)}" oninput="pgRdSet(${i},'pem',this.value)" placeholder="Nama pemateri" class="${inp} !mt-0"></div></div>`).join('')||'<p class="text-[11px] text-slate-400">Belum ada rundown. Tambahkan baris di bawah.</p>'}</div>
    <button type="button" onclick="pgRdAdd()" class="u-btn mt-2">${icon('plus','w-4 h-4')} Tambah baris rundown</button></div>
   <label class="block">${lb('Catatan penting (satu baris satu poin)')}<textarea rows="3" oninput="pgSet('cat',this.value)" class="${inp}">${esc(f.cat)}</textarea></label>
   <div class="grid sm:grid-cols-2 gap-3">
    <label class="block">${lb('Dalil (opsional)')}<select onchange="pgDalil(this.value)" class="${inp}">${dl}</select></label>
    <label class="block">${lb('Penyelenggara')}<input value="${esc(f.lembaga)}" oninput="pgSet('lembaga',this.value)" class="${inp}"></label>
   </div>
   <label class="block">${lb('Teks dalil (boleh ditempel sendiri)')}<textarea id="pgDalilTx" rows="3" oninput="pgSet('dalil',this.value)" class="${inp}" dir="auto">${esc(f.dalil)}</textarea></label>
   <label class="block">${lb('Penandatangan (opsional)')}<input value="${esc(f.ttd)}" oninput="pgSet('ttd',this.value)" placeholder="Ketua KMM Desa Karangmojo" class="${inp}"></label>
  </div>
  <div class="lg:sticky lg:top-4 space-y-3">
   <div class="u-card p-4"><div class="flex items-center justify-between mb-2"><div class="text-sm font-extrabold">Pratinjau WhatsApp <span class="font-normal text-[11px] text-slate-400">(bisa diedit)</span></div><span class="flex items-center gap-2"><button type="button" id="pgReset" onclick="pgReset()" class="hidden text-[10px] font-bold text-emerald-700 underline">Kembalikan otomatis</button><span id="pgEditTag" class="text-[10px] text-slate-400">klik teks untuk mengedit langsung</span></span></div>
    <div id="pgPrev" contenteditable="true" spellcheck="false" oninput="pgEdit(event)" onpaste="pgEditPaste(event)" title="Klik untuk mengedit teks pesan langsung" class="rounded-2xl outline-none focus:ring-2 focus:ring-emerald-400 cursor-text p-3.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words max-h-[62vh] overflow-y-auto" style="unicode-bidi:plaintext;background:#DCF8C6;color:#111;box-shadow:0 1px 1px rgba(0,0,0,.12)"></div></div>
   <div class="grid grid-cols-2 gap-2"><button onclick="pgSalin()" class="u-btn">${icon('copy','w-4 h-4')} Salin teks</button><button onclick="pgWa()" class="u-btn">${icon('share-2','w-4 h-4')} Buka WhatsApp</button></div>
   <button onclick="pgKirimBuka()" class="u-btn primary pk-cta w-full justify-center">${icon('send','w-4 h-4')} Kirim WhatsApp ke generus &amp; pengurus</button>
  </div></div>`;
}

/* ---------- pengumuman bebas (tulis sendiri + sempurnakan AI) ---------- */
const PG_AI_GAYA=[['rapi','Rapikan saja (ejaan, tata kalimat, paragraf)'],['formal','Formal & sopan'],['ramah','Ramah & santai untuk grup WhatsApp'],['singkat','Singkat & padat'],['menarik','Lebih menarik & mengajak (boleh emoji secukupnya)']];
const PG_AI_GAYA_TX={rapi:'Perbaiki ejaan, tanda baca, dan susunan kalimat. Pertahankan gaya bahasa penulis sedapat mungkin.',formal:'Gunakan bahasa Indonesia yang formal, sopan, dan baku.',ramah:'Gunakan bahasa yang ramah, hangat, dan santai namun tetap sopan, cocok untuk grup WhatsApp.',singkat:'Ringkas sepadat mungkin tanpa menghilangkan informasi penting.',menarik:'Buat lebih menarik dan mengajak, boleh memakai emoji secukupnya (jangan berlebihan).'};
PGU.aiGaya='rapi';PGU.aiIns='';PGU.aiBak=null;
function pgMode(m){PGU.manual=null;pgJenis(m==='bebas'?'bebas':'kelompok');}
function pgBuatHtml(f){
 const bebas=f.fmt==='bebas';
 const sw=`<div class="inline-flex p-1 rounded-2xl bg-white border border-line mb-4 gap-1" role="tablist" aria-label="Jenis pengumuman"><button type="button" role="tab" aria-selected="${!bebas}" onclick="pgMode('kegiatan')" class="px-4 h-10 rounded-xl text-[13px] font-bold ${!bebas?'bg-[#edf3ff] text-[#173b70]':'text-slate-500'}">Pengajian &amp; kegiatan</button><button type="button" role="tab" aria-selected="${bebas}" onclick="pgMode('bebas')" class="px-4 h-10 rounded-xl text-[13px] font-bold ${bebas?'bg-[#edf3ff] text-[#173b70]':'text-slate-500'}">${icon('pencil-line','w-4 h-4')} Pengumuman bebas</button></div>`;
 const lama=pgBuatHtmlLama(f);
 if(!bebas)return sw+lama;
 const i=lama.indexOf('  <div class="lg:sticky');
 return sw+'<div class="grid lg:grid-cols-[1fr_420px] gap-5 items-start">'+pgBebasForm(f)+lama.slice(i);
}
function pgBebasForm(f){
 const inp='mt-1.5 w-full border border-line rounded-xl px-3 py-2.5 text-sm bg-white',lb=t=>`<span class="text-xs font-bold text-slate-600">${t}</span>`;
 const gaya=PG_AI_GAYA.map(g=>`<option value="${g[0]}" ${PGU.aiGaya===g[0]?'selected':''}>${esc(g[1])}</option>`).join('');
 return `<div class="u-card p-4 sm:p-5 space-y-4">
  <p class="text-[12.5px] leading-relaxed text-slate-500">Tulis pengumuman dengan kata-kata Anda sendiri untuk keperluan apa saja (kerja bakti, info iuran, perubahan jadwal, ucapan, dan lain-lain). Setelah itu bisa disempurnakan oleh AI.</p>
  <label class="block">${lb('Judul / perihal (opsional)')}<input value="${esc(f.judul)}" oninput="pgSet('judul',this.value)" placeholder="Mis. Kerja Bakti Masjid" class="${inp}"></label>
  <label class="block">${lb('Isi pengumuman')}<textarea id="pgIsi" rows="10" oninput="pgSet('isi',this.value)" placeholder="Tulis isi pengumuman di sini. Boleh singkat atau berantakan dulu, nanti bisa dirapikan AI." class="${inp}">${esc(f.isi)}</textarea></label>
  <div class="rounded-2xl border border-line p-3.5 bg-violet-50/40 space-y-3">
   <div class="flex items-center gap-2 text-sm font-extrabold text-violet-800">${icon('wand-sparkles','w-4 h-4')} Sempurnakan dengan AI</div>
   <div class="grid sm:grid-cols-2 gap-3">
    <label class="block">${lb('Gaya penulisan')}<select onchange="PGU.aiGaya=this.value" class="${inp}">${gaya}</select></label>
    <label class="block">${lb('Instruksi tambahan (opsional)')}<input value="${esc(PGU.aiIns)}" oninput="PGU.aiIns=this.value" placeholder="Mis. tambahkan ajakan hadir tepat waktu" class="${inp}"></label>
   </div>
   <div class="flex flex-wrap items-center gap-2">
    <button type="button" id="pgAiGo" onclick="pgAiRun()" class="u-btn primary">${icon('sparkles','w-4 h-4')} Sempurnakan</button>
    <button type="button" id="pgAiUndo" onclick="pgAiUndo()" class="u-btn ${PGU.aiBak==null?'hidden':''}">${icon('rotate-ccw','w-4 h-4')} Kembalikan tulisan asli</button>
    <span id="pgAiSt" class="text-[11px] text-slate-500"></span>
   </div>
   <p class="text-[11px] text-slate-400">AI hanya menulis ulang. Nama, tanggal, jam, tempat, angka, dan tautan dijaga apa adanya. Periksa kembali hasilnya sebelum dikirim.</p>
  </div>
  <label class="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5 cursor-pointer"><input type="checkbox" ${f.salam!==false?'checked':''} onchange="pgSet('salam',this.checked)"><span class="text-sm font-bold">Tambahkan salam pembuka dan penutup otomatis</span></label>
  <div class="grid sm:grid-cols-2 gap-3">
   <label class="block">${lb('Penyelenggara (opsional)')}<input value="${esc(f.lembaga)}" oninput="pgSet('lembaga',this.value)" class="${inp}"></label>
   <label class="block">${lb('Penandatangan (opsional)')}<input value="${esc(f.ttd)}" oninput="pgSet('ttd',this.value)" placeholder="Ketua KMM Desa Karangmojo" class="${inp}"></label>
  </div>
 </div>`;
}
const PG_AI_SYS=`Kamu adalah penulis pengumuman untuk organisasi pemuda/generus di tingkat desa. Tugasmu menyempurnakan teks pengumuman yang ditulis admin agar siap dikirim lewat WhatsApp, dalam bahasa Indonesia.
Aturan: (1) JANGAN menambah, mengubah, atau menebak fakta: nama, tanggal, hari, jam, tempat, nominal, nomor telepon, dan tautan harus tetap persis seperti yang ditulis; (2) bagian yang kurang jelas biarkan apa adanya, jangan bertanya balik; (3) boleh memakai format WhatsApp seperlunya: *teks tebal*, dan baris baru yang rapi; (4) keluarkan HANYA teks isi pengumuman yang sudah disempurnakan, tanpa penjelasan, tanpa tanda kutip pembuka dan penutup, tanpa blok kode.`;
/* pengaman: bila AI tetap menulis salam/doa penutup padahal aplikasi sudah menambahkannya, baris itu dibuang agar tidak dobel */
function pgBuangSalam(t){
 const buka=/^\s*(?:assalamu\W?\s*alaikum|السَّلَامُ|السلام)/i,tutup=/^\s*(?:wa\s*)?(?:assalamu|salamu)\W?\s*alaikum|^\s*(?:jazakumull?ah|jazakallah|alhamdulillah jazakum|الْحَمْدُ|الحمد|وَالسَّلَامُ|والسلام)/i;
 let L=String(t||'').split('\n');
 while(L.length&&(!L[0].trim()||(buka.test(L[0])&&L[0].length<90)))L.shift();
 while(L.length&&(!L[L.length-1].trim()||(tutup.test(L[L.length-1])&&L[L.length-1].length<90)))L.pop();
 return L.join('\n').trim()||String(t||'').trim();
}
async function pgAiRun(){
 const f=pgF(),isi=String(f.isi||'').trim(),st=document.getElementById('pgAiSt'),go=document.getElementById('pgAiGo');
 if(!isi){showToast('Tulis dulu isi pengumuman yang akan disempurnakan');return;}
 const cfg=aiCfg();
 if(!cfg.key){uiConfirm({title:'Koneksi Gemini AI belum diatur',message:'Isi API Key Gemini di menu Pengaturan lebih dulu agar fitur AI bisa dipakai.',ok:'Ke Pengaturan',cancel:'Nanti saja'}).then(ok=>{if(ok)navigate('pengaturan');});return;}
 const sl=f.salam!==false,gaya=PG_AI_GAYA_TX[PGU.aiGaya]||PG_AI_GAYA_TX.rapi,ins=(PGU.aiIns||'').trim(),judul=(f.judul||'').trim();
 const prompt=PG_AI_SYS+'\nGaya: '+gaya+(sl?'\nCatatan: aplikasi sudah menambahkan salam pembuka dan penutup otomatis, jadi JANGAN menulis salam, doa penutup, judul, maupun tanda tangan.':'\nCatatan: jangan menambahkan judul atau tanda tangan; salam boleh ditulis seperlunya bila sudah ada di teks asli.')+(ins?'\nInstruksi tambahan dari admin: '+ins:'');
 const req=(judul?'Judul pengumuman (hanya konteks, jangan diulang): '+judul+'\n\n':'')+'Teks pengumuman:\n'+isi;
 go.disabled=true;st.textContent='AI sedang menulis…';
 try{
  let out=await aiGen(req,Object.assign({},cfg,{prompt:prompt}));
  if(sl)out=pgBuangSalam(out);
  PGU.aiBak=f.isi;f.isi=out;PGU.manual=null;
  const ta=document.getElementById('pgIsi');if(ta)ta.value=out;
  document.getElementById('pgAiUndo').classList.remove('hidden');
  st.textContent='Selesai. Periksa hasilnya di kolom isi dan pratinjau.';pgPrev(true);showToast('Teks disempurnakan AI');
 }catch(e){st.textContent='';showToast(e.message||'Gagal menyempurnakan');}
 go.disabled=false;
}
function pgAiUndo(){
 if(PGU.aiBak==null)return;const f=pgF();f.isi=PGU.aiBak;PGU.aiBak=null;PGU.manual=null;
 const ta=document.getElementById('pgIsi');if(ta)ta.value=f.isi;
 document.getElementById('pgAiUndo').classList.add('hidden');document.getElementById('pgAiSt').textContent='Dikembalikan ke tulisan asli.';pgPrev(true);
}

/* ---------- riwayat ---------- */
function pgRiwayatHtml(){
 if(!PGD.riwayat.length)return emptyState('history','Belum ada riwayat','Pengumuman yang disalin, dibuka di WhatsApp, atau dikirim lewat Fonnte akan tersimpan di sini.',[['Buat pengumuman',"pgTab('buat')",'primary']]);
 return `<div class="space-y-2.5">${PGD.riwayat.map(r=>{
  const at=new Date(r.at).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const st=r.sent?`<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Terkirim ${r.sent.ok}${r.sent.fail?' • gagal '+r.sent.fail:''}</span>`:'';
  return `<div class="u-card p-4"><div class="flex flex-wrap items-start gap-3"><div class="flex-1 min-w-[220px]"><div class="font-extrabold text-sm">${esc(r.judul||'Tanpa judul')} ${st}</div><div class="text-[11px] text-slate-400 mt-0.5">${r.f&&r.f.fmt==='bebas'?'Pengumuman bebas':'Kegiatan '+esc(pgTglId(r.tgl)||'—')} • dibuat ${esc(at)}</div></div>
   <div class="flex gap-1.5 flex-wrap"><button onclick="pgPakai('${r.id}')" class="u-btn">${icon('pencil','w-4 h-4')} Pakai lagi</button><button onclick="pgSalinR('${r.id}')" class="u-btn">${icon('copy','w-4 h-4')} Salin</button><button onclick="pgHapusR('${r.id}')" class="u-btn danger" aria-label="Hapus">${icon('trash-2','w-4 h-4')}</button></div></div>
   <details class="mt-2"><summary class="text-[11px] font-bold text-navy cursor-pointer">Lihat isi</summary><pre class="mt-2 text-[12px] whitespace-pre-wrap break-words bg-slate-50 rounded-xl p-3 border border-line" style="font-family:inherit">${esc(r.teks)}</pre></details></div>`;}).join('')}</div>`;
}
function pgPakai(id){PGU.aiBak=null;const r=PGD.riwayat.find(x=>x.id===id);if(!r||!r.f)return;PGU.f=JSON.parse(JSON.stringify(r.f));PGU.manual=(r.teks&&r.teks!==pgBangun(PGU.f,PGD.masjid))?r.teks:null;PGU.tab='buat';renderPengumuman();}
function pgSalinR(id){const r=PGD.riwayat.find(x=>x.id===id);if(r)fmCopyText(r.teks,'Teks disalin');}
async function pgHapusR(id){if(!await uiConfirm({title:'Hapus dari riwayat?',message:'Teks pengumuman ini akan dihapus dari riwayat.',ok:'Ya, Hapus',tone:'danger'}))return;PGD.riwayat=PGD.riwayat.filter(x=>x.id!==id);pgSave();renderPengumuman();}

/* ---------- database masjid ---------- */
function pgMasjidHtml(){
 const L=PGD.masjid.slice().sort((a,b)=>(a.kel+a.nama).localeCompare(b.kel+b.nama));
 const head=`<div class="flex flex-wrap items-center justify-between gap-2 mb-3"><p class="text-[12px] text-slate-500 max-w-xl">Nama masjid/madrasah per kelompok beserta alamat dan link Google Maps. Dipakai otomatis saat memilih tempat kegiatan.</p><button onclick="pgMasjidForm('')" class="u-btn primary">${icon('plus','w-4 h-4')} Tambah Masjid</button></div>`;
 if(!L.length)return head+emptyState('building-2','Belum ada data masjid','Tambahkan masjid atau madrasah tempat pengajian dilaksanakan.',[['Tambah masjid',"pgMasjidForm('')",'primary']]);
 return head+`<div class="u-card overflow-x-auto"><table class="w-full min-w-[720px] text-left text-sm"><thead class="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th class="px-4 py-3">Kelompok</th><th class="px-4 py-3">Nama tempat</th><th class="px-4 py-3">Alamat</th><th class="px-4 py-3">Maps</th><th class="px-4 py-3 text-right">Aksi</th></tr></thead><tbody>${L.map(m=>`<tr class="border-t border-line"><td class="px-4 py-3 font-semibold">${esc(m.kel||'—')}</td><td class="px-4 py-3">${esc(m.nama)}</td><td class="px-4 py-3 text-slate-500">${esc(m.alamat||'—')}</td><td class="px-4 py-3">${m.maps?`<a href="${esc(m.maps)}" target="_blank" rel="noopener" class="font-bold text-blue-600 hover:underline">Buka peta</a>`:'<span class="text-slate-300">—</span>'}</td><td class="px-4 py-3"><div class="flex justify-end gap-1.5"><button onclick="pgMasjidForm('${esc(m.id)}')" class="u-btn" aria-label="Edit">${icon('pencil','w-4 h-4')}</button><button onclick="pgMasjidDel('${esc(m.id)}')" class="u-btn danger" aria-label="Hapus">${icon('trash-2','w-4 h-4')}</button></div></td></tr>`).join('')}</tbody></table></div>`;
}
function pgMasjidForm(id){
 const m=PGD.masjid.find(x=>x.id===id)||{id:'',kel:'',nama:'',alamat:'',maps:''};
 let kels=[];try{kels=(typeof kelompokList!=='undefined'?kelompokList:[]).map(k=>k.nama);}catch(e){}
 if(m.kel&&!kels.includes(m.kel))kels.push(m.kel);
 const inp='mt-1.5 w-full border border-line rounded-xl px-3 py-2.5 text-sm bg-white',lb=t=>`<span class="text-xs font-bold text-slate-600">${t}</span>`;
 if(typeof kaWide==='function')kaWide(false);
 document.getElementById('modalTitle').textContent=id?'Edit Masjid':'Tambah Masjid';
 document.getElementById('modalDesc').textContent='Data tempat pengajian dan kegiatan';
 document.getElementById('modalBody').innerHTML=`<div class="space-y-4">
  <label class="block">${lb('Kelompok')}<select id="pmKel" class="${inp}"><option value="">— Pilih kelompok —</option>${kels.map(k=>`<option ${m.kel===k?'selected':''}>${esc(k)}</option>`).join('')}</select></label>
  <label class="block">${lb('Nama masjid / madrasah')}<input id="pmNama" value="${esc(m.nama)}" maxlength="80" class="${inp}" placeholder="Masjid Al-Hidayah"></label>
  <label class="block">${lb('Alamat')}<input id="pmAlamat" value="${esc(m.alamat)}" maxlength="160" class="${inp}" placeholder="Jl. ... RT/RW, Desa Karangmojo"></label>
  <label class="block">${lb('Link Google Maps')}<input id="pmMaps" value="${esc(m.maps)}" class="${inp}" placeholder="https://maps.app.goo.gl/..."><span class="block text-[11px] text-slate-400 mt-1">Kosongkan jika belum ada: link pencarian Maps dibuat otomatis dari nama dan alamat.</span></label>
  <p id="pmErr" class="text-xs font-semibold text-red-600 hidden"></p>
  <div class="flex justify-end gap-2 pt-1"><button type="button" onclick="closeModal()" class="u-btn">Batal</button><button type="button" onclick="pgMasjidSave('${esc(id)}')" class="u-btn primary">${icon('save','w-4 h-4')} Simpan</button></div></div>`;
 showModal();lucide.createIcons();
}
function pgMasjidSave(id){
 const g=x=>(document.getElementById(x).value||'').trim(),err=t=>{const e=document.getElementById('pmErr');e.textContent=t;e.classList.remove('hidden');};
 const o={kel:g('pmKel'),nama:g('pmNama'),alamat:g('pmAlamat'),maps:g('pmMaps')};
 if(!o.nama)return err('Nama masjid wajib diisi');
 if(o.maps&&!PG_MAPS_RX.test(o.maps))return err('Link harus dari Google Maps (maps.app.goo.gl atau google.com/maps)');
 if(id){const m=PGD.masjid.find(x=>x.id===id);if(m)Object.assign(m,o);}
 else PGD.masjid.push(Object.assign({id:'MJ'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)},o));
 if(!pgSave())return;closeModal();showToast('Data masjid tersimpan');renderPengumuman();
}
async function pgMasjidDel(id){
 const m=PGD.masjid.find(x=>x.id===id);if(!m)return;
 if(!await uiConfirm({title:'Hapus masjid?',message:'“'+m.nama+'” akan dihapus dari database. Pengumuman lama di riwayat tidak berubah.',ok:'Ya, Hapus',tone:'danger'}))return;
 PGD.masjid=PGD.masjid.filter(x=>x.id!==id);PGU.f&&PGU.f.tempat.forEach(t=>{if(t.mid===id)t.mid='';});pgSave();renderPengumuman();
}

/* ---------- kirim WhatsApp langsung ke nomor generus & pengurus (Fonnte) ---------- */
const PK_CATS=[
 {k:'gen',l:'Generus',ic:'sprout'},
 {k:'desa',l:'KMM Desa',ic:'heart-handshake'},
 {k:'kel',l:'KMM Kelompok',ic:'users-round'},
 {k:'mbl',l:'Muballigh',ic:'graduation-cap'},
 {k:'grp',l:'Grup & Kontak',ic:'contact-round'}
];
const PK_MM={desa:'muda-mudi-desa',kel:'muda-mudi-kelompok',mbl:'mubaligh'};
function pkS(){return PGU.pk||(PGU.pk={cat:'gen',q:'',st:'',kel:'',sel:{},grp:{},extra:'',busy:false});}
function pkPeople(cat){
 if(cat==='gen')return (typeof generus!=='undefined'?generus:[]).map(g=>({key:'gen:'+g.id,n:g.nama,k:g.kelompok,s:g.status,jk:g.jk,wa:g.wa}));
 let L=[];try{L=mmData(PK_MM[cat])||[];}catch(e){}
 return L.map(x=>({key:cat+':'+x.id,n:x.n,k:x.k,s:x.d||'',jk:x.jk,wa:x.wa}));
}
function pkNo(wa){const n=mmWaNorm(wa);return n?n:'';}
function pkMask(n){const d='0'+n.slice(2);return d.slice(0,4)+' ••••• '+d.slice(-3);}
function pkFiltered(){
 const S=pkS(),q=S.q.trim().toLowerCase();
 return pkPeople(S.cat).filter(p=>{
  if(q&&!(String(p.n||'').toLowerCase().includes(q)||String(p.k||'').toLowerCase().includes(q)))return false;
  if(S.kel&&p.k!==S.kel)return false;
  if(S.st&&S.cat==='gen'&&p.s!==S.st)return false;
  return true;
 });
}
function pkHitungPenerima(){
 const S=pkS(),set=new Set(),per={gen:0,peng:0,grp:0,man:0};let raw=0;
 PK_CATS.filter(c=>c.k!=='grp').forEach(c=>{
  pkPeople(c.k).forEach(p=>{if(!S.sel[p.key])return;const n=pkNo(p.wa);if(!n)return;raw++;if(!set.has(n)){set.add(n);c.k==='gen'?per.gen++:per.peng++;}});
 });
 (PGD.grup||[]).forEach(g=>{if(S.grp[g.id]){raw++;if(!set.has(g.target)){set.add(g.target);per.grp++;}}});
 String(S.extra||'').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{
  let n='';if(/@g\.us$/i.test(x))n=x;else n=mmWaNorm(x);
  if(!n)return;raw++;if(!set.has(n)){set.add(n);per.man++;}
 });
 return {list:[...set],per:per,ganda:raw-set.size};
}
function pkEstimasi(n){
 const d=String(fonCfg().delay||'10-20').split('-').map(Number).filter(x=>!isNaN(x)),avg=d.length?d.reduce((a,b)=>a+b,0)/d.length:15;
 const m=Math.ceil(n*avg/60);return m<=1?'kurang dari 1 menit':m<60?'± '+m+' menit':'± '+Math.floor(m/60)+' jam '+(m%60?(m%60)+' menit':'');
}
function pkInit(nm){const w=String(nm||'?').trim().split(/\s+/);return ((w[0]||'?')[0]+((w[1]||'')[0]||'')).toUpperCase();}
function pkTabsHtml(){
 const S=pkS(),r=pkHitungPenerima();
 const cnt=k=>k==='grp'?(PGD.grup||[]).filter(g=>S.grp[g.id]).length+String(S.extra||'').split(/[\n,;]+/).filter(x=>x.trim()).length:pkPeople(k).filter(p=>S.sel[p.key]&&pkNo(p.wa)).length;
 return PK_CATS.map(c=>{const n=cnt(c.k);return `<button type="button" class="pk-tab${S.cat===c.k?' on':''}" onclick="pkCat('${c.k}')">${icon(c.ic,'w-4 h-4')}<span>${c.l}</span>${n?`<i>${n}</i>`:''}</button>`;}).join('');
}
function pkListHtml(){
 const S=pkS();
 if(S.cat==='grp')return pkGrupHtml();
 const all=pkPeople(S.cat),L=pkFiltered();
 const adaNo=all.filter(p=>pkNo(p.wa)).length;
 if(!all.length)return `<div class="pk-empty">${icon('users','w-6 h-6')}<b>Belum ada data</b><span>Data ${esc(PK_CATS.find(c=>c.k===S.cat).l)} masih kosong.</span></div>`;
 if(!adaNo)return `<div class="pk-empty">${icon('phone-off','w-6 h-6')}<b>Belum ada nomor WA</b><span>${S.cat==='gen'?'Isi kolom <b>No. WA</b> di menu Data Generus, atau impor lewat Excel (kolom terakhir).':'Isi No. WA pada data menu ini lebih dulu.'}</span><button type="button" class="u-btn" onclick="closeModal();navigate('${S.cat==='gen'?'generus':PK_MM[S.cat]}')">Buka ${S.cat==='gen'?'Data Generus':esc(PK_CATS.find(c=>c.k===S.cat).l)}</button></div>`;
 if(!L.length)return `<div class="pk-empty">${icon('search-x','w-6 h-6')}<b>Tidak ditemukan</b><span>Coba kata kunci atau filter lain.</span></div>`;
 return L.slice(0,400).map(p=>{
  const n=pkNo(p.wa),on=!!S.sel[p.key]&&!!n,female=p.jk==='Perempuan';
  return `<label class="pk-row${on?' on':''}${n?'':' off'}"><input type="checkbox" ${on?'checked':''} ${n?'':'disabled'} onchange="pkTog('${esc(p.key)}')"><span class="pk-av ${female?'f':'m'}">${esc(pkInit(p.n))}</span><span class="pk-nm"><b>${esc(p.n)}</b><small>${esc([p.k,p.s].filter(Boolean).join(' • '))||'—'}</small></span>${n?`<span class="pk-no">${pkMask(n)}</span>`:`<span class="pk-tag">${p.wa?'Nomor tidak valid':'Belum ada nomor'}</span>`}</label>`;
 }).join('')+(L.length>400?`<div class="pk-more">Menampilkan 400 dari ${L.length}. Persempit dengan pencarian atau filter.</div>`:'');
}
function pkGrupHtml(){
 const S=pkS(),inp='pk-in',katL={generus:'Generus',pengurus:'Pengurus',lain:'Lainnya'};
 const g=(PGD.grup||[]).map(x=>`<label class="pk-row${S.grp[x.id]?' on':''}"><input type="checkbox" ${S.grp[x.id]?'checked':''} onchange="pkGrp('${x.id}')"><span class="pk-av g">${icon(/@g\.us$/i.test(x.target)?'users':'user','w-4 h-4')}</span><span class="pk-nm"><b>${esc(x.nama)}</b><small>${katL[x.kat]||'Lainnya'} • ${/@g\.us$/i.test(x.target)?'Grup WhatsApp':'Kontak'}</small></span><button type="button" class="pk-x" aria-label="Hapus ${esc(x.nama)}" onclick="event.preventDefault();pkGrupHapus('${x.id}')">${icon('trash-2','w-4 h-4')}</button></label>`).join('')||'<div class="pk-hint">Belum ada grup tersimpan.</div>';
 return `<div class="pk-grp">${g}
  <div class="pk-card"><b>Simpan grup / kontak baru</b>
   <div class="pk-two"><input id="pkGNama" class="${inp}" placeholder="Nama, mis. Generus Ngamban Timur"><select id="pkGKat" class="${inp}"><option value="generus">Generus</option><option value="pengurus">Pengurus</option><option value="lain">Lainnya</option></select></div>
   <input id="pkGTgt" class="${inp}" placeholder="ID grup (…@g.us) atau nomor WA">
   <button type="button" class="u-btn" onclick="pkGrupTambah()">${icon('plus','w-4 h-4')} Simpan</button></div>
  <div class="pk-card"><b>Nomor tambahan sekali pakai</b>
   <textarea id="pkExtra" rows="3" class="${inp}" placeholder="08123456789&#10;120363xxxxxxxxxx@g.us" oninput="pkS().extra=this.value;pkSum()">${esc(S.extra)}</textarea>
   <small>Pisahkan dengan baris baru atau koma.</small></div></div>`;
}
function pkSum(){
 const r=pkHitungPenerima(),n=r.list.length,e=document.getElementById('pkSum');
 const tb=document.getElementById('pkTabs');if(tb)tb.innerHTML=pkTabsHtml();
 const go=document.getElementById('pkGo');if(go&&!pkS().busy){go.disabled=!n;go.innerHTML=icon('send','w-4 h-4')+' Kirim ke '+n+' penerima';}
 const sc=document.getElementById('pkSelAll');
 if(sc){const L=pkS().cat==='grp'?[]:pkFiltered().filter(p=>pkNo(p.wa));sc.checked=L.length>0&&L.every(p=>pkS().sel[p.key]);sc.disabled=!L.length;}
 if(e){
  const chips=[['Generus',r.per.gen],['Pengurus',r.per.peng],['Grup / kontak',r.per.grp],['Manual',r.per.man]].filter(x=>x[1]).map(x=>`<span class="pk-chip">${x[0]} <b>${x[1]}</b></span>`).join('');
  e.innerHTML=`<div class="pk-big"><b>${n}</b><span>penerima terpilih</span></div>${chips?`<div class="pk-chips">${chips}</div>`:'<div class="pk-hint">Centang generus atau pengurus di sebelah kiri.</div>'}${n?`<div class="pk-meta">${icon('clock','w-3.5 h-3.5')} Estimasi selesai ${pkEstimasi(n)} (jeda ${esc(fonCfg().delay)} detik/pesan)</div>`:''}${r.ganda>0?`<div class="pk-meta warn">${icon('copy-check','w-3.5 h-3.5')} ${r.ganda} nomor ganda digabung otomatis</div>`:''}`;
  if(window.lucide)lucide.createIcons();
 }
}
function pkRefresh(keep){
 const l=document.getElementById('pkList'),top=l?l.scrollTop:0;
 if(l){l.innerHTML=pkListHtml();if(keep)l.scrollTop=top;}
 pkSum();if(window.lucide)lucide.createIcons();
}
function pkCat(c){const S=pkS();S.cat=c;S.q='';S.st='';S.kel='';pkRender();}
function pkQ(v){pkS().q=v;pkRefresh();}
function pkFilt(k,v){pkS()[k]=v;pkRender(true);}
function pkTog(key){const S=pkS();if(S.sel[key])delete S.sel[key];else S.sel[key]=1;pkRefresh(true);}
function pkGrp(id){const S=pkS();if(S.grp[id])delete S.grp[id];else S.grp[id]=1;pkRefresh(true);}
function pkAll(on){const S=pkS();pkFiltered().forEach(p=>{if(!pkNo(p.wa))return;if(on)S.sel[p.key]=1;else delete S.sel[p.key];});pkRefresh(true);}
function pkClear(){const S=pkS();S.sel={};S.grp={};S.extra='';pkRender(true);}
function pkGrupTambah(){
 const S=pkS(),v=id=>((document.getElementById(id)||{}).value||'').trim();
 const nama=v('pkGNama'),kat=v('pkGKat')||'generus',t=v('pkGTgt');
 if(!nama){showToast('Isi nama grup / kontak dulu');return;}
 const target=/@g\.us$/i.test(t)?t:mmWaNorm(t);
 if(!target){showToast('Isi nomor WA yang valid atau ID grup berakhiran @g.us');return;}
 const id='GR'+Date.now().toString(36);
 PGD.grup.push({id:id,nama:nama,kat:kat,target:target});S.grp[id]=1;
 if(!pgSave())return;pkRender(true);
}
function pkGrupHapus(id){const S=pkS();PGD.grup=PGD.grup.filter(x=>x.id!==id);delete S.grp[id];pgSave();pkRender(true);}
function pkRender(keep){
 const S=pkS(),c=fonCfg(),isGrp=S.cat==='grp',all=pkPeople(S.cat);
 const kels=[...new Set(all.map(p=>p.k).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'id'));
 const stChip=(v,l)=>`<button type="button" class="pk-pill${S.st===v?' on':''}" onclick="pkFilt('st','${v}')">${l}</button>`;
 const filt=isGrp?'':`<div class="pk-filters">
   <div class="pk-search">${icon('search','w-4 h-4')}<input id="pkQ" type="search" value="${esc(S.q)}" placeholder="Cari nama atau kelompok…" oninput="pkQ(this.value)" autocomplete="off"></div>
   <select class="pk-sel" onchange="pkFilt('kel',this.value)" aria-label="Filter kelompok"><option value="">Semua kelompok</option>${kels.map(k=>`<option value="${esc(k)}" ${S.kel===k?'selected':''}>${esc(k)}</option>`).join('')}</select>
   ${S.cat==='gen'?`<div class="pk-pills">${stChip('','Semua')}${GEN_ST.map(x=>stChip(x,x)).join('')}</div>`:''}
  </div>
  <div class="pk-bar"><label class="pk-all"><input id="pkSelAll" type="checkbox" onchange="pkAll(this.checked)"><span>Pilih semua yang tampil</span></label><button type="button" class="pk-link" onclick="pkClear()">Kosongkan pilihan</button></div>`;
 document.getElementById('modalBody').innerHTML=`<div class="pk">
  <section class="pk-left">
   <div id="pkTabs" class="pk-tabs" role="tablist"></div>
   ${filt}
   <div id="pkList" class="pk-list"></div>
  </section>
  <aside class="pk-right">
   <div id="pkSum" class="pk-sumcard"></div>
   <div class="pk-wa"><div class="pk-wa-h">${icon('message-circle','w-4 h-4')} Pesan yang dikirim</div><div class="pk-bubble">${pgWaHtml(pgTeks())}</div></div>
   <div id="pgProg" class="pk-prog hidden"></div>
   <div class="pk-act"><button type="button" class="u-btn" onclick="closeModal()">Tutup</button><button id="pkGo" type="button" class="u-btn primary pk-cta" onclick="pkKirim()">${icon('send','w-4 h-4')} Kirim</button></div>
   <p class="pk-note">Pengiriman lewat Fonnte dengan jeda ${esc(c.delay)} detik per pesan agar nomor pengirim aman dari blokir WhatsApp.</p>
  </aside></div>`;
 pkRefresh(keep);
}
function pgKirimBuka(){
 if(!pgOk())return;
 const c=fonCfg();
 if(!c.token){uiConfirm({title:'Fonnte belum diatur',message:'Masukkan token Fonnte di menu Pengaturan lebih dulu. Sementara itu Anda tetap bisa memakai Salin teks atau Buka WhatsApp.',ok:'Ke Pengaturan',cancel:'Nanti saja'}).then(ok=>{if(ok)navigate('pengaturan');});return;}
 if(typeof kaWide==='function')kaWide(true);
 document.getElementById('modalTitle').textContent='Kirim WhatsApp';
 document.getElementById('modalDesc').textContent='Pilih generus atau pengurus yang akan menerima pengumuman ini';
 showModal();pkRender();
}
async function pkKirim(){
 const S=pkS(),r=pkHitungPenerima(),c=fonCfg();
 if(S.busy)return;
 if(!r.list.length){showToast('Pilih minimal satu penerima');return;}
 if(!await uiConfirm({title:'Kirim ke '+r.list.length+' penerima?',message:'Pesan dikirim lewat Fonnte dengan jeda '+c.delay+' detik per pesan (estimasi '+pkEstimasi(r.list.length)+'). Pengiriman tidak bisa dibatalkan setelah dimulai.',ok:'Ya, Kirim'}))return;
 const go=document.getElementById('pkGo'),pr=document.getElementById('pgProg'),teks=pgTeks();
 S.busy=true;go.disabled=true;pr.classList.remove('hidden');
 let ok=0,fail=0,msg='';const tot=r.list.length;
 const bar=d=>{pr.innerHTML=`<div class="pk-pbar"><i style="width:${Math.round(d/tot*100)}%"></i></div><div class="pk-ptxt">Mengirim ${d} dari ${tot}…</div>`;};
 bar(0);
 for(let i=0;i<tot;i+=20){
  const part=r.list.slice(i,i+20);
  try{
   const fd=new FormData();fd.append('target',part.join(','));fd.append('message',teks);fd.append('countryCode','62');fd.append('delay',c.delay);
   const res=await fetch('https://api.fonnte.com/send',{method:'POST',headers:{Authorization:c.token},body:fd}),j=await res.json();
   if(j&&j.status)ok+=part.length;else{fail+=part.length;msg=(j&&j.reason)||'Ditolak Fonnte';}
  }catch(e){fail+=part.length;msg='Tidak bisa terhubung ke Fonnte (periksa internet atau izin CORS browser)';}
  bar(Math.min(i+20,tot));
 }
 pgSimpanDef();pgRiwayat({ok:ok,fail:fail});
 pr.innerHTML=`<div class="pk-done ${fail?'bad':'good'}">${ok?`<div>${icon('circle-check','w-4 h-4')} <b>${ok}</b> nomor masuk antrean Fonnte.</div>`:''}${fail?`<div>${icon('circle-alert','w-4 h-4')} <b>${fail}</b> gagal: ${esc(msg)}</div>`:''}</div>`;
 if(window.lucide)lucide.createIcons();
 S.busy=false;go.disabled=false;go.innerHTML=icon('send','w-4 h-4')+' Kirim lagi';if(window.lucide)lucide.createIcons();
}

/* ---------- Pengaturan: Fonnte ---------- */
function fonParts(){
 const c=fonCfg(),ok=!!c.token;
 const body=`<p class="mb-5 text-[12.5px] leading-relaxed text-slate-500">Daftar di <a href="https://fonnte.com" target="_blank" rel="noopener" class="font-bold text-blue-600 hover:underline">fonnte.com</a>, hubungkan nomor WhatsApp pengirim (scan QR), lalu salin <b>token perangkat</b> dan tempel di bawah.</p>
   <div class="ak-grid">
    <label class="block"><span class="ak-lab">Token Fonnte</span><div class="ak-wrap"><input id="fonToken" type="password" autocomplete="off" value="${esc(c.token)}" placeholder="Token perangkat Fonnte" class="ak-in suf"><button type="button" class="ak-eye" aria-label="Tampilkan token" onclick="acEye('fonToken',this)">${icon('eye','w-4 h-4')}</button></div></label>
    <label class="block"><span class="ak-lab">Jeda antar pesan (detik)</span><div class="ak-wrap"><select id="fonDelay" class="ak-in">${['5-10','10-20','20-40'].map(v=>`<option value="${v}" ${c.delay===v?'selected':''}>${v} detik (acak)</option>`).join('')}</select></div></label></div>
   <div class="st-acts"><button onclick="fonSave()" class="u-btn primary">${icon('save','w-4 h-4')} Simpan</button><button onclick="fonTest()" class="u-btn">${icon('plug-zap','w-4 h-4')} Uji koneksi</button><button onclick="fonClear()" class="u-btn danger">Hapus token</button></div>
   <div class="st-note v">${icon('shield-check','w-4 h-4')}<span>Cukup isi <b>sekali saja</b>: token tersimpan di server dan otomatis terisi di semua perangkat setelah login. Token <b>tidak ikut file cadangan</b>. Jangan bagikan token ke orang lain. Jeda yang lebih panjang lebih aman dari pemblokiran WhatsApp.</span></div>`;
 return {
  ok:ok,
  tile:`<button type="button" onclick="stOpen('fon')" class="st-tile st-tile-go"><span class="st-ico bg-emerald-50 text-emerald-700">${icon('message-circle','w-5 h-5')}</span><div class="min-w-0"><small>WhatsApp Fonnte</small><span id="fonTile" class="st-badge ${ok?'ok':''}"><i></i>${ok?'Token tersimpan':'Belum diatur'}</span></div></button>`,
  card:stCard('fon','message-circle','bg-emerald-50 text-emerald-700','WhatsApp Fonnte','Token perangkat dan jeda antar pesan untuk kirim pengumuman massal.',{id:'fonBadge',ok:ok,txt:ok?'Token tersimpan':'Belum diatur'},body)
 };
}
function fonSave(){
 const t=(document.getElementById('fonToken').value||'').trim(),d=document.getElementById('fonDelay').value;
 if(!t){showToast('Masukkan token Fonnte');return;}
 try{localStorage.setItem(FON_KEY,JSON.stringify({token:t,delay:d}));}catch(e){showToast('Gagal menyimpan');return;}
 showToast('Pengaturan Fonnte tersimpan di server (cukup sekali)');renderPengaturan();
 try{window.simdekaFlush&&window.simdekaFlush();}catch(e){}
}
async function fonClear(){if(!await uiConfirm({title:'Hapus token Fonnte?',message:'Kirim massal tidak bisa dipakai sampai token baru disimpan.',ok:'Ya, Hapus',tone:'danger'}))return;try{localStorage.removeItem(FON_KEY);}catch(e){}showToast('Token dihapus (dari server dan semua perangkat)');renderPengaturan();try{window.simdekaFlush&&window.simdekaFlush();}catch(e){}}
async function fonTest(){
 const t=(document.getElementById('fonToken').value||'').trim();if(!t){showToast('Masukkan token Fonnte');return;}
 try{const r=await fetch('https://api.fonnte.com/device',{method:'POST',headers:{Authorization:t}}),j=await r.json();
  if(j&&j.status)showToast('Terhubung'+(j.device_status?' • perangkat '+j.device_status:''));else showToast((j&&j.reason)||'Token ditolak Fonnte');
 }catch(e){showToast('Tidak bisa terhubung ke Fonnte (periksa internet atau izin CORS browser)');}
}

/* ---------- tautan ke kalender Absensi Pengajian ---------- */
function pgDariJadwal(iso,jn){
 closeModal();PGU.manual=null;PGU.f=pgBaru(jn==='desa'||jn==='daerah'?jn:'kelompok');PGU.f.tgl=iso;PGU.tab='buat';navigate('pengumuman');
}
function pgTogAnn(y,m){KA_UI.ann=!KA_UI.ann;kaPanel(y,m,true);}
(function(){
 const _ra=renderAbsensiKmm;
 renderAbsensiKmm=function(){
  _ra.apply(this,arguments);
  try{const a=document.querySelector('.ka-toolbar .u-actions');if(a&&!a.querySelector('[data-pg]')){const b=document.createElement('button');b.className='u-btn';b.dataset.pg='1';b.setAttribute('onclick',"PGU.tab='buat';PGU.f=null;navigate('pengumuman')");b.innerHTML=icon('megaphone','w-4 h-4')+' Pengumuman';a.insertBefore(b,a.firstChild);lucide.createIcons();}}catch(e){}
 };
 const _kp=kaPanel;
 kaPanel=function(y,m,keep){
  _kp.apply(this,arguments);
  try{
   const S=kaSesi(y,m).filter(x=>x.st!=='libur'),box=document.querySelector('#modalBody > div');
   if(!S.length||!box)return;
   const fmt=iso=>{const p=iso.split('-').map(Number);return PG_HARI[new Date(p[0],p[1]-1,p[2]).getDay()].slice(0,3)+', '+p[2]+' '+PG_BLN[p[1]-1].slice(0,3);};
   const d=document.createElement('div');d.className='rounded-2xl border border-line p-4';
   const op=!!KA_UI.ann;
   d.innerHTML=`<div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2 text-sm font-extrabold">${icon('megaphone','w-4 h-4')} Buat pengumuman dari jadwal</div><button type="button" onclick="pgTogAnn(${y},${m})" aria-expanded="${op}" class="shrink-0 h-9 px-3 rounded-xl border border-line text-xs font-bold text-navy flex items-center gap-1.5">${icon(op?'eye-off':'eye','w-4 h-4')} ${op?'Sembunyikan':'Tampilkan'}</button></div>${op?`<p class="text-[11px] text-slate-400 mt-1 mb-2.5">Pilih pengajian untuk membuat teks pengumuman dengan tanggal terisi otomatis.</p><div class="flex flex-wrap gap-1.5">${S.map(x=>`<button type="button" onclick="pgDariJadwal('${x.tgl}','${x.jn}')" class="px-3 h-9 rounded-xl text-xs font-bold border border-line bg-white text-slate-700 hover:border-navy">${esc(fmt(x.tgl))} • ${esc(kaJnLabel(x.jn))}</button>`).join('')}</div>`:''}`;
   box.appendChild(d);lucide.createIcons();
  }catch(e){}
 };
 /* Fonnte kini dirender langsung oleh renderPengaturan (lihat fonParts) */
})();


