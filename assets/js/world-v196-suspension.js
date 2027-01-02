/* v196: Yarmouth Suspension Bridge (1829-1845) respectful land-side historical marker,
   scrollable verified history panel, and quiet low-poly stylised generic circus clown
   in a bobbing washtub towed by four simple geese on the River Bure nearby.
   No victims' names, no disaster reconstruction, no private addresses. */
export function initV196Suspension(o) {
  const { T, S, P, LITE, warp, fx } = o;
  const info = { ready: false, panelOpen: false, approximateSite: true };
  if (window.IE_V196_SUSPENSION === false) { info.off = true; return { info, update() {} }; }

  const root = new T.Group();
  root.name = 'v196-suspension';
  S.add(root);

  const groundAt = (x, z) => {
    for (const f of window.__groundParts || []) {
      try { const v = f(x, z, 8); if (v != null) return v; } catch (_) {}
    }
    return 0;
  };
  const stdMat = (color, roughness = 0.82, metalness = 0.08) =>
    new T.MeshBasicMaterial({ color });

  /* ---- 1. Land-side historical marker on the River Bure east bank (clear of North Quay road & water) ---- */
  // Approximate historical site just north of the modern Acle New Road Bure crossing (Lawn Ave / North Quay bank)
  const plaquePos = warp(-864, 1040);
  const clownPos = warp(-888, 1050); // offset north so the plaque no longer hides the illustration; sampled full/lite river polygons
  const py = Math.max(0.25, groundAt(plaquePos.x, plaquePos.z));

  const plaqueGrp = new T.Group();
  plaqueGrp.name = 'v196-suspension-plaque';
  plaqueGrp.position.set(plaquePos.x, py, plaquePos.z);
  // Face east-southeast toward the bank path while keeping the river & clown in view right behind it
  plaqueGrp.rotation.y = Math.PI * 0.5; // face east, toward the bank path
  root.add(plaqueGrp);

  const matPost = stdMat(0x2f363c, 0.72, 0.25);
  const matBronze = stdMat(0x6b5c48, 0.62, 0.35);

  // Modest low memorial lectern / post (1.15 m tall, not oversized)
  const postL = new T.Mesh(new T.BoxGeometry(0.09, 1.08, 0.09), matPost);
  postL.position.set(-0.48, 0.54, 0);
  plaqueGrp.add(postL);
  const postR = new T.Mesh(new T.BoxGeometry(0.09, 1.08, 0.09), matPost);
  postR.position.set(0.48, 0.54, 0);
  plaqueGrp.add(postR);
  const plinth = new T.Mesh(new T.BoxGeometry(1.26, 0.14, 0.34), stdMat(0x7c7a74, 0.9, 0.02));
  plinth.position.set(0, 0.07, 0);
  plaqueGrp.add(plinth);

  const frame = new T.Mesh(new T.BoxGeometry(1.24, 0.72, 0.07), matBronze);
  frame.position.set(0, 1.12, 0);
  frame.rotation.x = -0.22;
  plaqueGrp.add(frame);

  // Crisp high-contrast non-neon plaque canvas (short exact approved wording)
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 576;
  const g = cv.getContext('2d');
  g.fillStyle = '#efe4cc';
  g.fillRect(0, 0, cv.width, cv.height);
  g.strokeStyle = '#5c4630';
  g.lineWidth = 16;
  g.strokeRect(18, 18, cv.width - 36, cv.height - 36);
  g.fillStyle = '#1c140e';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 78px Georgia, serif';
  g.fillText('Site of the Yarmouth', 512, 108);
  g.fillText('Suspension Bridge,', 512, 196);
  g.fillText('1829–1845', 512, 284);
  g.fillStyle = '#2a2118';
  g.font = 'bold 52px Georgia, serif';
  g.fillText('Collapsed 2 May 1845 while a', 512, 382);
  g.fillText('crowd watched a circus stunt', 512, 444);
  g.fillText('on the river.', 512, 506);

  const plaqueTex = new T.CanvasTexture(cv);
  plaqueTex.colorSpace = T.SRGBColorSpace;
  plaqueTex.anisotropy = 4;
  const face = new T.Mesh(
    new T.PlaneGeometry(1.16, 0.65),
    new T.MeshBasicMaterial({ map: plaqueTex, fog: false })
  );
  face.position.set(0, 1.128, 0.039);
  face.rotation.x = -0.22;
  plaqueGrp.add(face);

  /* ---- 2. Quiet low-poly stylised generic circus clown in a washtub towed by four simple geese ---- */
  const floatGrp = new T.Group();
  floatGrp.name = 'v196-suspension-clown-tub';
  floatGrp.position.set(clownPos.x, 0.08, clownPos.z);
  // Facing gently north-northeast along the River Bure channel
  floatGrp.rotation.y = 0.25;
  floatGrp.scale.setScalar(1.75);
  root.add(floatGrp);

  const matWood = stdMat(0x8a6544, 0.88, 0.02);
  const matHoop = stdMat(0x464a4f, 0.6, 0.45);
  const matSuit = stdMat(0xd8cbb2, 0.85, 0.02);
  const matAccent = stdMat(0xa84a3c, 0.8, 0.02);
  const matRuff = stdMat(0xede6d8, 0.88, 0.02);
  const matFace = stdMat(0xf0e8dc, 0.82, 0.02);
  const matGoose = stdMat(0xebe9e2, 0.85, 0.02);
  const matBeak = stdMat(0xd18a36, 0.72, 0.05);
  const matRope = stdMat(0x9c8865, 0.92, 0.0);

  // Wooden washtub (open-top frustum + two iron hoops)
  const tub = new T.Mesh(new T.CylinderGeometry(0.92, 0.72, 0.68, 12), matWood);
  tub.position.set(0, 0.28, 0);
  floatGrp.add(tub);
  const tubIn = new T.Mesh(new T.CylinderGeometry(0.84, 0.84, 0.08, 12), stdMat(0x5b422c, 0.9, 0));
  tubIn.position.set(0, 0.59, 0);
  floatGrp.add(tubIn);
  for (const hy of [0.18, 0.48]) {
    const hoop = new T.Mesh(new T.CylinderGeometry(0.77 + hy * 0.3, 0.77 + hy * 0.3, 0.05, 12, 1, true), matHoop);
    hoop.position.set(0, hy, 0);
    floatGrp.add(hoop);
  }

  // Stylised generic clown sitting inside the tub (low-poly, soft muted vintage circus palette)
  const torso = new T.Mesh(new T.CylinderGeometry(0.24, 0.34, 0.66, 8), matSuit);
  torso.position.set(0, 0.88, 0);
  floatGrp.add(torso);
  for (const py2 of [0.76, 0.94]) {
    const pom = new T.Mesh(new T.SphereGeometry(0.06, 6, 5), matAccent);
    pom.position.set(0, py2, 0.27);
    floatGrp.add(pom);
  }
  const ruff = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.08, 10), matRuff);
  ruff.position.set(0, 1.22, 0);
  floatGrp.add(ruff);
  const head = new T.Mesh(new T.SphereGeometry(0.21, 10, 8), matFace);
  head.position.set(0, 1.42, 0);
  floatGrp.add(head);
  const nose = new T.Mesh(new T.SphereGeometry(0.05, 6, 5), matAccent);
  nose.position.set(0, 1.42, 0.21);
  floatGrp.add(nose);
  const hat = new T.Mesh(new T.ConeGeometry(0.2, 0.42, 8), matAccent);
  hat.position.set(0, 1.76, -0.02);
  hat.rotation.x = -0.1;
  floatGrp.add(hat);
  for (const s of [-1, 1]) {
    const arm = new T.Mesh(new T.CylinderGeometry(0.065, 0.075, 0.52, 6), matSuit);
    arm.position.set(s * 0.28, 0.96, 0.2);
    arm.rotation.x = 1.05;
    arm.rotation.z = s * 0.25;
    floatGrp.add(arm);
  }

  // Four simple white geese swimming ahead of the tub on thin rope lines
  const geese = [];
  const gooseOffsets = [
    [-0.75, 3.1], [-0.25, 3.45], [0.25, 3.45], [0.75, 3.1]
  ];
  for (let i = 0; i < gooseOffsets.length; i++) {
    const [gx, gz] = gooseOffsets[i];
    const gg = new T.Group();
    gg.position.set(gx, 0.06, gz);
    floatGrp.add(gg);

    const body = new T.Mesh(new T.SphereGeometry(0.24, 8, 6), matGoose);
    body.scale.set(0.85, 0.72, 1.35);
    body.position.set(0, 0.14, 0);
    gg.add(body);
    const neck = new T.Mesh(new T.CylinderGeometry(0.055, 0.07, 0.34, 6), matGoose);
    neck.position.set(0, 0.36, 0.22);
    neck.rotation.x = 0.22;
    gg.add(neck);
    const gHead = new T.Mesh(new T.SphereGeometry(0.085, 7, 6), matGoose);
    gHead.position.set(0, 0.53, 0.27);
    gg.add(gHead);
    const beak = new T.Mesh(new T.ConeGeometry(0.04, 0.13, 5), matBeak);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.51, 0.38);
    gg.add(beak);

    // Rope line from clown's hands / tub rim to goose breast
    const rx0 = gx * 0.22, ry0 = 0.76, rz0 = 0.52;
    const rx1 = gx, ry1 = 0.22, rz1 = gz - 0.18;
    const dx = rx1 - rx0, dy = ry1 - ry0, dz = rz1 - rz0;
    const rLen = Math.hypot(dx, dy, dz);
    const rope = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, rLen, 4), matRope);
    rope.position.set((rx0 + rx1) * 0.5, (ry0 + ry1) * 0.5, (rz0 + rz1) * 0.5);
    rope.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / rLen, dy / rLen, dz / rLen));
    floatGrp.add(rope);
    geese.push({ grp: gg, baseZ: gz, phase: i * 1.3 });
  }

  /* ---- 3. Prompt & Scrollable History Panel (reuses __ieInput interact pattern, HUD-safe layout) ---- */
  let promptBtn = null, modal = null, scrollBox = null, closeBtn = null;
  let lastFocused = null;
  const hint = (a) => { const I = window.__ieInput; return I && I.hint ? I.hint(a) : 'F'; };
  const isTouch = () => { const I = window.__ieInput; return I ? I.kind === 'touch' : document.body.classList.contains('touch'); };

  const otherModalOpen = () => {
    if (window.__ieInside) return true;
    const f = window.__ieFishing;
    if (f && f.active) return true;
    const a = document.getElementById('arc-ov');
    if (a && a.style.display !== 'none' && !a.hidden) return true;
    const c = document.getElementById('v195-card');
    if (c && !c.hidden) return true;
    for (const w of document.querySelectorAll('#welc, #welcome, .welc, [data-welcome]')) {
      if (getComputedStyle(w).display !== 'none' && !w.hidden) return true;
    }
    return false;
  };

  function buildUI() {
    if (document.getElementById('v196-susp-style')) return;
    const st = document.createElement('style');
    st.id = 'v196-susp-style';
    st.textContent = [
      '#v196-susp-prompt{position:fixed;left:50%;bottom:calc(31% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9400;display:none;padding:10px 16px;min-height:44px;border-radius:10px;border:1px solid #c8b48c;background:rgba(28,34,40,0.92);color:#f3ead6;font:600 13px/1.2 Georgia,serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.35);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;}',
      '#v196-susp-modal{padding:0;position:fixed;z-index:9500;display:none;flex-direction:column;background:rgba(26,31,37,0.95);color:#f1e8d6;border:1.5px solid #c8b48c;border-radius:12px;box-shadow:0 12px 34px rgba(0,0,0,0.48);font-family:Georgia,serif;overflow:hidden;box-sizing:border-box;',
      '  left:12px;top:12px;width:calc(100vw - 24px);height:calc(100dvh - 24px);max-height:none;}',
      'body.v196-susp-reading :is(.hud,#wpanel,#minimap,#wxhud,.wpresence,.wsoc,.wchat,.wchips,#wlite,.stick,.player,#player,.ytbox,.queue,.wcredits,#v66op,#v66act,.wtrain,.wtrain-menu,.wctl70){visibility:hidden!important;pointer-events:none!important;}',
      '#v196-susp-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px 8px 14px;border-bottom:1px solid rgba(200,180,140,0.35);background:rgba(20,25,30,0.7);flex:0 0 auto;}',
      '#v196-susp-titles{display:flex;flex-direction:column;gap:2px;min-width:0;}',
      '#v196-susp-dates{font:600 13px/1.2 Georgia,serif;color:#e6d7b8;letter-spacing:.04em;}',
      '#v196-susp-head h3{margin:0;font:700 15px/1.25 Georgia,serif;color:#f6eedc;}',
      '#v196-susp-close{min-width:44px;min-height:44px;border-radius:8px;border:1px solid rgba(200,180,140,0.55);background:rgba(44,52,60,0.9);color:#f3ead6;font:700 18px/1 sans-serif;cursor:pointer;flex:0 0 auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;}',
      '#v196-susp-body{min-height:0;padding:12px 15px 16px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;font:400 14px/1.55 Georgia,serif;color:#ece3cf;user-select:text;-webkit-user-select:text;flex:1 1 auto;}',
      '#v196-susp-body p{margin:0 0 11px;}',
      '#v196-susp-body p:last-child{margin-bottom:0;}'
    ].join('');
    document.head.appendChild(st);

    promptBtn = document.createElement('button');
    promptBtn.type = 'button';
    promptBtn.id = 'v196-susp-prompt';
    promptBtn.addEventListener('pointerdown', e => e.stopPropagation());
    promptBtn.addEventListener('click', e => { e.stopPropagation(); openPanel(); });
    document.body.appendChild(promptBtn);

    modal = document.createElement('section');
    modal.id = 'v196-susp-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Yarmouth Suspension Bridge History');

    const head = document.createElement('div');
    head.id = 'v196-susp-head';
    const h3 = document.createElement('h3');
    h3.textContent = 'SITE OF THE YARMOUTH SUSPENSION BRIDGE';
    const sub = document.createElement('div');
    sub.id = 'v196-susp-dates';
    sub.textContent = '1829 – 1845';
    const titles = document.createElement('div');
    titles.id = 'v196-susp-titles';
    titles.appendChild(h3);
    titles.appendChild(sub);
    head.appendChild(titles);
    closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.id = 'v196-susp-close';
    closeBtn.setAttribute('aria-label', 'Close history panel');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('pointerdown', e => e.stopPropagation());
    closeBtn.addEventListener('click', e => { e.stopPropagation(); closePanel(); });
    head.appendChild(closeBtn);

    scrollBox = document.createElement('div');
    scrollBox.id = 'v196-susp-body';
    scrollBox.tabIndex = 0;

    const paragraphs = [
      'The bridge spanned the River Bure. It was built in 1829 by Gidney Goddard to a design by Joseph John Scoles, replacing a ferry belonging to the Cory family. It was widened in 1844.',
      'On 2 May 1845 a large crowd gathered to watch Arthur Nelson, a clown with Cooke’s Royal Circus, travel up the river in a washing tub drawn by four geese. The tub was towed by a hidden boat. As he approached, hundreds of people crowded onto the southern side of the bridge.',
      'At about 5:40 pm one of the suspension-chain eyebars failed. A second bar held for roughly five minutes, then also failed. The south side of the deck dropped into the river. Hundreds of people fell in. 79 were killed, most of them children.',
      'The inquest found the main cause was faulty welding in the chains. The sudden shift of the crowd and the earlier widening were contributing factors.',
      'This is the largest single loss of life recorded in Great Yarmouth’s history. A blue plaque and a 2013 granite book memorial mark the site nearby.'
    ];
    for (const txt of paragraphs) {
      const p = document.createElement('p');
      p.textContent = txt;
      scrollBox.appendChild(p);
    }

    // Prevent scrolling/touching inside the panel from moving the 3D camera or player
    const stopEv = (e) => e.stopPropagation();
    for (const ev of ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointermove', 'mousedown', 'keydown']) {
      modal.addEventListener(ev, e => { if (ev === 'keydown' && e.code === 'Escape') { e.preventDefault(); closePanel(); } else if(ev==='keydown'&&e.code==='Tab'&&info.readingMode){e.preventDefault();(document.activeElement===closeBtn?scrollBox:closeBtn).focus();} stopEv(e); }, { passive: ev !== 'keydown' });
    }

    modal.appendChild(head);
    modal.appendChild(scrollBox);
    document.body.appendChild(modal);
  }

  function distToPlaque() {
    if (!P || !P.pos) return 1e9;
    return Math.hypot(P.pos.x - plaquePos.x, P.pos.z - plaquePos.z);
  }

  // Use actual visible HUD bounds, not guessed phone margins. Where the available space is too small,
  // enter an intentional reading mode that temporarily removes the HUD (restored on Close/Escape).
  const hudSelector='.hud,#wpanel,#minimap,#wxhud,.wpresence,.wsoc,.wchat,.wchips,#wlite,.stick,.player,#player,.ytbox,.queue,.wcredits,#v66op,#v66act,.wtrain,.wtrain-menu,.wctl70';
  let lastLayout=-1;
  function layoutPanel(){
    if(!modal||!info.panelOpen)return;
    const body=document.body;body.classList.remove('v196-susp-reading');
    const vv=window.visualViewport, left=(vv?.offsetLeft||0)+12, top=(vv?.offsetTop||0)+12,
      right=(vv?.offsetLeft||0)+(vv?.width||window.innerWidth)-12,bottom=(vv?.offsetTop||0)+(vv?.height||window.innerHeight)-12;
    const blocks=[];for(const e of document.querySelectorAll(hudSelector)){
      if(e.hidden||e.closest('[hidden]'))continue;const cs=getComputedStyle(e),r=e.getBoundingClientRect();
      if(cs.display==='none'||cs.visibility==='hidden'||!r.width||!r.height)continue;
      if(r.right<=left||r.left>=right||r.bottom<=top||r.top>=bottom)continue;
      blocks.push({l:r.left-8,r:r.right+8,t:r.top-8,b:r.bottom+8});
    }
    const best=findPanelSlot(left,top,right,bottom,blocks);
    const reading=!best;const r=best||{x:left,y:top,w:right-left,h:bottom-top};
    body.classList.toggle('v196-susp-reading',reading);modal.setAttribute('aria-modal',String(reading));
    modal.style.left=r.x+'px';modal.style.top=r.y+'px';modal.style.width=r.w+'px';modal.style.height=r.h+'px';
    info.readingMode=reading;
  }
  function findPanelSlot(left,top,right,bottom,blocks){
    let best=null;const avail=right-left;
    for(const w of [...new Set([Math.min(390,avail),Math.min(340,avail),Math.min(290,avail)])]){
      if(w<240)continue;
      const xs=new Set([left,right-w,(left+right-w)/2]);for(const b of blocks){xs.add(Math.min(right-w,Math.max(left,b.l-w)));xs.add(Math.min(right-w,Math.max(left,b.r)));}
      for(const x of xs){const spans=blocks.filter(b=>b.r>x&&b.l<x+w).map(b=>[Math.max(top,b.t),Math.min(bottom,b.b)]).filter(b=>b[1]>b[0]).sort((a,b)=>a[0]-b[0]);
        let y=top;for(const span of [...spans,[bottom,bottom]]){const h=span[0]-y;if(h>=160){const score=w*Math.min(h,550);if(!best||score>best.score)best={x,y,w,h,score};}y=Math.max(y,span[1]);}
      }
    }return best;
  }
  window.addEventListener('resize',layoutPanel);if(window.visualViewport)window.visualViewport.addEventListener('resize',layoutPanel);

  function openPanel() {
    if (info.panelOpen || otherModalOpen()) return;
    buildUI();
    lastFocused = document.activeElement;
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    modal.style.display = 'flex';
    scrollBox.scrollTop = 0;
    if (promptBtn) promptBtn.style.display = 'none';
    info.panelOpen = true; layoutPanel();
    setTimeout(() => { try { closeBtn && closeBtn.focus(); } catch (_) {} }, 20);
  }

  function closePanel() {
    if (!info.panelOpen) return;
    if (modal) modal.style.display = 'none';
    info.panelOpen = false; document.body.classList.remove('v196-susp-reading');
    try {
      const cvEl = document.querySelector('canvas');
      if (cvEl && cvEl.focus) cvEl.focus();
      else if (lastFocused && lastFocused.focus) lastFocused.focus();
    } catch (_) {}
  }

  window.addEventListener('keydown', (e) => {
    if (info.panelOpen) {
      if (e.code === 'Escape') { closePanel(); e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (e.code === 'KeyF' && distToPlaque() < 9.5 && !otherModalOpen()) {
      openPanel();
      e.preventDefault();
    }
  });

  // Register with universal input layer if available
  const regInput = () => {
    const I = window.__ieInput;
    if (I && I.registerVehicle) {
      I.registerVehicle('v196suspension', {
        isActive: () => info.panelOpen,
        interact: () => {
          if (info.panelOpen) { closePanel(); return true; }
          if (distToPlaque() < 9.5 && !otherModalOpen()) { openPanel(); return true; }
          return false;
        },
        back: () => { if (info.panelOpen) { closePanel(); return true; } return false; }
      });
    }
  };
  setTimeout(regInput, 1200);

  window.__ieSuspension = {
    info,
    openPanel,
    closePanel,
    plaquePos: { x: plaquePos.x, z: plaquePos.z },
    clownPos: { x: clownPos.x, z: clownPos.z }
  };
  info.ready = true;

  function update(t) {
    // Gentle river bob matching sheltered River Bure swell (zero allocations)
    const bob = Math.sin(t * 1.15) * 0.045 + Math.sin(t * 0.55) * 0.025;
    floatGrp.position.y = 0.08 + bob;
    floatGrp.rotation.z = Math.sin(t * 0.9) * 0.032;
    floatGrp.rotation.x = Math.cos(t * 0.72) * 0.024;
    floatGrp.position.x = clownPos.x + Math.sin(t * 0.22) * 0.65;
    floatGrp.position.z = clownPos.z + Math.cos(t * 0.18) * 0.45;
    for (let i = 0; i < geese.length; i++) {
      const ge = geese[i];
      ge.grp.position.y = 0.05 + Math.sin(t * 2.1 + ge.phase) * 0.025;
      ge.grp.rotation.x = Math.sin(t * 1.7 + ge.phase) * 0.06;
    }


    const d = distToPlaque();
    if (info.panelOpen) {
      if (d > 22) closePanel();
      else if(t-lastLayout>.5){lastLayout=t;layoutPanel();}
    } else {
      const show = d < 9.5 && !otherModalOpen();
      if (show && !promptBtn) buildUI();
      if (promptBtn) {
        promptBtn.style.display = show ? 'block' : 'none';
        if (show) promptBtn.textContent = 'Read bridge history (' + (isTouch() ? 'tap' : hint('interact')) + ')';
      }
    }
  }

  return { info, update, openPanel, closePanel };
}
