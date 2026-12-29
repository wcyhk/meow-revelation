const controlSelector='button, summary, [role="button"], [role="tab"], input[type="checkbox"], input[type="radio"], select, a.cover-site-link';
const explicitSounds=new Set(['primary','click','back','toggle']);
const backPattern=/返回|關閉|关闭|取消|收起|離開|离开|保留|結束|结束|Back|Close|Cancel|Return|戻る|閉じる|キャンセル/;

export function classifyUiControl(target) {
  if(!target||typeof target.closest!=='function')return null;
  const el=target.closest(controlSelector);
  if(!el||el.disabled||el.getAttribute?.('aria-disabled')==='true'||el.closest?.('[inert]'))return null;
  if(el.id==='spell'||el.id==='dodge')return null;
  const override=el.dataset?.uiSound;
  if(explicitSounds.has(override))return override;
  if(el.id==='mute'||el.id==='cover-mute')return 'mute';
  if(el.classList?.contains('primary')||el.id==='begin'||el.matches?.('[data-blessing], .arm-card, .vn-next, .vn-options button'))return 'primary';
  if(el.matches?.('.close, .back, .cancel, .weapon-viewer-close')||backPattern.test((el.textContent||'').trim()))return 'back';
  if(el.matches?.('[role="tab"], .menu-tab, summary, input[type="checkbox"], input[type="radio"], select, [aria-pressed]'))return 'toggle';
  return 'click';
}

const changeOnly=el=>el.matches?.('input[type="checkbox"], input[type="radio"], select');

export function installUiAudio(audio,root=globalThis.document) {
  if(!root?.addEventListener)return ()=>{};
  const controller=new AbortController();
  const onPointerDown=event=>{
    if(event.button!==undefined&&event.button!==0)return;
    const target=event.target;
    const el=target?.closest?.(controlSelector);
    if(!el||changeOnly(el))return;
    const variant=classifyUiControl(target);
    if(!variant||variant==='mute')return;
    audio.playUi(variant);
  };
  const onClick=event=>{
    const target=event.target;
    const el=target?.closest?.(controlSelector);
    if(!el||changeOnly(el))return;
    const variant=classifyUiControl(target);
    if(!variant)return;
    if(variant==='mute'){
      queueMicrotask(()=>{
        if(!audio.muted)audio.playUi('toggle');
      });
      return;
    }
    // Keyboard activation (detail === 0) has no preceding pointerdown.
    if(event.detail===0)audio.playUi(variant);
  };
  const onChange=event=>{
    const el=event.target?.closest?.('input[type="checkbox"], input[type="radio"], select');
    if(!el||el.disabled||el.getAttribute?.('aria-disabled')==='true'||el.closest?.('[inert]'))return;
    audio.playUi('toggle');
  };
  root.addEventListener('pointerdown',onPointerDown,{capture:true,passive:true,signal:controller.signal});
  root.addEventListener('click',onClick,{capture:true,passive:true,signal:controller.signal});
  root.addEventListener('change',onChange,{capture:true,passive:true,signal:controller.signal});
  return ()=>controller.abort();
}
