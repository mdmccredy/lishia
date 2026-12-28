
// Aurora map engine v1.0.0. The same app.js, places.js, labels.js and style.css run every country map; only data.js differs.
const MT=M.meta; // country names and labels for this map (data.js), so app.js is shared between maps
const EDGE=[]; // Albanardia-only land fill around the state; Arreguay draws the whole continent from M.nb

const CADDR={NMYC:['1 River Rd','Northmark County','19260'],STYC:['12 Bay St','Stepford','19280'],ACSC:['40 Bay St','Stepford','19280'],MYC:['2 Harbor St','Marianoe','19320'],EYC:['350 Garfield Ct','Silverbrooks','19006'],EBYC:['178 10th St','Marisfield','19105'],NSC:['20 Riverfront Ln','Silverbrooks','19005'],SYC:['1 Farsgod Point Rd','Silverbrooks','19009'],BWYC:['40 Bayside Ave','Belwether','19540'],SBYC:['231 NE Belwether St','Silverbrooks','19001'],SBCS:['312 SE Foundland St','Silverbrooks','19002'],PESC:['17 W Harborshore Dr','Silverbrooks','19003'],NEYC:['123 Krugen Blvd','Rutherford','19110'],CYC:['731 N Olweicz St','Whilliker','19120'],'WYC-W':['182 Anderssen St','Waterloo','19201'],FYC:['865 Richards Rd','Foxford','19301'],HIS:['12 Wilson St','Hamilton Island','19350'],ACYC:['17 W Marlow St','Albanardia City','19401'],NBYC:['28 S Atlantic Dr','New Brolin','19601'],'WYC-Wil':['419 Ashton Rd','Willamette','19701'],CCS:['10 Appleton Dr','Coven','19750'],CSYC:['117 Cape Rd','Arlington','19901'],OSP:['1 Pavilion Rd','New Brolin','19601'],JLG:['3 Pavilion Rd','New Brolin','19601'],KSC:['3 Hanson Bay Dr','Silverbrooks','19019'],SBUSP:['12 Boathouse Ln','Silverbrooks','19007'],ATSC:['3 Ferry Slip Rd','Silverbrooks','19008']};
const caddrTxt=id=>{const a=CADDR[id];return a?`${a[0]}, ${a[1]}, AB ${a[2]}`:'';};
// burgees sit on their actual clubhouses / pavilion buildings
(function(){const cen=p=>[p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length];
 M.clubfac.forEach(f=>{if(f.house&&M.clubs[f.id])M.clubs[f.id]=cen(f.house);});
 M.pavilions.forEach(p=>{const b=Array.isArray(p.bldg[0][0])?p.bldg[0]:p.bldg;p.c=cen(b);});M.pavilions.forEach(p=>{if(p.short)M.clubs[p.short]=p.c;});const ex=n=>(M.extras||[]).find(e=>e.n===n);[['KSC','Killalea Sailing Club'],['SBUSP','SBU Sailing Pavilion'],['ATSC','AlbTech Sailing Center']].forEach(([id,n])=>{const e=ex(n);if(e)M.clubs[id]=e.foot?cen(e.foot):e.p;});})();
const BURGEE_BASE=(window.BURGEE_BASE||'../brand/burgees/');const BURGEE_FILE={"SBYC":"sbyc.svg","SBCS":"sbcs.svg","PESC":"pesc.svg","NEYC":"neyc.svg","CYC":"cyc.svg","WYC-W":"wyc-w.png","FYC":"fyc.svg","HIS":"his.svg","ACYC":"acyc.svg","NBYC":"nbyc.png","WYC-Wil":"wyc-wil.svg","CCS":"ccs.svg","CSYC":"csyc.svg","BWYC":"bwyc.svg","EYC":"eyc.svg","EBYC":"ebyc.svg","NSC":"nsc.svg","SYC":"syc.svg","NMYC":"nmyc.svg","STYC":"styc.svg","ACSC":"acsc.svg","MYC":"myc.svg","KSC":"ksc.svg","OSP":"osp.png","JLG":"jlg.png","SBUSP":"sbusp.png","ATSC":"atsc.png"};const FLAGS=Object.fromEntries(Object.entries(BURGEE_FILE).map(([k,f])=>[k,`<image href="${BURGEE_BASE}${f}" width="631" height="377" preserveAspectRatio="none"/>`]));window.__BURGEE=k=>BURGEE_BASE+BURGEE_FILE[k];
(function(){
const S=document.getElementById('map'), NS='http://www.w3.org/2000/svg';const TAPW=matchMedia('(hover: none)').matches?'Tap':'Click';
const MW=document.createElement('div');MW.id='mapwrap';MW.style.cssText='position:absolute;inset:0;will-change:transform;contain:strict;transform-origin:0 0';S.parentNode.insertBefore(MW,S);MW.appendChild(S);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const pl=a=>a.map(p=>p[0]+','+p[1]).join(' ');
const PX_PER_KM=7.5; // map units per km (1 unit = 133 m, same physical scale as Albanardia, so zoom levels match)
const PX_PER_MILE=PX_PER_KM*1.609344;
const C={water:'var(--m-water)',land:'var(--m-land)',nland:'var(--m-nland)',park:'var(--m-park)',forest:'var(--m-forest)',county:'var(--m-county)',border:'var(--m-border)'};

// ---------- build ----------
let g=`<defs>
<clipPath id="north"><rect width="1640" height="1900"/></clipPath><clipPath id="south"><rect y="1900" width="1640" height="460"/></clipPath>
<radialGradient id="hill"><stop offset="0" stop-color="#8a9a6a" stop-opacity=".45"/><stop offset="1" stop-color="#8a9a6a" stop-opacity="0"/></radialGradient>
${Object.entries(FLAGS).map(([k,v])=>`<symbol id="fl-${k}" viewBox="0 0 631 377">${v}</symbol>`).join('')}
</defs>`;
g+=`<rect x="${M.world[0]-20000}" y="${M.world[1]-20000}" width="${M.world[2]+40000}" height="${M.world[3]+40000}" fill="${C.water}"/>`;
g+=EDGE.map(r=>`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="${C.nland}"/>`).join('');
g+=`<path d="${M.nb}" fill="${C.nland}" fill-rule="evenodd"/>`;
g+=`<path d="${M.state}" fill="${C.land}" fill-rule="evenodd"/>`;
// Lishia: rivers drawn on the land, under roads: a screen-width line (seen zoomed out) plus the true-width water polygon and islands (seen close up)
(M.rivers||[]).forEach(r=>{g+=`<g class="hit" data-tip="<b>${esc(r.n||'River')}</b>${r.n?'River':'Unnamed river'}"><polyline class="nss" points="${pl(r.p)}" stroke="${C.water}" stroke-width="${r.w||2}"/>${r.poly?`<polygon points="${pl(r.poly)}" fill="${C.water}"/>`:''}${(r.islands||[]).map(i=>`<polygon points="${pl(i)}" fill="${C.land}"/>`).join('')}</g>`;});
// Arreguay: borders between all the countries of South America
if(M.country_lines)g+=`<path class="nss" d="${M.country_lines}" stroke="var(--m-line)" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>`;
// islets by level
const lv={};M.islands.forEach(o=>{if(o.pts){(lv[o.sk]=lv[o.sk]||[]).push('M'+o.pts.map(p=>p.join(',')).join('L')+'Z');}});
Object.entries(lv).forEach(([k,a])=>g+=`<path data-k="${k}" d="${a.join('')}" fill="${C.land}"/>`);
// terrain + forest
let t=`<g id="L-terrain">`;
t+=`<path d="${M.forest_land}" fill="${C.forest}" opacity=".9"/>`;
t+=`<g>${M.peaks.map(p=>`<ellipse cx="${p.x+6}" cy="${p.y+4}" rx="24" ry="16" fill="url(#hill)"/>`).join('')}</g>`;
t+=`</g>`;
g+=t;
// zip
const ZC={'190':'#e56b6f','191':'#f4a6a6','192':'#b8a9e0','193':'#8fbfe8','194':'#e3a6d2','195':'#efc97a','196':'#8fd3b6','197':'#b4d98a','198':'#f5bd8f','199':'#9fd0d6'};
let z=`<g id="L-zip" opacity=".55">`;
Object.entries(M.zone).forEach(([c,ids])=>ids.forEach(i=>z+=`<path d="${M.counties[i]}" fill="${ZC[c]}" fill-rule="evenodd"/>`));
if(M.counties[136])z+=`<g clip-path="url(#north)"><path d="${M.counties[136]}" fill="${ZC['198']}" fill-rule="evenodd"/></g><g clip-path="url(#south)"><path d="${M.counties[136]}" fill="${ZC['199']}" fill-rule="evenodd"/></g>`;
if(M.limits_land['Silverbrooks'])z+=`<path d="${M.limits_land['Silverbrooks']}" fill="${ZC['190']}"/>`;z+=`</g>`;
g+=z;
// counties + state border
g+=`<g id="L-counties" data-k=".12"><path class="nss" d="${M.county_lines}" stroke="${C.county}" stroke-width="1" stroke-dasharray="4 3"/></g>`;
g+=`<path class="nss" d="${M.state_border}" stroke="${C.border}" stroke-width="2" stroke-dasharray="7 4"/>`;
// beach city
if(M.bc.sand){const B=M.bc,pl2=a=>a.map(p=>p.join(',')).join(' ');const [hx,hy]=B.hill; // Albanardia's Beach City; skipped when there is no data
 g+=`<g id="L-bc">`;
 g+=`<g data-k="3"><ellipse cx="${hx}" cy="${hy}" rx="9" ry="7" fill="#dfe8cf"/><ellipse cx="${hx}" cy="${hy}" rx="6" ry="4.6" fill="#d3dfbf"/><ellipse cx="${hx-.5}" cy="${hy-.3}" rx="3.2" ry="2.4" fill="#c6d6ae"/>
 <ellipse class="nss" cx="${hx}" cy="${hy}" rx="9" ry="7" stroke="#b9c79e" stroke-width=".8" data-k="9"/><ellipse class="nss" cx="${hx}" cy="${hy}" rx="6" ry="4.6" stroke="#b9c79e" stroke-width=".8"/></g>`;
 g+=`<path data-k="3.5" d="${B.sand}" fill="#f3e4b8"/>`;
 g+=`<polygon data-k="8" points="${pl2(B.funland)}" fill="#f9d7e4" stroke="#eab2c8" stroke-width=".15"/>`;
 g+=`<g data-k="8"><polyline class="nss rw-bw" points="${pl2(B.boardwalk)}" stroke="#b58b58"/><polyline class="nss rw-bwi" points="${pl2(B.boardwalk)}" stroke="#d9b98a"/>
   <line class="nss rw-bw" x1="${B.pier[0][0]}" y1="${B.pier[0][1]}" x2="${B.pier[1][0]}" y2="${B.pier[1][1]}" stroke="#b58b58"/><line class="nss rw-bwi" x1="${B.pier[0][0]}" y1="${B.pier[0][1]}" x2="${B.pier[1][0]}" y2="${B.pier[1][1]}" stroke="#d9b98a"/></g>`;
 g+=`</g>`;}
// city limits
g+=`<g id="L-limits">`;
Object.keys(M.limits_land).forEach(n=>{const big=n==='Silverbrooks';
 g+=`<g ${big?'':'data-k="1.8"'}><path d="${M.limits_land[n]}" fill="${big?'#ebe4f4':'#efe9f5'}" fill-opacity="${big?.55:.5}"/>${M.limits_lines[n].map(l=>`<polyline class="nss" points="${pl(l)}" stroke="#8c78b5" stroke-width="${big?1.6:1.2}" stroke-dasharray="${big?'5 2 1 2':'4 2'}" stroke-opacity=".85"/>`).join('')}</g>`;});
g+=`</g>`;
// streets
// open freeway trench (below grade, streets bridge over)
M.tunnels.filter(t=>t.kind==='trench').forEach(t=>{g+=`<polyline class="nss ric" points="${pl(t.p)}" stroke="#8f8c86"/><polyline class="nss ri" points="${pl(t.p)}" stroke="#f3bd4a"/><g data-k="9"><polyline class="nss rmed" points="${pl(t.p)}" stroke="#dca440"/></g>`;});
g+=`<g id="L-streets">`;
M.street_tiles.forEach(s=>g+=`<g data-k="${s.k}"><path class="nss rw-sc" d="${s.d}" stroke="#cbc2b0"/>${s.c?`<path class="nss rw-sc" d="${s.c}" stroke="#c4baa6"/>`:''}<path class="nss rw-s" d="${s.d}" stroke="#fff"/>${s.c?`<path class="nss rw-cl" d="${s.c}" stroke="#fff"/>`:''}</g>`);
g+=`<g data-k="6"><g fill="#fff" stroke="#cbc2b0" stroke-width=".04">${M.bulbs.map(b=>`<circle cx="${b[0]}" cy="${b[1]}" r=".13"/>`).join('')}</g></g>`;
g+=`<g>`;
M.majors_land.forEach(a=>g+=`<g data-k="2.6"><polyline class="nss rw-mc" points="${pl(a.p)}" stroke="#d2c7ae"/><polyline class="nss rw-m" points="${pl(a.p)}" stroke="#fffaf0"/></g>`);
M.arts_land.forEach(a=>g+=`<g data-k="4"><polyline class="nss rw-ac" points="${pl(a.p)}" stroke="#d9d1c0"/><polyline class="nss rw-a" points="${pl(a.p)}" stroke="#fff"/></g>`);
g+=`</g></g>`;
g+=`<g data-k="2.6">${M.bridges.map(b=>`<line class="nss rw-mbc" x1="${b[0][0]}" y1="${b[0][1]}" x2="${b[1][0]}" y2="${b[1][1]}" stroke="#9e9aa6" stroke-linecap="butt"/><line class="nss rw-m" x1="${b[0][0]}" y1="${b[0][1]}" x2="${b[1][0]}" y2="${b[1][1]}" stroke="#fffaf0" stroke-linecap="butt"/>`).join('')}</g>`;
// campuses
{const pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<g id="L-campus">`;
 M.campuses.forEach(c=>{
  g+=`<polygon points="${pp(c.outline)}" fill="#f1e3cc" stroke="#dcc39d" stroke-width=".12"/>`;
  g+=`<g data-k="3">${c.fields.map(f=>`<polygon points="${pp(f)}" fill="#cfe7b9"/>`).join('')}${c.quads.map(q=>`<polygon points="${pp(q)}" fill="#cbe6b6"/>`).join('')}</g>`;
  if(c.stadium){const s=c.stadium;g+=`<g data-k="3.5" transform="rotate(${s.ang} ${s.c[0]} ${s.c[1]})"><ellipse cx="${s.c[0]}" cy="${s.c[1]}" rx="${s.rx}" ry="${s.ry}" fill="#e2d6c2" stroke="#cbb998" stroke-width=".06"/><rect x="${s.c[0]-s.rx*.55}" y="${s.c[1]-s.ry*.42}" width="${s.rx*1.1}" height="${s.ry*.84}" rx=".1" fill="#9fcf86"/></g>`;}
  if(c.arena){const r=c.arena;g+=`<circle data-k="4" cx="${r.c[0]}" cy="${r.c[1]}" r="${r.r}" fill="#ddd0bb" stroke="#c7b38f" stroke-width=".05"/>`;}
  g+=`<g data-k="6">${c.bldg.map(b=>`<polygon points="${pp(b)}" fill="#dccdb3" stroke="#c6b392" stroke-width=".04"/>`).join('')}</g>`;
 });
 // farms (rural counties): field patchwork, farmhouses, barns, poultry houses
 {const FT=['#e7ecd2','#efe6c9','#dfe8cc','#ebe2cf'];let f1='',f2='';
  (M.farms||[]).forEach(f=>{f.fields.forEach((q,j)=>f1+=`<polygon points="${pp(q)}" fill="${FT[(f.tone+j)%4]}" stroke="#d9d3bd" stroke-width=".03"/>`);
   f.blds.forEach(q=>f2+=`<polygon points="${pp(q)}" fill="#e2d7c4" stroke="#c9b99c" stroke-width=".02"/>`);(f.poultry||[]).forEach(q=>f2+=`<polygon points="${pp(q)}" fill="#e9e6df" stroke="#c7c2b6" stroke-width=".02"/>`);});
  g+=`<g data-k="3.5">${f1}</g><g data-k="7">${f2}</g>`;}
 // extras: college venues, professional schools, museums, parks, Pearl's End spots, sailing pavilions
 (M.extras||[]).forEach(e=>{const F=pp(e.foot||[]);
  if(e.kind==='park')g+=`<polygon data-k="3" points="${F}" fill="#c8e6b0" stroke="#aed596" stroke-width=".03"/>`;
  else if(e.kind==='stadium')g+=`<g data-k="3.5" transform="rotate(${e.ang} ${e.p[0]} ${e.p[1]})"><ellipse cx="${e.p[0]}" cy="${e.p[1]}" rx="${e.rx}" ry="${e.ry}" fill="#e2d6c2" stroke="#cbb998" stroke-width=".05"/><rect x="${e.p[0]-e.rx*.55}" y="${e.p[1]-e.ry*.42}" width="${e.rx*1.1}" height="${e.ry*.84}" rx=".08" fill="#9fcf86"/></g>`;
  else if(e.kind==='arena')g+=`<g data-k="4"><circle cx="${e.p[0]}" cy="${e.p[1]}" r="${e.r}" fill="#ddd0bb" stroke="#c7b38f" stroke-width=".04"/><ellipse cx="${e.p[0]}" cy="${e.p[1]}" rx="${e.r*.5}" ry="${e.r*.32}" fill="#eadfcf"/></g>`;
  else if(e.kind==='museum')g+=`<polygon data-k="5" points="${F}" fill="#e7d8c9" stroke="#c9ad8f" stroke-width=".03"/>`;
  else if(e.kind==='school')g+=`<polygon data-k="5" points="${F}" fill="#dccdb3" stroke="#c6b392" stroke-width=".03"/>`;
  else if(e.kind==='hub'){const P2=pp;g+=`<g data-k="3.5"><polygon points="${P2(e.foot)}" fill="#e6e1d6" stroke="#bfb6a3" stroke-width=".05"/><polygon points="${P2(e.plaza)}" fill="#efe9dc"/><circle cx="${e.fountain[0]}" cy="${e.fountain[1]}" r=".2" fill="#bcdcef" stroke="#9fc4dc" stroke-width=".03"/><polygon points="${P2(e.bus)}" fill="#dcd8cf" stroke="#c2bba9" stroke-width=".03"/><polygon points="${P2(e.shed)}" fill="#c6d1dc" stroke="#8a9bb0" stroke-width=".05"/><polygon points="${P2(e.hall)}" fill="#d6bf99" stroke="#a88c62" stroke-width=".05"/></g><g data-k="8">${e.pl.map(q=>`<polygon points="${P2(q)}" fill="#e9edf2"/>`).join('')}${e.tracks.map(t=>`<line x1="${t[0][0]}" y1="${t[0][1]}" x2="${t[1][0]}" y2="${t[1][1]}" stroke="#7b8a9c" stroke-width=".04"/>`).join('')}${e.bays.map(t=>`<line x1="${t[0][0]}" y1="${t[0][1]}" x2="${t[1][0]}" y2="${t[1][1]}" stroke="#a9a290" stroke-width=".03"/>`).join('')}<circle cx="${e.clock[0]}" cy="${e.clock[1]}" r=".14" fill="#f3ead8" stroke="#8a6f45" stroke-width=".04"/></g>`;}
  else if(e.kind==='bldg')g+=`<polygon data-k="7" points="${F}" fill="#e8dccb" stroke="#cdb89a" stroke-width=".02"/>`;
  else if(e.kind==='office')g+=`<polygon data-k="4" points="${F}" fill="#d3dbea" stroke="#a9b6cf" stroke-width=".03"/>`;
  else if(e.kind==='urbcorp')g+=`<g data-k="4">${e.bldgs.map(q=>`<polygon points="${pp(q)}" fill="${e.col}" stroke="#8fa2c4" stroke-width=".03"/>`).join('')}</g>`;
  else if(e.kind==='corp'){g+=`<g data-k="3.5"><polygon points="${F}" fill="#e4eaf2" stroke="#c3cfe0" stroke-width=".04"/>${(e.plazas||[]).map(q=>`<polygon points="${pp(q)}" fill="#eee9e1"/>`).join('')}${(e.lawns||[]).map(q=>`<polygon points="${pp(q)}" fill="#bfe2a4" stroke="#a6d38a" stroke-width=".02"/>`).join('')}${e.ramp?`<polygon points="${pp(e.ramp)}" fill="#cfcbc4"/>`:''}${e.bldgs.map(([q,gar])=>`<polygon points="${pp(q)}" fill="${gar?'#d9d9dc':e.boat?'#cfcad8':'#c4cfe4'}" stroke="${gar?'#bdbdc2':e.boat?'#b5aec2':'#93a6c8'}" stroke-width=".03"/>`).join('')}</g>${e.docks?`<g data-k="6">${e.docks.map(d=>`<line x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#b89a74" stroke-width=".12" stroke-linecap="square"/>`).join('')}</g>`:''}`;}
  else if(e.kind==='marina'){const ln=(a,c,w)=>`<line class="nss" x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" stroke="${c?w:''}" />`;g+=`<g data-k="3"><polyline class="nss" points="${pp(e.brk)}" stroke="#a7a39a" stroke-width="2.4" stroke-linecap="round"/></g><g data-k="5"><polygon points="${pp(e.yard)}" fill="#e3e1dc"/><polygon points="${F}" fill="#d6d2e0" stroke="#bab3c8" stroke-width=".02"/>${e.mains.map(d=>`<line class="nss" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#b89a74" stroke-width="1.3"/>`).join('')}</g><g data-k="9">${e.fingers.map(d=>`<line class="nss" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#c4ab88" stroke-width=".7"/>`).join('')}</g>`;}
  else if(e.kind==='airstrip')g+=`<g data-k="3"><polygon points="${F}" fill="#e4e2e8"/><line class="nss" x1="${e.rw[0][0]}" y1="${e.rw[0][1]}" x2="${e.rw[1][0]}" y2="${e.rw[1][1]}" stroke="#9a97a3" stroke-width="3"/></g>`;
  else if(e.kind==='warehouse')g+=`<polygon data-k="4" points="${F}" fill="#dcdad3" stroke="#bdbab0" stroke-width=".03"/>`;
  else if(e.kind==='boathouse'){g+=`<g data-k="6">${e.yard?`<polygon points="${pp(e.yard)}" fill="#dedde2" stroke="#c9c7cf" stroke-width=".02"/>`:''}<polygon points="${F}" fill="#cfcad8" stroke="#b5aec2" stroke-width=".02"/></g><g data-k="8">${e.docks.map(d=>`<line class="nss rw-bw" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#b58b58"/><line class="nss rw-bwi" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#d9b98a"/>`).join('')}</g>`;}
 });
 {const R=(x,y,w,hh,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),P=[[-w/2,-hh/2],[w/2,-hh/2],[w/2,hh/2],[-w/2,hh/2]].map(([u,v])=>[(x+u*c-v*s).toFixed(3),(y+u*s+v*c).toFixed(3)]);return 'M'+P.join('L')+'Z';};
  const byB={};(M.chains||[]).forEach(q=>{const b=M.brands[q[0]];(byB[q[0]]=byB[q[0]]||[]).push(R(q[1],q[2],b[4],b[5],q[3]));});
  g+=`<g id="L-shops" data-k="22">${Object.entries(byB).map(([bi,d])=>{const b=M.brands[bi];return `<path d="${d.join('')}" fill="${b[6]?'#e4e1da':'#efe6da'}" stroke="${b[2]}" stroke-opacity=".55" stroke-width=".02"/>`;}).join('')}</g>`;}
 g+=`</g>`;
 g+=`<g data-k="4">${M.campuses.map(c=>c.docks.map(d=>`<line class="nss rw-bw" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#b58b58"/><line class="nss rw-bwi" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#d9b98a"/>`).join('')).join('')}</g>`;
 g+=`<g id="L-pav">`;
 if(M.pav_grounds.outline.length){const G=M.pav_grounds;g+=`<g data-k="6"><polyline class="nss" points="${pp(G.breakwater)}" stroke="#9a978f" stroke-width="3"/><polyline class="nss" points="${pp(G.breakwater2)}" stroke="#9a978f" stroke-width="3"/><polygon points="${pp(G.outline)}" fill="#ebe9ee"/><polygon points="${pp(G.lawn)}" fill="#cfe7b9"/><polygon points="${pp(G.parking)}" fill="#d9d8dd"/></g><g data-k="12"><polygon class="nss" points="${pp(G.outline)}" stroke="#7d7a88" stroke-width="1.2" stroke-dasharray="4 2"/><polyline class="nss" points="${pp(G.fence)}" stroke="#9a97a3" stroke-width="1" stroke-dasharray="1.5 1.5"/></g>`;}
 M.pavilions.forEach(p=>{
  g+=`<polygon data-k="6" points="${pp(p.yard)}" fill="#dedde2" stroke="#c9c7cf" stroke-width=".02"/>`;
  g+=`<g data-k="14">${p.rows.map(r=>`<line x1="${r[0][0]}" y1="${r[0][1]}" x2="${r[1][0]}" y2="${r[1][1]}" stroke="#fff" stroke-width=".08" stroke-dasharray=".06 .04"/>`).join('')}${p.bldg.map(b=>`<polygon points="${pp(b)}" fill="#cfcad8" stroke="#b5aec2" stroke-width=".02"/>`).join('')}</g>`;
  g+=`<g data-k="9">${p.docks.map(d=>`<line class="nss rw-bw" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#b58b58"/><line class="nss rw-bwi" x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#d9b98a"/>`).join('')}</g>`;
 });
 g+=`</g>`;}
// medical district
{const pp=a=>a.map(p=>p.join(',')).join(' ');
 M.med.forEach(m=>{g+=`<g data-k="5"><polygon points="${pp(m.outline)}" fill="#f7dfe2" stroke="#e8bcc2" stroke-width=".03"/></g><g data-k="8">${m.bldg.map(b=>`<polygon points="${pp(b)}" fill="#ecc8cd" stroke="#d5a3aa" stroke-width=".02"/>`).join('')}<polygon points="${pp(m.garage)}" fill="#dcd9df" stroke="#c4c0c8" stroke-width=".02"/></g>`;});}
// McKay Field (MCK)
if(M.mck.runways.length){const A=M.mck,pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<polygon points="${pp(A.grounds)}" fill="#e6e9df"/>`;
 g+=`<g data-k="4"><polygon points="${pp(A.apron)}" fill="#dcdad3"/><polygon points="${pp(A.ga)}" fill="#dcdad3"/><polygon points="${pp(A.park)}" fill="#d9d8dd"/></g>`;
 g+=`<g data-k="3">${A.taxi.map(t=>`<polyline class="nss rw-tx" points="${pp(t)}" stroke="#c9c6bf"/>`).join('')}</g>`;
 g+=`${A.runways.map(r=>`<line class="nss rw-rw" x1="${r.p[0]}" y1="${r.p[1]}" x2="${r.q[0]}" y2="${r.q[1]}" stroke="#4a4b50"/>`).join('')}`;
 g+=`<g data-k="10">${A.runways.map(r=>`<line class="nss" x1="${r.p[0]}" y1="${r.p[1]}" x2="${r.q[0]}" y2="${r.q[1]}" stroke="#fff" stroke-width="1" stroke-dasharray="7 6"/>`).join('')}</g>`;
 g+=`<g data-k="5"><polygon points="${pp(A.term)}" fill="#cfc7b6" stroke="#b8ae98" stroke-width=".03"/>${A.hangars.map(b=>`<polygon points="${pp(b)}" fill="#d9d1c0" stroke="#c4b9a2" stroke-width=".02"/>`).join('')}${A.thangars.map(b=>`<polygon points="${pp(b)}" fill="#d4ccbb" stroke="#c4b9a2" stroke-width=".02"/>`).join('')}<polygon points="${pp(A.tower)}" fill="#8a8f9e"/></g>`;}
// SBX (from Max's airport map)
if(M.sbx.loop.length){const A=M.sbx,pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<polygon points="${pp(A.land)}" fill="${C.land}"/><polygon points="${pp(A.neck)}" fill="${C.land}"/>`;
 g+=`<g data-k="1.3"><polygon points="${pp(A.land)}" fill="#e6e9df"/></g>`;
 g+=`<g data-k="4">${A.aprons.map(a=>`<polygon points="${pp(a)}" fill="#dcdad3"/>`).join('')}</g>`;
 g+=`<g data-k="3">${A.taxi.map(t=>`<polyline class="nss rw-tx" points="${pp(t)}" stroke="#c9c6bf"/>`).join('')}</g>`;
 g+=`<g>${A.runways.map(r=>`<line class="nss rw-rw" x1="${r[0]}" y1="${r[1]}" x2="${r[2]}" y2="${r[3]}" stroke="#4a4b50"/>`).join('')}</g>`;
 g+=`<g data-k="10">${A.runways.map(r=>`<line class="nss" x1="${r[0]}" y1="${r[1]}" x2="${r[2]}" y2="${r[3]}" stroke="#fff" stroke-width="1" stroke-dasharray="7 6"/>`).join('')}</g>`;
 g+=`<g data-k="5">${A.garages.map(b=>`<polygon points="${pp(b)}" fill="#d7d2c6" stroke="#c2bcae" stroke-width=".02"/>`).join('')}${A.bldg.map(b=>`<polygon points="${pp(b)}" fill="#d9d1c0" stroke="#c4b9a2" stroke-width=".02"/>`).join('')}<polygon points="${pp(A.terminal)}" fill="#cfc7b6" stroke="#b8ae98" stroke-width=".03"/></g>`;
 g+=`<g data-k="4">${A.conc.map(c=>`<polygon points="${pp(c.poly)}" fill="${c.color}" fill-opacity=".55" stroke="${c.color}" stroke-width=".03"/>`).join('')}</g>`;
 g+=`<g data-k="6"><polyline class="nss" points="${pp(A.mover)}" stroke="#18877f" stroke-width="2"/></g>`;
 g+=`<g data-k="2.5"><polyline class="nss rw-ac" points="${pp(A.pkwy)}" stroke="#d9d1c0"/><polyline class="nss rw-a" points="${pp(A.pkwy)}" stroke="#fff"/></g>`;}
// stadiums & arenas
M.venues.forEach(v=>{const [x,y]=v.c;
 if(v.t==='arena') g+=`<g data-k="6" transform="rotate(${v.ang} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${v.rx}" ry="${v.ry}" fill="#e3d9ea" stroke="#c4b4d4" stroke-width=".03"/><ellipse cx="${x}" cy="${y}" rx="${v.rx*.55}" ry="${v.ry*.5}" fill="#f2eef5"/></g>`;
 if(v.t==='stadium') g+=`<g data-k="6" transform="rotate(${v.ang} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${v.rx}" ry="${v.ry}" fill="#e3d9ea" stroke="#c4b4d4" stroke-width=".03"/><rect x="${x-v.rx*.52}" y="${y-v.ry*.42}" width="${v.rx*1.04}" height="${v.ry*.84}" rx=".04" fill="#8fcd74"/><line x1="${x}" y1="${y-v.ry*.42}" x2="${x}" y2="${y+v.ry*.42}" stroke="#fff" stroke-width=".02"/></g>`;
 if(v.t==='ballpark'){const r=v.r;g+=`<g data-k="6" transform="rotate(${v.ang} ${x} ${y})"><path d="M${x},${y+r*.75} L${x-r},${y-r*.25} A${r*1.41} ${r*1.41} 0 0 1 ${x+r},${y-r*.25} Z" fill="#e3d9ea" stroke="#c4b4d4" stroke-width=".03"/><path d="M${x},${y+r*.62} L${x-r*.82},${y-r*.2} A${r*1.16} ${r*1.16} 0 0 1 ${x+r*.82},${y-r*.2} Z" fill="#8fcd74"/><path d="M${x},${y+r*.62} L${x-r*.3},${y+r*.32} L${x},${y+r*.02} L${x+r*.3},${y+r*.32} Z" fill="#d8b98a"/></g>`;}
});
// K-12 schools
{const pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<g id="L-schools">`;M.schools.forEach(s=>{g+=`<g data-k="6"><polygon points="${pp(s.poly)}" fill="#f2e6d2" stroke="#dcc39d" stroke-width=".03"/>`;
  if(s.track){const t=s.track;g+=`<g transform="rotate(${t.ang} ${t.c[0]} ${t.c[1]})"><ellipse cx="${t.c[0]}" cy="${t.c[1]}" rx="${t.rx}" ry="${t.ry}" fill="#d98b6a"/><ellipse cx="${t.c[0]}" cy="${t.c[1]}" rx="${t.rx*.8}" ry="${t.ry*.68}" fill="#8fcd74"/></g>`;}
  if(s.field)g+=`<polygon points="${pp(s.field)}" fill="#a6d68c"/>`;
  if(s.play)g+=`<polygon points="${pp(s.play)}" fill="#cfe7b9"/>`;
  g+=`${s.bld.map(b=>`<polygon points="${pp(b)}" fill="#dccdb3" stroke="#c6b392" stroke-width=".02"/>`).join('')}</g>`;});g+=`</g>`;}
// lid park over the trench
M.lids.forEach(l=>{g+=`<polygon points="${l.poly.map(p=>p.join(',')).join(' ')}" fill="#bfe0a8" stroke="#a5cf8c" stroke-width=".03"/>`;});
// Samolette Container Terminal (Port of Silverbrooks)
if(M.port.area.length){const Pt=M.port,pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<g data-k="3"><polygon points="${pp(Pt.area)}" fill="#e2e0e8"/></g>`;
 g+=`<g data-k="5"><polygon points="${pp(Pt.yard)}" fill="#d5d3dc"/><polygon points="${pp(Pt.wharf)}" fill="#cbc8d3"/>${Pt.wh.map(w=>`<polygon points="${pp(w)}" fill="#cfcad8" stroke="#b5aec2" stroke-width=".03"/>`).join('')}</g>`;
 g+=`<g data-k="5"><polyline class="nss rw-ac" points="${pp(Pt.port_rd)}" stroke="#d9d1c0"/><polyline class="nss rw-a" points="${pp(Pt.port_rd)}" stroke="#fff"/><polyline class="nss" points="${pp(Pt.rail_spur)}" stroke="#8f8a99" stroke-width="1.6"/></g>`;
 g+=`<g data-k="9">${Pt.rail.map(r=>`<line x1="${r[0][0]}" y1="${r[0][1]}" x2="${r[1][0]}" y2="${r[1][1]}" stroke="#a7a3ad" stroke-width=".05"/>`).join('')}</g>`;
 g+=`<g data-k="7">${Pt.ships.map(s=>`<polygon points="${pp(s.hull)}" fill="#34465a"/><polygon points="${pp(s.stack)}" fill="#c9824a"/>`).join('')}</g>`;
 g+=`<g data-k="10">${Pt.blocks.map(b=>b.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.c}"/>`).join('')).join('')}</g>`;
 g+=`<g data-k="8">${Pt.cranes.map(c=>`<line x1="${c.boom[0][0]}" y1="${c.boom[0][1]}" x2="${c.boom[1][0]}" y2="${c.boom[1][1]}" stroke="#d0533f" stroke-width=".1"/><rect x="${c.c[0]-.2}" y="${c.c[1]-.17}" width=".4" height=".34" fill="#b8402f"/>`).join('')}</g>`;
 g+=`<g data-k="14">${Pt.gate.lanes.map(l=>`<line x1="${l[0][0]}" y1="${l[0][1]}" x2="${l[1][0]}" y2="${l[1][1]}" stroke="#fff" stroke-width=".06"/>`).join('')}<polygon points="${pp(Pt.gate.canopy)}" fill="#b5aec2"/></g>`;}
// Hanson Bay Marina
if(M.marina.mains){const Mr=M.marina,pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<g data-k="5"><polyline class="nss" points="${pp(Mr.breakwater)}" stroke="#9a978f" stroke-width="3"/></g>`;
 g+=`<g data-k="6">${Mr.lot.map(l=>`<polygon points="${pp(l)}" fill="#dedde2"/>`).join('')}<polygon points="${pp(Mr.yard)}" fill="#e2e0e6" stroke="#cfccd5" stroke-width=".02"/><polygon points="${pp(Mr.office)}" fill="#cbd9ee" stroke="#9fb6d8" stroke-width=".02"/></g>`;
 g+=`<g data-k="6"><path d="${Mr.mains}" stroke="#c9a676" stroke-width=".07" fill="none"/></g>`;
 g+=`<g data-k="16"><path d="${Mr.fingers}" stroke="#d6b88c" stroke-width=".028" fill="none"/></g>`;}
// sailing club facilities
{const pp=a=>a.map(p=>p.join(',')).join(' ');
 M.clubfac.forEach(f=>{g+=`<g data-k="5"><polyline class="nss rw-sc" points="${pp(f.road)}" stroke="#cbc2b0"/><polyline class="nss rw-s" points="${pp(f.road)}" stroke="#fff"/></g>`;
  g+=`<g data-k="7"><polygon points="${pp(f.lot)}" fill="#dedde2"/><polygon points="${pp(f.yard)}" fill="#e4e2e8" stroke="#cfccd5" stroke-width=".01"/><polygon points="${pp(f.house)}" fill="#cbd9ee" stroke="#9fb6d8" stroke-width=".015"/><line x1="${f.ramp[0][0]}" y1="${f.ramp[0][1]}" x2="${f.ramp[1][0]}" y2="${f.ramp[1][1]}" stroke="#bfb9ad" stroke-width=".09"/></g>`;
  g+=`<g data-k="9">${f.docks.map(d=>`<line x1="${d[0][0]}" y1="${d[0][1]}" x2="${d[1][0]}" y2="${d[1][1]}" stroke="#c9a676" stroke-width=".045"/>`).join('')}</g>`;});}
// East Harbor Center
if(M.ehc.grounds.length){const H=M.ehc,pp=a=>a.map(p=>p.join(',')).join(' ');
 g+=`<g data-k="5"><polygon points="${pp(H.grounds)}" fill="#e7efdf" stroke="#cbd8bd" stroke-width=".03"/></g>`;
 g+=`<g data-k="8">${(H.paths||[]).map(l=>`<polyline points="${pp(l)}" fill="none" stroke="#f6f1e6" stroke-width=".11" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
 ${(H.features||[]).map(f=>`<polygon points="${pp(f[1])}" fill="${f[2]}" ${f[3]?`stroke="${f[3]}" stroke-width=".02"`:''}/>`).join('')}</g>`;
 g+=`<g data-k="14">${(H.carts||[]).map(c=>`<rect x="${c[0]-.04}" y="${c[1]-.03}" width=".08" height=".06" rx=".01" fill="#f0b45a"/>`).join('')}</g>`;
 g+=`<g data-k="6"><polyline class="nss" points="${pp(H.mono)}" stroke="#9b8fbf" stroke-width="2.4" stroke-linecap="round"/><polyline class="nss" points="${pp(H.mono)}" stroke="#ece8f6" stroke-width="1" stroke-dasharray="1 3"/></g>`;
 g+=`<g data-k="8"><polygon points="${pp(H.plaza)}" fill="#ece6f2"/><polygon points="${pp(H.lawn)}" fill="#cfe7b9"/><polygon points="${pp(H.hall)}" fill="#d6c9e6" stroke="#b6a3cf" stroke-width=".02"/><polygon points="${pp(H.ballet)}" fill="#e0d3ec" stroke="#b6a3cf" stroke-width=".02"/>${H.bridges.map(b=>`<polygon points="${pp(b)}" fill="#b6a3cf"/>`).join('')}${(H.entriums||[]).map(e=>`<polygon points="${pp(e.poly)}" fill="#c9b6e0" stroke="#a991c6" stroke-width=".02"/>`).join('')}</g>`;}
// airports
const RW={MCK:[[-10,3,10,-3]],PSD:[[-12,-2,12,2]],SBX:[]};
g+=`<g data-k="2.5">`;Object.entries(M.air).forEach(([k,[x,y]])=>{if(k==='SBX'||k==='MCK')return;g+=`<circle cx="${x}" cy="${y}" r="15" fill="#e4e1ea"/>`;RW[k].forEach(r=>g+=`<line class="nss rw-r" x1="${x+r[0]}" y1="${y+r[1]}" x2="${x+r[2]}" y2="${y+r[3]}" stroke="#b9b5c2"/>`);});g+=`</g>`;

// roads
const RC={i:['#e0a124','#f9c24b','ri'],u:['#e3c67f','#fde7a1','ru'],s:['#d6cfc0','#ffffff','rs']};
g+=`<g id="L-limits-hoods" data-k="7">${Object.values(M.hood_lines||{}).flat().map(l=>`<polyline class="nss" points="${pl(l)}" stroke="#9a86c4" stroke-width="1.3" stroke-dasharray="3 3" stroke-opacity=".9" fill="none"/>`).join('')}</g>`;
g+=`<g id="satimg"><image class="sati" data-src="sat/sat_state.jpg" x="0" y="0" width="1640" height="2360" preserveAspectRatio="none"/><image class="sati" data-src="sat/sat_metro.jpg" x="870" y="460" width="350" height="500" preserveAspectRatio="none" data-k="3.5"/><image class="sati" data-src="sat/sat_core.jpg" x="975" y="595" width="170" height="235" preserveAspectRatio="none" data-k="10"/></g>`;
g+=`<g id="L-roads">`;
['s','u','i'].forEach(c=>M.roads.filter(r=>r.c===c).forEach(r=>g+=`<g ${c==='s'?'data-k="1.35"':''}><polyline class="nss ${RC[c][2]}c" points="${pl(r.p)}" stroke="${RC[c][0]}"/><polyline class="nss ${RC[c][2]}" points="${pl(r.p)}" stroke="${RC[c][1]}"/></g>`));
// Carscaddon Avenue: Aurora-style divided city highway, no exits (at-grade lights)
if(M.carscaddon.p.length){const p=pl(M.carscaddon.p);g+=`<g data-k="2"><polyline class="nss ruc" points="${p}" stroke="#e3c67f"/><polyline class="nss ru" points="${p}" stroke="#fde7a1"/><g data-k="9"><polyline class="nss rmedu" points="${p}" stroke="#ead08a"/></g></g>`;}
// divided-highway median (zoomed in)
g+=`<g data-k="9">${M.roads.filter(r=>r.c==='i').map(r=>`<polyline class="nss rmed" points="${pl(r.p)}" stroke="#e8b54a"/>`).join('')}</g>`;
// tunnels: faded roadway, dashed walls, portals
M.tunnels.filter(t=>t.kind!=='trench').forEach(t=>{const p=t.p;
 g+=`<polyline class="nss ri" points="${pl(p)}" stroke="#f9c24b" stroke-opacity=".35"/><polyline class="nss" points="${pl(p)}" stroke="#b98d3e" stroke-width="1.4" stroke-dasharray="5 4"/>`;
 [[p[0],p[1]],[p[p.length-1],p[p.length-2]]].forEach(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,w=.35;
  g+=`<g data-k="8"><line class="nss" x1="${a[0]-nx*w}" y1="${a[1]-ny*w}" x2="${a[0]+nx*w}" y2="${a[1]+ny*w}" stroke="#5a4a2a" stroke-width="3"/></g>`;});});
// interchange loops where freeways meet
M.exits.filter(e=>e.sys).forEach(e=>{const [x,y]=e.p;g+=`<g data-k="10">${[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>`<circle class="nss" cx="${x+a*.42}" cy="${y+b*.42}" r=".3" stroke="#f3c45f" stroke-width="2.4"/>`).join('')}</g>`;});
g+=`</g>`;
// transit
const T=M.towns;
const TR=M.rrail;
const FR=[]; // Albanardia's Sound ferries were hard-coded here; Arreguay has none yet
g+=`<g id="L-ferry-bay" data-k="0">${M.bayferries.map(f=>`<polyline class="nss" points="${pl(f.p)}" stroke="#2f7fd8" stroke-width="2" stroke-dasharray="7 5"/>`).join('')}</g>`;
g+=`<g id="L-ferry" data-k="0">${FR.map(l=>`<polyline class="nss" points="${pl(l)}" stroke="#3d8fe0" stroke-width="1.6" stroke-dasharray="5 4"/>`).join('')}</g>`;
g+=`<g id="L-express" data-k="0">${(M.express||[]).map(l=>`<polyline class="nss" data-line="X${l.id}" points="${pl(l.path)}" stroke="#fff" stroke-width="5"/>`).join('')}${(M.express||[]).map(l=>`<polyline class="nss hit" data-line="X${l.id}" points="${pl(l.path)}" stroke="${l.color}" stroke-width="2.8" data-tip="<b><i class='lg lg-x'></i>ALBExpress ${l.id}</b>${esc(l.st[0].n)} – ${esc(l.st[l.st.length-1].n)}<br>${esc(l.head)} · ${(l.len*1.609344).toFixed(1)} km"/>`).join('')}</g>`;

// ---------- screen-constant overlay ----------
const OV=[]; // {x,y,k,kmax,html,layer,rot}
const add=(x,y,k,html,layer,extra={})=>OV.push(Object.assign({x,y,k,html,layer},extra));
// ---------- SBTransit: SBTrain + SBMetro buses ----------
const TX=M.transit;const LC={};TX.lines.forEach(l=>LC[l.id]=l.color);
const bullet=(id,r=6.2)=>`<g><circle r="${r}" fill="${LC[id]||TX.streetcar.color}"/><text y="${r*.36}" text-anchor="middle" font-size="${r*1.05}" font-weight="800" fill="#fff" font-family="var(--font)">${id}</text></g>`;
const BCOL={frequent:'#E5A000',local:'#C49A3A',express:'#33415C'};
g+=`<g id="L-buses" data-k="7">${TX.bus.map(b=>`<polyline class="nss hit" data-line="M${b.num}" points="${pl(b.path)}" stroke="${BCOL[b.tier]}" stroke-width="${b.tier==='frequent'?1.7:b.tier==='express'?1.3:1.05}" ${b.tier==='express'?'stroke-dasharray="4 3"':''} stroke-opacity="${b.tier==='local'?.8:.95}" data-tip="<b><i class='lg lg-m'></i>SBMetro ${b.num} · ${esc(b.name)}</b>${esc(b.a)} – ${esc(b.b)}<br>${esc(b.freq)}"/>`).join('')}</g>`;
if(M.sbx.loop.length){const A=M.sbx,pp=P=>P.map(q=>q[0]+','+q[1]).join(' '),LS=A.landside||{};const rd=(P,w,c)=>`<polyline points="${pp(P)}" fill="none" stroke="#a89b80" stroke-width="${(w*0.075+0.08).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pp(P)}" fill="none" stroke="${c}" stroke-width="${(w*0.075).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/>`;
 g+=`<g data-k="3" id="sbx-landside">${LS.south?rd(LS.south,4,'#fde68a')+rd(LS.east,4,'#fde68a'):''}${rd(A.pkwy,4.6,'#fde68a')}${LS.tcway?rd(LS.tcway,3,'#fff'):''}${rd(A.loop,4.2,'#fff')}`
 +[[0,1],[2,3],[4,5],[6,7]].map(([a2,b2])=>{const p=A.loop[b2],q=A.loop[a2],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,an=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;return `<path transform="translate(${mx} ${my}) rotate(${an})" d="M-.25 -.13 L.2 0 L-.25 .13 Z" fill="#8a7d63"/>`;}).join('')+`</g>`;}
g+=`<g id="L-air-shuttle" data-k="14">${M.sbx_shuttle?`<polyline class="nss" data-line="SSBX" points="${pl(M.sbx_shuttle.path)}" stroke="#fff" stroke-width="4"/><polyline class="nss hit" data-line="SSBX" points="${pl(M.sbx_shuttle.path)}" stroke="#0B5CAD" stroke-width="2.4" data-tip="<b>✈ SBX Terminal Shuttle</b>${esc(M.sbx_shuttle.tip)}"/>`:''}</g>`;
g+=`<g id="L-buses-rapid" data-k="2">${(TX.rapid||[]).map(r=>`<polyline class="nss" data-line="R${r.id}" points="${pl(r.path)}" stroke="#1c1c1e" stroke-width="5.6"/>`).join('')}${(TX.rapid||[]).map(r=>`<polyline class="nss" data-line="R${r.id}" points="${pl(r.path)}" stroke="#E6A000" stroke-width="3.6"/><polyline class="nss hit" data-line="R${r.id}" points="${pl(r.path)}" stroke="#1c1c1e" stroke-width="1" stroke-dasharray="5 4" data-tip="<b><i class='lg lg-m'></i>SBMetro ${r.id} Line</b>${esc(r.st[0].n)} – ${esc(r.st[r.st.length-1].n)}<br>Rapid bus · ${esc(r.freq)} · ${(r.len*1.609344).toFixed(1)} km"/>`).join('')}</g>`;
g+=`<g id="L-subway" data-k="2">${TX.lines.map(l=>`<polyline class="nss" data-line="T${l.id}" points="${pl(l.path)}" stroke="#fff" stroke-width="6.2"/>`).join('')}${TX.lines.map(l=>`<polyline class="nss hit" data-line="T${l.id}" points="${pl(l.path)}" stroke="${l.color}" stroke-width="3.6" data-tip="<b><i class='lg lg-t'></i>SBTrain ${l.id} Line</b>${esc(l.st[0].n)} – ${esc(l.st[l.st.length-1].n)}<br>${l.st.length} stations, ${(l.len*1.609344).toFixed(1)} km · opened ${l.opened}"/>`).join('')}</g>`;
{const SM={};TX.lines.forEach(l=>l.st.forEach(s=>{const k=s.n;(SM[k]=SM[k]||{n:k,c:s.c,ids:[],codes:[],bus:new Set(),yr:9999}).ids.push(l.id);SM[k].codes.push(s.code);s.bus.forEach(b=>SM[k].bus.add(b));SM[k].yr=Math.min(SM[k].yr,l.opened);}));
 // G Line streetcar stops share EHC + Elliot Square
 ['East Harbor Center','Elliot Square'].forEach(n=>SM[n]&&SM[n].ids.push('G'));
 window.__STN=SM;
 Object.values(SM).forEach(s=>{const big=s.ids.length>1,[x,y]=s.c;
  const tipT=`<b><i class='lg lg-t'></i>${esc(s.n)}</b>SBTrain station · ${s.ids.join(' ')} · ${esc(s.codes.join(', '))}<br>Opened ${s.yr}${s.bus.size?'<br><i class=\'lg lg-m\'></i>SBMetro buses: '+[...s.bus].sort((a,b)=>a-b).join(', '):''}${s.n==='Ferry Terminal'?'<br><i class=\'lg lg-f\'></i>SBFerry to Rutherford and Villas, NJ':''}${s.n==='SBX Airport'?'<br>AirLink people mover to all concourses':''}`;
  add(x,y,2.2,`<g class="hit" data-tip="${tipT}"><circle r="${big?4.6:3.2}" fill="#fff" stroke="#1c1c1e" stroke-width="${big?1.8:1.4}"/></g>`,'subway',{kmax:13});
  const bl=s.ids.map((id,j)=>`<g transform="translate(${j*13.4},0)">${bullet(id)}</g>`).join('');
  add(x,y,13,`<g class="hit" data-tip="${tipT}"><rect x="-8" y="-8" width="${s.ids.length*13.4+2.6}" height="16" rx="8" fill="#fff" stroke="#1c1c1e" stroke-width="1.3"/><g transform="translate(-.7,0)">${bl}</g><text class="lbl" x="${s.ids.length*13.4+0}" y="4" font-size="11.5" font-weight="700" style="fill:#1c1c1e">${esc(s.n)}</text></g>`,'subway');});
 // line bullets at ends
 TX.lines.forEach(l=>{[l.st[0],l.st[l.st.length-1]].forEach(s=>add(s.c[0],s.c[1],2.2,`<g class="hit" transform="translate(0,-13)" data-tip="<b><i class='lg lg-t'></i>SBTrain ${l.id} Line</b>${esc(l.st[0].n)} – ${esc(l.st[l.st.length-1].n)}">${bullet(l.id,6.6)}</g>`,'subway',{kmax:9}));});
 // bus route badges
 TX.bus.forEach(b=>{const P=b.path;const n=P.length;[.3,.72].forEach((f,j)=>{if(j&&b.len<4)return;const q=P[Math.floor((n-1)*f)];const w=String(b.num).length*6.4+8;
  add(q[0],q[1],b.tier==='frequent'?11:14,`<g class="hit" data-tip="<b><i class='lg lg-m'></i>SBMetro ${b.num} · ${esc(b.name)}</b>${esc(b.a)} – ${esc(b.b)}${b.via.length?'<br>via '+esc(b.via.join(', ')):''}<br>${esc(b.freq)} · ${(b.len*1.609344).toFixed(1)} km"><rect x="${-w/2}" y="-7" width="${w}" height="14" rx="3" fill="${BCOL[b.tier]}" stroke="#fff" stroke-width="1.2"/><text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="${b.tier==='frequent'?'#1c1c1e':'#fff'}" font-family="var(--font)">${b.num}</text></g>`,'buses');});});
}

// shields
const shield=(c,t)=>{
 if(c==='i'){const w=t.length>2?15.5:13.5;return `<path d="M${-w},-12 C${-w/2},-14.5 ${w/2},-14.5 ${w},-12 C${w+1.5},-4 ${w+1},3 ${w-3},8 C${w-7},12.5 3,14.5 0,15.5 C-3,14.5 ${-w+7},12.5 ${-w+3},8 C${-w-1},3 ${-w-1.5},-4 ${-w},-12Z" fill="#fff"/><path d="M${-w+1.6},-10.6 C${-w/2},-12.8 ${w/2},-12.8 ${w-1.6},-10.6 C${w},-4 ${w-.5},2.5 ${w-4},7 C${w-8},11 3,12.8 0,13.8 C-3,12.8 ${-w+8},11 ${-w+4},7 C${-w+.5},2.5 ${-w},-4 ${-w+1.6},-10.6Z" fill="#1c4a9c"/><path d="M${-w+1.6},-10.6 C${-w/2},-12.8 ${w/2},-12.8 ${w-1.6},-10.6 L${w-.9},-5.5 L${-w+.9},-5.5Z" fill="#c8102e"/><text y="-6.9" text-anchor="middle" font-size="3.1" font-weight="700" fill="#fff" letter-spacing=".1">INTERSTATE</text><text y="6.5" text-anchor="middle" font-size="${t.length>2?9.5:11}" font-weight="700" fill="#fff">${t}</text>`;}
 if(c==='n'){const w=t.length*5+8;return `<rect x="${-w/2}" y="-8" width="${w}" height="16" rx="2" fill="#fff" stroke="#c8102e" stroke-width="1.6"/><text y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#1c1c1e">${t}</text>`;}
 if(c==='a'){const w=t.length*5+8;return `<rect x="${-w/2}" y="-8.5" width="${w}" height="17" rx="2.5" fill="#c8102e" stroke="#fff" stroke-width="1.3"/><text y="4.2" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${t}</text>`;}
 if(c==='u') return `<path d="M-11,-12 L11,-12 C11,-9 13.5,-8.5 13.5,-5.5 C13.5,4 6,10.5 0,13 C-6,10.5 -13.5,4 -13.5,-5.5 C-13.5,-8.5 -11,-9 -11,-12Z" fill="#fff" stroke="#1c1c1e" stroke-width="1.5"/><text y="4.5" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1c1e">${t}</text>`;
 return `<rect x="-11" y="-8.5" width="22" height="17" rx="8.5" fill="#fff" stroke="#1c1c1e" stroke-width="1.3"/><text y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#1c1c1e">${t}</text>`;};
M.shields.forEach(([c,t,[x,y]])=>add(x,y,c==='n'?2.2:c==='a'?.9:c==='i'?1:c==='u'?1.3:2,`<g class="hit" data-tip="<b>${c==='n'?'National road':c==='a'?'Autoroda':c==='i'?'Interstate':c==='u'?'US Route':'State Route'} ${t}</b>${c==='a'?esc((M.roads.find(r=>r.n===t)||{}).d||''):t==='53'?'Atlantic Coast Highway':''}">${shield(c,t)}</g>`,'roads'));
// water labels
const W=(M.waters||[]).map(w=>[w.n,w.p[0],w.p[1],w.kind==='ocean'?20:15,w.kind==='ocean'?.02:.25,0]); // Arreguay: water labels live in data.js
W.forEach(([n,x,y,fs,k,r])=>add(x,y,k,`<text class="wl" text-anchor="middle" font-size="${fs}" transform="rotate(${r})" letter-spacing="1">${n}</text>`,'labels'));
(M.countries||[]).map(c=>[c.n,c.p[0],c.p[1],c.a>1e6?.02:c.a>1e5?.05:.2]).forEach(([n,x,y,k])=>add(x,y,k,`<text class="lbl" text-anchor="middle" font-size="13" font-weight="600" letter-spacing="3" style="fill:#8e8e93">${n.toUpperCase()}</text>`,'labels',{kmax:1.2}));
// county names
[].forEach(([n,x,y])=>add(x,y,1.5,`<g class="hit" data-place="county|${esc(n.replace(/ County$/,''))}" data-tip="<b>${esc(n)}</b>${TAPW} for county page"><text class="lbl" text-anchor="middle" font-size="11" letter-spacing="2" style="fill:#8f84a6">${n.toUpperCase()}</text></g>`,'counties',{kmax:5}));
// terrain
// (Albanardia's Ulvsberg Range label removed; Arreguay's mountains aren't named yet)
M.peaks.forEach((p,i)=>add(p.x,p.y,p.n?3.5:6,`<g class="hit" data-tip="<b>${p.n||'Unnamed peak'}</b>${p.e.toLocaleString()} m"><path d="M0,-5 L5,4 L-5,4Z" fill="#7a6a52"/>${p.n?`<text class="lbl" y="15" text-anchor="middle" font-size="10.5" style="fill:#5a4d3a">${p.n}</text>`:''}<text class="lbl" y="${p.n?26:15}" text-anchor="middle" font-size="9" style="fill:#8a7d68" data-k2="6">${p.e.toLocaleString()} m</text></g>`,'terrain'));
// islands labels
const townNames=new Set(Object.keys(T));
M.islands.forEach(o=>{if(townNames.has(o.name))return;add(o.x,o.y,o.lk,`<text class="lbl" text-anchor="middle" y="3" font-size="${o.a>2500?11.5:10}" font-style="italic" style="fill:#6b6b70">${esc(o.name)}</text>`,'islands');});
// arterial labels
M.arts_land.filter(a=>a.n&&a.p.length>1).forEach(a=>{const i=Math.max(0,Math.floor(a.p.length/2)-1),p=a.p[i],q=a.p[i+1]||a.p[i];const ang=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;const r=ang>90||ang<-90?ang+180:ang;add((p[0]+q[0])/2,(p[1]+q[1])/2,a.sb?13:9,`<text class="lbl" text-anchor="middle" y="3.5" font-size="10" transform="rotate(${r.toFixed(1)})" style="fill:#555">${esc(a.n)}</text>`,'streets');});
{const best={};M.majors.forEach(a=>{let L=0;for(let i=1;i<a.p.length;i++)L+=Math.hypot(a.p[i][0]-a.p[i-1][0],a.p[i][1]-a.p[i-1][1]);if(!best[a.n]||L>best[a.n].L)best[a.n]={L,p:a.p};});
Object.entries(best).forEach(([n,{p}])=>{const i=Math.floor(p.length/2),q=p[Math.max(0,i-1)],r=p[Math.min(p.length-1,i)];const ang=Math.atan2(r[1]-q[1],r[0]-q[0])*180/Math.PI;const rr=ang>90||ang<-90?ang+180:ang;add((q[0]+r[0])/2,(q[1]+r[1])/2,6,`<text class="lbl" text-anchor="middle" y="3.5" font-size="10.5" font-weight="600" transform="rotate(${rr.toFixed(1)})" style="fill:#4a4a4f">${esc(n)}</text>`,'streets');});}
// neighborhoods
const HZ={'Downtown':'19001','East Harbor':'19002',"Pearl's End":'19003','Jude-Mayhen':'19004','Ulvaeus':'19005','Saint-Bruno':'19006','Château-du-Pierre':'19007','Saint-Paris':'19008','Farsgod':'19009','Westbrook':'19012','Belmont':'19013','Lindgren Heights':'19014','Beaulieu':'19015','Old Mill':'19016','Harborview':'19017','Saint-Luc':'19018','Nygård':'19019','Thompson Flats':'19020'};
{const XS={};(M.express||[]).forEach(l=>l.st.forEach(s=>{const o=XS[s.n]||(XS[s.n]={n:s.n,c:s.c,L:[]});o.L.push(l);}));window.__XS=XS;
 const xb=l=>`<span style='display:inline-block;min-width:18px;padding:0 4px;border-radius:9px;background:${l.color};color:#fff;font-weight:700;font-size:11px;text-align:center;margin-right:3px'>${l.id}</span>`;
 Object.values(XS).forEach(s=>{if(s.n==='Elliot Square')return;const big=s.L.length>1||['Waterloo','Albanardia City','New Brolin','Victoria','Foxford','Cape Ivory','Arlington'].includes(s.n);
  add(s.c[0],s.c[1],big?1.6:3,`<g class="hit" data-tip="<b><i class='lg lg-x'></i>${esc(s.n)}</b>ALBExpress station · run by <i class='lg lg-neta'></i><br>${s.L.map(l=>xb(l)+esc(l.st[0].n)+' – '+esc(l.st[l.st.length-1].n)).join('<br>')}"><rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="2.4" fill="#fff" stroke="#D03C32" stroke-width="1.8"/><path d="M-2,-2 L2,2 M2,-2 L-2,2" stroke="#D03C32" stroke-width="1.4" stroke-linecap="round"/></g>`,'express');});}
{const RS={};(TX.rapid||[]).forEach(r=>r.st.forEach(s=>{const o=RS[s.n]||(RS[s.n]={n:s.n,c:s.c,L:[]});o.L.push(r);}));window.__RS=RS;
 const rb=(id,sz=13)=>`<g><rect x="${-sz/2}" y="${-sz/2}" width="${sz}" height="${sz}" rx="${sz*.28}" fill="#E6A000" stroke="#1c1c1e" stroke-width="1.4"/><text y="${sz*.34}" text-anchor="middle" font-size="${sz*.72}" font-weight="800" fill="#1c1c1e" font-family="var(--font)">${id}</text></g>`;
 window.__rb=rb;
 Object.values(RS).forEach(s=>{if(window.__STN&&window.__STN[s.n])return;add(s.c[0],s.c[1],6,`<g class="hit" data-tip="<b><i class='lg lg-m'></i>${esc(s.n)}</b>SBMetro rapid stop · ${s.L.map(r=>r.id+' Line').join(', ')}"><rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="1.6" fill="#fff" stroke="#1c1c1e" stroke-width="1.4"/><text class="lbl" x="7" y="4" font-size="10.5" font-weight="600" style="fill:#5a4100">${esc(s.n)}</text></g>`,'buses');});
 (TX.rapid||[]).forEach(r=>{[r.st[0],r.st[r.st.length-1]].forEach(s=>add(s.c[0],s.c[1],2.6,`<g class="hit" transform="translate(0,-14)" data-tip="<b><i class='lg lg-m'></i>SBMetro ${r.id} Line</b>${esc(r.st[0].n)} – ${esc(r.st[r.st.length-1].n)}<br>${esc(r.freq)}">${rb(r.id)}</g>`,'buses',{kmax:9}));});}
if(M.sbx.loop.length){const A=M.sbx,LS=A.landside||{}; const lab=(t,p,q,k)=>{const an=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI,a3=an>90||an<-90?an+180:an;add((p[0]+q[0])/2,(p[1]+q[1])/2,k,`<text class="lbl" text-anchor="middle" dy=".35em" transform="rotate(${a3.toFixed(1)})" font-size="10" font-weight="600" style="fill:#5d5340;paint-order:stroke;stroke:#fff;stroke-width:3px">${t}</text>`,'air');};
 lab('Terminal Drive',A.loop[3],A.loop[4],14);lab('Terminal Drive',A.loop[8],A.loop[9],18);lab('Airport Pkwy',A.pkwy[2],A.pkwy[3],8);
 if(LS.south){lab('Airport South Rd',LS.south[1],LS.south[2],10);lab('Rutherford Airport Rd',LS.east[1],LS.east[2],10);lab('Transit Center Way',LS.tcway[0],LS.tcway[1],22);}}
if(M.sbx_shuttle&&M.sbx_shuttle.path.length){const l=M.sbx_shuttle;l.stops.forEach((s,k)=>{if(k===0)return;add(s.c[0],s.c[1],22,`<g class="hit" data-tip="<b>✈ ${esc(s.n)}</b>SBX Terminal Shuttle stop · free, every 5 min, 24 hours<br>Run by the SBX Airport Authority (not SBMetro)"><rect x="-4" y="-4" width="8" height="8" rx="2" fill="#0B5CAD" stroke="#fff" stroke-width="1.4"/><text class="lbl" x="${/X/.test(s.n)?-7:7}" y="4" text-anchor="${/X/.test(s.n)?'end':'start'}" font-size="10" font-weight="600" style="fill:#0B5CAD">${esc(s.n)}</text></g>`,'air');});}
(M.home?[M.home]:[]).forEach(h=>add(h.p[0],h.p[1],7,`<g class="hit" data-tip="<b>${esc(h.n)}</b>${esc(h.addr)}"><circle r="11" fill="#e63946" stroke="#fff" stroke-width="2"/><path d="M-5.5,0.5 L0,-5 L5.5,0.5 M-4,-0.5 V5 H4 V-0.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><text class="lbl" x="15" y="4" font-size="12" font-weight="700" style="fill:#c1121f">${esc(h.n)}</text></g>`,'pois'));
(M.nbhd||[]).forEach(([n,t,x,y,k,z])=>add(x,y,k||14,`<g class="hit" data-tip="<b>${esc(n)}</b>Neighborhood in ${esc(t)}${z?', ZIP '+z:''}"><text class="lbl" text-anchor="middle" font-size="${k?9:10}" font-weight="600" letter-spacing="1.5" style="fill:#7d7398">${esc(n.toUpperCase())}</text></g>`,'labels'));
Object.entries(M.hoods).forEach(([n,[x,y]])=>add(x,y,7,`<g class="hit" data-tip="<b>${esc(n)}</b>Silverbrooks, ZIP ${HZ[n]||''}"><text class="lbl" text-anchor="middle" font-size="10.5" font-weight="600" letter-spacing="1.5" style="fill:#7d7496">${esc(n).toUpperCase()}</text></g>`,'towns'));
// POIs
const PI={capitol:['#8e6bd8','★'],monument:['#8e6bd8','◆'],arena:['#f08a24','●'],stadium:['#f08a24','●'],ballpark:['#f08a24','●'],park:['#34a853','♣'],music:['#e0457b','♪'],walk:['#34a853','➶'],church:['#8e6bd8','✝'],market:['#f5a623','◼'],lighthouse:['#3478f6','▲'],museum:['#a0785a','⌂'],hospital:['#e5484d','✚'],library:['#3478f6','▤'],venue:['#e0457b','◆'],port:['#3478f6','⚓'],temple:['#e0457b','✦'],house:['#f08a24','⌂'],amusement:['#e0457b','✺'],arcade:['#8e6bd8','◈'],donut:['#f5a623','◎'],fries:['#f5a623','▮'],pizza:['#e5484d','◭'],carwash:['#3478f6','≈'],pier:['#a0785a','┃'],ballet:['#b04fa0','✧'],station:['#7b4fc9','◉'],school:['#a8763e','▲'],tower:['#5b6fb0','⏶'],office:['#4a5f8f','▦'],warehouse:['#7a7f8c','▤'],boathouse:['#1f6fd1','⛵'],food:['#f08a24','✱'],fountain:['#3478f6','◌'],science:['#3a9fb5','⚛'],garden:['#34a853','✿'],amph:['#e0457b','♫'],play:['#f5a623','☺'],skate:['#8e8e93','◐'],radio:['#7b4fc9','◎'],farm:['#8a7a2a','❀'],wine:['#7b2d55','♦'],air:['#5f6b80','✈']};
M.pois.forEach(p=>{const [c,gl]=PI[p.t]||['#888','•'];const big=['arena','stadium','ballpark'].includes(p.t);add(p.p[0],p.p[1],big?5:10,`<g class="hit" data-tip="<b>${esc(p.n)}</b>${esc(p.tip||'Silverbrooks')}"><circle r="7.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><text y="3.3" text-anchor="middle" font-size="9" fill="#fff">${gl}</text><text class="lbl" x="11" y="3.5" font-size="10.5" font-weight="600" style="fill:${c}" data-k2="${big?6:13}">${esc(p.n)}</text></g>`,'pois');});
M.bc.pois.forEach(p=>{const [c,gl]=PI[p.t]||['#888','•'];add(p.p[0],p.p[1],p.t==='temple'||p.t==='lighthouse'?7:10,`<g class="hit" data-tip="<b>${esc(p.n)}</b>Beach City"><circle r="7.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><text y="3.3" text-anchor="middle" font-size="9" fill="#fff">${gl}</text><text class="lbl" x="11" y="3.5" font-size="10.5" font-weight="600" style="fill:${c}" data-k2="${p.t==='temple'||p.t==='lighthouse'?9:14}">${esc(p.n)}</text></g>`,'pois');});
const CAP='<path d="M-5.5,-1.2 L0,-4 L5.5,-1.2 L0,1.6Z" fill="#fff"/><path d="M-3,.3 L-3,2.6 Q0,4.2 3,2.6 L3,.3 L0,1.8Z" fill="#fff"/>';
const CATN={cafe:'Coffee',fast:'Fast food',gas:'Gas station',store:'Store',grocery:'Grocery store',big:'Store'};
(M.chains||[]).forEach((q,ci)=>{const b=M.brands[q[0]];add(q[1],q[2],b[6]?45:70,`<g class="hit" data-ci="${ci}" data-tip="<b>${esc(b[0])}</b>${CATN[b[1]]} · ${esc(q[4])}"><circle r="5.5" fill="${b[2]}" stroke="#fff" stroke-width="1.2"/><text y="2.6" text-anchor="middle" font-size="6.5" font-weight="700" fill="${b[2]==='#fbce07'?'#7a5b00':'#fff'}">${b[3]}</text><text class="lbl" x="8" y="3" font-size="8.5" font-weight="600" style="fill:${b[2]==='#fbce07'?'#9a7400':b[2]}" data-k2="${b[6]?90:140}">${esc(b[0])}</text></g>`,'shops');});
const LOGO={"transit": "data:image/png;base64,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", "metro": "data:image/png;base64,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", "train": "data:image/png;base64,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"};
(M.extras||[]).filter(e=>e.kind==='hub').forEach(e=>{const c=e.hall.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]),bs=e.bus.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);add(c[0],c[1],14,`<image href="${LOGO.transit}" x="-11" y="-11" width="22" height="22" style="pointer-events:none"/>`,'subway',{kmax:30});add(bs[0],bs[1],22,`<image href="${LOGO.metro}" x="-8" y="-8" width="16" height="16" style="pointer-events:none"/>`,'buses');});
(M.extras||[]).filter(e=>e.kind==='hub').forEach(e=>{e.labels.forEach(([n,[x,y]])=>add(x,y,30,`<text text-anchor="middle" y="3" font-size="8.5" font-weight="700" style="fill:#5b4a2f;paint-order:stroke;stroke:#fff;stroke-width:2.5px">${esc(n)}</text>`,'pois'));e.ents.forEach(([n,[x,y]])=>add(x,y,40,`<g class="hit" data-tip="<b>${esc(n)}</b>Elliot Square Station"><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#121417"/><text y="3.4" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">⇣</text></g>`,'pois'));});
(M.extras||[]).forEach(e=>{if(e.subs)e.subs.forEach(([n,x,y])=>add(x,y,e.k*6,`<text text-anchor="middle" y="3" font-size="8.5" font-weight="600" style="fill:#4f6185;paint-order:stroke;stroke:#fff;stroke-width:2.5px">${esc(n)}</text>`,e.boat?'pois':'offices'));});
(M.extras||[]).forEach(e=>{if(e.nolabel)return;const [c,gl]=PI[e.t]||['#888','•'];add(e.p[0],e.p[1],e.k||9,`<g class="hit" data-tip="<b>${e.kind==='hub'||e.n==='NETA Headquarters'?'<i class=\'lg lg-s\'></i>':''}${esc(e.n)}</b>${esc(e.tip)}"><circle r="7" fill="${c}" stroke="#fff" stroke-width="1.5"/><text y="3.2" text-anchor="middle" font-size="8.5" fill="#fff">${gl}</text><text class="lbl" x="${e.left?-10:10}" text-anchor="${e.left?'end':'start'}" y="3.5" font-size="10" font-weight="600" style="fill:${c}" data-k2="${(e.k||9)*1.6}">${esc(e.n)}</text></g>`,({office:'offices',warehouse:'offices',urbcorp:'offices',corp:e.boat?'pois':'offices',stadium:'sports',arena:'sports'})[e.kind]||'pois');});
M.campuses.forEach(c=>{add(c.c[0],c.c[1],c.lk,`<g class="hit" data-tip="<b>${esc(c.name)}</b>${esc(c.short)}, about ${Math.round(c.acres*.4047).toLocaleString()} ha${c.mascot?'<br>Home of the '+esc(c.short)+' '+esc(c.mascot):''}"><circle r="8" fill="#a8763e" stroke="#fff" stroke-width="1.5"/>${CAP}<text class="lbl" x="11" y="3.5" font-size="11" font-weight="600" style="fill:#8a5f2f">${esc(c.name)}</text><text class="lbl" x="11" y="15.5" font-size="9.5" style="fill:#a07a4f" data-k2="${c.lk+2.5}">${esc(c.short)}</text></g>`,'campus');});
const SAIL='<path d="M-.8,-5 L-.8,3 L-5,3Z" fill="#fff"/><path d="M.4,-5 L4.6,3 L.4,3Z" fill="#fff"/><path d="M-5,3.8 L5,3.8 L3.6,5.4 L-3.6,5.4Z" fill="#fff"/>';
// pavilions now show their burgee flags (see CLUB)
const FERRY='<path d="M-5,0.5 L5,0.5 L3.6,3.4 L-3.6,3.4Z" fill="#fff"/><rect x="-2.6" y="-3" width="4.2" height="3" rx=".6" fill="#fff"/>';
M.bayferries.forEach(f=>{f.ends.forEach(e=>add(e[0],e[1],2.2,`<g class="hit" data-tip="<b>${esc(f.n)}</b>${esc(f.tip)}<br>Run by the Albanardia River and Bay Authority"><circle r="6.5" fill="#2f7fd8" stroke="#fff" stroke-width="1.3"/>${FERRY}</g>`,'ferry'));
 const i=Math.floor((f.p.length-1)/2),q=f.p[i],r=f.p[i+1];let ang=Math.atan2(r[1]-q[1],r[0]-q[0])*180/Math.PI;if(ang>90||ang<-90)ang+=180;
 add((q[0]+r[0])/2,(q[1]+r[1])/2,2.6,`<text class="wl" text-anchor="middle" y="-4" font-size="10" transform="rotate(${ang.toFixed(1)})" style="fill:#2f6fc0;font-style:normal;font-weight:600">${esc(f.n)}</text>`,'ferry');});
M.nj.forEach(c=>add(c.p[0],c.p[1],c.k,`<g class="hit" data-tip="<b>${esc(c.n)}</b>New Jersey"><circle r="3.4" fill="#8e8e93" stroke="#fff" stroke-width="1.2"/><text class="lbl" x="7" y="4" font-size="${c.k<=1.6?12.5:11}" font-weight="${c.k<=1.6?600:500}" style="fill:#6e6e73">${esc(c.n)}</text></g>`,'towns'));
M.med.forEach(m=>add(m.c[0],m.c[1],6,`<g class="hit" data-tip="<b>${esc(m.name)}</b>${esc(m.tip)}"><circle r="7.5" fill="#e5484d" stroke="#fff" stroke-width="1.5"/><text y="3.3" text-anchor="middle" font-size="9" fill="#fff">✚</text><text class="lbl" x="${m.short==='McKay Medical'?11:-11}" y="3.5" text-anchor="${m.short==='McKay Medical'?'start':'end'}" font-size="10.5" font-weight="600" style="fill:#d23c43" data-k2="8">${esc(m.name)}</text></g>`,'pois'));
(M.ehc.entriums||[]).forEach(e=>{const c=e.poly.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);add(c[0],c[1],150,`<g class="hit" data-tip="<b>${esc(e.n)}</b>Lobby of Alexandria Hall, East Harbor Center"><text class="lbl" text-anchor="middle" y="3" font-size="9.5" font-weight="600" style="fill:#7a5aa6">${esc(e.n)}</text></g>`,'pois');});
M.townpois.forEach(p=>{const [c,gl]=PI[p.t]||['#888','•'];add(p.p[0],p.p[1],7,`<g class="hit" data-tip="<b>${esc(p.n)}</b>${esc(p.town)}"><circle r="7" fill="${c}" stroke="#fff" stroke-width="1.5"/><text y="3.2" text-anchor="middle" font-size="8.5" fill="#fff">${gl}</text><text class="lbl" x="10" y="3.5" font-size="10" font-weight="600" style="fill:${c}" data-k2="20">${esc(p.n)}</text></g>`,'pois');});
M.ehc.pois.forEach(p=>{const [c,gl]=PI[p.t];add(p.p[0],p.p[1],p.k||(p.n==='East Harbor Center'?7:10),`<g class="hit" data-tip="<b>${esc(p.n)}</b>${esc(p.tip)}"><circle r="7.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><text y="3.3" text-anchor="middle" font-size="9" fill="#fff">${gl}</text><text class="lbl" x="${p.n==='Alexandria Hall'?-11:p.n==='East Harbor Center'?0:11}" y="${p.n==='East Harbor Center'?19:3.5}" text-anchor="${p.n==='Alexandria Hall'?'end':p.n==='East Harbor Center'?'middle':'start'}" font-size="10.5" font-weight="600" style="fill:${c}" data-k2="${p.n==='East Harbor Center'?9:12}">${esc(p.n)}</text></g>`,'pois');});
// airports
const AN={SBX:'Silverbrooks Thompson International',MCK:'Silverbrooks McKay Field International',PSD:'Albanardia City Pierre S. DuPont International'};
const AZ={SBX:'19010',MCK:'19011',PSD:'19540'};
(M.airports||[]).forEach(a=>add(a.p[0],a.p[1],.25,`<g class="hit" data-tip="<b>${esc(a.n)}</b>${esc(a.code)} · ${esc(a.icao)}"><circle r="8.5" fill="#6e7fa3" stroke="#fff" stroke-width="1.5"/><text y="3.8" text-anchor="middle" font-size="10" fill="#fff">✈</text><text class="lbl" x="${a.side<0?-12:12}" text-anchor="${a.side<0?'end':'start'}" y="3.8" font-size="11.5" font-weight="700" style="fill:#4a5a80">${esc(a.code)}</text></g>`,'air'));
Object.entries(M.air).forEach(([k,[x,y]])=>add(x,y,1.3,`<g class="hit" data-tip="<b>${AN[k]}</b>${k}, ZIP ${AZ[k]}"><circle r="8.5" fill="#6e7fa3" stroke="#fff" stroke-width="1.5"/><text y="3.8" text-anchor="middle" font-size="10" fill="#fff">✈</text><text class="lbl" x="${k==='PSD'?12:-12}" y="3.5" text-anchor="${k==='PSD'?'start':'end'}" font-size="10.5" font-weight="700" style="fill:#4d5c7e">${k}</text><text class="lbl" x="${k==='PSD'?12:-12}" y="15" text-anchor="${k==='PSD'?'start':'end'}" font-size="9.5" style="fill:#6e7fa3" data-k2="5">${AN[k]}</text></g>`,'air'));
M.sbx.runways.forEach(r=>{add(r[0],r[1],5,`<text class="lbl" text-anchor="middle" y="3" font-size="10" font-weight="700" style="fill:#2d2d32">${r[5]}</text>`,'air');add(r[2],r[3],5,`<text class="lbl" text-anchor="middle" y="3" font-size="10" font-weight="700" style="fill:#2d2d32">${r[6]}</text>`,'air');});
M.mck.runways.forEach(r=>{add(r.p[0],r.p[1],5,`<text class="lbl" text-anchor="middle" y="3" font-size="10" font-weight="700" style="fill:#2d2d32">${r.a}</text>`,'air');add(r.q[0],r.q[1],5,`<text class="lbl" text-anchor="middle" y="3" font-size="10" font-weight="700" style="fill:#2d2d32">${r.b}</text>`,'air');});
if(M.mck.tower.length){const t=M.mck.tower;add(t[0][0],t[0][1],9,`<text class="lbl" x="6" y="3" font-size="9" style="fill:#5a6070">Tower</text>`,'air');}
M.sbx.conc.forEach(c=>add(c.hub[0],c.hub[1],5,`<g class="hit" data-tip="<b>Concourse ${c.l}</b>${c.l==='X'?'International concourse':'Domestic concourse'}, SBX"><circle r="8" fill="${c.color}" stroke="#fff" stroke-width="1.6"/><text y="3.6" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${c.l}</text></g>`,'air'));
// (Albanardia water label removed)
// (Albanardia water label removed)
// (Albanardia water label removed)
// (Albanardia water label removed)
// (Albanardia water label removed)
if(M.sbx.pkwy.length){{const p=M.sbx.pkwy;add((p[1][0]+p[2][0])/2,(p[1][1]+p[2][1])/2,8,`<text class="lbl" text-anchor="middle" y="-4" font-size="10" style="fill:#555">Airport Pkwy</text>`,'streets');}}
// (Albanardia water label removed)
// (Albanardia water label removed)
if(M.marina.mains){add(M.marina.bay[0],M.marina.bay[1],3.5,`<text class="wl" text-anchor="middle" font-size="12" letter-spacing="2">Hanson Bay</text>`,'labels');}
if(M.marina.mains){add(M.marina.office_c[0],M.marina.office_c[1],7,`<g class="hit" data-tip="<b>Hanson Bay Marina</b>One compact block of about 1,200 slips on parallel docks along the south shore of Hanson Bay, behind a long breakwater (like Shilshole Bay Marina). Silverbrooks Yacht Club sits at its east end."><circle r="7.5" fill="#1f6fd1" stroke="#fff" stroke-width="1.5"/><text y="3.4" text-anchor="middle" font-size="9" fill="#fff">⚓</text><text class="lbl" x="11" y="3.5" font-size="10.5" font-weight="600" style="fill:#1f5fb0" data-k2="9">Hanson Bay Marina</text></g>`,'clubs');}
if(M.marina.mains){add(M.marina.fuel[0],M.marina.fuel[1],16,`<g class="hit" data-tip="<b>Hanson Bay Marina fuel dock</b>Hanson Bay Marina"><circle r="6" fill="#f08a24" stroke="#fff" stroke-width="1.3"/><text y="3" text-anchor="middle" font-size="8" fill="#fff">⛽</text></g>`,'clubs');}
M.exits.filter(e=>!e.sys).forEach(e=>add(e.p[0],e.p[1],5,`<g class="hit" data-tip="<b>${esc(e.n)}</b>Autoroda ${e.hwy}${e.to?' · '+esc(e.to):''}"><rect x="10" y="-9" width="${e.n.length*6+6}" height="13" rx="3" fill="#1e6b3a" stroke="#fff" stroke-width="1"/><text x="${13+e.n.length*3}" y="1" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff">${esc(e.n.toUpperCase())}</text></g>`,'roads'));
M.lids.forEach(l=>add(l.c[0],l.c[1],8,`<g class="hit" data-tip="<b>${esc(l.n)}</b>Park on top of the I-95 Downtown Tunnel, like Boston's Rose Kennedy Greenway"><circle r="7" fill="#34a853" stroke="#fff" stroke-width="1.5"/><text y="3.2" text-anchor="middle" font-size="9" fill="#fff">♣</text><text class="lbl" x="10" y="3.5" font-size="10" font-weight="600" style="fill:#2f8f46" data-k2="10">${esc(l.n)}</text></g>`,'pois'));
(M.bridgeNames||[]).filter(b=>b[1]==='bridge').forEach(([n,k,x,y,a])=>{let ang=a;if(ang>90||ang<-90)ang+=180;add(x,y,8,`<g class="hit" data-tip="<b>${esc(n)}</b>Bridge over the Wellington River"><text class="lbl" text-anchor="middle" y="-6" font-size="9.5" font-style="italic" transform="rotate(${ang.toFixed(1)})" style="fill:#6b6b70">${esc(n)}</text></g>`,'roads');});
M.tunnels.forEach(t=>{const p=t.p,i=Math.floor(p.length/2),a=p[Math.max(0,i-1)],b=p[i];let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90||ang<-90)ang+=180;
 add((a[0]+b[0])/2,(a[1]+b[1])/2,8,`<g class="hit" data-tip="<b>${esc(t.n)}</b>${t.kind==='trench'?'Open trench below street level; streets bridge over':'Underground tunnel'}"><text class="lbl" text-anchor="middle" y="-6" font-size="9.5" font-style="italic" transform="rotate(${ang.toFixed(1)})" style="fill:#8a6a2a">${esc(t.n)}</text></g>`,'roads');});
if(M.port.area.length){add(M.port.c[0],M.port.c[1],3,`<g class="hit" data-tip="<b>Samolette Container Terminal</b>Port of Silverbrooks. Giant container port on Samolette Harbor: 21 ship-to-shore cranes, a deep-water wharf, container yard, rail yard and truck gate."><circle r="8" fill="#5f6b80" stroke="#fff" stroke-width="1.5"/><text y="3.6" text-anchor="middle" font-size="9.5" fill="#fff">⚓</text><text class="lbl" x="11" y="3.5" font-size="11" font-weight="600" style="fill:#4f5a6e">Samolette Container Terminal</text><text class="lbl" x="11" y="15" font-size="9.5" style="fill:#6e7a8f" data-k2="6">Port of Silverbrooks</text></g>`,'pois');}
const SKIND={hs:'High school',k12:'K-12 school',ms:'Middle school',es:'Elementary school',prep:'Private school'};
M.schools.forEach(s=>add(s.c[0],s.c[1],(s.k?({hs:11,ms:15,es:22})[s.t]:0)||(s.t==='hs'||s.t==='k12'?7:9),`<g class="hit" data-tip="<b>${esc(s.n)}</b>${SKIND[s.t]} · ${esc(s.hood)}"><circle r="7" fill="#c27b2a" stroke="#fff" stroke-width="1.5"/><text y="3.3" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff">✎</text><text class="lbl" x="10" y="3.5" font-size="10" font-weight="600" style="fill:#9a5f1f" data-k2="${s.k?({hs:11,ms:15,es:22})[s.t]*1.5:(s.t==='hs'||s.t==='k12'?9:11)}">${esc(s.n)}</text></g>`,'schools'));
if(M.carscaddon.p.length){const p=M.carscaddon.p;[Math.floor(p.length*.3),Math.floor(p.length*.7)].forEach(i=>{const a=p[i],b=p[i+1];let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90||ang<-90)ang+=180;
 add((a[0]+b[0])/2,(a[1]+b[1])/2,4,`<g class="hit" data-tip="<b>Carscaddon Avenue</b>Highway 531. Divided city highway with traffic lights instead of exits, like Seattle's Aurora Ave; runs from McKay Field past Evansville, forms the Silverbrooks / Marisfield line, and ends at US 53"><text class="lbl" text-anchor="middle" y="-5" font-size="10.5" font-weight="600" transform="rotate(${ang.toFixed(1)})" style="fill:#7a5d1a">Carscaddon Avenue</text></g>`,'roads');});}
// towns
// Arreguay: towns and their zoom levels come from data.js (M.towns + M.stats.towns)
const TI=Object.fromEntries(Object.keys(M.towns).map(n=>{const st=(M.stats.towns||{})[n]||{},r=st.rank||3;return [n,[r===1?.03:r===2?.12:.3,r===1?14:12.5,600,'',st.kind||'']];}));
window.__TZIP=Object.fromEntries(Object.entries(TI).map(([n,v])=>[n,v[3]]));
const TSIDE={'Whilliker':-1,'Evansville':-1,'Rutherford':-1,'Waterloo':-1,'New Brolin':-1,'Beach City':-1,'Willamette':-1,'Coven':-1,'Hamilton Island':-1};
Object.entries(TI).forEach(([n,[k,fs,fw,zip,ex]])=>{const [x,y]=T[n];const cap=/capital/i.test(((M.stats.towns||{})[n]||{}).kind||'');const s=((M.stats.towns||{})[n]||{}).side||TSIDE[n]||1;const KH={'Silverbrooks':9,'Marisfield':12,'Albanardia City':10,'Belwether':12,'Waterloo':12,'Foxford':12,'Rutherford':14,'Whilliker':14,'Evansville':14};const kDot=cap?3.4:Math.max(k*3.2,4.5),kHide=Math.max(kDot*1.8,KH[n]||26);
 const mk=cap?`<circle r="6" fill="#fff" stroke="#1c1c1e" stroke-width="2"/><circle r="2.6" fill="#1c1c1e"/>`:n==='Cape Sturgeon'?`<path d="M0,-5 L5,4 L-5,4Z" fill="#1c1c1e"/>`:`<circle r="${fw===400?3:3.8}" fill="${fw===400?'#fff':'#5a5a5f'}" stroke="${fw===400?'#5a5a5f':'#fff'}" stroke-width="1.4"/>`;
 add(x,y,k,`<g class="hit" data-place="town|${esc(n)}" data-tip="<b>${esc(n)}</b>${zip?'ZIP '+esc(zip):''}${ex?(zip?'<br>':'')+esc(ex):''}<br><i>${TAPW} for city page</i>">${mk}<text class="lbl" x="${s*9}" y="4" text-anchor="${s<0?'end':'start'}" font-size="${fs}" font-weight="${fw}" ${fw===400?'font-style="italic"':''}>${esc(n)}</text></g>`,'towns',{kmax:kDot});
 add(x,y,kDot,`<g class="hit" data-place="town|${esc(n)}" data-tip="<b>${esc(n)}</b>${zip?'ZIP '+esc(zip):''}${ex?(zip?'<br>':'')+esc(ex):''}<br><i>${TAPW} for city page</i>"><text class="lbl" x="0" y="4" text-anchor="middle" font-size="${cap?fs+4:fs+1.5}" font-weight="${cap?700:fw}" ${fw===400?'font-style="italic"':''} style="paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round">${esc(n)}</text></g>`,'towns',{kmax:kHide});});
// flags
const CLUB={}; // Albanardia's sailing clubs were listed here; Arreguay has none yet
const CK={NMYC:2.2,STYC:3,ACSC:9,MYC:2.6,EYC:3.2,EBYC:3.2,NSC:3.2,SYC:3.2,SBYC:2.6,SBCS:3.2,PESC:3.2,NEYC:2.6,CYC:2.2};
Object.entries(M.clubs).forEach(([id,[x,y]])=>{const [n,zip]=CLUB[id];add(x,y,CK[id]||1.6,`<g class="hit" data-place="club|${id}" data-tip="<img class=&quot;tb&quot; src=&quot;${window.__BURGEE(id)}&quot; alt=&quot;&quot;><b>${esc(n)}</b>${esc(caddrTxt(id))}<br>${esc(clubKind(id))}"><line x1="0" y1="0" x2="0" y2="-24" stroke="#444" stroke-width="1.6"/><circle r="2.2" fill="#444"/><use href="#fl-${id}" x="0.5" y="-25" width="26" height="15.5"/></g>`,'clubs');});

// render overlay
let ov='';OV.forEach((o,i)=>ov+=`<g class="ov" data-i="${i}" data-layer="${o.layer}">${o.html}</g>`);
S.innerHTML=g+`<g id="overlay">${ov}</g>`;
(function chunkDashed(){const NSv='http://www.w3.org/2000/svg';const STEP=.5,CH=8;
 [...S.querySelectorAll('.nss')].filter(e=>e.getAttribute('stroke-dasharray')&&e.getTotalLength).forEach(e=>{
  let total=0;try{total=e.getTotalLength();}catch(_){return;}
  e.style.vectorEffect='non-scaling-stroke';if(!(total>CH)||total>4000)return; // Arreguay: country-length borders are too long to chunk point by pointe.classList.add('dlo');
  const frag=document.createDocumentFragment();let cur=[],len=0,prev=null;
  const flush=()=>{if(cur.length>1){const p=document.createElementNS(NSv,'polyline');for(const a of e.attributes){if(!['d','points','x1','y1','x2','y2'].includes(a.name))p.setAttribute(a.name,a.value);}p.setAttribute('points',cur.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' '));p.style.vectorEffect='non-scaling-stroke';p.classList.remove('dlo');p.classList.add('dhi');frag.appendChild(p);}};
  for(let s=0;s<=total+1e-6;s+=STEP){const q=e.getPointAtLength(Math.min(s,total));const pt=[q.x,q.y];
   if(prev&&Math.hypot(pt[0]-prev[0],pt[1]-prev[1])>STEP*3){flush();cur=[];len=0;}
   cur.push(pt);if(prev)len+=Math.hypot(pt[0]-prev[0],pt[1]-prev[1]);prev=pt;
   if(len>=CH){flush();cur=[pt];len=0;}}
  flush();e.after(frag);});})();
S.querySelectorAll('.nss').forEach(e=>{if(e.getAttribute('stroke-dasharray'))return;
 const w=e.getAttribute('stroke-width');if(w!=null){e.style.strokeWidth=`calc(var(--u) * ${parseFloat(w)})`;e.removeAttribute('stroke-width');}});
const ovEls=[...S.querySelectorAll('#overlay .ov')];
const kEls=[...S.querySelectorAll('[data-k]')];
const k2Els=[...S.querySelectorAll('[data-k2]')];
// ---------- viewport culling: hide map pieces far off screen so the browser only lays out what you can see ----------
const CULL=(()=>{const out=[];const inv=S.getScreenCTM().inverse();const P=S.createSVGPoint();
 const toMap=(x,y)=>{P.x=x;P.y=y;const q=P.matrixTransform(inv);return [q.x,q.y];};
 const SKIP=new Set(['overlay','slabels','houses']);const TAG=new Set(['defs','symbol','clipPath','linearGradient','radialGradient','style']);
 const walk=(e,d)=>{if(SKIP.has(e.id)||TAG.has(e.tagName))return;const r=e.getBoundingClientRect();if(!r.width&&!r.height)return;
  const a=toMap(r.left,r.top),b=toMap(r.right,r.bottom);const bb=[Math.min(a[0],b[0])-4,Math.min(a[1],b[1])-4,Math.max(a[0],b[0])+4,Math.max(a[1],b[1])+4];
  const big=(bb[2]-bb[0])>220||(bb[3]-bb[1])>220;
  if(big&&d<5&&e.tagName==='g'&&e.childElementCount>1&&e.getElementsByTagName('*').length>30){for(const c of e.children)walk(c,d+1);return;}
  if(d===0&&big)return;e._bb=bb;out.push(e);};
 for(const c of S.children)walk(c,0);return out;})();
let cullKey='';
function cullView(){const mx=vb.w*.3,my=vb.h*.3,x0=vb.x-mx,x1=vb.x+vb.w+mx,y0=vb.y-my,y1=vb.y+vb.h+my;
 const key=[x0,y0,x1,y1].map(v=>Math.round(v/8)).join(',');if(key===cullKey)return;cullKey=key;
 for(const e of CULL){const b=e._bb;const off=b[2]<x0||b[0]>x1||b[3]<y0||b[1]>y1;if(e._off!==off){e.classList.toggle('cx',off);e._off=off;}}}


// layers
const LAYERS=[['zip','ZIP code zones',false],['counties','Departments',true],['limits','City limits',true],['campus','Colleges',true],['terrain','Mountains & parks',true],['roads','Highways',true],['streets','Streets',true],['subway','Metro',true],['buses','Buses',true],['express','Intercity trains',true],['ferry','Ferries',true],['air','Airports',true],['clubs','Sailing clubs',true],['islands','Island names',true],['pois','Places of interest',true],['schools','Schools (K-12)',true],['offices','Companies & offices',true],['shops','Stores & restaurants',true],['sports','Stadiums & arenas',true],['names','Place names',true]];
const vis={};const box=document.getElementById('layers');
// Arreguay: layers with no data yet stay in the list but are hidden from the panel
const HAS={zip:Object.keys(M.zone).length,counties:Object.keys(M.counties).length,limits:Object.keys(M.limits_land).length,campus:M.campuses.length,terrain:M.peaks.length||M.forest_land.length,roads:M.roads.length,streets:M.street_tiles.length,subway:TX.lines.length,buses:TX.bus.length,express:(M.express||[]).length,ferry:M.bayferries.length+(M.ferries||[]).length,air:Object.keys(M.air).length+(M.airports||[]).length,clubs:Object.keys(M.clubs).length,islands:M.islands.length,pois:M.pois.length,schools:M.schools.length,offices:(M.extras||[]).length,shops:(M.chains||[]).length,sports:M.venues.length,names:1};
LAYERS.forEach(([id,label,on])=>{vis[id]=on;const lab=document.createElement('label');if(!HAS[id])lab.style.display='none';lab.innerHTML=`<input type="checkbox" ${on?'checked':''}> ${label}`;lab.querySelector('input').addEventListener('change',e=>{vis[id]=e.target.checked;update();});box.appendChild(lab);});
{const ab=document.getElementById('allbtn');const sync=()=>{const any=LAYERS.some(([id])=>vis[id]);ab.textContent=any?'Deselect all':'Select all';};
 box.addEventListener('change',sync);ab.addEventListener('click',()=>{const on=!LAYERS.some(([id])=>vis[id]);LAYERS.forEach(([id],k)=>{vis[id]=on;const cb=box.querySelectorAll('input')[k];if(cb)cb.checked=on;});sync();update();});sync();}
const fb=document.getElementById('flags');{const md=document.getElementById('mode');if(md)md.style.display='none';} // no satellite imagery for Arreguay yet, so the Map/Satellite switch is hidden
if(!Object.keys(CLUB).length)fb.closest('details').hidden=true;
fb.onclick=e=>{const r=e.target.closest('[data-place]');if(r&&window.__openPlace){const [t,n]=r.dataset.place.split('|');window.__openPlace(t,n);}};Object.entries(CLUB).forEach(([id,[n]])=>fb.insertAdjacentHTML('beforeend',`<div class="flagrow" data-place="club|${id}" style="cursor:pointer"><img src="${window.__BURGEE(id)}" alt="" style="width:40px;height:24px;object-fit:fill"><span>${esc(n)}<small>${esc(window.__CLUBINFO.kind(id))}</small></span></div>`));

// ---------- view ----------
let vb={x:0,y:0,w:1640,h:2360};
// Arreguay: the map covers the whole continent (M.world). Zoom level K=1 is still an
// Albanardia-sized view (1640 x 2360 units, about 220 x 315 km), so every zoom threshold
// in this file behaves as before. The map opens on Arreguay (M.homeview) and can zoom
// out to the whole continent.
const HV=M.homeview,HC=[(HV[0]+HV[2])/2,(HV[1]+HV[3])/2];
function fitBox(x0,y0,w,h){const r=S.getBoundingClientRect();const a=r.width/r.height;if(a>w/h){vb.h=h;vb.w=h*a;vb.x=x0+w/2-vb.w/2;vb.y=y0;}else{vb.w=w;vb.h=w/a;vb.x=x0;vb.y=y0+h/2-vb.h/2;}}
function fit(){fitBox(HC[0]-820,HC[1]-1180,1640,2360);}
function kMin(){return base/Math.max(M.world[2]/RECT.width,M.world[3]/RECT.height);}
function upp(){const r=S.getBoundingClientRect();return vb.w/r.width;}
let RECT=S.getBoundingClientRect();
function upp(){return vb.w/RECT.width;}
let raf=0,lastLB=null,lastBar='';
let CV=null,liveP=0,liveW=false,ct=0,lc=0;
function commit(){clearTimeout(ct);ct=0;MW.style.transform='';S.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);CV={x:vb.x,y:vb.y,w:vb.w,h:vb.h};lc=performance.now();if(!raf)raf=requestAnimationFrame(refresh);}
function update(){if(!(liveP>0||liveW)||!CV||!RECT){commit();return;}
 const pn=RECT.width/vb.w,s=CV.w/vb.w;
 MW.style.transform=`translate3d(${(CV.x-vb.x)*pn}px,${(CV.y-vb.y)*pn}px,0) scale(${s})`;
 if(performance.now()-lc>700||s>2.2||s<.45)commit();else{clearTimeout(ct);ct=setTimeout(()=>{liveW=false;commit();},150);}}
const SLB=new Map();(M.street_labels||[]).forEach((a,i)=>{const k=Math.floor(a[0]/10)+','+Math.floor(a[1]/10);if(!SLB.has(k))SLB.set(k,[]);SLB.get(k).push(i);});
let slG=null,slKey='';
function streetLabels(K,u){if(!slG){slG=document.createElementNS('http://www.w3.org/2000/svg','g');slG.id='slabels';S.insertBefore(slG,document.getElementById('overlay'));}
 const show=K>=(RECT.width<640?55:38)&&vis.streets!==false;if(!show){if(slKey){slG.innerHTML='';slKey='';}return;}
 const key=[Math.round(vb.x),Math.round(vb.y),Math.round(vb.w*10)].join(',');if(key===slKey)return;slKey=key;
 const x0=Math.floor(vb.x/10),x1=Math.floor((vb.x+vb.w)/10),y0=Math.floor(vb.y/10),y1=Math.floor((vb.y+vb.h)/10);let out=[],n=0;const occ=new Set(),cs=90*u;
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const L=SLB.get(gx+','+gy);if(!L)continue;for(const i of L){if(n>=170)break;const a=M.street_labels[i];
  if(a[0]<vb.x||a[0]>vb.x+vb.w||a[1]<vb.y||a[1]>vb.y+vb.h)continue;const ck=Math.floor(a[0]/cs)+','+Math.floor(a[1]/cs*1.6);if(occ.has(ck))continue;occ.add(ck);const nm=M.street_meta[a[3]][0];
  out.push(`<text class="lbl" text-anchor="middle" y="3" font-size="9" transform="translate(${a[0]} ${a[1]}) rotate(${a[2]}) scale(${u})" style="fill:#6b6b70">${esc(nm)}</text>`);n++;}}
 slG.innerHTML=out.join('');}
function refresh(){raf=0;const u=upp(),K=base/u;S.classList.toggle('nonames',vis.names===false);cullView();streetLabels(K,u);if(window.__houses)window.__houses(K,u);if(window.__pinHook)window.__pinHook();if(window.__routeHook)window.__routeHook();S.classList.toggle('zhi',K>=18);
 for(const e of kEls){const id=e.id&&e.id.startsWith('L-')?e.id.slice(2).replace(/-(bay|hoods|rapid|shuttle)$/,''):null;const on=K>=+e.dataset.k&&(!id||vis[id]!==false);if(e._on!==on){e.style.display=on?'':'none';e._on=on;}}
 for(const id of ['zip','terrain','roads','express','ferry','streets','limits','campus','schools']){const e=document.getElementById('L-'+id);if(e&&!e.dataset.k){const on=!!vis[id];if(e._on!==on){e.style.display=on?'':'none';e._on=on;}}}
 const mx=vb.w*.15,my=vb.h*.15,x0=vb.x-mx,x1=vb.x+vb.w+mx,y0=vb.y-my,y1=vb.y+vb.h+my;
 const Ko=RECT.width<640||RECT.height<500?K/1.45:K;
 for(let i=0;i<ovEls.length;i++){const e=ovEls[i],o=OV[i];const on=Ko>=o.k&&(!o.kmax||K<o.kmax)&&vis[o.layer]!==false&&o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1;
  if(o._on!==on){e.style.display=on?'':'none';o._on=on;}
  if(on&&o._u!==u){e.setAttribute('transform',`translate(${o.x} ${o.y}) scale(${u})`);o._u=u;}}
 for(const e of k2Els){const on=Ko>=+e.dataset.k2;if(e._on!==on){e.style.display=on?'':'none';e._on=on;}}
 const L=Math.log2(K),UB=Math.round(Math.log(u)/Math.log(1.12));
 if(UB!==lastLB){lastLB=UB;const st=S.style;const uq=Math.pow(1.12,UB);st.setProperty('--u',uq+'px');
  const v=(n,x)=>st.setProperty(n,String(x));
  v('--wi',Math.min(30,2.2+L*1.3+Math.max(0,L-7)*2.6));v('--wu',Math.min(22,1.6+L*1.05+Math.max(0,L-7)*2));v('--ws',Math.min(16,1+L*.9+Math.max(0,L-7)*1.5));
  v('--wa',Math.min(16,.8+L*.7+Math.max(0,L-7)*1.6));v('--wst',Math.max(.6,Math.min(14,(L-2.4)*.62+Math.max(0,L-7)*1.4)));v('--wrw',Math.max(1.6,Math.min(16,.4+L*2.2)));v('--wtx',Math.max(.6,Math.min(6,(L-1)*.9)));v('--wm',Math.max(1.2,Math.min(18,.6+L*.95+Math.max(0,L-7)*1.8)));v('--wr',Math.min(8,1+L*.9));}
 // Arreguay is metric: the scale bar shows km (or m when zoomed in close)
 const pxPerKm=PX_PER_KM/u;const opts=[.05,.1,.2,.25,.5,1,2,5,10,20,25,50,100,200,250,500,1000,2000];let d=opts[0];for(const o of opts){if(o*pxPerKm<=130)d=o;}
 const px=Math.round(d*pxPerKm);const key=d+'|'+px;if(key!==lastBar){lastBar=key;document.getElementById('sb').style.width=px+'px';
 document.getElementById('sd').textContent=d<1?Math.round(d*1000)+' m':d+' km';
 document.getElementById('sk').textContent='';}
}
let moveT=0;function moving(){S.classList.add('moving');clearTimeout(moveT);moveT=setTimeout(()=>S.classList.remove('moving'),160);}

let base;
function reset(){RECT=S.getBoundingClientRect();fit();base=upp();const pw=(HV[2]-HV[0])*.08,ph=(HV[3]-HV[1])*.06;fitBox(HV[0]-pw,HV[1]-ph,HV[2]-HV[0]+2*pw,HV[3]-HV[1]+2*ph);update();}window.__home=()=>reset();
const css=document.createElement('style');css.textContent=`.ri{stroke-width:calc(var(--u) * var(--wi))}.ric{stroke-width:calc(var(--u) * (var(--wi) + 2))}.ru{stroke-width:calc(var(--u) * var(--wu))}.ruc{stroke-width:calc(var(--u) * (var(--wu) + 2))}.rs{stroke-width:calc(var(--u) * var(--ws))}.rsc{stroke-width:calc(var(--u) * (var(--ws) + 1.6))}.rw-a{stroke-width:calc(var(--u) * var(--wa))}.rw-ac{stroke-width:calc(var(--u) * (var(--wa) + 1.4))}.rw-s{stroke-width:calc(var(--u) * var(--wst))}.rw-sc{stroke-width:calc(var(--u) * (var(--wst) + 1.2))}.rw-r{stroke-width:calc(var(--u) * var(--wr))}.rw-cl{stroke-width:calc(var(--u) * (var(--wst) + .2))}.rw-m{stroke-width:calc(var(--u) * var(--wm))}.rw-mc{stroke-width:calc(var(--u) * (var(--wm) + 1.6))}.rw-mbc{stroke-width:calc(var(--u) * (var(--wm) + 3))}.rw-rw{stroke-width:calc(var(--u) * var(--wrw))}.rw-tx{stroke-width:calc(var(--u) * var(--wtx))}.rmedu{stroke-width:calc(var(--u) * var(--wu) * .14)}.rmed{stroke-width:calc(var(--u) * var(--wi) * .16)}.rw-bw{stroke-width:calc(var(--u) * (var(--wa) + 1.6))}.rw-bwi{stroke-width:calc(var(--u) * var(--wa))}`;document.head.appendChild(css);
reset();addEventListener('resize',()=>{const K=base/upp();RECT=S.getBoundingClientRect();fit();base=upp();zoomTo(K);});
function zoom(f,cx,cy){const nw=Math.max(base*40/ (base) * 1 * (vb.w/ (base/upp()*1) ) ? vb.w*f : vb.w*f, 1);}
function zoomBy(f,px,py){moving();const r=RECT;const u=upp();const K=base/u;let nK=Math.min(600,Math.max(kMin(),K/f));const nu=base/nK;const mx=px==null?vb.x+vb.w/2:vb.x+(px-r.left)*u,my=py==null?vb.y+vb.h/2:vb.y+(py-r.top)*u;const s=nu/u;vb.x=mx-(mx-vb.x)*s;vb.y=my-(my-vb.y)*s;vb.w*=s;vb.h*=s;update();}
function zoomTo(K){const u=base/K;const r=RECT;const cx=vb.x+vb.w/2,cy=vb.y+vb.h/2;vb.w=r.width*u;vb.h=r.height*u;vb.x=cx-vb.w/2;vb.y=cy-vb.h/2;update();}
window.mapGoto=(x,y,K)=>{const r=RECT;const u=base/K;vb.w=r.width*u;vb.h=r.height*u;vb.x=x-vb.w/2;vb.y=y-vb.h/2;update();};
const stage=document.getElementById('stage');
let wAcc=0,wX=0,wY=0,wRaf=0;stage.addEventListener('wheel',e=>{e.preventDefault();liveW=true;wAcc+=e.deltaY;wX=e.clientX;wY=e.clientY;if(!wRaf)wRaf=requestAnimationFrame(()=>{wRaf=0;const a=wAcc;wAcc=0;zoomBy(Math.exp(a*0.0022),wX,wY);});},{passive:false});
document.getElementById('zin').onclick=()=>zoomBy(1/1.6);document.getElementById('zout').onclick=()=>zoomBy(1.6);
stage.addEventListener('dblclick',e=>zoomBy(1/2,e.clientX,e.clientY));
const P=new Map();let drag=null,pinch=null,moved=false,lastTap=0,lastTapXY=null;window.__mapMoved=()=>moved;
function startDrag(x,y){drag={x,y,vx:vb.x,vy:vb.y};}
stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'){P.clear();if(e.button!==0)return;}P.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.pointerType});liveP=P.size;
 if(P.size===1){moved=false;startDrag(e.clientX,e.clientY);stage.classList.add('drag');}
 else if(P.size===2){const [a,b]=[...P.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};drag=null;moved=true;}});
stage.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;if(e.pointerType!=='touch'&&e.buttons===0){end(e);return;}P.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.pointerType});
 if(P.size>=2&&pinch&&[...P.values()].every(q=>q.t==='touch')){const [a,b]=[...P.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  const u=upp();vb.x-=(mx-pinch.mx)*u;vb.y-=(my-pinch.my)*u;            // two-finger pan
  if(d>0)zoomBy(pinch.d/d,mx,my); else update();                      // pinch zoom around the fingers
  pinch.d=d;pinch.mx=mx;pinch.my=my;return;}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.abs(dx)+Math.abs(dy)>4){moved=true;try{stage.setPointerCapture(e.pointerId);}catch(_){}}const u=upp();vb.x=drag.vx-dx*u;vb.y=drag.vy-dy*u;moving();update();}});
function end(e){if(!P.has(e.pointerId))return;const wasPinch=P.size>=2;P.delete(e.pointerId);liveP=P.size;if(!P.size)commit();
 if(P.size<2)pinch=null;
 if(wasPinch&&P.size===1){const [r]=[...P.values()];startDrag(r.x,r.y);}   // lift one finger: keep panning, no jump
 if(P.size===0){drag=null;stage.classList.remove('drag');
  if(e.type==='pointerup'&&e.pointerType==='touch'&&!moved){const now=Date.now();
   if(now-lastTap<300&&lastTapXY&&Math.hypot(e.clientX-lastTapXY[0],e.clientY-lastTapXY[1])<30){zoomBy(1/2,e.clientX,e.clientY);lastTap=0;}
   else{lastTap=now;lastTapXY=[e.clientX,e.clientY];}}}}
['pointerup','pointercancel'].forEach(t=>stage.addEventListener(t,end));stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)end(e);});
document.addEventListener('gesturestart',e=>e.preventDefault());
if(matchMedia('(max-width:640px), (max-height:500px)').matches){const pn=document.getElementById('panel');if(pn)pn.open=false;}document.addEventListener('gesturechange',e=>e.preventDefault());
// tips
const tip=document.getElementById('tip');
S.addEventListener('click',e=>{if(moved)return;const h=e.target.closest('.hit');if(!h){tip.style.opacity=0;return;}if(h.dataset.place&&window.__openPlace){tip.style.opacity=0;const [t,n]=h.dataset.place.split('|');window.__openPlace(t,n);return;}tip.innerHTML=h.getAttribute('data-tip');tip.style.opacity=1;tip.style.left=Math.min(e.clientX+12,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=Math.min(e.clientY+12,innerHeight-tip.offsetHeight-8)+'px';});
S.addEventListener('mouseover',e=>{if(matchMedia('(hover: none)').matches)return;const h=e.target.closest('.hit');if(!h)return;tip.innerHTML=h.getAttribute('data-tip');tip.style.opacity=1;});
S.addEventListener('mousemove',e=>{if(matchMedia('(hover: none)').matches)return;if(tip.style.opacity==1){tip.style.left=Math.min(e.clientX+12,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=Math.min(e.clientY+12,innerHeight-tip.offsetHeight-8)+'px';}});
S.addEventListener('mouseout',e=>{if(matchMedia('(hover: none)').matches)return;if(e.target.closest('.hit'))tip.style.opacity=0;});

// ---------- search ----------
const IDX=[];const addI=(n,sub,x,y,k)=>{if(n&&x!=null)IDX.push({n,sub,x,y,k,l:(n+' '+sub).toLowerCase()});};Object.values(window.__STN||{}).forEach(s=>addI(s.n+' station','SBTrain '+s.ids.join(' ')+' · '+s.codes.join(', '),s.c[0],s.c[1],30));M.transit.lines.forEach(l=>{const m=l.st[Math.floor(l.st.length/2)].c;addI('SBTrain '+l.id+' Line','Subway · '+l.st[0].n+' – '+l.st[l.st.length-1].n,m[0],m[1],5);});M.transit.bus.forEach(b=>{const q=b.path[Math.floor(b.path.length/2)];addI('SBMetro '+b.num+' '+b.name,'Bus · '+b.a+' – '+b.b,q[0],q[1],12);});
Object.entries(T).forEach(([n,[x,y]])=>{const cap=/capital/i.test(((M.stats.towns||{})[n]||{}).kind||'');addI(n,cap?'Capital of '+MT.name:'City in '+MT.name,x,y,cap?.6:1);});
(M.countries||[]).forEach(c=>addI(c.n,'Country',c.p[0],c.p[1],c.a>1e6?.04:.15));(M.waters||[]).forEach(w=>addI(w.n,w.kind==='ocean'?'Ocean':w.kind==='sea'?'Sea':w.kind==='river'?'River':w.kind==='bay'?'Bay':'Estuary',w.p[0],w.p[1],.04));
M.nj.forEach(t=>addI(t.n,'New Jersey',t.p[0],t.p[1],8));(TX.rapid||[]).forEach(r=>{const m=r.path[Math.floor(r.path.length/2)];addI('SBMetro '+r.id+' Line','Rapid bus · '+r.st[0].n+' – '+r.st[r.st.length-1].n,m[0],m[1],5);});Object.values(window.__RS||{}).forEach(s=>{if(!(window.__STN&&window.__STN[s.n]))addI(s.n+' rapid stop','SBMetro '+s.L.map(r=>r.id).join(' '),s.c[0],s.c[1],20);});
if(M.sbx_shuttle&&M.sbx_shuttle.path.length){const l=M.sbx_shuttle;addI(l.name,'Free airport bus · SBX Airport Authority',l.stops[0].c[0],l.stops[0].c[1],22);l.stops.slice(1).forEach(x=>addI(x.n+' (SBX)','SBX Terminal Shuttle stop',x.c[0],x.c[1],26));}
Object.values(window.__XS||{}).forEach(s=>addI(s.n+' ALBExpress station','ALBExpress '+s.L.map(l=>l.id).join(' '),s.c[0],s.c[1],20));(M.express||[]).forEach(l=>{const m=l.path[Math.floor(l.path.length/2)];addI('ALBExpress '+l.id,l.st[0].n+' – '+l.st[l.st.length-1].n+' · '+(l.len*1.609344).toFixed(1)+' km',m[0],m[1],1.5);});
(M.home?[M.home]:[]).forEach(h=>{addI(h.n,h.addr,h.p[0],h.p[1],40);addI(h.addr.split(',')[0],h.n,h.p[0],h.p[1],40);});
(M.nbhd||[]).forEach(([n,t,x,y,k])=>addI(n,'Neighborhood in '+t,x,y,k?12:14));
Object.entries(M.hoods).forEach(([n,[x,y]])=>addI(n,['Belmont','Thompson Flats','Saint-Luc','Harborview'].includes(n)?'Neighborhood in Marisfield':'Neighborhood in Silverbrooks',x,y,14));
M.pois.forEach(p=>addI(p.n,p.tip?'Venue, Silverbrooks':'Silverbrooks',p.p[0],p.p[1],60));
M.bc.pois.forEach(p=>addI(p.n,'Beach City',p.p[0],p.p[1],60));
if(M.ehc.grounds.length){M.ehc.pois.forEach(p=>addI(p.n,'East Harbor Center, downtown Silverbrooks',p.p[0],p.p[1],90));addI('G Line Streetcar','SBTrain G Line streetcar, East Harbor Center to downtown',M.ehc.mono[2][0],M.ehc.mono[2][1],40);}
(M.ehc.entriums||[]).forEach(e=>{const c=e.poly.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);addI(e.n,'Lobby of Alexandria Hall',c[0],c[1],140);});
M.med.forEach(m=>addI(m.name,'Hospital, Lindgren Ave, Silverbrooks',m.c[0],m.c[1],40));
M.townpois.forEach(p=>addI(p.n,p.town,p.p[0],p.p[1],60));
M.campuses.forEach(c=>addI(c.name,c.short+' · college campus',c.c[0],c.c[1],c.acres>500?10:20));
M.pavilions.forEach(p=>{addI(p.name,caddrTxt(p.short)+' · '+p.short,p.c[0],p.c[1],60);addI(CADDR[p.short][0],p.name+' · New Brolin, AB 19601',p.c[0],p.c[1],60);});
const ADDR={NMYC:'1 River Rd, Northmark County 19260 · on the river, east of Victoria',STYC:'12 Bay St, Stepford 19280 · Stepford waterfront',ACSC:'40 Bay St, Stepford 19280 · public sailing center next to Stepford YC',MYC:'2 Harbor St, Marianoe 19320 · Marianoe harbor',EYC:'350 Garfield Ct, Silverbrooks 19006 · Saint-Bruno shore, facing Silverbrooks Harbor',EBYC:'178 10th St, Marisfield 19105 · Carver Point on Elliott Bay',NSC:'20 Riverfront Ln, Silverbrooks 19005 · Finn-Coven Park',SYC:'1 Farsgod Point Rd, Silverbrooks 19009 · Farsgod Point, at the harbor mouth',BWYC:'40 Bayside Ave, Belwether 19540 · on the Belwether waterfront next to Alex Bennett Marina',SBYC:'231 NE Belwether St, Silverbrooks 19001 · end of Hanson Bay Marina',SBCS:'312 SE Foundland St, Silverbrooks 19002',PESC:'17 W Harborshore Dr, Silverbrooks 19003',NEYC:'123 Krugen Blvd, Rutherford 19110',CYC:'731 N Olweicz St, Whilliker 19120','WYC-W':'182 Anderssen St, Waterloo 19201',FYC:'865 Richards Rd, Foxford 19301',HIS:'12 Wilson St, Hamilton Island 19350',ACYC:'17 W Marlow St, Albanardia City 19401',NBYC:'28 S Atlantic Dr, New Brolin 19601','WYC-Wil':'419 Ashton Rd, Willamette 19701',CCS:'10 Appleton Dr, Coven 19750',CSYC:'117 Cape Rd, Arlington 19901'};
Object.entries(M.clubs).forEach(([id,[x,y]])=>{addI(CLUB[id][0],caddrTxt(id),x,y,60);addI(CADDR[id][0],CLUB[id][0]+' · '+CADDR[id][1]+', AB '+CADDR[id][2],x,y,60);});
(M.airports||[]).forEach(a=>addI(a.n,a.code+' · '+a.icao,a.p[0],a.p[1],2));Object.entries(M.air).forEach(([k,[x,y]])=>addI(AN[k],k+(k==='SBX'?' · 1 Thompson Road, 19010':''),x,y,k==='SBX'?14:20));
M.sbx.conc.forEach(c=>addI('SBX Concourse '+c.l,'Silverbrooks Thompson International',c.hub[0],c.hub[1],60));
M.islands.forEach(o=>addI(o.name,'Island',o.x,o.y,o.a>2000?6:14));
M.peaks.filter(p=>p.n).forEach(p=>addI(p.n,'Peak, '+MT.name,p.x,p.y,10));
{const seen={};[...M.majors,...M.arts].forEach(a=>{const m=a.p[Math.floor(a.p.length/2)];if(a.n&&!seen[a.n]){seen[a.n]=1;addI(a.n,'Street',m[0],m[1],30);}});}
M.bayferries.forEach(f=>{const m=f.p[Math.floor(f.p.length/2)];addI(f.n,'Ferry route',m[0],m[1],3);});M.roads.filter(r=>r.n).forEach(r=>{const m=r.p[Math.floor(r.p.length/2)];addI((r.c==='u'?'':'Autoroda ')+r.n,r.d,m[0],m[1],r.c==='u'?2:1.2);});
(M.chains||[]).forEach(q=>{const b=M.brands[q[0]];addI(b[0],({cafe:'Coffee',fast:'Fast food',gas:'Gas station',store:'Store',grocery:'Grocery store',big:'Store'})[b[1]]+' · '+q[4],q[1],q[2],160);});
(M.bridgeNames||[]).forEach(([n,k,x,y])=>addI(n,k==='bridge'?'Bridge over the Wellington River':'Tunnel under the Wellington River',x,y,30));
(M.extras||[]).forEach(e=>(e.kind==='urbcorp'?e.subs:[]).forEach(([n,x,y])=>{if(n!==e.n)addI(n,'Office building · '+e.n,x,y,120);}));
(M.extras||[]).filter(e=>!e.nolabel).forEach(e=>addI(e.n,e.sub?e.sub:/Killalea/.test(e.n)?'Keelboat sailing club, Dock K':e.t==='food'?'Restaurant':e.kind==='park'?'Park':e.kind==='museum'?'Museum':e.t==='stadium'?'Stadium':e.t==='arena'?'Arena':e.kind==='boathouse'?'College sailing pavilion':e.kind==='school'?'Aldense University school':'Place',e.p[0],e.p[1],e.kind==='park'?30:60));
M.roads.filter(r=>/^Hwy \d+$/.test(r.n||'')).forEach(r=>{const m=r.p[Math.floor(r.p.length/2)];addI(r.n,'State highway',m[0],m[1],5);});
M.street_meta.forEach(s=>{const L=Math.max(0,(s[7]-s[6])/100*.85/2);addI(s[0],'Street in '+s[1],s[2]+s[4]*L,s[3]+s[5]*L,60);});
M.tunnels.forEach(t=>{const m=t.p[Math.floor(t.p.length/2)];addI(t.n,t.kind==='trench'?'Freeway trench':'Tunnel',m[0],m[1],14);});M.lids.forEach(l=>addI(l.n,'Park over the I-95 tunnel',l.c[0],l.c[1],40));M.exits.forEach(e=>addI(e.sys?e.n:e.hwy+' '+e.n,e.to||'Interchange',e.p[0],e.p[1],14));
// Arreguay: Albanardia's hard-coded bays, port, Carscaddon Ave and county entries were here
M.schools.forEach(s=>addI(s.n,({hs:'High school',k12:'K-12 school',ms:'Middle school',es:'Elementary school',prep:'Private school'})[s.t]+' · '+s.hood,s.c[0],s.c[1],40));addI(MT.name,'Country · '+MT.official,HC[0],HC[1],.25);
const SMETA=M.street_meta;
const zipFor=(town,p)=>{if(town==='Silverbrooks'||town==='Marisfield'){let best=null,bd=1e9;Object.entries(M.hoods).forEach(([h,q])=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best=h;}});if(town==='Marisfield')return '19105';return HZ[best]||'19001';}
 const t=TI[town];return t?t[3]:'';};
function addressHits(q){const m=q.match(/^\s*(\d{1,5})\s+(.+)$/);if(!m)return [];const num=+m[1];const rest=m[2].toLowerCase().replace(/,/g,' ').split(/\s+/).filter(Boolean);
 const DIRX={n:'north',s:'south',e:'east',w:'west'};const out=[];for(const s of SMETA){const hay=(s[0]+' '+s[1]).toLowerCase(),hw=hay.split(/\s+/);if(!rest.every(w=>DIRX[w]?(hw.includes(w)||hw.includes(DIRX[w])):hay.includes(w)))continue;
  const lo=s[6],hi=s[7];const n=Math.max(lo,Math.min(hi,num));const t=(n-lo)/100*.85;let p=[s[2]+s[4]*t,s[3]+s[5]*t];
  if(window.__snapStreet)p=window.__snapStreet(s[0]+'@'+s[1],p);
  const side=num%2?1:-1;const nx=-s[5],ny=s[4];p=[p[0]+nx*side*.08,p[1]+ny*side*.08];
  const nl=s[0].toLowerCase(),rs=rest.map(w=>DIRX[w]&&!hw.includes(w)?DIRX[w]:w).join(' ');const score=nl===rs||(rs.startsWith(nl+' '))?0:nl.startsWith(rs)?1:2;
  out.push({score,n:`${num} ${s[0]}`,sub:`${s[1]}${zipFor(s[1],p)?' '+zipFor(s[1],p):''}${num>hi?' (end of street)':num<lo?' (start of street)':''}`,x:p[0],y:p[1],k:140,l:''});
  }
 out.sort((a,b)=>a.score-b.score);return out.slice(0,6);}
window.placeSearch=q=>{q=q.trim().toLowerCase();if(q.length<2)return [];const cl=IDX.filter(e=>/^\d/.test(e.n)&&e.n.toLowerCase().startsWith(q.split(',')[0].trim())&&e.n.length<=q.length+14);const ad=cl.length?cl:addressHits(q);const w=q.split(/\s+/);
 const cx=vb.x+vb.w/2,cy=vb.y+vb.h/2,dist=e=>Math.hypot(e.x-cx,e.y-cy);
 const hits=IDX.filter(e=>w.every(x=>e.l.includes(x))).sort((a,b)=>(a.n.toLowerCase().startsWith(q)?0:1)-(b.n.toLowerCase().startsWith(q)?0:1)||a.n.length-b.n.length||dist(a)-dist(b)).slice(0,10-ad.length);
 const seen=new Set();return [...ad,...hits].filter(e=>{const k=e.n+'|'+Math.round(e.x*10)+','+Math.round(e.y*10);if(seen.has(k))return false;seen.add(k);return true;});};

// ---------- college nicknames: typing SBU, UA:SB, mckay, smithsonian... finds the full campus ----------
{const AL={'University of Albanardia: Silverbrooks':['ua silverbrooks','ua sb','uasb','uas','uofa silverbrooks','u of a silverbrooks','ua silver'],
 'Silverbrooks University':['sbu','silverbrooks u','silverbrooks uni','sb university','sb u'],
 'Albanardia Institute of Technology':['albtech','alb tech','ait','albanardia tech'],
 'McKay University':['mckay','mckay u','mckay uni','mu'],
 'University of Albanardia: Waterloo':['ua waterloo','uaw','ua w','uofa waterloo'],
 'University of Albanardia: Albanardia City':['ua albanardia city','ua ac','uaac','ua albanardia','uofa albanardia city'],
 'University of Albanardia: Foxford':['ua foxford','uaf','ua f','uofa foxford'],
 'Albanardia State University':['asu','alzoo','albanardia state','alb state'],
 'Aboraxas College':['aboraxas'],
 'Albanardia Maritime Academy':['maritime','maritime academy','ama','mass maritime'],
 'Coven College':['coven','cc'],
 'Aldense University':['aldense','au'],
 'Smithsonian College':['smithsonian','smithsonian c','sc']};
 const cp=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
 const C=M.campuses.map(c=>{const ini=c.name.split(/[\s:]+/).filter(w=>w&&!/^(of|the)$/i.test(w)).map(w=>w[0]).join('');
  const al=[c.name,c.short.replace(/\s*\(.*\)/,''),ini,...(AL[c.name]||[])].map(cp).filter(Boolean);
  return {c,al:[...new Set(al)],e:{n:c.name,sub:c.short+' · college campus',x:c.c[0],y:c.c[1],k:c.acres>500?10:20,l:''}};});
 const base=window.placeSearch;
 window.placeSearch=q=>{const out=base(q);const k=cp(q);if(k.length<2)return out;
  const lev=(x,y)=>{const m=x.length,n=y.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(x[i-1]===y[j-1]?0:1));p=c;}return p[n];};
  const hit=C.map(o=>{let sc=9;for(const a of o.al){if(a===k)sc=Math.min(sc,0);else if(k.length>=3&&a.startsWith(k))sc=Math.min(sc,1);else if(k.length>=6&&lev(k,a.slice(0,k.length))<=(k.length>=10?2:1))sc=Math.min(sc,2);}return [sc,o];}).filter(([sc])=>sc<9).sort((a,b)=>a[0]-b[0]).map(([,o])=>o.e);
  if(!hit.length)return out;const names=new Set(hit.map(h=>h.n));const rest=out.filter(e=>!names.has(e.n));
  const exactOther=rest.length&&cp(rest[0].n)===k?[rest.shift()]:[];
  return [...exactOther,...hit,...rest].slice(0,10);};}
const qEl=document.getElementById('q'),rEl=document.getElementById('res');let hits=[],sel=-1;
function render(){rEl.innerHTML=hits.map((h,i)=>`<li role="option" aria-selected="${i===sel}" data-i="${i}">${esc(h.n)}<small>${esc(h.sub)}</small></li>`).join('');}
qEl.addEventListener('input',()=>{hits=placeSearch(qEl.value);sel=hits.length?0:-1;render();});
let pinEl=null;
function dropPin(h){if(!pinEl){pinEl=document.createElementNS('http://www.w3.org/2000/svg','g');pinEl.id='pin';S.appendChild(pinEl);}
 pinEl.dataset.x=h.x;pinEl.dataset.y=h.y;pinEl.innerHTML='<path d="M0,0 C-2,-6 -9,-9 -9,-17 A9,9 0 1 1 9,-17 C9,-9 2,-6 0,0Z" fill="#e5484d" stroke="#fff" stroke-width="1.6"/><circle cy="-17" r="3.4" fill="#fff"/>';window.__pinHook();}
window.__pinHook=()=>{if(pinEl){const u=vb.w/RECT.width;pinEl.setAttribute('transform',`translate(${pinEl.dataset.x} ${pinEl.dataset.y}) scale(${u})`);}};
function go(h){if(!h)return;mapGoto(h.x,h.y,h.k);dropPin(h);hits=[];render();qEl.blur();if(window.__openPlace&&M.stats){if(h.n===MT.name&&/^Country/.test(h.sub)){tip.style.opacity=0;window.__openPlace('state',MT.name);return;}if(M.stats.towns[h.n]&&(h.sub==='City in '+MT.name||h.sub==='Capital of '+MT.name)){tip.style.opacity=0;window.__openPlace('town',h.n);return;}const cn=h.n.replace(/ County$/,'');if(/ County$/.test(h.n)&&M.stats.counties[cn]){window.__openPlace('county',cn);return;}}
 const r=S.getBoundingClientRect();tip.innerHTML=`<b>${esc(h.n)}</b>${esc(h.sub)}`;tip.style.opacity=1;tip.style.left=(r.left+r.width/2+14)+'px';tip.style.top=(r.top+r.height/2+14)+'px';}
window.__go=go;
qEl.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=Math.min(hits.length-1,sel+1);render();e.preventDefault();}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);render();e.preventDefault();}else if(e.key==='Enter'){go(hits[sel]);}else if(e.key==='Escape'){hits=[];render();}});
rEl.addEventListener('click',e=>{const li=e.target.closest('li');if(li)go(hits[+li.dataset.i]);});

// ---------- directions (routing on the real road network) ----------
(function(){
const R=M.routing,CLS=R.cls,SPD=R.speed,NM=R.names;
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
const NB=new Uint16Array(b64(R.nodes)),EU=R.w16?new Uint16Array(b64(R.eu)):new Uint32Array(b64(R.eu)),EV=R.w16?new Uint16Array(b64(R.ev)):new Uint32Array(b64(R.ev));
const EC=new Uint8Array(b64(R.ec)),EN=new Uint16Array(b64(R.en));
const N=[];for(let i=0;i<R.n;i++)N.push([NB[2*i]/20,NB[2*i+1]/20]);
const EDG=[];for(let i=0;i<R.m;i++){const g=R.geoms[i]||[];const pts=[N[EU[i]],...g,N[EV[i]]];let L=0;for(let k=1;k<pts.length;k++)L+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);EDG.push([EU[i],EV[i],L,EC[i],EN[i],g]);}
const adj=N.map(()=>[]);EDG.forEach((e,i)=>{adj[e[0]].push(i);adj[e[1]].push(i);});
const ONEW=new Map((R.oneway||[]).map(([k,d])=>[k,d]));
const lw=R.land.w,lh=R.land.h,lbits=Uint8Array.from(atob(R.land.b),c=>c.charCodeAt(0));
const isLand=(x,y)=>{const cx=Math.floor(x/2),cy=Math.floor(y/2);if(cx<0||cy<0||cx>=lw||cy>=lh)return false;const i=cy*lw+cx;return (lbits[i>>3]>>(7-(i&7)))&1;};
const wetShare=(a,b)=>{const n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1));let w=0;for(let i=0;i<=n;i++){if(!isLand(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))w++;}return w/(n+1);};
// traffic by time of day (Apple-Maps-style estimate)
function traffic(d){const wd=d.getDay()>0&&d.getDay()<6,h=d.getHours()+d.getMinutes()/60;
 if(wd&&((h>=7&&h<9.5)||(h>=16&&h<18.75)))return {f:{fw:1.45,road:1.3},lvl:2,txt:'Heavy rush-hour traffic'};
 if(wd&&h>=9.5&&h<16)return {f:{fw:1.1,road:1.12},lvl:1,txt:'Moderate traffic'};
 if(!wd&&h>=11&&h<18)return {f:{fw:1.15,road:1.12},lvl:1,txt:'Weekend traffic'};
 if(h>=22||h<6)return {f:{fw:.95,road:.95},lvl:0,txt:'Light traffic'};
 return {f:{fw:1.02,road:1.05},lvl:0,txt:'Light traffic'};}
const FW=new Set(['i','tunnel','u','s','hwy']);
function edgeMin(e,tf){const c=CLS[e[3]];if(CUR==='walk'){if(c==='i'||c==='tunnel'||c==='hwy')return Infinity;if(/^(Ramp|Exit ramp)/.test(NM[e[4]]||''))return Infinity;if(c==='ferry')return e[2]*5/SPD[c]+7.5;return e[2]/12/WALKMPH*60;}let m=e[2]*5/SPD[c];if(c==='ferry')return m;
 if(NM[e[4]]==='Ferry terminal road')m+=7.5;                // half the boarding wait at each end
 return m*(FW.has(c)?tf.f.fw:tf.f.road);}
const LOCALMPH=22;
function access(p){let out=[];for(let R0 of [20,45,90]){out=[];for(let i=0;i<N.length;i++){const dx=N[i][0]-p[0];if(dx>R0||dx<-R0)continue;if(!adj[i].length)continue;const d=Math.hypot(dx,N[i][1]-p[1]);if(d<R0)out.push([d,i]);}if(out.length)break;}
 out.sort((a,b)=>a[0]-b[0]);const ok=[];
 for(const [d,i] of out){if(ok.length>=6)break;if(wetShare(p,N[i])<=(d<6?.25:.08))ok.push([i,d*1.2*5/(CUR==='walk'?WALKMPH:LOCALMPH),d*1.2]);}
 if(!ok.length&&out.length)ok.push([out[0][1],out[0][0]*1.3*5/(CUR==='walk'?WALKMPH:LOCALMPH),out[0][0]*1.3]);return ok;}
class Heap{constructor(){this.a=[];}push(k,v){const a=this.a;a.push([k,v]);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p;}}
 pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let m=i;const L=2*i+1,Rr=L+1;if(L<a.length&&a[L][0]<a[m][0])m=L;if(Rr<a.length&&a[Rr][0]<a[m][0])m=Rr;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m;}}return t;}get size(){return this.a.length;}}

// ---------- travel modes: drive / walk / transit ----------
let CUR='drive';
const WALKMPH=3;
// transit network: SBTrain lines + SBMetro buses, stop nodes per route
const TP=(()=>{const TX=M.transit,routes=[],stops=[];
 const cum=P=>{const c=[0];for(let k=1;k<P.length;k++)c.push(c[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));return c;};
 const nearIdx=(P,p)=>{let b=0,bd=1e9;for(let k=0;k<P.length;k++){const d=Math.hypot(P[k][0]-p[0],P[k][1]-p[1]);if(d<bd){bd=d;b=k;}}return b;};
 const WAIT={A:3,B:3,C:4,D:4,E:3,F:4,H:4};
 TX.lines.forEach(l=>{const P=l.path,c=cum(P);const r={key:'T'+l.id,kind:'sub',id:l.id,color:l.color,name:l.id+' Line',P,c,wait:WAIT[l.id]||4,mph:30,dwell:.5,stops:[]};
  l.st.forEach((s,k)=>{const pi=nearIdx(P,s.c);const sp={r:routes.length,k,x:s.c[0],y:s.c[1],pi,name:s.n,code:s.code};r.stops.push(stops.length);stops.push(sp);});routes.push(r);});
 (TX.rapid||[]).forEach(l=>{const P=l.path,c=cum(P);const r={key:'R'+l.id,kind:'rapid',id:l.id,color:'#E6A000',name:l.id+' Line',P,c,wait:5,mph:15,dwell:.3,stops:[],a:l.st[0].n,b:l.st[l.st.length-1].n};l.st.forEach((s,k)=>{const pi=nearIdx(P,s.c);const sp={r:routes.length,k,x:s.c[0],y:s.c[1],pi,name:s.n,code:s.code};r.stops.push(stops.length);stops.push(sp);});routes.push(r);});
 (M.express||[]).forEach(l=>{const P=l.path,c=cum(P);const hw={X4:20,X1:30,X3:30,X2:60,X8:60}[l.id]||120;const r={key:'X'+l.id,kind:'rail',id:l.id,color:'#D03C32',name:l.id,P,c,wait:Math.round(hw/2),mph:55,dwell:1,stops:[]};l.st.forEach((s,k)=>{const pi=nearIdx(P,s.c);const sp={r:routes.length,k,x:s.c[0],y:s.c[1],pi,name:s.n};r.stops.push(stops.length);stops.push(sp);});routes.push(r);});
 (M.ferries||[]).forEach(f=>{const P=f.path,c=cum(P);const r={key:'F'+f.id,kind:'ferry',id:f.id,color:'#3271D7',name:f.id,P,c,wait:Math.round(f.every/2),mph:20,dwell:3,stops:[]};[[0,f.a],[P.length-1,f.b]].forEach(([pi,n],k)=>{const sp={r:routes.length,k,x:P[pi][0],y:P[pi][1],pi,name:n};r.stops.push(stops.length);stops.push(sp);});routes.push(r);});
 if(M.sbx_shuttle&&M.sbx_shuttle.path.length){const l=M.sbx_shuttle,P=l.path,c=cum(P);const r={key:'SBX',kind:'shuttle',id:'SBX',color:'#0B5CAD',name:l.name,P,c,wait:2.5,mph:15,dwell:.3,stops:[]};const P2=P.slice(0,-1);l.stops.forEach((s,k)=>{const pi=nearIdx(P2,s.c);const sp={r:routes.length,k,x:s.c[0],y:s.c[1],pi,name:s.n};r.stops.push(stops.length);stops.push(sp);});routes.push(r);}
 TX.bus.forEach(b=>{const P=b.path,c=cum(P);const fr=b.tier==='frequent',ex=b.tier==='express';
  const r={key:'M'+b.num,kind:'bus',id:String(b.num),color:ex?'#33415C':'#E5A000',name:b.num+' '+b.name,P,c,wait:fr?5:ex?12:10,mph:ex?24:fr?12:11,dwell:ex?.2:.25,stops:[],a:b.a,b:b.b};
  const tot=c[c.length-1],gap=ex?18:4.6;let next=0;
  for(let k=0;k<P.length;k++){if(c[k]>=next||k===P.length-1){const sp={r:routes.length,k:r.stops.length,x:P[k][0],y:P[k][1],pi:k,name:null};r.stops.push(stops.length);stops.push(sp);next=c[k]+gap;}}
  routes.push(r);});
 const G=new Map();stops.forEach((s,i)=>{const k=Math.floor(s.x/3)+','+Math.floor(s.y/3);if(!G.has(k))G.set(k,[]);G.get(k).push(i);});
 const near=(x,y,R)=>{const out=[];const r=Math.ceil(R/3);const gx=Math.floor(x/3),gy=Math.floor(y/3);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const L=G.get((gx+a)+','+(gy+b));if(L)L.forEach(i=>{const d=Math.hypot(stops[i].x-x,stops[i].y-y);if(d<=R)out.push([i,d]);});}return out;};
 return {routes,stops,near};})();
const walkMin=d=>d*1.25/12/WALKMPH*60;   // map units (straight line) -> minutes, with a 25% street detour
function stopName(i){const s=TP.stops[i];if(s.name)return s.name;
 // name a bus stop after the nearest subway station or street
 const st=TP.near(s.x,s.y,1.5).filter(([j])=>TP.routes[TP.stops[j].r].kind==='sub').sort((a,b)=>a[1]-b[1])[0];if(st){s.name=TP.stops[st[0]].name;return s.name;}
 let bi=-1,bd=1e9;for(let k=0;k<N.length;k++){const dx=N[k][0]-s.x;if(dx>2||dx<-2)continue;const d=Math.hypot(dx,N[k][1]-s.y);if(d<bd){bd=d;bi=k;}}
 const names=bi<0?[]:[...new Set(adj[bi].map(ei=>(NM[EDG[ei][4]]||'').split('@')[0]).filter(n=>n&&!/ramp|Local road|terminal|access/i.test(n)))];
 s.name=names.length>1?names[0]+' & '+names[1]:names[0]||'stop';return s.name;}
function transitPlan(A,B){
 const S=TP.stops,Rr=TP.routes,n=S.length,ORIG=n,DEST=n+1;
 const dist=new Float64Array(n+2).fill(Infinity),prev=new Int32Array(n+2).fill(-1),how=new Array(n+2);const H=new Heap();
 let acc=TP.near(A[0],A[1],15);if(!acc.length)acc=TP.near(A[0],A[1],40);
 let egr=new Map(TP.near(B[0],B[1],15).map(([i,d])=>[i,d]));if(!egr.size)egr=new Map(TP.near(B[0],B[1],40).map(([i,d])=>[i,d]));
 const pip=(p,P)=>{let c=false;for(let a=0,b=P.length-1;a<P.length;b=a++){const [xi,yi]=P[a],[xj,yj]=P[b];if((yi>p[1])!==(yj>p[1])&&p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi)c=!c;}return c;};
 const HULL=M.sbx&&M.sbx.hull,airA=HULL&&pip(A,HULL),airB=HULL&&pip(B,HULL),apen=(inAir,d)=>inAir&&d>2.5?4:1,SAIR=new Map(),sAir=i=>{if(!HULL)return false;if(!SAIR.has(i))SAIR.set(i,pip([S[i].x,S[i].y],HULL));return SAIR.get(i);};
 const direct=walkMin(Math.hypot(A[0]-B[0],A[1]-B[1]))*(airA&&airB?4:1);
 dist[ORIG]=0;dist[DEST]=direct;prev[DEST]=ORIG;how[DEST]={t:'walk'};
 acc.forEach(([i,d])=>{const c=walkMin(d)*apen(airA,d)+Rr[S[i].r].wait;if(c<dist[i]){dist[i]=c;prev[i]=ORIG;how[i]={t:'board'};H.push(c,i);}});
 while(H.size){const [d,u]=H.pop();if(d>dist[u])continue;if(d>=dist[DEST])break;
  const s=S[u],r=Rr[s.r];
  if(egr.has(u)){const c=d+walkMin(egr.get(u))*apen(airB,egr.get(u));if(c<dist[DEST]){dist[DEST]=c;prev[DEST]=u;how[DEST]={t:'walk'};}}
  for(const dk of [-1,1]){const k2=s.k+dk;if(k2<0||k2>=r.stops.length)continue;const v=r.stops[k2];const seg=Math.abs(r.c[S[v].pi]-r.c[s.pi]);
   const c=d+seg/12/r.mph*60+r.dwell;if(c<dist[v]){dist[v]=c;prev[v]=u;how[v]={t:'ride'};H.push(c,v);}}
  for(const [v,dd] of TP.near(s.x,s.y,3)){if(S[v].r===s.r)continue;const rv=Rr[S[v].r];
   const c=d+Math.max(1.5,walkMin(dd)*apen(sAir(u),dd))+rv.wait+1;if(c<dist[v]){dist[v]=c;prev[v]=u;how[v]={t:'xfer'};H.push(c,v);}}}
 // rebuild
 const chain=[];let u=DEST;while(u!==ORIG&&u>=0){chain.push(u);u=prev[u];}chain.reverse();
 const legs=[],steps=[];let mi=0;let cur=[A[0],A[1]],i=0;
 const ride=(a,b)=>{const r=Rr[S[a].r];let p0=S[a].pi,p1=S[b].pi;const P=p0<=p1?r.P.slice(p0,p1+1):r.P.slice(p1,p0+1).reverse();return P;};
 while(i<chain.length){const v=chain[i];
  if(v===DEST){const dd=Math.hypot(cur[0]-B[0],cur[1]-B[1]);if(dd<.3)break;legs.push({pts:[cur,[B[0],B[1]]],t:'walk'});steps.push({t:'walk',mi:dd*1.25/12,min:walkMin(dd),to:null});mi+=dd*1.25/12;break;}
  const s=S[v],r=Rr[s.r];const dd=Math.hypot(cur[0]-s.x,cur[1]-s.y);
  if(dd>.05){legs.push({pts:[cur,[s.x,s.y]],t:'walk'});steps.push({t:'walk',mi:dd*1.25/12,min:walkMin(dd),to:v});mi+=dd*1.25/12;}
  let j=i;while(j+1<chain.length&&chain[j+1]!==DEST&&how[chain[j+1]].t==='ride')j++;
  if(j===i){cur=[s.x,s.y];i++;continue;}
  const e=chain[j];const P=ride(v,e);const len=Math.abs(r.c[S[e].pi]-r.c[s.pi])/12;mi+=len;
  const dir=S[e].k>s.k?1:-1;const term=(r.kind==='bus')?(dir>0?r.b:r.a):r.kind==='shuttle'?'the terminals':S[r.stops[dir>0?r.stops.length-1:0]].name;
  legs.push({pts:P,t:'ride',color:r.color,kind:r.kind});
  steps.push({t:'ride',r:s.r,from:v,to:e,n:Math.abs(S[e].k-s.k),min:dist[e]-dist[v]+r.wait,wait:r.wait,mi:len,term});
  cur=[S[e].x,S[e].y];i=j+1;}
 const rides=steps.filter(s=>s.t==='ride');
 return {min:dist[DEST],mi,legs,steps,rides,direct,walkOnly:!rides.length};}

function route(A,B,tf,pen){const sa=access(A),sb=new Map(access(B).map(([i,c,d])=>[i,[c,d]]));
 const dist=new Float64Array(N.length).fill(Infinity),prev=new Int32Array(N.length).fill(-1),pe=new Int32Array(N.length).fill(-1);const H=new Heap();
 sa.forEach(([i,c])=>{if(c<dist[i]){dist[i]=c;H.push(c,i);}});let best=Infinity,bn=-1;
 while(H.size){const [d,u]=H.pop();if(d>dist[u])continue;if(d>=best)break;
  if(sb.has(u)){const t=d+sb.get(u)[0];if(t<best){best=t;bn=u;}}
  for(const ei of adj[u]){const e=EDG[ei],v=e[0]===u?e[1]:e[0];if(CUR!=='walk'&&ONEW.has(ei)&&(ONEW.get(ei)>0?e[0]!==u:e[1]!==u))continue;const nd=d+edgeMin(e,tf)*(pen&&pen.has(ei)?pen.get(ei):1);if(nd<dist[v]){dist[v]=nd;prev[v]=u;pe[v]=ei;H.push(nd,v);}}}
 if(bn<0)return null;
 const seq=[];let u=bn;while(pe[u]>=0){seq.push([pe[u],prev[u],u]);u=prev[u];}seq.reverse();
 return {start:u,end:bn,seq,startLeg:sa.find(s=>s[0]===u),endLeg:sb.get(bn)};}
function summarize(r,A,B,tf){let mi=r.startLeg[2]/12+r.endLeg[1]/12,min=r.startLeg[1]+r.endLeg[0];const pts=[[A[0],A[1]],N[r.start]];const steps=[];const legs=[];
 legs.push({pts:[A,N[r.start]],local:1});
 for(const [ei,a,b] of r.seq){const e=EDG[ei];const g=e[5].length?e[5]:[];const fwd=e[0]===a;const mid=fwd?g:[...g].reverse();const seg=[N[a],...mid,N[b]];
  legs.push({pts:seg,ferry:CLS[e[3]]==='ferry'});mi+=e[2]/12;min+=edgeMin(e,tf);
  let nm=(NM[e[4]]||'').split('@')[0];if(!nm)nm='Local road';if(nm==='I-95 Harbor Tunnel'||nm==='I-95 Downtown Tunnel')nm='I-95';if(['Ramp','Exit ramp'].includes(nm))nm='Ramp';if(nm==='Ferry terminal road'||nm==='Club access road')nm='Local road';
  const last=steps[steps.length-1];if(last&&last.n===nm){last.mi+=e[2]/12;last.pts.push(...seg);}else steps.push({n:nm,mi:e[2]/12,ferry:CLS[e[3]]==='ferry',c:CLS[e[3]],pts:seg.slice()});}
 legs.push({pts:[N[r.end],B],local:1});
 const clean=[];for(const s of steps){const L=clean[clean.length-1];if(s.mi<.15&&!s.ferry&&L){L.mi+=s.mi;L.pts.push(...s.pts);continue;}if(s.n==='Ramp'&&s.mi<.6&&L){L.mi+=s.mi;L.pts.push(...s.pts);continue;}
  const q=L;if(q&&q.n===s.n){q.mi+=s.mi;q.pts.push(...s.pts);}else clean.push({...s,pts:s.pts.slice()});}
 return {mi,min,steps:clean,legs};}
// ---- drawing ----
const NS='http://www.w3.org/2000/svg';let RG=null;
function draw(all,selI,A,B){if(RG)RG.remove();RG=document.createElementNS(NS,'g');RG.id='route';
 const ov=document.getElementById('overlay');S.insertBefore(RG,ov);
 const pl=a=>a.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ');
 const mergeLegs=legs=>{const m=[];legs.forEach(l=>{const t=l.local?'local':l.ferry?'ferry':'road';const q=m[m.length-1];if(q&&q.t===t&&t==='road')q.pts.push(...l.pts.slice(1));else m.push({t,pts:[...l.pts]});});return m;};
 let html='';
 all.forEach((legs,i)=>{if(i===selI)return;mergeLegs(legs).forEach(l=>{const P=pl(l.pts);
  html+=`<polyline class="alt" data-r="${i}" points="${P}" fill="none" stroke="#7f8ea3" stroke-width="${l.t==='road'?7:4}" stroke-opacity=".85" stroke-linecap="round" stroke-linejoin="round" ${l.t!=='road'?'stroke-dasharray="2 6"':''} vector-effect="non-scaling-stroke" style="cursor:pointer;pointer-events:stroke"/>`;});});
 mergeLegs(all[selI]).forEach(l=>{const P=pl(l.pts);
  if(l.t!=='road')html+=`<polyline points="${P}" fill="none" stroke="#1a73e8" stroke-width="4" stroke-dasharray="${l.t==='ferry'?'10 6':'2 6'}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  else html+=`<polyline points="${P}" fill="none" stroke="#0b4fb3" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="${P}" fill="none" stroke="#2f80ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;});
 [[A,'#34a853','A'],[B,'#e5484d','B']].forEach(([p,c,t])=>{html+=`<g class="rm" data-x="${p[0]}" data-y="${p[1]}"><circle r="10" fill="${c}" stroke="#fff" stroke-width="2.5"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${t}</text></g>`;});
 RG.innerHTML=html;RG.querySelectorAll('.alt').forEach(el=>el.addEventListener('click',ev=>{ev.stopPropagation();last.sel=+el.dataset.r;render();}));placeMarkers();}
function placeMarkers(){if(!RG)return;const u=vb.w/RECT.width;RG.querySelectorAll('.rm').forEach(e=>e.setAttribute('transform',`translate(${e.dataset.x} ${e.dataset.y}) scale(${u})`));}
const _upd=update;window.__routeHook=placeMarkers;
const obs=new MutationObserver(placeMarkers);obs.observe(S,{attributes:true,attributeFilter:['viewBox']});
function fit(legs){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;legs.forEach(l=>l.pts.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}));
 const small=RECT.width<640;const tb=document.getElementById('title').getBoundingClientRect().bottom,sheet=small?dir.getBoundingClientRect().top:RECT.height;const padL=small?0:380,usableW=RECT.width-padL-40,usableH=small?Math.max(120,sheet-tb-50):RECT.height*.8;
 const u=Math.max((x1-x0+4)/usableW,(y1-y0+4)/usableH,base/400);vb.w=RECT.width*u;vb.h=RECT.height*u;
 const cxs=padL+20+usableW/2,cys=small?(tb+sheet)/2:RECT.height/2;vb.x=(x0+x1)/2-cxs*u;vb.y=(y0+y1)/2-cys*u;update();}
// ---- step-by-step guide (Apple Maps style) ----
const GUIDE=(()=>{let on=false,idx=0,anim=0,mk=null;
 function target(pts,minSpan){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);});
  const cx=(x0+x1)/2,cy=(y0+y1)/2;const w=Math.max(x1-x0,minSpan),h=Math.max(y1-y0,minSpan);
  const small=RECT.width<640;const tb=document.getElementById('title').getBoundingClientRect().bottom,sheet=small?dir.getBoundingClientRect().top:RECT.height;const padL=small?0:380,padR=small?0:((()=>{const l=document.getElementById('panel');const r=l&&l.getBoundingClientRect();return r&&r.width&&r.left>RECT.width/2?RECT.width-r.left+10:20})()),uw=RECT.width-padL-padR-40,uh=small?Math.max(120,sheet-tb-50):RECT.height*.8;
  const u=Math.max((w+3)/uw,(h+3)/uh,base/400);const cxs=padL+20+uw/2,cys=small?(tb+sheet)/2:RECT.height/2;
  return {w:RECT.width*u,h:RECT.height*u,x:cx-cxs*u,y:cy-cys*u};}
 function fly(t){cancelAnimationFrame(anim);const f={x:vb.x,y:vb.y,w:vb.w,h:vb.h};const t0=performance.now(),D=matchMedia('(prefers-reduced-motion: reduce)').matches?1:750;
  const step=n=>{let k=Math.min(1,(n-t0)/D);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
   // zoom out a touch mid-flight so long hops read like a camera move
   const bow=1+0.35*Math.sin(Math.PI*k)*Math.min(1,Math.hypot(t.x-f.x,t.y-f.y)/Math.max(f.w,t.w));
   const w=(f.w+(t.w-f.w)*k)*bow,h=(f.h+(t.h-f.h)*k)*bow;const cx=f.x+f.w/2+((t.x+t.w/2)-(f.x+f.w/2))*k,cy=f.y+f.h/2+((t.y+t.h/2)-(f.y+f.h/2))*k;
   vb.w=w;vb.h=h;vb.x=cx-w/2;vb.y=cy-h/2;update();if(k<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);}
 function list(){if(!last)return [];const A=[last.A[0],last.A[1]],B=[last.B[0],last.B[1]];const L=[{pts:[A],pin:A,zoom:6}];const HC='#0a84ff';
  if(last.plan){const p=last.plan;p.steps.forEach((st,i)=>{const lg=p.legs[i];const pts=lg?lg.pts:[A];L.push({pts,pin:pts[0],zoom:st.t==='walk'?4:6,col:st.t==='walk'?'#5b6b82':(lg&&lg.color)||HC,dash:st.t==='walk'||(lg&&lg.kind==='ferry')});});}
  else if(last.cur){last.cur.steps.forEach(st=>{const pts=st.pts&&st.pts.length?st.pts:[A];L.push({pts,pin:pts[0],zoom:5,col:HC,dash:st.ferry});});}
  L.push({pts:[B],pin:B,zoom:6});return L;}
 function hl(s){if(!RG)return;RG.querySelectorAll('.ghl').forEach(e=>e.remove());const show=on&&s&&s.pts.length>1;RG.classList.toggle('gdim',on);if(!show)return;const P=s.pts.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' ');const g=document.createElementNS(NS,'g');g.setAttribute('class','ghl');g.innerHTML=`<polyline points="${P}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="${P}" fill="none" stroke="${s.col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"${s.dash?' stroke-dasharray="2 9"':''} vector-effect="non-scaling-stroke"/>`;const firstM=RG.querySelector('.rm');RG.insertBefore(g,firstM);}
 function items(){const ol=out.querySelector('ol');return ol?[...ol.children]:[];}
 function pin(p){if(mk)mk.remove();if(!RG||!p)return;mk=document.createElementNS(NS,'g');mk.setAttribute('class','rm gpin');mk.innerHTML=`<circle r="9" fill="#0a84ff" opacity=".25" vector-effect="non-scaling-stroke"><animate attributeName="r" values="6;14;6" dur="1.6s" repeatCount="indefinite"/></circle><circle r="5" fill="#0a84ff" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`;mk.dataset.x=p[0];mk.dataset.y=p[1];RG.appendChild(mk);placeMarkers();}
 function go(i,move=true){const L=list(),it=items();if(!L.length)return;idx=Math.max(0,Math.min(L.length-1,i));
  it.forEach((li,j)=>{li.classList.toggle('gcur',on&&j===idx);li.classList.toggle('gdone',on&&j<idx);});
  const bar=out.querySelector('.gbar');if(bar){bar.querySelector('.gn').textContent=`Step ${idx+1} of ${L.length}`;bar.querySelector('.gprev').disabled=idx===0;const nx=bar.querySelector('.gnext');nx.textContent=idx===L.length-1?'Done':'Next ›';
   const cur=it[idx];bar.querySelector('.gtxt').innerHTML=cur?cur.innerHTML:'';}
  if(!on)return;const s=L[idx];hl(s);pin(s.pin);if(move)fly(target(s.pts,s.zoom));if(it[idx])it[idx].scrollIntoView({block:'nearest',behavior:'smooth'});}
 function start(){on=true;out.classList.add('guiding');dir.classList.add('guide');go(0);}
 function stop(){on=false;if(RG){RG.classList.remove('gdim');RG.querySelectorAll('.ghl').forEach(e=>e.remove());}out.classList.remove('guiding');dir.classList.remove('guide');if(mk){mk.remove();mk=null;}items().forEach(li=>li.classList.remove('gcur','gdone'));const b=out.querySelector('.gbar');if(b)b.hidden=true;const g=out.querySelector('.gstart');if(g)g.hidden=false;if(last)fit(last.plan?last.plan.legs:last.cur.legs);}
 function attach(){const ol=out.querySelector('ol');if(!ol)return;
  const g=document.createElement('button');g.type='button';g.className='gstart';g.innerHTML='<span>➤</span> Step by step';ol.before(g);
  const bar=document.createElement('div');bar.className='gbar';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','Step-by-step guide');
  bar.innerHTML='<div class="gtop"><span class="gn" aria-live="polite"></span><button type="button" class="gx" aria-label="End step-by-step">End</button></div><div class="gtxt"></div><div class="gbtn"><button type="button" class="gprev">‹ Back</button><button type="button" class="gnext">Next ›</button></div>';
  ol.before(bar);
  g.onclick=()=>{g.hidden=true;bar.hidden=false;start();};
  bar.querySelector('.gprev').onclick=()=>go(idx-1);
  bar.querySelector('.gnext').onclick=()=>{if(idx>=list().length-1)stop();else go(idx+1);};
  bar.querySelector('.gx').onclick=stop;
  items().forEach((li,j)=>{li.style.cursor='pointer';li.onclick=()=>{if(!on){g.hidden=true;bar.hidden=false;on=true;out.classList.add('guiding');dir.classList.add('guide');}go(j);};});
  if(on){g.hidden=true;bar.hidden=false;out.classList.add('guiding');go(idx,false);}}
 document.addEventListener('keydown',e=>{if(!on||e.target.closest('input,textarea'))return;if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();out.querySelector('.gnext')?.click();}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();go(idx-1);}else if(e.key==='Escape')stop();});
 return {attach,reset(){on=false;idx=0;if(mk){mk.remove();mk=null;}out.classList.remove('guiding');dir.classList.remove('guide');}};})();
// ---- UI ----
const dir=document.getElementById('dir'),btn=document.getElementById('dirbtn');
function show(on){dir.hidden=!on;btn.setAttribute('aria-pressed',on?'true':'false');if(!on&&RG){RG.remove();RG=null;}}
btn.onclick=()=>show(dir.hidden);document.getElementById('dirx').onclick=()=>show(false);
const sel={from:null,to:null};
function ac(inputId,listId,key){const inp=document.getElementById(inputId),ul=document.getElementById(listId);let hits=[],k=-1;
 const render=()=>{ul.innerHTML=hits.map((h,i)=>`<li data-i="${i}" aria-selected="${i===k}">${esc(h.n)}<small>${esc(h.sub)}</small></li>`).join('');};
 inp.addEventListener('input',()=>{sel[key]=null;hits=placeSearch(inp.value).slice(0,8);k=hits.length?0:-1;render();});
 const pick=h=>{if(!h)return;sel[key]=h;inp.value=h.n;hits=[];render();inp.blur();run();};
 inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){k=Math.min(hits.length-1,k+1);render();e.preventDefault();}else if(e.key==='ArrowUp'){k=Math.max(0,k-1);render();e.preventDefault();}else if(e.key==='Enter')pick(hits[k]);});
 ul.addEventListener('click',e=>{const li=e.target.closest('li');if(li)pick(hits[+li.dataset.i]);});}
ac('dfrom','dfromr','from');ac('dto','dtor','to');
document.getElementById('dswap').onclick=()=>{const a=document.getElementById('dfrom'),b=document.getElementById('dto');[a.value,b.value]=[b.value,a.value];[sel.from,sel.to]=[sel.to,sel.from];run();};
document.getElementById('dloop').onchange=()=>run();
document.querySelectorAll('.dmode button').forEach(b=>b.onclick=()=>{CUR=b.dataset.m;document.querySelectorAll('.dmode button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b?'true':'false');});document.querySelector('.dloop').style.display=CUR==='transit'?'none':'';btn.textContent=CUR==='drive'?'🚗':CUR==='walk'?'🚶':'🚆';run();});
const out=document.getElementById('dout');let last=null,timer=null;
const fmtDur=m=>{m=Math.round(m);return m<60?m+' min':Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'');};
const fmtClock=d=>d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
function renderPlan(){const p=last.plan,now=new Date();const eta=new Date(now.getTime()+p.min*60000);
 const chip=st=>{const r=TP.routes[st.r];if(r.kind==='sub')return `<span class="tb" style="background:${r.color}">${r.id}</span>`;if(r.kind==='rapid')return `<span class="tbus" style="background:#E6A000;color:#1c1c1e;border:1.5px solid #1c1c1e">${r.id}</span>`;if(r.kind==='rail')return `<span class="tbus" style="background:#D03C32;color:#fff">${r.id}</span>`;if(r.kind==='ferry')return `<span class="tbus" style="background:#3271D7;color:#fff">⛴ ${r.id}</span>`;if(r.kind==='shuttle')return `<span class="tbus" style="background:#0B5CAD;color:#fff">✈ SBX</span>`;return `<span class="tbus" style="background:${r.color};color:${r.color==='#E5A000'?'#1c1c1e':'#fff'}">${r.id}</span>`;};
 const KW={sub:' station',rail:' station',ferry:' terminal'};
 const walkIcon='<span class="tw">🚶</span>';
 const chips=p.steps.map(st=>st.t==='walk'?(st.min>=2?walkIcon:''):chip(st)).filter(Boolean).join('<span class="tarr">›</span>');
 let html='';
 if(p.walkOnly)html+=`<div class="note">Walking is the quickest way for this trip.</div>`;
 html+=`<div class="tchips">${chips}</div><div class="big">${fmtDur(p.min)}</div><div class="sub">${(p.mi*1.609344).toFixed(1)} km · Arrive ${fmtClock(eta)}${p.rides.length?' · '+p.rides.length+(p.rides.length>1?' rides':' ride'):''}</div>`;
 if(!p.walkOnly&&p.direct<p.min*1.6)html+=`<div class="sub">Walking the whole way takes ${fmtDur(p.direct)}.</div>`;
 const svc=(now.getHours()>=1&&now.getHours()<5)?'<span class="traffic t1">Trains are closed 1 am to 5 am. N-route night buses run instead.</span>':'';
 html+=svc+'<ol class="tsteps"><li>Start at <b>'+esc(sel.from.n)+'</b></li>';
 p.steps.forEach(st=>{if(st.t==='walk'){html+=`<li>${walkIcon}Walk ${st.to==null?'to <b>'+esc(sel.to.n)+'</b>':'to <b>'+esc(stopName(st.to))+'</b>'+((k=>new RegExp(k.trim()+'$','i').test(stopName(st.to))?'':k)(KW[TP.routes[TP.stops[st.to].r].kind]||' stop'))}<span class="ti">${(st.mi*1.609344).toFixed(1)} km · ${fmtDur(st.min)}</span></li>`;}
  else{const r=TP.routes[st.r];const nm=r.kind==='sub'?`the SBTrain <b>${esc(r.name)}</b>`:r.kind==='rapid'?`the SBMetro <b>${esc(r.name)}</b>`:r.kind==='rail'?`ALBExpress <b>${esc(r.name)}</b>`:r.kind==='ferry'?`SBFerry <b>${esc(r.name)}</b>`:r.kind==='shuttle'?`the <b>${esc(r.name)}</b> (free)`:`SBMetro <b>${esc(r.name)}</b>`;
   html+=`<li>${chip(st)}Take ${nm} toward ${esc(st.term)}<span class="ti">Board at ${esc(stopName(st.from))} · ${st.n} stop${st.n===1?'':'s'} · get off at ${esc(stopName(st.to))} · ${fmtDur(st.min)} incl. ~${st.wait} min wait</span></li>`;}});
 html+='<li>Arrive at <b>'+esc(sel.to.n)+'</b></li></ol>';
 out.innerHTML=html;drawPlan(p,last.A,last.B);GUIDE.attach();}
function drawPlan(p,A,B){if(RG)RG.remove();RG=document.createElementNS(NS,'g');RG.id='route';S.insertBefore(RG,document.getElementById('overlay'));
 const pl=a=>a.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' ');let h='';
 p.legs.forEach(l=>{const P=pl(l.pts);if(l.t==='walk')h+=`<polyline points="${P}" fill="none" stroke="#5b6b82" stroke-width="4" stroke-dasharray="1 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  else h+=`<polyline points="${P}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="${P}" fill="none" stroke="${l.color}" stroke-width="${l.kind==='sub'||l.kind==='rail'?7:5}"${l.kind==='ferry'?' stroke-dasharray="10 6"':''} stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;});
 p.steps.filter(s=>s.t==='ride').forEach(s=>[s.from,s.to].forEach(i=>{const q=TP.stops[i];h+=`<g class="rm" data-x="${q.x}" data-y="${q.y}"><circle r="5" fill="#fff" stroke="#1c1c1e" stroke-width="2"/></g>`;}));
 [[A,'#34a853','A'],[B,'#e5484d','B']].forEach(([q,c,t])=>{h+=`<g class="rm" data-x="${q[0]}" data-y="${q[1]}"><circle r="10" fill="${c}" stroke="#fff" stroke-width="2.5"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${t}</text></g>`;});
 RG.innerHTML=h;placeMarkers();}

function mvIcon(a,kind){if(kind==='arrive')return '<svg class="mv" viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><path d="M-4 9 L-4 -9 L7 -5 L-4 -1" fill="#e5484d" stroke="#e5484d" stroke-width="2" stroke-linejoin="round"/></svg>';
 if(kind==='ferry')return '<svg class="mv" viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><path d="M-9 3 L9 3 L6 8 L-6 8 Z M-5 3 L-5 -3 L5 -3 L5 3 M0 -3 L0 -8" fill="none" stroke="#3271d7" stroke-width="2.2" stroke-linejoin="round"/></svg>';
 const r=a*Math.PI/180,ex=7.5*Math.sin(r),ey=1-7.5*Math.cos(r);const u=Math.abs(a)>150;
 const d=u?`M${a>0?-4:4} 10 L${a>0?-4:4} -3 Q${a>0?-4:4} -9 0 -9 Q${a>0?4:-4} -9 ${a>0?4:-4} -3 L${a>0?4:-4} 4`:`M0 10 L0 1 L${ex.toFixed(1)} ${ey.toFixed(1)}`;
 const hx=u?(a>0?4:-4):ex,hy=u?4:ey,ha=u?180:a;
 return `<svg class="mv" viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="#0a84ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${ha})"><path d="M-4.5 2 L0 -4 L4.5 2 Z" fill="#0a84ff"/></g></svg>`;}
function dirv(P,end){if(!P||P.length<2)return [0,-1];if(end){const p=P[P.length-1];let j=P.length-2;while(j>0&&Math.hypot(p[0]-P[j][0],p[1]-P[j][1])<1.2)j--;const q=P[j];return [p[0]-q[0],p[1]-q[1]];}
 const p=P[0];let j=1;while(j<P.length-1&&Math.hypot(P[j][0]-p[0],P[j][1]-p[1])<1.2)j++;const q=P[j];return [q[0]-p[0],q[1]-p[1]];}
function turnAng(a,b){return Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])*180/Math.PI;}
function cardOf(v){const a=(Math.atan2(v[0],-v[1])*180/Math.PI+360)%360;return ['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(a/45)%8];}
function maneuvers(s,walk,A,B){const out=[];const isFw=st=>st&&(/^(i|tunnel|hwy)$/.test(st.c)||/^I-\d/.test(st.n));
 const nmB=st=>st.n==='Local road'?'local streets':st.n==='Ramp'?'the ramp':'<b>'+esc(st.n)+'</b>';
 s.steps.forEach((st,i)=>{const prev=s.steps[i-1],next=s.steps[i+1];let ang=0,txt='',kind='turn';
  const v0=dirv(st.pts,0);
  if(i===0){ang=0;txt=`${walk?'Walk':'Head'} ${cardOf(v0)} on ${nmB(st)}`;}
  else{ang=turnAng(dirv(prev.pts,1),v0);const side=ang>0?'right':'left',aa=Math.abs(ang);
   if(st.ferry){kind='ferry';txt=`Board the ferry: <b>${esc(st.n)}</b>`;}
   else if(prev.ferry){txt=`Leave the ferry and continue onto ${nmB(st)}`;}
   else if(st.n==='Ramp'){const to=next?nmB(next):'your destination';
     if(isFw(prev))txt=`Take the exit${aa>6?' on the '+side:''} toward ${to}`;
     else txt=`${aa<20?'Continue':aa<60?'Keep '+side:'Turn '+side} onto the ramp to ${to}`;}
   else if(prev.n==='Ramp'&&isFw(st)&&!walk){txt=`Merge onto ${nmB(st)}`;ang=ang*0.5;}
   else if(prev.n==='Ramp'){txt=aa<25?`Continue onto ${nmB(st)}`:`${aa<60?'Keep':'Turn'} ${side} onto ${nmB(st)}`;}
   else if(isFw(st)&&!isFw(prev)&&!walk){txt=aa<25?`Merge onto ${nmB(st)}`:`Take the ramp on the ${side} onto ${nmB(st)}`;}
   else if(isFw(prev)&&!isFw(st)&&!walk){txt=`Take the exit${aa>6?' on the '+side:''} onto ${nmB(st)}`;}
   else if(isFw(prev)&&isFw(st)&&!walk){txt=aa<35?`Keep ${side} onto ${nmB(st)}`:`Take the exit on the ${side} onto ${nmB(st)}`;}
   else if(aa<20)txt=isFw(prev)&&isFw(st)?`Stay on ${nmB(st)}`:`Continue onto ${nmB(st)}`;
   else if(aa<55)txt=isFw(st)?`Keep ${side} onto ${nmB(st)}`:`Slight ${side} onto ${nmB(st)}`;
   else if(aa<150)txt=`Turn ${side} onto ${nmB(st)}`;
   else txt=`Make a U-turn onto ${nmB(st)}`;}
  out.push({txt,icon:mvIcon(ang,kind),mi:st.mi});});
 let side='';const L=s.steps[s.steps.length-1];if(L&&L.pts&&L.pts.length>1){const e=L.pts[L.pts.length-1],d=dirv(L.pts,1),c=d[0]*(B[1]-e[1])-d[1]*(B[0]-e[0]);if(Math.hypot(B[0]-e[0],B[1]-e[1])>.05)side=c>0?', on your right':', on your left';}
 return {list:out,arrive:side};}
let MVS=null;function render(){if(!last)return;if(last.plan){renderPlan();return;}const now=new Date();const tf=traffic(now);const loop=document.getElementById('dloop').checked;
 const S2=last.routes.map(r=>summarize(r,last.A,last.B,tf));const s=S2[last.sel];last.cur=s;
 const mins=s.min*(loop?2:1),miles=s.mi*(loop?2:1);const eta=new Date(now.getTime()+mins*60000);const back=loop?new Date(now.getTime()+s.min*60000):null;
 const fastest=Math.min(...S2.map(x=>x.min));
 const cards=S2.map((x,i)=>`<button class="rc${i===last.sel?' on':''}" data-r="${i}" type="button"><b>${fmtDur(x.min*(loop?2:1))}</b><span>${(x.mi*(loop?2:1)*1.609344).toFixed(1)} km${Math.abs(x.min-fastest)<.5?' · Fastest':' · +'+fmtDur(x.min-fastest)}</span><small>via ${esc(viaOf(x))}</small></button>`).join('');
 out.innerHTML=`<div class="rcs">${cards}</div><div class="big">${fmtDur(mins)}</div><div class="sub">${(miles*1.609344).toFixed(1)} km · ${loop?'Back at start':'Arrive'} ${fmtClock(eta)}${loop?` (reach ${esc(sel.to.n)} ${fmtClock(back)})`:''}</div>
${CUR==='drive'?`<span class="traffic t${tf.lvl}">${tf.txt}</span>`:'<span class="traffic t0">Walking at about 5 km/h</span>'}
 <ol><li>Start at <b>${esc(sel.from.n)}</b></li>${(MVS=maneuvers(s,CUR==='walk',last.A,last.B)).list.map(m=>`<li class="mvl">${m.icon}<div>${m.txt}<span>${m.mi<0.1?Math.round(m.mi*1609.344/50)*50+' m':(m.mi*1.609344).toFixed(1)+' km'}</span></div></li>`).join('')}<li class="mvl">${mvIcon(0,'arrive')}<div>Arrive at <b>${esc(sel.to.n)}</b>${MVS.arrive}</div></li>${loop?`<li>Return the same way to <b>${esc(sel.from.n)}</b></li>`:''}</ol>`;
 out.querySelectorAll('.rc').forEach(b=>b.onclick=()=>{last.sel=+b.dataset.r;render();});
 draw(S2.map(x=>x.legs),last.sel,last.A,last.B);roadTags(s);GUIDE.attach();}
function roadTags(s){if(!RG)return;const seen=new Set();let h='';s.steps.forEach(st=>{if(!st.pts||st.pts.length<2||st.mi<.12||st.n==='Local road'||st.n==='Ramp'||seen.has(st.n))return;seen.add(st.n);const P=st.pts,m=P[Math.floor(P.length/2)];const sh=/^(I-\d+|US \d+|Hwy \d+|AB \d+)/.exec(st.n);const t=esc(sh?sh[1]:st.n.replace(/ \(.*\)$/,''));const w=t.length*6.2+14;h+=`<g class="rm rtag" data-x="${m[0]}" data-y="${m[1]}"><rect x="${-w/2}" y="-9" width="${w}" height="18" rx="9" fill="${sh?'#1e3a8a':'#fff'}" stroke="${sh?'#fff':'#0a84ff'}" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="${sh?'#fff':'#0a4fa8'}">${t}</text></g>`;});const g=document.createElementNS(NS,'g');g.innerHTML=h;const f=RG.querySelector('.rm');[...g.children].forEach(c=>RG.insertBefore(c,f));placeMarkers();}
function routeKey(r){return r.seq.map(s=>s[0]);}
function overlap(a,b){const sb=new Set(routeKey(b));let sh=0,tot=0;for(const [ei] of a.seq){const L=EDG[ei][2];tot+=L;if(sb.has(ei))sh+=L;}return tot?sh/tot:1;}
function run(){if(!sel.from||!sel.to)return;GUIDE.reset();const A=[sel.from.x,sel.from.y],B=[sel.to.x,sel.to.y];
 if(Math.hypot(A[0]-B[0],A[1]-B[1])<.3){out.innerHTML='<div class="err">Start and destination are the same place.</div>';return;}
 if(CUR==='transit'){const p=transitPlan(A,B);last={plan:p,A,B};render();fit(p.legs);clearInterval(timer);timer=setInterval(render,30000);return;}
 const tf=traffic(new Date());const r1=route(A,B,tf);if(!r1){out.innerHTML='<div class="err">No route found between those places.</div>';last=null;return;}
 const routes=[r1];const pen=new Map();
 for(let k=0;k<4&&routes.length<3;k++){routes[routes.length-1].seq.forEach(([ei])=>pen.set(ei,(pen.get(ei)||1)*1.9));
  const r=route(A,B,tf,pen);if(!r)break;
  const base=summarize(r1,A,B,tf).min,mine=summarize(r,A,B,tf).min;
  if(mine<=base*1.45&&routes.every(o=>overlap(r,o)<.72))routes.push(r);}
 last={routes,sel:0,A,B};render();fit(summarize(r1,A,B,tf).legs);
 clearInterval(timer);timer=setInterval(render,30000);}
function viaOf(s){const named=s.steps.filter(x=>x.n!=='Local road'&&x.n!=='Ramp'&&!x.ferry).sort((a,b)=>b.mi-a.mi);const u=[...new Set(named.map(x=>x.n))];return u.length?u.slice(0,2).join(' and '):'local streets';}
const byName=new Map();NM.forEach((n,i)=>{if(n.includes('@'))byName.set(n,i);});let nameEdges=null;
window.__byNameEdges=ni=>{if(!nameEdges){nameEdges=new Map();for(let i=0;i<EDG.length;i++){const k=EDG[i][4];if(!nameEdges.has(k))nameEdges.set(k,[]);nameEdges.get(k).push(i);}}return nameEdges.get(ni)||[];};
window.__snapStreet=(full,p)=>{const ni=byName.get(full);if(ni==null)return p;if(!nameEdges){nameEdges=new Map();for(let i=0;i<EDG.length;i++){const k=EDG[i][4];if(!nameEdges.has(k))nameEdges.set(k,[]);nameEdges.get(k).push(i);}}
 let best=null,bd=1e9;for(const ei of (nameEdges.get(ni)||[])){const a=N[EDG[ei][0]],b=N[EDG[ei][1]];const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const q=[a[0]+dx*t,a[1]+dy*t];const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best=q;}}
 return best||p;};

// ---------- buildings at the deepest zoom: houses, apartments, shops, offices, industrial; tap = address ----------
const SMI=new Map();M.street_meta.forEach(s=>SMI.set(s[0]+'@'+s[1],s));
let HG=null,hKey='',HIDX=null,hTimer=0;const ROADCLS=new Set(['local','art','hwy','u','s']);
const LOWD=new Set(['Victoria','Stepford','Saint-Vroyeille','Marianoe','Freeman','Belwren','Paxton','Saint-Maïa','Youngren','Nordfield','Hamilton Island','Cape Ivory','Moïyane','Ashton','Saint-Sturgeon','Coven','Willamette','Foxford','Arlington','Beach City','New Brolin','Waterloo']);
const DTX=1088,DTY=672;
const bbox=(poly,pad)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;poly.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);});return [x0-pad,y0-pad,x1+pad,y1+pad];};
const INDUS=[bbox(M.port.area,2.5),bbox(M.sbx.land,1.2),bbox(M.mck.grounds,1)];
const inBox=(b,x,y)=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3];
const artMeta=new Map();   // numbering for main roads (not in street_meta): origin + direction from the road's own nodes
function metaFor(nameIdx){const full=NM[nameIdx];if(SMI.has(full))return SMI.get(full);if(artMeta.has(nameIdx))return artMeta.get(nameIdx);
 let sx=0,sy=0,c=0;const pts=[];for(const ei of (window.__byNameEdges?window.__byNameEdges(nameIdx):[])){const a=N[EDG[ei][0]];pts.push(a);sx+=a[0];sy+=a[1];c++;}
 if(!c){artMeta.set(nameIdx,null);return null;}const mx=sx/c,my=sy/c;let xx=0,xy=0,yy=0;pts.forEach(p=>{const dx=p[0]-mx,dy=p[1]-my;xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;});
 const th=.5*Math.atan2(2*xy,xx-yy);let dx=Math.cos(th),dy=Math.sin(th);if(dx<0){dx=-dx;dy=-dy;}let lo=1e9;pts.forEach(p=>{lo=Math.min(lo,(p[0]-mx)*dx+(p[1]-my)*dy);});
 const town=(()=>{let best=MT.capital,bd=1e9;Object.entries(T).forEach(([n,q])=>{const d=Math.hypot(q[0]-mx,q[1]-my);if(d<bd){bd=d;best=n;}});return best;})();
 const m=[full,town,mx+dx*lo,my+dy*lo,dx,dy,100,99999];artMeta.set(nameIdx,m);return m;}
function houseIndex(){HIDX=new Map();for(let i=0;i<EDG.length;i++){const e=EDG[i];if(!ROADCLS.has(CLS[e[3]]))continue;const nm=NM[e[4]];if(!nm||/ramp|terminal|access|Local road/i.test(nm))continue;
 const a=N[e[0]],b=N[e[1]];const k=Math.floor((a[0]+b[0])/4)+','+Math.floor((a[1]+b[1])/4);if(!HIDX.has(k))HIDX.set(k,[]);HIDX.get(k).push(i);}}
// building kinds: [label, width, depth, lot spacing, setback, fill, stroke]
const BK={office:['Office building',.21,.17,.25,.15,'#d6dbe7','#b7bfd2'],apt:['Apartments',.12,.1,.14,.13,'#e3dbce','#cfc4b2'],shop:['Shops',.16,.1,.19,.12,'#f1dfcb','#dfc3a4'],
 indus:['Warehouse',.42,.3,.5,.24,'#dddbd4','#c3c0b6'],house:['House',.084,.072,.125,.135,'#ebe7df','#dcd5c8'],low:['House',.09,.08,.21,.15,'#ebe7df','#dcd5c8'],rural:['House',.1,.09,1.6,.22,'#ebe7df','#dcd5c8']};
function kindAt(x,y,town,main){if(INDUS.some(b=>inBox(b,x,y))||(town==='Marisfield'&&x>1062&&y>772))return 'indus';
 const dd=Math.hypot(x-DTX,y-DTY);if(town==='Silverbrooks'&&dd<10)return 'office';if(main)return 'shop';
if(/ County$/.test(town))return 'rural';
 if((town==='Silverbrooks'&&dd<36)||(town==='Marisfield'&&y<760))return 'apt';if(LOWD.has(town))return 'low';return 'house';}

// ---- keep generated buildings off every custom site (campuses, hospitals, schools, venues, EHC, clubs, port, airports, parks...) ----
const EXG=new Map();const EXL=[];
function addPoly(p,pad){if(!Array.isArray(p)||p.length<3||!Array.isArray(p[0])||typeof p[0][0]!=='number')return;
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(q=>{x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);});
 const e={p,bb:[x0-pad,y0-pad,x1+pad,y1+pad]};const id=EXL.push(e)-1;
 for(let gx=Math.floor(e.bb[0]/4);gx<=Math.floor(e.bb[2]/4);gx++)for(let gy=Math.floor(e.bb[1]/4);gy<=Math.floor(e.bb[3]/4);gy++){const k=gx+','+gy;if(!EXG.has(k))EXG.set(k,[]);EXG.get(k).push(id);}}
function addAny(v,pad=.04){if(!Array.isArray(v))return;if(v.length>=3&&Array.isArray(v[0])&&typeof v[0][0]==='number'){addPoly(v,pad);return;}v.forEach(x=>{if(Array.isArray(x))addAny(x,pad);else if(x&&typeof x==='object')Object.values(x).forEach(y=>addAny(y,pad));});}
function addCircle(c,r){const p=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;p.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]);}addPoly(p,0);}
M.campuses.forEach(c=>addAny(c.outline));M.med.forEach(m=>addAny(m.outline));M.schools.forEach(s=>addAny(s.poly));
['grounds','plaza','lawn','hall','ballet','bridges','entriums'].forEach(k=>addAny(M.ehc[k]));
(M.extras||[]).forEach(e=>{if(e.bldgs&&e.kind==='urbcorp')e.bldgs.forEach(q=>addAny(q));if(e.foot&&e.foot.length>2)addAny(e.foot);if(e.yard)addAny(e.yard);});
(M.farms||[]).forEach(f=>{f.fields.forEach(q=>addAny(q));f.blds.forEach(q=>addAny(q));(f.poultry||[]).forEach(q=>addAny(q));});
(M.chains||[]).forEach(q=>{const b=M.brands[q[0]];addCircle([q[1],q[2]],Math.max(b[4],b[5])*.6+.06);});
M.clubfac.forEach(f=>['house','yard','lot','ramp'].forEach(k=>addAny(f[k])));
addAny(M.pav_grounds.outline);M.pavilions.forEach(p=>{addAny(p.yard);addAny(p.bldg);});
M.lids.forEach(l=>addAny(l.poly));['lot','office','yard'].forEach(k=>addAny(M.marina[k]));
addAny(M.port.area);addAny(M.sbx.land);addAny(M.mck.grounds);['sand','funland','hill'].forEach(k=>addAny(M.bc[k]));
M.venues.forEach(v=>addCircle(v.c,Math.max(v.rx,v.ry)+.12));
[...M.pois,...M.townpois,...(M.ehc.pois||[]),...(M.bc.pois||[])].forEach(p=>addCircle(p.p,.16));
function pip(p,x,y){let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))ins=!ins;}return ins;}
function blocked(x,y,ux,uy,hw,hd){const L=EXG.get(Math.floor(x/4)+','+Math.floor(y/4));if(!L)return false;const vx=-uy,vy=ux;
 const pts=[[x,y],[x+ux*hw+vx*hd,y+uy*hw+vy*hd],[x-ux*hw+vx*hd,y-uy*hw+vy*hd],[x+ux*hw-vx*hd,y+uy*hw-vy*hd],[x-ux*hw-vx*hd,y-uy*hw-vy*hd]];
 for(const id of L){const e=EXL[id];for(const q of pts){if(q[0]<e.bb[0]||q[0]>e.bb[2]||q[1]<e.bb[1]||q[1]>e.bb[3])continue;if(pip(e.p,q[0],q[1]))return true;}}return false;}
window.__houses=(K,u)=>{if(S.classList.contains('moving')&&hKey&&K>=300){clearTimeout(hTimer);hTimer=setTimeout(()=>window.__houses(base/upp(),upp()),180);return;}
 if(!HG){HG=document.createElementNS(NS,'g');HG.id='houses';S.insertBefore(HG,document.getElementById('overlay'));}
 if(K<300||vis.streets===false){if(hKey){HG.innerHTML='';hKey='';}return;}
 const key=[Math.round(vb.x*4),Math.round(vb.y*4),Math.round(vb.w*40)].join(',');if(key===hKey)return;hKey=key;if(!HIDX)houseIndex();
 const x0=vb.x-1,x1=vb.x+vb.w+1,y0=vb.y-1,y1=vb.y+vb.h+1;const fs=6.4*u;let out=[],n=0;const OCC=new Map();
 for(let gx=Math.floor(x0/2);gx<=Math.floor(x1/2)&&n<2600;gx++)for(let gy=Math.floor(y0/2);gy<=Math.floor(y1/2)&&n<2600;gy++){const L=HIDX.get(gx+','+gy);if(!L)continue;
  for(const ei of L){if(n>=2600)break;const e=EDG[ei],m=metaFor(e[4]);if(!m)continue;const main=CLS[e[3]]!=='local';const a=N[e[0]],b=N[e[1]];
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.35)continue;const ux=dx/len,uy=dy/len;const nx=-m[5],ny=m[4];const ang=Math.atan2(uy,ux)*180/Math.PI;
   const nm=m[0].split('@')[0],tn=m[1];const k0=kindAt((a[0]+b[0])/2,(a[1]+b[1])/2,tn,main);const [lab,bw,bd,step,set,fill,stroke]=BK[k0];
   for(let t=.16+step/2-.06;t<len-.14;t+=step){const cx=a[0]+ux*t,cy=a[1]+uy*t;if(cx<x0||cx>x1||cy<y0||cy>y1)continue;
    const along=(cx-m[2])*m[4]+(cy-m[3])*m[5];const base0=m[6]+Math.max(0,Math.round(along/.85*100/2))*2;
    for(const side of [1,-1]){const num=side===1?base0+1:base0;
     const off=set+(main?.03:0);const hx=cx+nx*side*off,hy=cy+ny*side*off;
     const r=Math.max(bw,bd)*.5;let clash=false;const gx0=Math.floor((hx-.3)/.3),gx1=Math.floor((hx+.3)/.3),gy0=Math.floor((hy-.3)/.3),gy1=Math.floor((hy+.3)/.3);
     for(let qx=gx0;qx<=gx1&&!clash;qx++)for(let qy=gy0;qy<=gy1&&!clash;qy++){const c=OCC.get(qx+','+qy);if(c)for(const o of c){if(Math.hypot(o[0]-hx,o[1]-hy)<(o[2]+r)*.92){clash=true;break;}}}
     if(!clash&&blocked(hx,hy,ux,uy,bw*.6,bd*.6))clash=true;
     if(clash)continue;const ok=Math.floor(hx/.3)+','+Math.floor(hy/.3);if(!OCC.has(ok))OCC.set(ok,[]);OCC.get(ok).push([hx,hy,r]);
     const tip=`<b>${num} ${esc(nm)}</b>${lab} · ${esc(tn)}, AB ${zipFor(tn,[hx,hy])}`;
     out.push(`<g class="hit" data-tip="${tip.replace(/"/g,'&quot;')}" transform="translate(${hx.toFixed(3)} ${hy.toFixed(3)}) rotate(${ang.toFixed(1)})"><rect x="${(-bw/2).toFixed(3)}" y="${(-bd/2).toFixed(3)}" width="${bw}" height="${bd}" rx="${k0==='indus'||k0==='office'?.01:.006}" fill="${fill}" stroke="${stroke}" stroke-width="${(.8*u).toFixed(4)}"/><text y="${(2.6*u).toFixed(4)}" text-anchor="middle" font-size="${fs.toFixed(4)}" fill="#a9a398" transform="rotate(${(-ang).toFixed(1)})">${num}</text></g>`);
     if(++n>=2600)break;}
    if(n>=2600)break;}}}
 HG.innerHTML=out.join('');};

// ---------- addresses for every custom building ----------
(function(){
const CUR={} /* Albanardia street addresses for named places were here */;

const TPOLY=Object.entries(M.borders).map(([n,rs])=>[n,rs[0]]);
const pipT=(p,x,y)=>{let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))ins=!ins;}return ins;};
const townAt=(x,y)=>{for(const [n,p] of TPOLY)if(pipT(p,x,y))return n;let best=MT.capital,bd=1e9;Object.entries(T).forEach(([n,q])=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best=n;}});return best;};
const OKC=new Set(['local','art','hwy','u','s']);
const EG=new Map();for(let i=0;i<EDG.length;i++){const e=EDG[i];const a=N[e[0]],b=N[e[1]];const k=Math.floor((a[0]+b[0])/8)+','+Math.floor((a[1]+b[1])/8);if(!EG.has(k))EG.set(k,[]);EG.get(k).push(i);}
function nearEdges(x,y){const out=[];const gx=Math.floor(x/4),gy=Math.floor(y/4);for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const L=EG.get((gx+dx)+','+(gy+dy));if(L)out.push(...L);}return out.length?out:null;}
window.__autoAddr=(x,y)=>autoAddr(x,y);function autoAddr(x,y){let best=null,bd=1e9;const LIST=nearEdges(x,y);
 for(let ii=0;ii<(LIST?LIST.length:EDG.length);ii++){const i=LIST?LIST[ii]:ii;const e=EDG[i];if(!OKC.has(CLS[e[3]]))continue;const nm=NM[e[4]];if(!nm||/ramp|terminal|access|Local road|^I-|Tunnel|Ferry/i.test(nm))continue;
  const a=N[e[0]],b=N[e[1]];if(Math.abs(a[0]-x)>6&&Math.abs(b[0]-x)>6)continue;const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));
  const qx=a[0]+dx*t,qy=a[1]+dy*t,d=Math.hypot(qx-x,qy-y);if(d<bd){bd=d;best=[i,qx,qy];}}
 if(!best||bd>6)return null;const e=EDG[best[0]],m=metaFor(e[4]);if(!m)return null;
 const along=(best[1]-m[2])*m[4]+(best[2]-m[3])*m[5];const side=((x-best[1])*(-m[5])+(y-best[2])*m[4])>=0?1:0;
 let num=m[6]+Math.max(0,Math.round(along/.85*100/2))*2+side;const town=townAt(x,y);
 return [num+' '+m[0].split('@')[0],town,zipFor(town,[x,y])];}
const places=[];const P=(n,p)=>{if(n&&p)places.push([n,p]);};
M.pois.forEach(p=>P(p.n,p.p));M.townpois.forEach(p=>P(p.n,p.p));M.ehc.pois.forEach(p=>P(p.n,p.p));(M.ehc.entriums||[]).forEach(e=>P(e.n,e.poly.reduce((a,q)=>[a[0]+q[0]/e.poly.length,a[1]+q[1]/e.poly.length],[0,0])));
M.bc.pois.forEach(p=>P(p.n,p.p));M.campuses.forEach(c=>P(c.name,c.c));M.med.forEach(m=>P(m.name,m.c));M.schools.forEach(s=>P(s.n,s.c));M.lids.forEach(l=>P(l.n,l.c));(M.extras||[]).forEach(e=>P(e.n,e.p));
Object.entries(M.air).forEach(([k,p])=>P(AN[k],p));P('Samolette Container Terminal',M.port.c);P('Hanson Bay Marina',M.marina.office_c);
const ADR=new Map();
places.forEach(([n,p])=>{if(ADR.has(n))return;let a=CUR[n]||autoAddr(p[0],p[1]);if(!a){const t=townAt(p[0],p[1]);a=['1 '+n.replace(/^The /,''),t,zipFor(t,p)];}ADR.set(n,`${a[0]}, ${a[1]} ${String(a[2]).replace(/\s*\(.*\)/,'')}`);});
window.__placeAddr=ADR;
document.querySelectorAll('#overlay .hit[data-ci]').forEach(g=>{const q=M.chains[+g.dataset.ci];const a=autoAddr(q[1],q[2]);if(!a)return;const t=g.getAttribute('data-tip');g.setAttribute('data-tip',t.replace(/^(<b>[^<]+<\/b>)/,`$1${esc(a[0]+', '+a[1]+' '+String(a[2]).replace(/\s*\(.*\)/,''))}<br>`));});
// popups
document.querySelectorAll('#overlay .hit').forEach(g=>{const t=g.getAttribute('data-tip');if(!t)return;const m=t.match(/^<b>([^<]+)<\/b>/);if(!m)return;
 const nm=m[1].replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/ \((OSP|JLG)\)$/,'');const a=ADR.get(nm);if(!a||t.includes(a))return;g.setAttribute('data-tip',t.replace(/^(<b>[^<]+<\/b>)/,`$1${esc(a)}<br>`));});
// search: places show their address, and the address itself finds the place
IDX.forEach(e=>{const a=ADR.get(e.n);if(a&&!e.sub.includes(a)){e.sub=a+' · '+e.sub;e.l=(e.n+' '+e.sub).toLowerCase();}});
places.forEach(([n,p])=>{const a=ADR.get(n);if(!a)return;const st=a.split(',')[0];if(!IDX.some(e=>e.n===st&&e.sub.startsWith(n)))IDX.push({n:st,sub:n+' · '+a.split(', ').slice(1).join(', '),x:p[0],y:p[1],k:60,l:(st+' '+n+' '+a).toLowerCase()});});
})();
window.mapRoute=(a,b)=>{const f=IDX.find(e=>e.n===a),t=IDX.find(e=>e.n===b);sel.from=f;sel.to=t;document.getElementById('dfrom').value=a;document.getElementById('dto').value=b;show(true);run();return !!last;};
})();
})();

// ---------- place pages (cities, counties, state) ----------
(function(){const ST=M.stats||{towns:{},counties:{}};const el=document.getElementById('place');const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const fmt=n=>n==null?'—':Math.round(n).toLocaleString('en-US');
 const pipP=(p,x,y)=>{let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))ins=!ins;}return ins;};
 const inTown=(n,p)=>{const r=M.borders[n];if(!r)return Math.hypot(p[0]-M.towns[n][0],p[1]-M.towns[n][1])<4;return pipP(r[0],p[0],p[1]);};
 const TZIP=window.__TZIP||{};
 const countyOf=n=>(ST.towns[n]||{}).county;
 function townLists(n){const L={colleges:[],schools:{hs:0,ms:0,es:0,k12:0,prep:0},places:[],clubs:[],chains:0,parks:[],hoods:[]};
  M.campuses.forEach(c=>{if(inTown(n,c.c))L.colleges.push(c.name);});
  M.schools.forEach(s=>{if(inTown(n,s.c))L.schools[s.t]=(L.schools[s.t]||0)+1;});
  [...M.pois,...M.townpois].forEach(p=>{if(inTown(n,p.p)&&p.t!=='park')L.places.push(p.n);});
  (M.extras||[]).forEach(e=>{if(!inTown(n,e.p))return;if(e.kind==='park')L.parks.push(e.n);else if(e.kind!=='label'&&e.kind!=='bldg')L.places.push(e.n);});
  [...M.pois,...M.townpois].forEach(p=>{if(inTown(n,p.p)&&p.t==='park')L.parks.push(p.n);});
  Object.entries(M.clubs).forEach(([id,p])=>{if(inTown(n,p)||(n==='Whilliker'&&id==='CYC'))L.clubs.push(window.__CLUB&&window.__CLUB[id]?window.__CLUB[id][0]:id);});
  (M.chains||[]).forEach(q=>{if(q[4]===n)L.chains++;});
  if(n==='Silverbrooks')L.hoods=Object.keys(M.hoods).filter(h=>!['Belmont','Thompson Flats','Saint-Luc','Harborview'].includes(h));
  if(n==='Marisfield')L.hoods=['Belmont','Thompson Flats','Saint-Luc','Harborview'];
  (M.nbhd||[]).forEach(([h,t])=>{if(t===n)L.hoods.push(h);});
  return L;}
 const list=(t,a,max=12)=>a.length?`<h3>${t}</h3><ul>${a.slice(0,max).map(x=>`<li>${esc(x)}</li>`).join('')}${a.length>max?`<li>…and ${a.length-max} more</li>`:''}</ul>`:'';
 const LL=p=>{const q=MT.proj;if(!q)return'—';const lo=(p[0]-q.a)/q.K,la=(2*Math.atan(Math.exp((q.c-p[1])/q.K*Math.PI/180))-Math.PI/2)*180/Math.PI;return Math.abs(la).toFixed(2)+'°'+(la<0?'S':'N')+', '+Math.abs(lo).toFixed(2)+'°'+(lo<0?'W':'E');};
 function town(n){const s=ST.towns[n]||{};const L=townLists(n);const dens=s.pop&&s.area&&s.pop/s.area<25000?s.pop/s.area:null;
  const sc=L.schools,nsch=sc.hs+sc.ms+sc.es+(sc.k12||0)+(sc.prep||0);const c=M.towns[n];
  return `<h2>${esc(n)}</h2><div class="sub">${esc(s.kind||'Town')}${s.county?' · '+esc(s.county)+(MT.unit==null?' Department':MT.unit):''}${TZIP[n]?' · ZIP '+esc(String(TZIP[n]).replace(/\s*\(.*\)/,'')):''}</div>
  <div class="grid"><div class="st"><b>${fmt(s.pop)}</b><span>Population${s.rank?` · #${s.rank} in country`:''}</span></div>
  <div class="st"><b>${dens?fmt(dens):'—'}</b><span>People per km²</span></div>
  <div class="st"><b>${s.area&&dens?s.area+' km²':'—'}</b><span>Land area</span></div>
  <div class="st"><b style="font-size:14px">${LL(c)}</b><span>Coordinates</span></div></div>
  ${s.cmp?`<div class="cmp"><b>Real-world comparison:</b> ${esc(s.cmp)}</div>`:''}
  ${nsch?`<h3>Schools</h3><div>${sc.hs} high · ${sc.ms} middle · ${sc.es} elementary${sc.k12?` · ${sc.k12} K-12`:''}${sc.prep?` · ${sc.prep} private`:''}</div>`:''}
  ${list('Colleges',L.colleges)}${list('Neighborhoods',L.hoods,20)}${list('Places',L.places)}${list('Parks',L.parks,8)}${list('Sailing clubs',L.clubs)}
  ${L.chains?`<h3>Chain stores</h3><div>${L.chains} locations</div>`:''}
  ${s.area&&!dens?`<div class="note">Only the town center is drawn on the map so far, so land area and density aren't shown.</div>`:''}
  <div class="note"><a data-go="${c[0]},${c[1]}">Zoom to ${esc(n)}</a> · Population figures aren't set yet unless shown.</div>`;}
 function county(n){const s=ST.counties[n]||{};const towns=Object.keys(ST.towns).filter(t=>ST.towns[t].county===n).sort((a,b)=>ST.towns[b].pop-ST.towns[a].pop);
  return `<h2>${esc(n)} Department</h2><div class="sub">${s.seat?'Capital: '+esc(s.seat):'No capital set yet'}</div>
  <div class="grid"><div class="st"><b>${fmt(s.pop)}</b><span>Population${s.rank?` · #${s.rank} of ${Object.keys(M.counties).length}`:''}</span></div>
  <div class="st"><b>${s.area?fmt(s.pop/s.area):'—'}</b><span>People per km²</span></div>
  <div class="st"><b>${s.area?fmt(s.area)+' km²':'—'}</b><span>Land area</span></div>
  <div class="st"><b>${s.pop?Math.round(s.pop/ST.state.pop*100)+'%':'—'}</b><span>Share of country</span></div></div>
  ${s.cmp?`<div class="cmp"><b>Real-world comparison:</b> ${esc(s.cmp)}</div>`:''}
  ${towns.length?`<h3>Cities and towns</h3><ul>${towns.map(t=>`<li><a data-place="town|${esc(t)}">${esc(t)}</a> · ${fmt(ST.towns[t].pop)}</li>`).join('')}</ul>`:''}
  <div class="note">Population figures aren't set yet unless shown.</div>`;}
 function state(){const s=ST.state;const cs=Object.keys(ST.counties).sort((a,b)=>ST.counties[b].pop-ST.counties[a].pop);
  return `<h2>${esc(MT.name)}</h2><div class="sub">${esc(MT.official)} · capital ${esc(MT.capital)}</div>
  <div class="grid"><div class="st"><b>${fmt(s.pop)}</b><span>Population</span></div>
  <div class="st"><b>${s.pop?fmt(s.pop/s.area):'—'}</b><span>People per km²</span></div>
  <div class="st"><b>${fmt(s.area)} km²</b><span>Land area</span></div>
  ${Object.keys(M.counties).length?`<div class="st"><b>${Object.keys(M.counties).length}</b><span>${MT.divisions||'Departments'}</span></div>`:''}</div>
  ${s.cmp?`<div class="cmp"><b>Real-world comparison:</b> ${esc(s.cmp)}</div>`:''}
  ${cs.length?`<h3>${MT.divisions||'Departments'}</h3><ul>${cs.map(c=>`<li><a data-place="county|${esc(c)}">${esc(c)}</a> · ${fmt(ST.counties[c].pop)}</li>`).join('')}</ul>`:''}
  <div class="note">Population figures aren't set yet unless shown.</div>`;}
 const clubCard=id=>{const C=window.__CLUB[id]||[id,''];const I=window.__CLUBINFO;const w=I.info.WEB[id]||'';const p=(window.M||M).clubs[id];const ad=(typeof caddrTxt==='function'?caddrTxt(id):'');
 return `<div class="clubcard"><img class="cb" src="${window.__BURGEE(id)}" alt="${esc(C[0])} burgee"><div class="kick">${esc(I.kind(id))}</div><h2>${esc(C[0])}</h2>${ad?`<p>${esc(ad)}</p>`:''}<div class="cbtns"><a class="cbtn" href="${window.SITE_BASE||'../'}${I.dir(id)}/">Website${w?` · ${esc(w)}`:''}</a>${p?`<button class="cbtn o" data-go="${p[0]},${p[1]}">Show on map</button>`:''}</div></div>`;};
window.__openPlace=(t,n)=>{if(matchMedia('(max-width:640px), (max-height:500px)').matches){const pn=document.getElementById('panel');if(pn)pn.open=false;const d=document.getElementById('dir');if(d&&d.style.display!=='none'&&d.classList)d.classList.remove('on');}document.body.classList.add('placeon');el.innerHTML=`<button class="x" aria-label="Close">✕</button>`+(t==='club'?clubCard(n):t==='town'?town(n):t==='county'?county(n):state());el.classList.add('on');el.scrollTop=0;};
 el.addEventListener('click',e=>{if(e.target.closest('.x')){el.classList.remove('on');document.body.classList.remove('placeon');return;}const a=e.target.closest('[data-place]');if(a){const [t,n]=a.dataset.place.split('|');window.__openPlace(t,n);return;}
  const g=e.target.closest('[data-go]');if(g){const [x,y]=g.dataset.go.split(',').map(Number);window.mapGoto(x,y,n2k(g));}});
 const n2k=()=>14;
 const pn0=document.getElementById('panel');if(pn0)pn0.addEventListener('toggle',()=>{if(pn0.open&&matchMedia('(max-width:640px), (max-height:500px)').matches){el.classList.remove('on');document.body.classList.remove('placeon');}});
 const tt=document.getElementById('title');if(tt){tt.style.cursor='pointer';tt.title=(matchMedia('(hover: none)').matches?'Tap':'Click')+' for state page';tt.querySelector('b,h1,strong,div')&&0;tt.addEventListener('click',e=>{if(e.target.closest('input,button,ul,#res'))return;window.__openPlace('state');});}
})();

// ---------- Map / Satellite ----------
{const bs=document.getElementById('mStd'),bt=document.getElementById('mSat');
 const SM=document.getElementById('map');const setMode=sat=>{SM.classList.toggle('sat',sat);if(sat)SM.querySelectorAll('image.sati').forEach(im=>{if(!im.getAttribute('href'))im.setAttribute('href',im.dataset.src);});
  bs.classList.toggle('on',!sat);bt.classList.toggle('on',sat);bs.setAttribute('aria-checked',String(!sat));bt.setAttribute('aria-checked',String(sat));try{localStorage.setItem('ab-mode',sat?'sat':'map')}catch(_){}};
 bs.onclick=()=>setMode(false);bt.onclick=()=>setMode(true);window.setMapMode=setMode;
 try{if(localStorage.getItem('ab-mode')==='sat')setMode(true)}catch(_){}}

// ---------- click a line to highlight it ----------
{const SM=document.getElementById('map');let curL=null;
 const setL=id=>{curL=id;SM.classList.toggle('lhl',!!id);SM.querySelectorAll('[data-line].lsel').forEach(e=>e.classList.remove('lsel'));if(id)SM.querySelectorAll('[data-line="'+CSS.escape(id)+'"]').forEach(e=>e.classList.add('lsel'));};
 window.highlightLine=setL;
 SM.addEventListener('click',e=>{if(window.__mapMoved&&window.__mapMoved())return;const l=e.target.closest('[data-line]');if(l){setL(curL===l.dataset.line?null:l.dataset.line);return;}if(!e.target.closest('.hit'))setL(null);});}

// ---------- minimizable directions sheet ----------
{const D=document.getElementById('dir'),B=document.getElementById('dmin'),SU=document.getElementById('dsum'),O=document.getElementById('dout');
 const sum=()=>{const big=O.querySelector('.big'),ch=O.querySelector('.tchips'),to=document.getElementById('dto').value;
  SU.innerHTML=(ch?ch.outerHTML:'')+(big?`<b>${big.textContent}</b>`:'<b>Directions</b>')+(to?`<span style="color:var(--ui-sub)">to ${to.replace(/</g,'&lt;')}</span>`:'');};
 const set=m=>{D.classList.toggle('min',m);B.setAttribute('aria-expanded',String(!m));B.setAttribute('aria-label',m?'Expand directions':'Minimize directions');if(m)sum();};
 B.onclick=()=>set(!D.classList.contains('min'));SU.onclick=()=>set(false);
 let y0=null;D.addEventListener('touchstart',e=>{if(e.target.closest('input,ul,#dout'))return;y0=e.touches[0].clientY;},{passive:true});
 D.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(dy>40)set(true);else if(dy<-40)set(false);},{passive:true});}

// ---------- EN / LI language switch (Arreguay) ----------
// LI shows every word on the map in Lishian, using M.names_li (built from tools/lishian_ui.json).
// Phrases are swapped longest first, whole words only; EN puts the original text back.
(function(){
 if(!MT.lang){document.title=MT.name+' Map';return;} // no second language yet
 const LI=M.names_li||{};const KEYS=Object.keys(LI).sort((a,b)=>b.length-a.length);
 const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const RX=KEYS.length?new RegExp('(?<![\\p{L}\\d])('+KEYS.map(reEsc).join('|')+')(?![\\p{L}\\d])','gu'):null;
 const UPPER=Object.fromEntries(KEYS.map(k=>[k.toUpperCase(),LI[k].toUpperCase()]));
 const RXU=KEYS.length?new RegExp('(?<![\\p{L}\\d])('+Object.keys(UPPER).map(reEsc).join('|')+')(?![\\p{L}\\d])','gu'):null;
 const tr=t=>RX?t.replace(RX,m=>LI[m]).replace(RXU,m=>UPPER[m]):t;
const UK='<svg viewBox="15 0 30 30" aria-hidden="true"><clipPath id="ukt"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#ukt)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>';
 const LS='<svg viewBox="0 0 3 3" aria-hidden="true"><rect width="1" height="3" fill="#F2B705"/><rect x="1" width="1" height="3" fill="#fff"/><rect x="2" width="1" height="3" fill="#D21F2B"/></svg>';
 const st=document.createElement('style');st.textContent=`
#langsw{position:fixed;z-index:30;display:flex;gap:2px;padding:4px;border-radius:999px}
#langsw button{display:flex;align-items:center;gap:6px;border:0;background:none;padding:4px 10px 4px 4px;border-radius:999px;font:600 13px/1 var(--font,inherit);color:inherit;cursor:pointer}
#langsw button.on{background:#0a84ff;color:#fff}
#langsw button:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}
#langsw .fl{width:22px;height:22px;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.18)}
#langsw .fl svg{width:100%;height:100%;display:block}`;document.head.appendChild(st);
 const box=document.createElement('div');box.className='card';box.id='langsw';box.setAttribute('role','radiogroup');box.setAttribute('aria-label','Map language');
 box.innerHTML=`<button type="button" data-l="en" role="radio"><span class="fl">${UK}</span>EN</button><button type="button" data-l="li" role="radio"><span class="fl">${LS}</span>${MT.lang}</button>`;
 document.body.appendChild(box);
 const place=()=>{const pn=document.getElementById('panel'),tt=document.getElementById('title');const pr=pn&&pn.getBoundingClientRect();
  if(innerWidth>640&&pr&&pr.top<120){box.style.top=(pr.top)+'px';box.style.right=(innerWidth-pr.left+10)+'px';}
  else{const tr=tt?tt.getBoundingClientRect():{bottom:12};box.style.top=(tr.bottom+10)+'px';box.style.right='12px';}};
 addEventListener('resize',place);
 const ATTRS=['placeholder','aria-label','title','data-tip'];
 const origT=new WeakMap(),origA=new WeakMap();let cur='en',busy=false;
 function liNode(n){if(n.nodeType===3){const o=origT.has(n)?origT.get(n):n.nodeValue;const t=tr(o);if(t!==n.nodeValue){origT.set(n,o);n.nodeValue=t;}return;}
  if(n.nodeType!==1||n.id==='langsw')return;
  const a=origA.get(n)||{};let ch=false;for(const k of ATTRS){if(!n.hasAttribute(k))continue;const o=k in a?a[k]:n.getAttribute(k);const t=tr(o);if(t!==n.getAttribute(k)){a[k]=o;ch=true;n.setAttribute(k,t);}}if(ch)origA.set(n,a);
  for(const c of n.childNodes)liNode(c);}
 function enNode(n){if(n.nodeType===3){if(origT.has(n)){n.nodeValue=origT.get(n);origT.delete(n);}return;}
  if(n.nodeType!==1)return;const a=origA.get(n);if(a){for(const k in a)n.setAttribute(k,a[k]);origA.delete(n);}for(const c of n.childNodes)enNode(c);}
 let obs=null;
 function set(l,save){busy=true;if(l==='li')liNode(document.body);else enNode(document.body);if(obs)obs.takeRecords();busy=false;cur=l;
  box.querySelectorAll('button').forEach(b=>{const on=b.dataset.l===l;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);});
  document.documentElement.lang=l==='li'?'x-lishian':'en';document.title=l==='li'?tr('Map of '+MT.name):MT.name+' Map';if(save)try{localStorage.setItem(MT.key+'-lang',l);}catch(_){}
  if(window.__labelsRun)setTimeout(window.__labelsRun,60);}
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)set(b.dataset.l,true);});
 // cards, search results and other parts the app rebuilds: translate them as they appear
 obs=new MutationObserver(ms=>{if(cur!=='li'||busy)return;busy=true;for(const m of ms){if(m.type==='characterData'){if(!origT.has(m.target)||tr(origT.get(m.target))!==m.target.nodeValue){origT.delete(m.target);liNode(m.target);}}else m.addedNodes.forEach(liNode);}obs.takeRecords();busy=false;});
 obs.observe(document.body,{childList:true,subtree:true,characterData:true});
 let saved='en';try{saved=localStorage.getItem(MT.key+'-lang')||'en';}catch(_){}
 set('en');if(saved==='li')set('li');setTimeout(place,50);place();
})();

// ---------- light / dark and "show the whole country" buttons ----------
(function(){
 const z=document.getElementById('zoom'),R=document.documentElement,mq=matchMedia('(prefers-color-scheme: dark)');
 const mk=(id,label,html)=>{const b=document.createElement('button');b.id=id;b.type='button';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=html;z.appendChild(b);return b;};
 const h=mk('zhome','Show all of '+MT.name,'⌂'),t=mk('ztheme','Light or dark','◐');
 h.onclick=()=>window.__home&&window.__home();
 let m='auto';try{m=localStorage.getItem(MT.key+'-theme')||'auto';}catch(_){}
 const set=()=>{R.dataset.theme=m==='auto'?(mq.matches?'dark':'light'):m;};
 t.onclick=()=>{m=R.dataset.theme==='dark'?'light':'dark';set();try{localStorage.setItem(MT.key+'-theme',m);}catch(_){}};
 mq.addEventListener('change',set);set();
 document.querySelector('#title b').textContent=MT.name;document.querySelector('#title span').textContent=MT.official;
 document.getElementById('map').setAttribute('aria-label','Map of '+MT.name);
})();
