(() => {
'use strict';
const endpoint='https://tnmnowmavwjdcwthdqxl.supabase.co/functions/v1/website-inquiry';
let busy=false,use='',caps=new Set();
const value=(root,name)=>root.querySelector('[name="'+name+'"]')?.value.trim()||'';
async function send(root,button){
 if(busy)return;
 let status=root.querySelector('[data-inquiry-status]');if(!status){status=document.createElement('p');status.dataset.inquiryStatus='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');button.after(status);}
 const onboarding=!!root.querySelector('[name="detail"]');
 const consent=root.querySelector('[name="consent"]');
 if(consent&&!consent.checked){status.textContent='Please agree to be contacted before sending your inquiry.';return;}
 const fields=['phone','category','users'].map(n=>n+': '+value(root,n));
 const payload={platform:value(root,'platform'),website:value(root,'website'),contact:value(root,onboarding?'name':'contact'),email:value(root,'email'),needs:onboarding?[value(root,'detail'),...fields,'Use: '+use,'Capabilities: '+[...caps].join(', ')].join('\n'):value(root,'needs')};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)||payload.email.length>254){status.textContent='Please enter a valid work email.';return;}
 busy=true;button.disabled=true;status.textContent='Saving your inquiry…';const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
 try{const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',signal:controller.signal});const data=await res.json();if(!res.ok||data.received!==true||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.receipt||''))throw Error('unconfirmed');status.textContent='Your inquiry has been saved. Receipt: '+data.receipt+'. No call is booked by this submission.';}catch{status.textContent='We could not confirm your inquiry was saved. Please try again; an identical retry will not create a duplicate.';}finally{clearTimeout(timer);busy=false;button.disabled=false;}
}
document.addEventListener('submit',e=>{const root=e.target.closest('.cp-signup-form');if(!root)return;e.preventDefault();e.stopImmediatePropagation();send(root,root.querySelector('[type="submit"]'));},true);
document.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;const root=button.closest('#onboarding');if(!root)return;if(button.classList.contains('opt')){const label=button.textContent.trim();if(['API integration','Client dashboard','Both','Not sure yet'].includes(label))use=label;else{if(caps.has(label))caps.delete(label);else caps.add(label);}return;}if(button.textContent.trim()==='Start Platform Onboarding'){e.preventDefault();e.stopImmediatePropagation();send(root,button);}},true);
})();
