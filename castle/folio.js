// A single ledger view, also used by the standalone reading room.
export const bookOrigin='https://cody-castle-guestbook.tasty-badge-8148.chatgpt.site';
const quill='<svg fill="none" viewBox="0 0 46 42" aria-hidden="true"><path d="M4 39 34 9M10 33Q10 19 19 12L20 18 23 9Q31 3 42 3Q40 14 35 18L28 19 31 22Q23 30 13 30M2 40Q18 35 35 39" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ornament='<svg viewBox="0 0 210 22" aria-hidden="true" class="ink-line"><path d="M1 11H85q12-1 8-6c-5-6-15 6-7 11q7 5 19-10 12 15 19 10c8-5-2-17-7-11q-4 5 8 6h84M105 1l3 10-3 10-3-10Z" stroke="currentColor" fill="none"/></svg>';
export function mountBook(root,origin=bookOrigin){
  root.innerHTML=`<div class="folio">
    <article class="leaf recto">
      <div class="ink-cap">The Hall &nbsp; ✦ &nbsp; Cody Jiang</div>
      <h2 id="folio-title">The Guestbook</h2>
      ${ornament}
      <div class="entries" aria-live="polite"></div>
      <div class="turns"><button type="button" data-prev>Previous</button><span></span><button type="button" data-next>Next</button></div>
    </article>
    <article class="leaf verso">
      <div class="ink-cap">${quill}</div>
      <h3>Leave a note</h3>
      <form autocomplete="off">
        <label>Signature <span>optional</span><input dir="auto" name="signature" maxlength="40" placeholder="Your name or a nickname"></label>
        <label>Message <span class="ink-count">0 / 480</span><textarea name="message" dir="auto" maxlength="480" rows="4" placeholder="What will you remember from the castle?"></textarea></label>
        <input name="website" aria-hidden="true" hidden tabindex="-1" autocomplete="off">
        <label class="consent"><input type="checkbox" name="consent">Cody may display this entry in the guestbook after review.</label>
        <p class="envelope">Only Cody can read it unless you check the box. A signature or a note is enough.</p>
        <button class="seal-entry" type="submit"><span>✦</span> Sign the book</button>
        <div class="ink-error" role="alert"></div>
      </form>
      <div class="received" hidden role="status"><div class="wax">✦</div><h3>Sealed for Cody</h3><p></p><button type="button">Write another</button></div>
    </article>
  </div>`;
  const find=s=>root.querySelector(s),entries=find('.entries'),form=find('form'),err=find('.ink-error'),done=find('.received');
  const field=k=>form.elements.namedItem(k);
  const make=(tag,txt)=>{const node=document.createElement(tag);node.textContent=txt;return node};
  const url=origin+'/api/book';
  let page=0,serial=0,sending=false,id='';
  const writing=()=>{id='';err.replaceChildren();find('.ink-count').textContent=field('message').value.length+' / 480'};
  form.addEventListener('input',writing);
  function retry(el,text,action){
    el.replaceChildren(make('p',text));
    const btn=make('button','Try again');btn.type='button';btn.onclick=action;el.append(btn);
    if(origin&&location.origin!==origin){
      const a=make('a','Open the guestbook separately');a.href=origin;a.target='_blank';a.rel='noopener noreferrer';el.append(a);
    }
  }
  async function load(n=0){
    const token=++serial,prev=find('[data-prev]'),next=find('[data-next]');
    prev.disabled=next.disabled=true;
    entries.replaceChildren(make('p','Turning the page…'));
    try{
      const response=await fetch(url+'?offset='+4*n,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
      const data=await response.json();
      if(token!==serial)return;
      if(!response.ok||!Array.isArray(data.entries))throw Error();
      if(n&&!data.entries.length)return load(n-1);
      entries.replaceChildren();entries.scrollTop=0;
      page=n;prev.disabled=!page;next.disabled=!data.more;
      find('.turns span').textContent='Page '+(n+1);
      if(!data.entries.length){
        const welcome=make('div','');welcome.className='ink-welcome';
        welcome.innerHTML='<div class="paw" aria-hidden="true">♜</div><p>Thank you for visiting my castle. Leave a few words for me or a little hello for JiJi.</p><i>Cody</i>';
        entries.append(welcome);
      }
      for(const e of data.entries){
        const item=make('div','');item.className='inscription';
        const date=make('time',new Date(e.created).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}));
        const name=make('b',e.name||'Anonymous'); name.dir='auto';
        item.append(date,name);
        if(e.note){const p=make('p',e.note);p.dir='auto';item.append(p)}
        entries.append(item);
      }
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)entries.animate?.([{opacity:.15,transform:'translateX(6px)'},{opacity:1,transform:'none'}],260);
    }catch{if(token===serial)retry(entries,'The pages could not be read.',()=>load(n))}
  }
  find('[data-prev]').onclick=()=>load(Math.max(page-1,0));
  find('[data-next]').onclick=()=>load(page+1);
  done.querySelector('button').onclick=()=>{done.hidden=true;form.hidden=false;field('signature').focus()};
  form.onsubmit=async e=>{
    e.preventDefault();if(sending)return;
    const name=field('signature').value.trim(),note=field('message').value.trim(),consent=field('consent').checked;
    if(!name&&!note){err.textContent='Add your signature or a message first.';field('message').focus();return}
    id ||= crypto.randomUUID();
    const payload={name,note,consent,id,website:field('website').value};
    const btn=find('.seal-entry');sending=true;err.replaceChildren();
    for(const el of form.elements)el.disabled=true;
    btn.textContent='Sealing…';
    try{
      const r=await fetch(url,{method:'POST',body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000)});
      const result=await r.json();
      if(r.ok&&result.received){
        form.reset();writing();form.hidden=true;done.hidden=false;
        done.querySelector('p').textContent=consent?'Thank you. Cody will review your entry before it appears here.':'Thank you. Your entry will stay private.';
        done.querySelector('button').focus({preventScroll:true});
      }else err.textContent=result.error||'Please try again later.';
    }catch{retry(err,'Receipt not confirmed. Your draft is still here.',()=>form.requestSubmit())}
    finally{
      for(const el of form.elements)el.disabled=false;
      btn.innerHTML='<span>✦</span> Sign the book';sending=false;
    }
  };
  return load;
}
