function keypad() {
  const keys = '123A456B789C*0#D';
  const init = () => ({row:0,lastRow:-1,held:'',sample:'',candidate:'',repeats:0,stable:'',events:[],ticks:0,cols:0});
  function tick(s) {
    s.lastRow=s.row; s.ticks++;
    const pos=keys.indexOf(s.held);
    s.cols=s.held && Math.floor(pos/4)===s.row ? 1<<(pos%4) : 0;
    if(s.cols) s.sample=s.held;
    if(s.row===3) {
      if(s.sample===s.candidate) s.repeats++;
      else {s.candidate=s.sample; s.repeats=1;}
      if(s.repeats>=2 && s.stable!==s.candidate) {
        s.stable=s.candidate;
        if(s.stable) s.events.push(s.stable);
      }
      s.sample='';
    }
    s.row=(s.row+1)%4;
  }
  return {init,tick,keys};
}
const m=keypad();
const repeat=(n,fn)=>{for(let i=0;i<n;i++) fn(i);};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const bin=(n,w)=>n.toString(2).padStart(w,'0');

function runScenario(which){let s=m.init(),pass=false,actual='';const ticks=n=>repeat(n,()=>m.tick(s));
    if(which===0) {
      for(const k of m.keys) {s.held=k;ticks(8);s.held='';ticks(8);}
      pass=s.events.join('')===m.keys;actual=s.events.length+' distinct key events';
    } else {
      s.held='5';ticks(24);
      if(which===2) {s.held='';ticks(8);s.held='5';ticks(8);}
      pass=equal(s.events,which===1?['5']:['5','5']);actual='Key 5 emitted '+s.events.length+' time'+(s.events.length>1?'s':'');
    }
return {s,pass,actual};}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,kind='',disabled=false)=>'<button data-act="'+esc(action)+'" class="'+kind+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const num=(label,key,value,min,max)=>'<label class="field">'+label+'<input type="number" data-field="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'"></label>';
const select=(label,key,values,current)=>'<label class="field">'+label+'<select data-field="'+key+'">'+values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const group=(...parts)=>'<div class="group">'+parts.join('')+'</div>';
const hint=t=>'<p class="hint">'+esc(t)+'</p>';
const tags=a=>'<div class="tags">'+a.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const svg=(w,h,label,body,cls='svgplot')=>'<svg class="'+cls+'" role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const line=(x,y,a,b,col='var(--accent)',sw=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+col+'" stroke-width="'+sw+'" '+extra+'/>';
const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const label=(x,y,t,size=12,col='var(--dark)')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Consolas,monospace" font-size="'+size+'" fill="'+col+'">'+esc(t)+'</text>';
const pathline=(pts,color,width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" points="'+pts.join(' ')+'"/>';
const kicker=t=>`<span class="eyebrow">${esc(t)}</span>`;
const metric=(k,v)=>`<div class="metric"><small>${esc(k)}</small><output>${esc(v)}</output></div>`;
const btns=(...a)=>`<div class="buttons">${a.join('')}</div>`;
const note=t=>`<p class="note">${esc(t)}</p>`;
const fmt=(n)=>String(n).padStart(2,'0');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const info=(tag,title,description)=>`<div class="copy">${kicker(tag)}<h1>${title}</h1>${note(description)}</div>`;
const gridLines=(w,h,nx,ny,color)=>seq(nx+1,i=>line(w*i/nx,0,w*i/nx,h,color,1))+seq(ny+1,i=>line(0,h*i/ny,w,h*i/ny,color,1));
function keypadPage(s,m){
  const pad=[...m.keys].map((k,i)=>`<button data-act="key:${k}" aria-pressed="${k===s.held}" class="cap ${k===s.held?'down':''} ${Math.floor(i/4)===s.lastRow?'sampling':''}"><small>${fmt(i)}</small><b>${k}</b></button>`).join('');
  const lcd=(k,n)=>`<div>${kicker(k)}<strong>${bin(n,4)}</strong><div class="diodes">${seq(4,i=>`<i class="${n&(8>>i)?'lit':''}"></i>`)}</div></div>`;
  return `<div class="kp-stage"><div class="kp-story">${info('Input scanning','Key matrix<span class="serifdot">.</span>','Latch a key on the pad. Scan two full frames to confirm a press or release.')}<div class="kp-signals">${metric('Latched key',s.held||'—')}${metric('Next row','R'+s.row)}${metric('Events',s.events.length)}</div><div class="kp-log">${kicker('Keycode history')}<p>${s.events.slice(-12).join(' / ')||'Waiting for the first press'}</p></div></div><div class="device-wrap"><div class="key-unit"><div class="unit-name"><b>Matrix / 16</b><span>4 × 4 scanner</span></div><div class="lcd">${lcd('Row strobe',s.lastRow<0?0:1<<s.lastRow)}${lcd('Column sense',s.cols)}</div><div class="keypad">${pad}</div><div class="unit-controls">${btn('Scan next row','step','primary')}${btn('8 rows','eight')}${btn('Release','release','',!s.held)}</div></div></div></div>`;
}
const $=id=>document.getElementById(id);
const cases=[["All sixteen keys","One event per key"],["Hold for six scans","One event for a held 5"],["Release and press","Two events for key 5"]];
let u={s:m.init(),chosen:-1,result:'',pulses:0,word:0};
u.s.held='5';

function clearResult(){u.chosen=-1;u.result='';}
function draw(){
  $('lab').innerHTML=keypadPage(u.s,m,u);
  $('result').textContent=u.result;
  $('cases').innerHTML=cases.map(([name,goal],i)=>'<button class="case" data-case="'+i+'"><b>'+esc(name)+'</b><span>'+esc(goal)+'</span></button>').join('');
}
$('reset').onclick=()=>{u.s=m.init();u.pulses=0;u.word=0;u.s.held='5';clearResult();draw();};
$('cases').onclick=e=>{const b=e.target.closest('[data-case]');if(!b)return;
  const id=+b.dataset.case, r=runScenario(id);u.s=r.s;u.pulses=0;u.word=u.s.prev??0;u.chosen=id;
  u.result=(r.pass?'Passed':'Failed')+' · '+r.actual;draw();$('testpop').hidePopover();$('testmenu').focus();};
$('all').onclick=()=>{$('dlgTitle').textContent='All 10 demos';$('dlgBody').innerHTML="<nav class=\"catalog\"><a href=\"https://thinh-2149.github.io/matrix-keypad-scanner/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/matrix-keypad-scanner/preview.jpg\" alt=\"\"><span>Matrix Keypad Scanner</span></a><a href=\"https://thinh-2149.github.io/quadrature-decoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/quadrature-decoder/preview.jpg\" alt=\"\"><span>Quadrature Dial Decoder</span></a><a href=\"https://thinh-2149.github.io/four-lane-sorter/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/four-lane-sorter/preview.jpg\" alt=\"\"><span>Four-Lane Sorting Network</span></a><a href=\"https://thinh-2149.github.io/integer-square-root/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/integer-square-root/preview.jpg\" alt=\"\"><span>Integer Square Root</span></a><a href=\"https://thinh-2149.github.io/run-length-encoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/run-length-encoder/preview.jpg\" alt=\"\"><span>Run-Length Stream Encoder</span></a><a href=\"https://thinh-2149.github.io/dds-wave-generator/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/dds-wave-generator/preview.jpg\" alt=\"\"><span>Digital Waveform Synthesizer</span></a><a href=\"https://thinh-2149.github.io/sram-self-test/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/sram-self-test/preview.jpg\" alt=\"\"><span>SRAM Self-Test Controller</span></a><a href=\"https://thinh-2149.github.io/interrupt-controller/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/interrupt-controller/preview.jpg\" alt=\"\"><span>Priority Interrupt Controller</span></a><a href=\"https://thinh-2149.github.io/byte-copy-dma/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/byte-copy-dma/preview.jpg\" alt=\"\"><span>Byte-Copy DMA Engine</span></a><a href=\"https://thinh-2149.github.io/triggered-logic-analyzer/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/triggered-logic-analyzer/preview.jpg\" alt=\"\"><span>Triggered Logic Analyzer</span></a></nav>";$('dialog').showModal();};
$('close').onclick=()=>$('dialog').close();
$('prev').disabled=true;
$('next').onclick=()=>location.assign('https://thinh-2149.github.io/quadrature-decoder/');
function act(action){const s=u.s,[what,arg]=action.split(':');clearResult();
if(what==='key')s.held=arg;else if(what==='release')s.held='';
      else repeat(what==='eight'?8:1,()=>m.tick(s));
  draw();
}
function change(key,value){const s=u.s;clearResult();

  draw();
}
$('lab').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;act(a);if(e.detail===0)$('lab').querySelector('[data-act="'+CSS.escape(a)+'"]')?.focus({preventScroll:true});};

$('lab').onchange=e=>{
  const t=e.target;if(!t.dataset.field)return;
  const v=t.tagName==='INPUT'?Math.max(+t.min,Math.min(+t.max,Math.trunc(Number(t.value)||0))):Number(t.value);
  change(t.dataset.field,v);
};


draw();
const samplePanel=document.querySelector('.record');
let recording;
function showSamples(){
    if(!recording)return;
    const first=document.querySelector('#first-cycle');
    const offset=Math.min(recording.rows.length-1,Math.max(0,Math.floor(Number(first.value)||1)-1));
    first.value=offset+1;
    const rows=recording.rows.slice(offset,offset+16);
    document.querySelector('#recorded').innerHTML='<table><thead><tr>'+recording.signals.map(s=>'<th>'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    document.querySelector('#trace-status').textContent=`Icarus Verilog · cycles ${offset+1}–${offset+rows.length} of ${recording.rows.length}. Port values are hexadecimal.`;
}
samplePanel.addEventListener('toggle',async()=>{
    if(!samplePanel.open || recording)return;
    try{
        const revision=document.querySelector('meta[name="revision"]').content;
        const response=await fetch('samples.json?v='+encodeURIComponent(revision));
        if(!response.ok)throw Error('HTTP '+response.status);
        const data=await response.json();
        if(data.revision!==revision || !data.rows.length)throw Error('Trace revision unavailable');
        recording=data;
        document.querySelector('#first-cycle').max=recording.rows.length;
        showSamples();
    }catch(error){document.querySelector('#trace-status').textContent='Trace unavailable. Close and reopen to retry.';}
});
document.querySelector('#first-cycle').addEventListener('change',showSamples);
