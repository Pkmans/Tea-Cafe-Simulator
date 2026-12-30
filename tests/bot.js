window.P=PetalCloud; window.D=P.dev; window.G=P.G; window.PL=P.PL; window.S=P.S;
window.botLog={}; window.stuck=0; window.lastSig='';
window.bot=(dt)=>{ PL.locked=true; const s=G.mode;
  if(s==='pos'){ G.posW=(G.posW||0)+dt; if(G.posW<(window.human?7:3)) return; G.posW=0; const q=G.pos.g.spec; Object.assign(G.pos,{r:q.r,size:q.size,sweet:q.sweet,ice:q.ice,extra:q.extra}); D.submitPOS(); return; }
  if(s==='shake'){ if(G.sh&&!G.sh.done&&G.sh.t>=G.sh.dur*(window.human?.72:.79)) D.shakeBeat(); return; }
  if(s==='top'){ G.tw=(G.tw||0)+dt; const c=G.held.cup, v=c.group.position.clone(); const a=G.tw*3+(c.tops.pecan||0)*2.1; v.x+=Math.cos(a)*.025; v.z+=Math.sin(a)*.025; v.y+=c.topG.position.y+.035; v.project(G.camera); PL.mx=(v.x+1)/2; PL.my=(1-v.y)/2; if(G.tw>(window.pd||.35)){ if(G.tp.id==='pecan'){ D.topDown(); D.topUp(); G.tw=0;} else if(!G.tp.down) D.topDown(); } return; }
  if(s!=='play'||G.lock>0) return;
  if(G.pour){ const c=G.held.cup,t=D.spec(c),st=G.pour.st.id,m=G.pour.st.mark?.(c); if(st.startsWith('cream')){ if(c.creamAmt>=.98) D.release(); } else if(m!=null&&c.fill>=m-.004+(window.human?(G.er??=Math.random()*.12-.06):0)) {D.release();G.er=undefined;} return; }
  const g=D.guide(); if(!g){ return; } const st=P.ST[g.st]; if(!st){ console.error('no station '+g.st); return; }
  const wait=/^Wait/.test(g.t); const tz=st.center.z>1?1.55:1.0; const tx=Math.max(-4,Math.min(4.2,st.center.x)); const dx=tx-PL.x,dz=tz-PL.z,d=Math.hypot(dx,dz),sp=(window.human?1.7:2.9)*dt; if(d>.05){ const k=Math.min(1,sp/d); PL.x+=dx*k; PL.z+=dz*k; }
  const ex=st.center.x-PL.x,ez=st.center.z-PL.z,ey=st.center.y-1.62; PL.yaw=Math.atan2(-ex,-ez); PL.pitch=Math.atan2(ey,Math.hypot(ex,ez)); if(d>.1||wait) return;
  G.bw=(G.bw||0)+dt; if(G.bw<(window.human?1.15:.35)) return; if(PL.hover!==st){ window.miss=(window.miss||0)+1; if(window.miss>60){ console.error('cannot reach '+g.st+' hover='+PL.hover?.id); window.miss=0; } return; } window.miss=0; G.bw=0;
  const pr=st.prompt(); const sig=g.st+g.t; if(!pr?.ok) console.error('guide says '+sig+' but prompt '+JSON.stringify(pr)); if(sig===window.lastSig){ if(++window.stuck>8){ console.error('stuck '+sig+' '+JSON.stringify(pr)); window.stuck=0; } } else window.stuck=0; window.lastSig=sig; D.press(); window.botLog[g.st]=(window.botLog[g.st]||0)+1; };
window.runBot=(sec,dt=.05,stop)=>{ let t=0; while(t<sec){ bot(dt); P.step(dt); t+=dt; if(['summary','store'].includes(G.mode)) break; if(stop&&stop()) break; } return t; };
