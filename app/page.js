'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import s from './page.module.css';

/* ── helpers ─────────────────────────────────────────────────────── */
const catEmoji  = c => ({ Produce:'🥬', Coffee:'☕', Clothing:'👗', Food:'🌶️', Garden:'🌿' }[c] ?? '🛍️');
const catBg     = c => ({ Produce:'#e8f5ed', Coffee:'#fdf4e7', Clothing:'#e6f1fb', Food:'#faece7', Garden:'#f0faf0' }[c] ?? '#f3f0fb');
const fmtDist   = m => m == null ? '–' : m < 1000 ? `${Math.round(m)} m` : `${(m/1000).toFixed(1)} km`;
const fmtPrice  = p => `€${Number(p).toFixed(2)}`;

/* ── icons ───────────────────────────────────────────────────────── */
const Svg = ({ children, size=16, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {children}
  </svg>
);
const SearchIco  = () => <Svg size={15}><circle cx="11" cy="11" r="6"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Svg>;
const MapIco     = () => <Svg size={16}><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></Svg>;
const TagIco     = () => <Svg size={16}><path d="M7 7h.01M7 3h5l8.5 8.5a2 2 0 010 2.83L16 19.83a2 2 0 01-2.83 0L4.67 12H3V7a4 4 0 014-4z"/></Svg>;
const StoreIco   = () => <Svg size={16}><path d="M3 9l1-5h16l1 5"/><path d="M3 9h18v11a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M9 21V9"/><path d="M15 21V9"/></Svg>;
const ChatIco    = () => <Svg size={16}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></Svg>;
const UsersIco   = () => <Svg size={16}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></Svg>;
const HeartIco   = () => <Svg size={16}><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></Svg>;
const SettingsIco= () => <Svg size={16}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></Svg>;
const PlusIco    = () => <Svg size={14}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Svg>;
const FilterIco  = () => <Svg size={14}><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></Svg>;
const BellIco    = () => <Svg size={17}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></Svg>;
const SendIco    = () => <Svg size={15}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></Svg>;
const CheckIco   = () => <Svg size={11}><polyline points="20 6 9 17 4 12"/></Svg>;
const CartIco    = () => <Svg size={12}><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></Svg>;
const MsgIco     = () => <Svg size={12}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></Svg>;
const WalkIco    = () => <Svg size={11}><circle cx="12" cy="4" r="2"/><path d="M9 12l1-4 3 2 2-2 1 4"/><path d="M9 20l1-4h4l1 4"/></Svg>;

/* ── Map decoration ──────────────────────────────────────────────── */
const PIN_COLORS = ['#1a6b3a','#b05a10','#2e6fb8','#c44820','#2a6b2a'];
const PIN_POS    = [{left:'17%',top:'43%'},{left:'46%',top:'35%'},{left:'71%',top:'60%'},{left:'31%',top:'67%'},{left:'55%',top:'80%'}];
function MapPreview({ shops }) {
  return (
    <div className={s.mapPreview}>
      <div className={s.mapRoadH} style={{top:'42%'}}/>
      <div className={s.mapRoadH} style={{top:'70%'}}/>
      <div className={s.mapRoadV} style={{left:'28%'}}/>
      <div className={s.mapRoadV} style={{left:'60%'}}/>
      {[[2,4,24,34],[29,4,29,34],[61,4,36,34],[2,46,24,21],[29,46,29,21],[61,46,36,21],[2,72,96,25]].map(([l,t,w,h],i)=>(
        <div key={i} className={s.mapBlock} style={{left:`${l}%`,top:`${t}%`,width:`${w}%`,height:`${h}%`}}/>
      ))}
      {shops.slice(0,5).map((sh,i)=>(
        <div key={sh.id||i} className={s.mapPin} style={PIN_POS[i]}>
          <div className={s.pinBody} style={{background:PIN_COLORS[i]}}>
            <span>{catEmoji(sh.category)}</span>
          </div>
          {i<2 && <div className={s.mapLabel} style={{left:16,top:-6}}>{sh.name}</div>}
        </div>
      ))}
      <div className={s.youDot} style={{left:'50%',top:'52%'}}/>
      <div className={s.mapLabel} style={{left:'50%',top:'58%',transform:'translateX(-50%)',color:'#378add',fontWeight:600}}>You</div>
      <div className={s.mapOverlay}>
        <span className={s.mapPill}>5 km radius</span>
        <span className={s.mapPill}>+ Add shop</span>
      </div>
    </div>
  );
}

/* ── Nearby tab ──────────────────────────────────────────────────── */
function NearbyTab({ shops, products, loadingShops }) {
  return (
    <div>
      <div className={s.statGrid}>
        <div className={s.statCard}><div className={s.statLabel}>Shops nearby</div><div className={s.statVal}>{shops.length||'–'}</div><div className={s.statSubUp}>Within 5 km</div></div>
        <div className={s.statCard}><div className={s.statLabel}>Open now</div><div className={s.statVal}>{shops.filter(sh=>sh.hours).length||'–'}</div><div className={s.statSub}>Mon 09:00–18:00</div></div>
        <div className={s.statCard}><div className={s.statLabel}>Active listings</div><div className={s.statVal}>{products.length||'–'}</div><div className={s.statSubUp}>Live from Supabase</div></div>
        <div className={s.statCard}><div className={s.statLabel}>GPS radius</div><div className={s.statVal}>5 km</div><div className={s.statSub}>Helsinki centre</div></div>
      </div>
      <MapPreview shops={shops}/>
      <div className={s.secHead}>
        <span className={s.secTitle}>Shops near you</span>
        <span className={s.secCount}>{shops.length} within 5 km</span>
        <span className={s.secLink}>See all →</span>
      </div>
      {loadingShops ? <div className={s.loading}>Finding nearby shops…</div> : (
        <div className={s.shopList}>
          {shops.slice(0,4).map(sh=>(
            <div key={sh.id} className={s.shopRow}>
              <div className={s.shopIcon} style={{background:catBg(sh.category)}}>{catEmoji(sh.category)}</div>
              <div className={s.shopInfo}>
                <div className={s.shopName}>{sh.name}</div>
                <div className={s.shopMeta}>{sh.category}{sh.address?` · ${sh.address}`:''}</div>
              </div>
              <span className={s.openPill} style={sh.hours?{}:{background:'#fff8e1',color:'#b05a10'}}>{sh.hours?'Open':'Closed'}</span>
              <span className={s.shopDistBadge}><WalkIco/> {fmtDist(sh.distance_m)}</span>
              {sh.rating && <span className={s.shopRating}>★ {Number(sh.rating).toFixed(1)}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Listings tab ────────────────────────────────────────────────── */
const CATS = ['all','Produce','Coffee','Clothing','Food','Garden'];
function ListingsTab({ products, loading, search, onChat }) {
  const [cat, setCat] = useState('all');
  const [saved, setSaved] = useState({});
  const filtered = products.filter(p=>
    (cat==='all' || p.category===cat) &&
    (!search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <div>
      <div className={s.filterRow}>
        {CATS.map(c=>(
          <button key={c} className={`${s.chip}${cat===c?' '+s.chipOn:''}`} onClick={()=>setCat(c)}>
            {c==='all'?'All':c}
            {c==='all' && <span className={s.chipCount}>{products.length}</span>}
          </button>
        ))}
        <div className={s.filterRight}>
          <select className={s.sortSel}><option>Nearest first</option><option>Price: low–high</option><option>Newest</option></select>
        </div>
      </div>
      {loading ? <div className={s.loading}>Loading listings…</div> : filtered.length===0 ? (
        <div className={s.emptyState}>{search?`No results for "${search}"`:'No listings found'}</div>
      ) : (
        <div className={s.prodGrid}>
          {filtered.map(p=>(
            <div key={p.id} className={s.prodCard}>
              <div className={s.prodImg} style={{background:catBg(p.category)}}>{catEmoji(p.category)}</div>
              <div className={s.prodBody}>
                <div className={s.prodCat}>{p.category}</div>
                <div className={s.prodName}>{p.title}</div>
                <div className={s.prodShop}>{p.condition||'Available'}</div>
                <div className={s.prodFooter}>
                  <span className={s.prodPrice}>{fmtPrice(p.price)}</span>
                  <span className={s.prodDist}><WalkIco/> {fmtDist(p.distance_m)}</span>
                </div>
                <div className={s.prodActions}>
                  <button className={`${s.pa} ${s.paPrimary}`} onClick={onChat}><MsgIco/> Message</button>
                  <button className={s.pa} onClick={()=>setSaved(v=>({...v,[p.id]:!v[p.id]}))} style={saved[p.id]?{color:'#c44820'}:{}}>
                    <HeartIco/>
                  </button>
                  <button className={s.pa}><CartIco/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Shops tab ───────────────────────────────────────────────────── */
function ShopsTab({ shops, loading }) {
  return (
    <div>
      <div className={s.filterRow}>
        <button className={`${s.chip} ${s.chipOn}`}>All shops</button>
        {['Produce','Coffee','Clothing','Food','Garden'].map(c=><button key={c} className={s.chip}>{c}</button>)}
        <div className={s.filterRight}><select className={s.sortSel}><option>Nearest first</option><option>Highest rated</option></select></div>
      </div>
      {loading ? <div className={s.loading}>Loading shops…</div> : shops.length===0 ? <div className={s.emptyState}>No shops found</div> : (
        <div className={s.shopList}>
          {shops.map(sh=>(
            <div key={sh.id} className={s.shopRow}>
              <div className={s.shopIcon} style={{background:catBg(sh.category)}}>{catEmoji(sh.category)}</div>
              <div className={s.shopInfo}>
                <div className={s.shopName}>{sh.name}</div>
                <div className={s.shopMeta}>{sh.category}{sh.address?` · ${sh.address}`:''}{sh.hours?` · ${sh.hours}`:''}</div>
              </div>
              <span className={s.openPill} style={sh.hours?{}:{background:'#fff8e1',color:'#b05a10'}}>{sh.hours?'Open':'–'}</span>
              <span className={s.shopDistBadge}>{fmtDist(sh.distance_m)}</span>
              {sh.rating && <span className={s.shopRating}>★ {Number(sh.rating).toFixed(1)}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Chat tab ────────────────────────────────────────────────────── */
const SEED = [
  {id:'ff',name:'Farm Fresh Helsinki',ini:'FF',bg:'#e8f5ed',col:'#1a6b3a',prev:'We have kohlrabi today!',time:'09:14',unread:true,
    msgs:[{me:false,txt:'We have fresh kohlrabi today! Only 10 left 🥬'},{me:true,txt:'Can I reserve 2 bundles?'},{me:false,txt:'Of course! Pickup before 5pm 👍'}]},
  {id:'kc',name:'Kahvi Co.',ini:'KC',bg:'#fdf4e7',col:'#b05a10',prev:'Your order is ready',time:'Yesterday',unread:false,msgs:[{me:false,txt:'Your cold brew order is ready for pickup ☕'}]},
  {id:'rt',name:'Retro Threads',ini:'RT',bg:'#faece7',col:'#c44820',prev:'Price drop on the dress!',time:'Mon',unread:false,msgs:[{me:false,txt:'We lowered the price on the linen dress you liked!'}]},
];
function ChatTab() {
  const [active, setActive] = useState('ff');
  const [extras, setExtras] = useState({});
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const convo = SEED.find(c=>c.id===active);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}); },[extras,active]);
  const send = () => {
    if (!text.trim()) return;
    setExtras(p=>({...p,[active]:[...(p[active]||[]),text.trim()]}));
    setText('');
  };
  return (
    <div className={s.chatLayout}>
      <div className={s.chatSidebar}>
        <div className={s.chatSbHead}>Messages</div>
        <div className={s.chatListInner}>
          {SEED.map(c=>(
            <div key={c.id} className={`${s.chatItem}${active===c.id?' '+s.chatItemActive:''}`} onClick={()=>setActive(c.id)}>
              <div className={s.cAv} style={{background:c.bg,color:c.col}}>{c.ini}</div>
              <div className={s.cInfo}><div className={s.cName}>{c.name}</div><div className={s.cPrev}>{c.prev}</div></div>
              <div className={s.cMeta}><span className={s.cTime}>{c.time}</span>{c.unread&&<div className={s.cDot}/>}</div>
            </div>
          ))}
        </div>
      </div>
      <div className={s.chatMain}>
        <div className={s.chatMainHead}>
          <div className={s.cAv} style={{background:convo.bg,color:convo.col,width:32,height:32,fontSize:11}}>{convo.ini}</div>
          <span style={{fontSize:13,fontWeight:500,marginLeft:2}}>{convo.name}</span>
          <div className={s.onlineDot} style={{marginLeft:8}}/>
          <span style={{fontSize:11,color:'var(--ink3)',marginLeft:4}}>Online</span>
        </div>
        <div className={s.chatMsgs}>
          {convo.msgs.map((m,i)=>(
            <div key={i} className={`${s.msgRow}${m.me?' '+s.msgRowMe:''}`}>
              <div className={s.msgAv} style={m.me?{background:'#e6f1fb',color:'#1a5fa8'}:{background:convo.bg,color:convo.col}}>{m.me?'Me':convo.ini}</div>
              <div className={`${s.bubble}${m.me?' '+s.bubbleMe:''}`}>{m.txt}</div>
            </div>
          ))}
          {(extras[active]||[]).map((m,i)=>(
            <div key={`e${i}`} className={`${s.msgRow} ${s.msgRowMe}`}>
              <div className={s.msgAv} style={{background:'#e6f1fb',color:'#1a5fa8'}}>Me</div>
              <div className={`${s.bubble} ${s.bubbleMe}`}>{m}</div>
            </div>
          ))}
          <div ref={bottomRef}/>
        </div>
        <div className={s.chatInputRow}>
          <input placeholder="Type a message…" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()}/>
          <button className={s.sendBtn} onClick={send} aria-label="Send"><SendIco style={{stroke:'#f5f5f2'}}/></button>
        </div>
      </div>
    </div>
  );
}

/* ── Groups tab ──────────────────────────────────────────────────── */
function GroupsTab({ groups, loading }) {
  const [joined, setJoined] = useState({});
  const [counts, setCounts] = useState({});
  const toggle = async g => {
    const was = joined[g.id];
    setJoined(p=>({...p,[g.id]:!was}));
    const newCount = (counts[g.id]??g.member_count) + (was?-1:1);
    setCounts(p=>({...p,[g.id]:newCount}));
    await supabase.from('community_groups').update({member_count:newCount}).eq('id',g.id);
  };
  return (
    <div>
      <div className={s.filterRow}>
        <button className={`${s.chip} ${s.chipOn}`}>All groups</button>
        {['Food','Clothing','Garden','Coffee'].map(c=><button key={c} className={s.chip}>{c}</button>)}
      </div>
      {loading ? <div className={s.loading}>Loading groups…</div> : groups.length===0 ? <div className={s.emptyState}>No groups yet</div> : (
        <div className={s.groupGrid}>
          {groups.map(g=>{
            const isJoined=joined[g.id];
            const mc=counts[g.id]??g.member_count;
            return (
              <div key={g.id} className={s.groupCard}>
                <div className={s.gcHead}>
                  <div className={s.gcIcon} style={{background:catBg(g.category)}}>{catEmoji(g.category)}</div>
                  <div><div className={s.gcTitle}>{g.name}</div><div className={s.gcMembers}>👥 {mc?.toLocaleString()} members</div></div>
                  <button className={`${s.gcJoin}${isJoined?' '+s.gcJoinIn:''}`} onClick={()=>toggle(g)}>
                    {isJoined?<><CheckIco/> Joined</>:'Join'}
                  </button>
                </div>
                {g.description && <div className={s.gcDesc}>{g.description}</div>}
                <div className={s.gcTags}>
                  <span className={s.gcTag}>{g.category}</span>
                  {isJoined && <span className={s.gcTag} style={{background:'#e8f5ed',color:'#1a6b3a',borderColor:'#a8d5b8'}}>Member</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── App ─────────────────────────────────────────────────────────── */
const TABS = [
  {id:'nearby',  label:'Nearby map',      Icon:MapIco},
  {id:'listings',label:'Listings',        Icon:TagIco},
  {id:'shops',   label:'Shops',           Icon:StoreIco},
  {id:'chat',    label:'Messages',        Icon:ChatIco,  badge:2},
  {id:'groups',  label:'Community',       Icon:UsersIco},
];
const TITLE = {nearby:'Nearby map',listings:'Listings',shops:'Shops',chat:'Messages',groups:'Community groups'};

export default function Home() {
  const [tab, setTab] = useState('nearby');
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState({shops:true,products:true,groups:true});
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const pos = {lat:60.187, lng:24.952};

  useEffect(()=>{
    supabase.rpc('nearby_shops',{user_lat:pos.lat,user_lng:pos.lng,radius_km:5,result_limit:20})
      .then(({data,error:e})=>{ if(e)setError(e.message); else setShops(data||[]); setLoading(p=>({...p,shops:false})); });
    supabase.from('products').select('id,title,description,price,images,category,condition,available,location_lat,location_lng').eq('available',true).limit(30)
      .then(({data,error:e})=>{ if(e)setError(e.message); else setProducts(data||[]); setLoading(p=>({...p,products:false})); });
    supabase.from('community_groups').select('id,name,description,category,member_count').order('member_count',{ascending:false})
      .then(({data,error:e})=>{ if(e)setError(e.message); else setGroups(data||[]); setLoading(p=>({...p,groups:false})); });
  },[]);

  return (
    <div className={s.outer}>
      <div className={s.shell}>
        {/* Sidebar */}
        <aside className={s.sidebar}>
          <div className={s.sbLogo}>
            <div className={s.sbLogoText}>marki<span>ta</span></div>
            <div className={s.sbLoc}><div className={s.sbLocDot}/> Helsinki · GPS active</div>
          </div>
          <nav className={s.sbNav}>
            <div className={s.sbSectionLabel}>Discover</div>
            {TABS.slice(0,3).map(t=>(
              <button key={t.id} className={`${s.sbItem}${tab===t.id?' '+s.active:''}`} onClick={()=>setTab(t.id)}>
                <t.Icon/> {t.label} {t.badge&&<span className={s.sbBadge}>{t.badge}</span>}
              </button>
            ))}
            <div className={s.sbSectionLabel}>Community</div>
            {TABS.slice(3).map(t=>(
              <button key={t.id} className={`${s.sbItem}${tab===t.id?' '+s.active:''}`} onClick={()=>setTab(t.id)}>
                <t.Icon/> {t.label} {t.badge&&<span className={s.sbBadge}>{t.badge}</span>}
              </button>
            ))}
            <div className={s.sbDivider}/>
            <button className={s.sbItem}><HeartIco/> Saved items</button>
            <button className={s.sbItem}><SettingsIco/> Settings</button>
          </nav>
          <div className={s.sbBottom}>
            <div className={s.sbUser}>
              <div className={s.sbAvatar}>OK</div>
              <div><div className={s.sbUserName}>Osku K.</div><div className={s.sbUserRole}>Helsinki · Buyer</div></div>
            </div>
          </div>
        </aside>

        {/* Topbar */}
        <header className={s.topbar}>
          <span className={s.tbTitle}>{TITLE[tab]}</span>
          <div className={s.tbSearch}>
            <SearchIco/>
            <input placeholder="Search products, shops, vendors…" value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <div className={s.tbActions}>
            <button className={s.tbBtn}><FilterIco/> Filter</button>
            <button className={s.tbBtnAccent}><PlusIco/> Sell</button>
            <div className={s.notifBtn}><BellIco/><div className={s.notifDot}/></div>
          </div>
        </header>

        {/* Content */}
        <main className={s.content}>
          {error && <div className={s.errorBanner}>⚠ {error}</div>}
          {tab==='nearby'  && <NearbyTab shops={shops} products={products} loadingShops={loading.shops}/>}
          {tab==='listings'&& <ListingsTab products={products} loading={loading.products} search={search} onChat={()=>setTab('chat')}/>}
          {tab==='shops'   && <ShopsTab shops={shops} loading={loading.shops}/>}
          {tab==='chat'    && <ChatTab/>}
          {tab==='groups'  && <GroupsTab groups={groups} loading={loading.groups}/>}
        </main>
      </div>
    </div>
  );
}
