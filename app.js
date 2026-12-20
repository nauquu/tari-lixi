'use strict';
const $ = id => document.getElementById(id);
const MKEY = 'tari-lixi-metrics-v1', CKEY = 'tari-lixi-checklist-v1';

function metrics(){ try{return JSON.parse(localStorage.getItem(MKEY))||{}}catch{return{}} }
function bump(k){ const m=metrics(); m[k]=(m[k]||0)+1; localStorage.setItem(MKEY,JSON.stringify(m)); renderMetrics(); }
function renderMetrics(){ const m=metrics();
  $('mCreated').textContent=m.created||0; $('mOpened').textContent=m.opened||0;
  $('mCopied').textContent=m.copied||0; $('mShared').textContent=m.shared||0; }
function toast(t){ const el=$('toast'); el.textContent=t; el.classList.remove('hidden');
  clearTimeout(el._t); el._t=setTimeout(()=>el.classList.add('hidden'),2600); }

function b64urlEncode(str){ return btoa(String.fromCharCode(...new TextEncoder().encode(str)))
  .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function b64urlDecode(s){ s=s.replace(/-/g,'+').replace(/_/g,'/');
  while(s.length%4) s+='=';
  return new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))); }
function checksum(str){ let h=5381; for(const c of str) h=((h<<5)+h+c.codePointAt(0))>>>0;
  return h.toString(36); }

function looksLikeTariAddress(a){
  a=(a||'').trim(); if(!a) return null;
  if(/^[1-9A-HJ-NP-Za-km-z]{60,120}$/.test(a)) return 'base58-like';
  if([...a].length>=40 && !/[A-Za-z0-9]/.test(a)) return 'emoji-like';
  return false;
}
$('fAddress').addEventListener('input',e=>{
  const v=looksLikeTariAddress(e.target.value);
  $('addrHint').textContent = v===null?'':v?`Looks like a Tari address (${v}). Still verify it in Tari Universe before sending.`
    :'⚠️ That does not look like a Tari address. Copy it from the recipient’s Receive screen.';
});

$('createForm').addEventListener('submit',e=>{
  e.preventDefault();
  const gift={ v:1, from:$('fFrom').value.trim(), to:$('fTo').value.trim(),
    amount:$('fAmount').value, occasion:$('fOccasion').value,
    message:$('fMessage').value.trim(), address:$('fAddress').value.trim(),
    expiry:$('fExpiry').value, created:new Date().toISOString().slice(0,10) };
  if(!(Number(gift.amount)>0)) return toast('Enter an amount above 0 XTM');
  const payload=b64urlEncode(JSON.stringify(gift));
  const link=`${location.origin}${location.pathname}#g=${payload}.${checksum(payload)}`;
  $('giftLink').value=link; $('previewLink').href=link;
  $('result').classList.remove('hidden');
  $('result').scrollIntoView({behavior:'smooth'});
  bump('created'); toast('🧧 Gift link created');
});

async function copyText(t,msg){ try{ await navigator.clipboard.writeText(t); }
  catch{ const ta=document.createElement('textarea'); ta.value=t; document.body.append(ta);
    ta.select(); document.execCommand('copy'); ta.remove(); }
  bump('copied'); toast(msg||'Copied'); }
async function shareLink(url,title){ bump('shared');
  if(navigator.share){ try{ await navigator.share({title:title||'Tari Li Xi',text:'🧧 A private XTM li xi envelope for you',url}); return; }catch{} }
  copyText(url,'Share not available here — link copied instead'); }

$('copyLinkBtn').onclick=()=>copyText($('giftLink').value,'Gift link copied');
$('shareLinkBtn').onclick=()=>shareLink($('giftLink').value);
$('newBtn').onclick=()=>{ $('result').classList.add('hidden'); $('createForm').reset(); $('addrHint').textContent=''; };

// Checklist (local only)
function loadChecklist(){ let s={}; try{s=JSON.parse(localStorage.getItem(CKEY))||{}}catch{}
  document.querySelectorAll('#checklist input').forEach(cb=>{ cb.checked=!!s[cb.dataset.k];
    cb.onchange=()=>{ s[cb.dataset.k]=cb.checked; localStorage.setItem(CKEY,JSON.stringify(s)); }; }); }
$('resetChecklist').onclick=()=>{ localStorage.removeItem(CKEY); loadChecklist(); toast('Checklist reset'); };
$('resetMetrics').onclick=()=>{ localStorage.removeItem(MKEY); renderMetrics(); toast('Local counters reset'); };

// Open view from fragment
function initOpen(){
  const m=location.hash.match(/^#g=([A-Za-z0-9_-]+)\.([a-z0-9]+)$/);
  if(!m) return;
  $('openView').classList.remove('hidden');
  $('create').classList.add('hidden');
  let gift;
  try{ if(checksum(m[1])!==m[2]) throw new Error('checksum');
    gift=JSON.parse(b64urlDecode(m[1])); if(gift.v!==1) throw new Error('version');
  }catch{ $('envelope').classList.add('hidden');
    const e=$('giftError'); e.textContent='⚠️ This gift link is damaged or incomplete. Ask the sender to copy it again.';
    e.classList.remove('hidden'); return; }
  $('envLabel').textContent = gift.to?`For ${gift.to} — tap to open`:'Tap to open';
  let opened=false;
  const open=()=>{ if(opened) return; opened=true; bump('opened');
    $('envelope').classList.add('opened'); $('envLabel').textContent='Opened 🧧';
    $('giftAmount').textContent=`${gift.amount} XTM`;
    $('giftFrom').textContent=`${gift.occasion||'Li xi'} from ${gift.from||'a friend'}${gift.to?` to ${gift.to}`:''}`;
    $('giftMessage').textContent=gift.message||'Wishing you luck and prosperity!';
    $('giftMeta').textContent=[gift.created&&`Created ${gift.created}`,
      gift.expiry&&`Please claim by ${gift.expiry}`].filter(Boolean).join(' · ');
    if(gift.address){ $('giftAddress').textContent=gift.address;
      $('giftAddressBox').classList.remove('hidden'); }
    $('giftReveal').classList.remove('hidden');
  };
  $('envelope').addEventListener('click',open);
  $('envelope').addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' ') open(); });
  $('copyAddressBtn').onclick=()=>copyText(gift.address,'Tari address copied');
  $('copyGiftLinkBtn').onclick=()=>copyText(location.href,'Gift link copied');
  $('shareGiftBtn').onclick=()=>shareLink(location.href);
  $('openView').scrollIntoView();
}
renderMetrics(); loadChecklist(); initOpen();
addEventListener('hashchange',()=>location.reload());
