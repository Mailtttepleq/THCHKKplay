(() => {
  'use strict';
  const mounts = new WeakMap();
  window.plan = function plan(root, done) {
    mounts.get(root)?.();
    const mount = document.createElement('div');
    root.replaceChildren(mount);
    const ui = mount.attachShadow({mode:'open'});
    const $ = id => ui.getElementById(id);
    const pieces = ['A','B','C'], names = ['西北间','东北间','东南间'];
    // Quarter turns from the measured orientation, clockwise.
    let turns = [1,2,3], slots = [-1,-1,-1], focus = 0, solved = false;
    const walls = [
      'M40 130H0V85M0 43V0H33M97 0H130V130H76',
      'M20 130H0V0H33M97 0H130V130H56',
      'M47 0H0V130H130V93M130 37V0H83'
    ];
    const windows = [
      'M33 0H97M33 4H97M0 43V85M4 43V85',
      'M33 0H97M33 4H97',
      'M130 37V93M126 37V93'
    ];
    const doors = ['M40 130V94A36 36 0 0 1 76 130','M20 130V94A36 36 0 0 1 56 130','M47 0V36A36 36 0 0 0 83 0'];
    const furnishings = [
      '<rect x="69" y="15" width="51" height="73" rx="2"/><path d="M69 36H120M73 19h19v12H73zM97 19h19v12H97zM10 93h19v29H10z"/>',
      '<rect x="68" y="29" width="52" height="82" rx="2"/><path d="M68 51H120M72 33h20v13H72zM96 33h20v13H96zM9 9h20v61H9zM9 39h20"/>',
      '<rect x="9" y="13" width="31" height="71" rx="2"/><path d="M9 32H40M14 17h21v10H14zM99 67h20v52H99zM99 93h20"/>'
    ];
    function room(i) {
      return `<svg viewBox="0 0 130 130" aria-hidden="true" class="room" style="transform:rotate(${90*turns[i]}deg)"><rect width="130" height="130" fill="#fff"/><g stroke="#bdcbc5" stroke-width="1.25" fill="#f2f6f4">${furnishings[i]}</g><g fill="none"><path d="${walls[i]}" stroke="#264d43" stroke-width="5"/><path d="${doors[i]}" stroke="#486b60" stroke-width="1.9"/><path d="${windows[i]}" stroke="#00a586" stroke-width="2.8"/></g></svg>`;
    }
    ui.innerHTML = `<style>
      :host{display:block;color:#173b32;font:14px/1.55 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:normal;text-align:left;color-scheme:light;--g:#08684f;--p:#eaf6f0;--l:#dce7e1}
      *{box-sizing:border-box}button{font:inherit;color:inherit;line-height:1.35;cursor:pointer;background:white;border:1px solid var(--l);border-radius:9px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:3px solid #f8b443;outline-offset:2px}button:disabled{cursor:default}button:active:not(:disabled){filter:brightness(.94)}
      section{background:white;border:1px solid var(--l);padding:clamp(12px,3%,24px);border-radius:17px;max-width:940px;margin:auto;container-type:inline-size;box-shadow:0 4px 18px #143a3006}
      header,.line,.actions,.legend{display:flex;align-items:center;gap:8px}header{justify-content:space-between;margin-bottom:15px}h2{margin:0;font-size:clamp(17px,4vw,21px);line-height:1.35}small{display:block;font-size:12px;color:#678077;margin-top:4px}.tag{color:var(--g);background:var(--p);font-size:12px;font-weight:650;padding:5px 10px;border-radius:25px;white-space:nowrap}
      .grid{display:grid;grid-template-columns:1.26fr 1fr;gap:22px;align-items:center}.sheet{min-width:0;border-radius:12px;border:1px solid #e3ece6;background-color:#f8faf8;background-image:linear-gradient(#306c5110 1px,transparent 1px),linear-gradient(90deg,#306c5110 1px,transparent 1px);background-size:17px 17px}.drawing{position:relative;aspect-ratio:400/370;max-width:475px;margin:auto}.base,.room,.reveal{position:absolute;width:100%;height:100%;inset:0;overflow:visible;pointer-events:none}.room{transition:transform .24s ease-out}.base text,.reveal text{font-size:13px;fill:#506e63;text-anchor:middle;font-weight:500}
      .slot{position:absolute;width:32.5%;height:35.13514%;border-radius:0;border:1.5px dashed #91b7a9;background:#eff8f4;color:#487e6e;font-size:clamp(12px,3.4cqw,15px)}.slot:empty{background:transparent}.slot span{display:block;font-size:21px}.filled{border:none;background:white}.selected{box-shadow:0 0 0 4px #65c3a980}.letter{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#174c40;color:white;border-radius:50%;width:2em;height:2em;font:600 14px/2 Arial;box-shadow:0 0 0 3px #fffd}.legend{justify-content:center;gap:14px;padding:2px 0 11px;color:#60776e;font-size:12px}.legend i{display:inline-block;width:17px;border-block:2px solid #00a586;height:6px;margin-right:5px}.legend b{color:#bb7625;margin-right:5px}
      .line{justify-content:space-between}.link{font-size:13px;color:var(--g);background:none;border:none;padding:5px}p{margin:6px 0 13px;color:#526960;font-size:13px}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.card{padding:11px 9px 7px;font-size:12px}.preview{position:relative;width:85%;margin:0 auto 9px;aspect-ratio:1}.card[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--g);background:var(--p);border-color:var(--g);color:var(--g);font-weight:bold}.actions{margin:12px 0}.actions button{flex:1;padding:11px 2px;font-size:13px;font-weight:600}.actions button:first-child{color:var(--g)}.actions button:nth-child(2){flex:1.3;background:var(--g);color:white;border-color:var(--g)}.actions button:disabled{opacity:.45}#note{font-size:13px;padding:11px 13px;background:#f3f7f5;border-radius:10px;min-height:63px;color:#386155}#note.warn{color:#915b21;background:#fff6e8}#note.win{background:var(--p);color:#07543d;font-size:14px;line-height:1.75}#note strong{display:block;margin-bottom:4px;font-size:16px}.reveal{display:none}.won .reveal{display:block}.won .actions,.won .cards,.won #hint,.won #guide,.won #pick{display:none}.won .line{justify-content:flex-end}.won #s2 .letter{display:none}.won #s2{background:#fff4da}.won #s2 .room{opacity:.5}
      @media(hover:hover){button:hover:not(:disabled){border-color:#088463;filter:brightness(.97)}}@container(max-width:620px){.grid{grid-template-columns:1fr;gap:9px}.drawing{max-width:365px}.cards{gap:7px}.card{padding:8px 5px 5px}.preview{max-width:65px;margin-bottom:6px}.actions{margin:8px 0;gap:6px}header{margin-bottom:10px}p{margin:1px 0 8px}.legend{padding:0 0 6px}#note{min-height:0}.line{font-size:13px}.slot{font-size:12px}}@container(max-width:325px){.tag{padding:4px 7px;font-size:11px}.actions button{font-size:12px}.legend{gap:8px}.letter{font-size:12px}}@media(prefers-reduced-motion:reduce){.room{transition:none}}
    </style>
    <section><header><div><h2>梧桐里 · 4 栋 602</h2><small>房源核验　/　原始测绘图与出租单间</small></div><span class="tag" id="count"></span></header>
    <div class="grid"><div class="sheet"><div class="drawing">
    <svg class="base" viewBox="0 0 400 370" aria-hidden="true">
    <g fill="#fff" stroke="#59736a" stroke-width="4"><path d="M162 24H238V154H162ZM32 154H368V212H32ZM32 212H238V342H32Z"/></g>
    <path d="M162 212V342M32 273H162M162 244H238" stroke="#59736a" fill="none" stroke-width="3"/>
    <g stroke="#c5d3cd" fill="#edf2ee" stroke-width="1.4"><path d="M40 221h18v24h90v19H40zM43 284h48v11H43zM172 34h56v34h-56z"/><rect x="99" y="295" width="49" height="35" rx="4"/><path d="M176 261h48m-48 9h48m-48 9h48m-48 9h48m-48 9h48m-48 9h48m-48 9h48m-48 9h48"/></g>
    <path d="M183 154h34M181 212h38M79 212h36M72 154h36M258 154h36M285 212h36" fill="none" stroke="white" stroke-width="6"/>
    <text x="200" y="99">卫浴</text><text x="200" y="188">过　厅</text><text x="102" y="237">厨房</text><text x="68" y="319">客厅</text><text x="200" y="233">入户</text><text x="200" y="360">楼梯间</text>
    <g stroke="#00997a" stroke-width="2.5" fill="none"><path d="M65 15h64M65 10h64M23 67v42M18 67v42M271 15h64M271 10h64M377 249v56M382 249v56"/></g>
    <g fill="#bc7928"><path d="M90 158l-7 10h14zM276 158l-7 10h14zM303 208l-7-10h14z"/></g>
    <path d="M369 8l-7 20 7-4 7 4z" fill="#21493e"/><text x="386" y="22">北</text></svg>
    ${names.map((name,i)=>`<button type="button" class="slot" id="s${i}" style="left:${i?59.5:8}%;top:${100*(i===2?212:24)/370}%"></button>`).join('')}
    <svg class="reveal" viewBox="0 0 400 370" aria-hidden="true"><path d="M303 190V305H201" stroke="#f9d280" stroke-width="28" opacity=".85" fill="none"/><path d="M303 190V305H204" stroke="#a05911" stroke-dasharray="6 4" stroke-width="3" fill="none"/><path d="M197 305l13-7v14z" fill="#a05911"/><rect x="246" y="251" width="114" height="28" rx="5" fill="#924516"/><text x="303" y="270" style="fill:white;font-weight:bold">公共消防通道</text></svg>
    </div><div class="legend"><span><i></i>外墙窗位</span><span><b>▲</b>入室方向</span><span>弧线 = 门扇</span></div></div>
    <div><div class="line"><strong id="pick"></strong><button type="button" class="link" id="hint">看提示</button></div><p id="guide">选一张单间图，旋转后点空位放入。让窗和门分别对齐图纸边缘的标记。</p>
    <div class="cards">${pieces.map((n,i)=>`<button type="button" id="p${i}" class="card"><div class="preview">${room(i)}</div><span></span></button>`).join('')}</div>
    <div class="actions"><button type="button" id="ccw">↶ 左转</button><button type="button" id="cw">↷ 右转 90°</button><button type="button" id="remove">取下</button></div>
    <div id="note" role="status" aria-live="polite"></div><div class="line"><small id="caption">测绘档案 · 602 / 03</small><button type="button" class="link" id="reset">重置图纸</button></div></div></div></section>`;
    const section = ui.querySelector('section');
    function render(message) {
      const n = slots.filter(v=>v!==-1).length;
      const check = slots.map((v,i)=>v===i && turns[v]%4===0);
      const win = check.every(Boolean);
      $('count').textContent = win ? '发现违规隔断' : `已放入 ${n} / 3`;
      $('pick').textContent = `当前选中 · ${pieces[focus]} 室`;
      $('remove').disabled = !slots.includes(focus);
      pieces.forEach((s,i)=>{
        const card = $('p'+i), pos=slots.indexOf(i), target=$('s'+i), v=slots[i];
        card.querySelector('.room').style.transform=`rotate(${90*turns[i]}deg)`;
        card.setAttribute('aria-pressed',String(focus===i));
        card.querySelector('span').textContent = s+' 室'+(pos<0?'':' · 已放');
        target.className='slot'+(v<0?'':' filled')+(v===focus&&!win?' selected':'');
        target.setAttribute('aria-label',names[i]+(v<0?'空位':`：${pieces[v]}室`));
        target.disabled=win;
        if (target.dataset.piece !== String(v)) {
          target.dataset.piece=String(v);
          target.innerHTML=v<0?`<span>＋</span>${names[i]}`:room(v)+`<b class="letter">${pieces[v]}</b>`;
        } else if(v>=0) target.querySelector('.room').style.transform=`rotate(${90*turns[v]}deg)`;
      });
      const note=$('note');
      note.className='';
      if(win){
        solved=true;
        section.classList.add('won');
        $('reset').hidden=true;
        $('caption').textContent='橙色虚线 · 原消防疏散路线';
        note.className='win';
        note.innerHTML='<strong>核验完成：C 室不是卧室</strong>把三张图拼回原位后，过厅通往楼梯间的公共消防通道正好穿过 C 室。中介用隔墙封住出口，把 602 偷隔成了三间房出租。';
        if(typeof done==='function') done();
        return;
      }
      if(n===3 && !message){
        note.className='warn';
        const bad=check.indexOf(false);
        message=`${names[bad]}的${slots[bad]===bad?'门窗方向没对上，点该房间再旋转。':'窗位不符，点该房间取下后换一张图。'}`;
      }
      note.textContent = message || (n?'点已放好的房间可以选中，再旋转或取下。':'中介说这是三间独立卧室。试试把出租图放回原始户型，看看哪里不对。');
    }
    function bind(id, action){$(id).onclick=()=>{if(!solved) action()}}
    pieces.forEach((_,i)=>{
      bind('p'+i,()=>{focus=i;render()});
      bind('s'+i,()=>{
        if(slots[i]!==-1) focus=slots[i];
        else {
          const old=slots.indexOf(focus);
          if(old!==-1) slots[old]=-1;
          slots[i]=focus;
          const next=pieces.findIndex((_,j)=>!slots.includes(j));
          if(next!==-1) focus=next;
        }
        render();
      });
    });
    bind('cw',()=>{turns[focus]++;render()});
    bind('ccw',()=>{turns[focus]--;render()});
    bind('remove',()=>{const i=slots.indexOf(focus);if(i>=0) slots[i]=-1;render()});
    bind('hint',()=>render('先找唯一有两面窗的房间。剩下两张图，门对着过厅时，一间朝北开窗，另一间朝东。'));
    bind('reset',()=>{turns=[1,2,3];slots=[-1,-1,-1];focus=0;render()});
    render();
    function destroy(){solved=true;mount.remove();if(mounts.get(root)===destroy) mounts.delete(root)}
    mounts.set(root,destroy);
    return destroy;
  };
})();
