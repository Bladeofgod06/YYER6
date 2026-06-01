
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, AlertTriangle, BadgeDollarSign, Ban, Bell, BookOpen, CheckCircle2,
  ChevronRight, ClipboardList, Crown, Database, Eye, FileText, Film, Gamepad2,
  Gauge, Gift, Home, ImageIcon, LayoutDashboard, Lock, LogOut, Megaphone, Moon,
  Palette, Radio, Save, Search, Settings, Shield, ShieldCheck, ShoppingCart,
  Sparkles, Star, Ticket, Trophy, Upload, UserCog, UserPlus, Users, Video,
  Wallet, XCircle, Zap
} from "lucide-react";
import "./style.css";

const defaultAdmins = [
  { username: "Founder", password: "123456", discordId: "founder", role: "Founder", status: "Aktif", note: "İlk kurucu hesabı" },
];

const roles = [
  { name: "Support", level: 10 },
  { name: "Moderator", level: 30 },
  { name: "Head Admin", level: 70 },
  { name: "Founder", level: 100 },
];

const nav = [
  ["Ana Sayfa", Home], ["Birlik Board", Shield], ["Top Bağışçı", Trophy], ["Yayıncılarımız", Video],
  ["Video Upload", Upload], ["Oyun İçi Bilgilendirme", BookOpen], ["Kurallar", ClipboardList],
  ["Yönetim Kadrosu", UserCog], ["Formlar", FileText], ["Sistem Durumu", Gauge],
  ["Karakter Oyunu", Gamepad2], ["Karakterler", Users], ["Donate Market", ShoppingCart],
  ["Tema Ayarları", Palette]
];

const ruleSeed = [
  ["ADK / Ailevi Değerlere Küfür", "3 Gün WL", "Ağır"],
  ["DDK / Dini Değerlere Küfür", "PERMA", "Perma"],
  ["MDK / Milli Değerlere Küfür", "PERMA", "Perma"],
  ["RDM", "1 Gün WL", "Ağır"],
  ["VDM", "1 Gün WL", "Ağır"],
  ["Combatlog", "2 Gün WL + Envanter Silinir", "Ağır"],
  ["Bug Abuse", "3 Gün WL", "Ağır"],
  ["Hile / 3. Parti Yazılım", "PERMA", "Perma"],
  ["Fail RP", "4x Uyarı", "Orta"],
  ["Fear RP", "4x Uyarı", "Orta"],
  ["Meta Gaming", "2 Gün WL", "Ağır"],
  ["Power Gaming", "1 Gün WL", "Ağır"],
  ["Copbait", "3x Uyarı", "Orta"],
  ["Yetkiliye Saygısızlık", "1 Gün WL", "Ağır"],
  ["Rol Baltalama", "1 Gün WL", "Ağır"],
  ["Sunucuya Küfür", "PERMA", "Perma"],
].map(([name, penalty, level], id) => ({ id: id + 1, name, penalty, level }));

const birlikSeed = [
  { name: "Kuzey Blok", leader: "Baran", area: "Karaköy", members: 18, power: 94, status: "Aktif" },
  { name: "Metro Line", leader: "Ege", area: "Kadıköy", members: 16, power: 86, status: "Aktif" },
  { name: "Sahil Crew", leader: "Miraç", area: "Beşiktaş", members: 12, power: 78, status: "Aktif" },
  { name: "Kule Ekibi", leader: "Atlas", area: "Maslak", members: 22, power: 91, status: "Aktif" },
];

const donorsSeed = [
  { name: "Raven", amount: "₺7.500", tier: "Diamond", month: "Mayıs" },
  { name: "Atlas", amount: "₺4.200", tier: "Gold", month: "Mayıs" },
  { name: "Nova", amount: "₺2.850", tier: "Silver", month: "Mayıs" },
];

const streamSeed = [
  { name: "YER6 Arda", platform: "Twitch", viewers: 418, tag: "Founder Yayını" },
  { name: "SokakRP", platform: "Kick", viewers: 210, tag: "Legal Rol" },
  { name: "KaranlıkHat", platform: "YouTube", viewers: 156, tag: "Operasyon" },
];

const marketSeed = [
  { name: "VIP Silver", price: "₺199", stock: "Sınırsız", desc: "Özel rol etiketi, destek önceliği." },
  { name: "VIP Gold", price: "₺349", stock: "Sınırsız", desc: "Araç slotu, market indirimi." },
  { name: "VIP Diamond", price: "₺599", stock: "Sınırlı", desc: "Özel araç, özel animasyon, premium destek." },
  { name: "Araç Paketi", price: "₺249", stock: "25", desc: "Donate uyumlu özel araç paketi." },
  { name: "İşletme Paketi", price: "₺799", stock: "5", desc: "Roleplay işletme başlangıç paketi." },
  { name: "Telefon Numarası", price: "₺99", stock: "50", desc: "Özel numara seçme hakkı." },
];

const charSeed = [
  { name: "Aras Demir", job: "Mekanik", rep: 82, cash: "₺145.000", risk: "Orta" },
  { name: "Rüzgar Veli", job: "Avukat", rep: 74, cash: "₺92.000", risk: "Düşük" },
  { name: "Mira Kaan", job: "Galeri Sahibi", rep: 89, cash: "₺321.000", risk: "Yüksek" },
];

function uid(prefix) { return `${prefix}-${Math.floor(Math.random() * 90000 + 10000)}`; }
function now() { return new Date().toLocaleString("tr-TR"); }

async function sendDiscordLog(title, description) {
  try {
    await fetch("/api/discord-webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "YER6 Panel Log", embeds: [{ title, description, color: 15158332, timestamp: new Date().toISOString() }] })
    });
  } catch {}
}

function Btn({ children, onClick, variant="primary", disabled=false, className="" }) {
  return <button disabled={disabled} onClick={onClick} className={`btn ${variant==="ghost"?"ghost":""} ${variant==="dark"?"dark":""} ${className}`}>{children}</button>
}
function Card({children,className=""}) { return <div className={`card ${className}`}>{children}</div> }
function Field({value,onChange,placeholder,type="text",disabled=false}) { return <input disabled={disabled} type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="field" /> }
function TextArea({value,onChange,placeholder,disabled=false}) { return <textarea disabled={disabled} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="textarea" /> }
function Badge({children,tone="red"}) { return <span className={`badge ${tone}`}>{children}</span> }
function Logo({full=false}) { return <img className={full?"logoFull":"logoMark"} src={full?"/images/yer6-logo-full.png":"/images/yer6-logo-mark.png"} alt="YER6" /> }
function Title({eyebrow,title,text}) { return <div className="title"><span>{eyebrow}</span><h2>{title}</h2>{text&&<p>{text}</p>}</div> }
function Stat({icon:Icon,label,value}) { return <Card className="stat"><Icon/><div><span>{label}</span><b>{value}</b></div></Card> }
function Row({children}) { return <div className="row">{children}</div> }

function Site({openAdmin}) {
  const [page,setPage] = useState("Ana Sayfa");
  const [hero,setHero] = useState(1);
  const [ruleSearch,setRuleSearch] = useState("");
  const [theme,setTheme] = useState({ glow:true, compact:false, particles:true });
  const [playerForm,setPlayerForm] = useState({ username:"", discordId:"", password:"", steamUrl:"" });
  const [form,setForm] = useState({ name:"", discord:"", type:"Yetkili Başvurusu", message:"" });
  const [game,setGame] = useState({ score:0, text:"Karakter zarını at." });

  useEffect(()=>{const t=setInterval(()=>setHero(v=>v>=8?1:v+1),4500);return()=>clearInterval(t)},[]);
  const rules = ruleSeed.filter(r=>r.name.toLowerCase().includes(ruleSearch.toLowerCase()));

  const submitForm = () => {
    if (!form.name || !form.discord || !form.message) return alert("Form alanlarını doldur.");
    sendDiscordLog("Yeni Form", `${form.type}\n${form.name} - ${form.discord}\n${form.message}`);
    alert("Form gönderildi. Webhook ayarlıysa Discord'a düşer.");
    setForm({ name:"", discord:"", type:"Yetkili Başvurusu", message:"" });
  };

  const submitPlayer = () => {
    if (!playerForm.username || !playerForm.discordId || !playerForm.password) return alert("Oyuncu kayıt alanlarını doldur.");
    localStorage.setItem("yer6_last_player_register", JSON.stringify({...playerForm, createdAt: now()}));
    sendDiscordLog("Yeni Oyuncu Kaydı", `${playerForm.username} / ${playerForm.discordId}`);
    alert("Oyuncu kayıt talebi alındı. Admin panelde görünecek demo kayıt oluşturuldu.");
    setPlayerForm({ username:"", discordId:"", password:"", steamUrl:"" });
  };

  const roll = () => {
    const v = Math.ceil(Math.random()*100);
    setGame({score:v,text:v>80?"Efsane karakter potansiyeli.":v>50?"Dengeli karakter başlangıcı.":"Zorlu başlangıç, güçlü hikaye fırsatı."});
  };

  return <div className={`site ${theme.compact?"compact":""} ${theme.particles?"particles":""}`}>
    <aside className="rail">
      <Logo />
      {nav.map(([n,Icon])=><button key={n} onClick={()=>setPage(n)} className={page===n?"active":""} title={n}><Icon size={19}/></button>)}
    </aside>
    <header className="topbar">
      <div className="brand"><Logo/><div><b>YER6</b><span>RED ULTIMATE PORTAL</span></div></div>
      <nav>{nav.slice(0,8).map(([n])=><button key={n} onClick={()=>setPage(n)} className={page===n?"active":""}>{n}</button>)}</nav>
      <Btn onClick={openAdmin}><Lock size={16}/> Admin Giriş</Btn>
    </header>

    {page==="Ana Sayfa" && <>
      <section className="hero" style={{backgroundImage:`linear-gradient(90deg,#030304 0%,rgba(3,3,4,.76) 44%,rgba(3,3,4,.95)),url('/images/hero-red-${hero}.jpg')`}}>
        <div className="scanlines"/><div className="floating one"/><div className="floating two"/>
        <div className="heroInner">
          <div className="heroText">
            <Badge>YER6 / RED ULTIMATE EDITION</Badge>
            <Logo full/>
            <h1>KIRMIZI <em>PREMIUM</em> ROLEPLAY PORTALI</h1>
            <p>Birlik board, top bağışçı, yayıncılar, video upload, oyun içi bilgi, formlar, sistem durumu, karakter oyunu, donate market ve gelişmiş admin panel tek sistemde.</p>
            <div className="actions"><Btn onClick={()=>setPage("Formlar")}><UserPlus size={18}/> Oyuncu Kayıt</Btn><Btn variant="ghost" onClick={()=>setPage("Donate Market")}><ShoppingCart size={18}/> Donate Market</Btn></div>
          </div>
          <Card className="live">
            <div className="liveHead"><span/><div><h3>YER6 LIVE CENTER</h3><p>Discord webhook hazır</p></div></div>
            {[["Aktif Oyuncu","328"],["Queue","12"],["Uptime","99.9%"],["Admin Panel","Full"],["Tema","Animated Red"]].map(([a,b])=><div className="line" key={a}><span>{a}</span><b>{b}</b></div>)}
            <Btn className="full">Discord'a Katıl</Btn>
          </Card>
        </div>
      </section>
      <section className="stats">
        <Stat icon={Users} label="Oyuncu" value="12.480"/>
        <Stat icon={Shield} label="Birlik" value="28"/>
        <Stat icon={Wallet} label="Donate" value="₺42K"/>
        <Stat icon={Gauge} label="Sistem" value="Online"/>
      </section>
      <section className="content">
        <Title eyebrow="FULL MODÜL" title="Her şeyi olan YER6 portal" text="Kırmızı premium tema, animasyonlu arka plan, dolu içerik ve yönetim paneli."/>
        <div className="featureGrid">{nav.slice(1).map(([n,Icon])=><Card className="feature" key={n} onClick={()=>setPage(n)}><Icon/><h3>{n}</h3><p>{n} modülü admin panelle uyumlu demo sistem olarak hazırlandı.</p><ChevronRight/></Card>)}</div>
      </section>
    </>}

    {page==="Birlik Board" && <section className="page"><Title eyebrow="BİRLİK BOARD" title="Birlik Güç Sıralaması"/><div className="grid3">{birlikSeed.map(g=><Card className="unit" key={g.name}><Shield/><h3>{g.name}</h3><p>Lider: <b>{g.leader}</b></p><p>Bölge: <b>{g.area}</b></p><div className="bar"><i style={{width:`${g.power}%`}}/></div><div className="between"><span>{g.members} üye</span><Badge>{g.power} güç</Badge></div></Card>)}</div></section>}
    {page==="Top Bağışçı" && <section className="page"><Title eyebrow="BAĞIŞÇILAR" title="Top Bağışçı Listesi"/><div className="rankList">{donorsSeed.map((d,i)=><Card className="rank" key={d.name}><b>#{i+1}</b><Trophy/><div><h3>{d.name}</h3><p>{d.tier} / {d.month}</p></div><strong>{d.amount}</strong></Card>)}</div></section>}
    {page==="Yayıncılarımız" && <section className="page"><Title eyebrow="YAYIN" title="YER6 Yayıncıları"/><div className="grid3">{streamSeed.map(s=><Card className="unit" key={s.name}><Video/><h3>{s.name}</h3><p>{s.platform}</p><Badge>{s.viewers} izleyici</Badge><small>{s.tag}</small></Card>)}</div></section>}
    {page==="Video Upload" && <section className="page"><Title eyebrow="UPLOAD" title="Video Upload Merkezi"/><Card className="upload"><Upload size={58}/><h3>Kanıt / klip / tanıtım videosu yükle</h3><p>Demo arayüz. Gerçek dosya depolama için backend bağlanabilir.</p><Btn><Upload size={16}/> Dosya Seç</Btn></Card></section>}
    {page==="Oyun İçi Bilgilendirme" && <section className="page"><Title eyebrow="REHBER" title="Oyun İçi Bilgilendirme"/><div className="grid4">{["F1 Menü","Telsiz","Ekonomi","Meslekler","Polis Rolleri","İllegal Roller","Mahkeme","Destek"].map(x=><Card className="info" key={x}><BookOpen/><h3>{x}</h3><p>YER6 içinde {x.toLowerCase()} sistemi için kısa bilgilendirme.</p></Card>)}</div></section>}
    {page==="Kurallar" && <section className="page"><Title eyebrow="KURALLAR" title="Ceza Listesi"/><div className="search"><Search size={18}/><input value={ruleSearch} onChange={e=>setRuleSearch(e.target.value)} placeholder="Kural ara..."/></div><Card className="table">{rules.map(r=><div className="tableRow" key={r.id}><span>{r.id}</span><b>{r.name}</b><Badge tone={r.level==="Perma"?"dark":"red"}>{r.penalty}</Badge></div>)}</Card></section>}
    {page==="Yönetim Kadrosu" && <section className="page"><Title eyebrow="YÖNETİM" title="Yönetim Kadrosu"/><div className="grid3">{defaultAdmins.concat([{username:"Mert",role:"Head Admin",discordId:"222",status:"Aktif"}]).map(a=><Card className="unit" key={a.discordId}><Crown/><h3>{a.username}</h3><p>{a.role}</p><Badge>{a.status}</Badge></Card>)}</div></section>}
    {page==="Formlar" && <section className="page"><Title eyebrow="FORMLAR" title="Oyuncu Kayıt ve Başvuru"/><div className="grid2"><Card className="form"><h2>Oyuncu Kayıt</h2><Field value={playerForm.username} onChange={v=>setPlayerForm({...playerForm,username:v})} placeholder="Kullanıcı adı"/><Field value={playerForm.discordId} onChange={v=>setPlayerForm({...playerForm,discordId:v})} placeholder="Discord ID"/><Field type="password" value={playerForm.password} onChange={v=>setPlayerForm({...playerForm,password:v})} placeholder="Şifre"/><Field value={playerForm.steamUrl} onChange={v=>setPlayerForm({...playerForm,steamUrl:v})} placeholder="Steam linki"/><Btn onClick={submitPlayer}><UserPlus size={16}/> Kayıt Gönder</Btn></Card><Card className="form"><h2>Başvuru / Talep</h2><Field value={form.name} onChange={v=>setForm({...form,name:v})} placeholder="Ad / Nick"/><Field value={form.discord} onChange={v=>setForm({...form,discord:v})} placeholder="Discord ID"/><select className="field" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>Yetkili Başvurusu</option><option>Whitelist</option><option>Ban İtiraz</option><option>Oyuncu Şikayet</option><option>Donate Destek</option></select><TextArea value={form.message} onChange={v=>setForm({...form,message:v})} placeholder="Açıklama"/><Btn onClick={submitForm}><Save size={16}/> Gönder</Btn></Card></div></section>}
    {page==="Sistem Durumu" && <section className="page"><Title eyebrow="STATUS" title="Sistem Durumu"/><div className="stats clean"><Stat icon={Activity} label="API" value="Online"/><Stat icon={Database} label="Database" value="Ready"/><Stat icon={Radio} label="Discord" value="Webhook"/><Stat icon={Zap} label="Ping" value="24ms"/></div></section>}
    {page==="Karakter Oyunu" && <section className="page"><Title eyebrow="OYUN" title="Karakter Zar Oyunu"/><Card className="game"><Gamepad2 size={70}/><h3>{game.score||"?"}</h3><p>{game.text}</p><Btn onClick={roll}>Zar At</Btn></Card></section>}
    {page==="Karakterler" && <section className="page"><Title eyebrow="KARAKTERLER" title="Öne Çıkan Karakterler"/><div className="grid3">{charSeed.map(c=><Card className="unit" key={c.name}><Users/><h3>{c.name}</h3><p>{c.job}</p><div className="bar"><i style={{width:`${c.rep}%`}}/></div><div className="between"><span>{c.cash}</span><Badge>{c.risk}</Badge></div></Card>)}</div></section>}
    {page==="Donate Market" && <section className="page"><Title eyebrow="MARKET" title="Donate Market"/><div className="market">{marketSeed.map(m=><Card className="marketCard" key={m.name}><Gift/><h3>{m.name}</h3><strong>{m.price}</strong><p>{m.desc}</p><Badge>Stok: {m.stock}</Badge><Btn><ShoppingCart size={16}/> Satın Al</Btn></Card>)}</div></section>}
    {page==="Tema Ayarları" && <section className="page"><Title eyebrow="TEMA" title="Tema Ayarları"/><Card className="theme"><button onClick={()=>setTheme({...theme,glow:!theme.glow})}><Sparkles/> Neon Parlaklık: {theme.glow?"Açık":"Kapalı"}</button><button onClick={()=>setTheme({...theme,compact:!theme.compact})}><LayoutDashboard/> Kompakt Mod: {theme.compact?"Açık":"Kapalı"}</button><button onClick={()=>setTheme({...theme,particles:!theme.particles})}><Moon/> Animasyon: {theme.particles?"Açık":"Kapalı"}</button></Card></section>}
  </div>
}

function AdminPanel({close}) {
  const [admins,setAdmins] = useState(()=>JSON.parse(localStorage.getItem("yer6_admins")||"null")||defaultAdmins);
  const [login,setLogin] = useState({discordId:"",password:""});
  const [me,setMe] = useState(null);
  const [tab,setTab] = useState("Dashboard");
  const [logs,setLogs] = useState(["Panel hazırlandı.", "Admin şifre sistemi aktif.", "Oyuncu kayıt sistemi eklendi."]);
  const [players,setPlayers] = useState([{username:"Raven",discordId:"111222333",status:"Aktif",steamUrl:"https://steamcommunity.com/id/raven",donate:"Gold"}]);
  const [pending,setPending] = useState([]);
  const [tickets,setTickets] = useState([{id:"TCK-1021",title:"RDM Şikayet",discordId:"111222333",status:"Açık",priority:"Yüksek"}]);
  const [bans,setBans] = useState([]);
  const [forms,setForms] = useState([{id:"FRM-2201",type:"Yetkili Başvurusu",name:"Atlas",discord:"444555",status:"Bekliyor"}]);
  const [videos,setVideos] = useState([{id:"VID-401",name:"Operasyon klibi",owner:"SokakRP",status:"Onay bekliyor"}]);
  const [newAdmin,setNewAdmin] = useState({username:"",discordId:"",password:"",role:"Support"});
  const [newPlayer,setNewPlayer] = useState({username:"",discordId:"",steamUrl:"",donate:"Yok"});
  const [banForm,setBanForm] = useState({discordId:"",reason:"",duration:"PERMA"});
  const [webhookText,setWebhookText] = useState("YER6 admin panel test mesajı");

  useEffect(()=>{localStorage.setItem("yer6_admins", JSON.stringify(admins))},[admins]);
  useEffect(()=>{
    const last = localStorage.getItem("yer6_last_player_register");
    if(last) {
      const p = JSON.parse(last);
      if(!pending.some(x=>x.discordId===p.discordId) && !players.some(x=>x.discordId===p.discordId)) {
        setPending([{...p,status:"Bekliyor"},...pending]);
      }
    }
  },[]);

  const addLog = (x)=>setLogs(p=>[`${now()} - ${x}`,...p]);
  const doLogin = () => {
    const found = admins.find(a=>a.discordId===login.discordId && a.password===login.password);
    if(!found) return alert("Admin girişi hatalı.");
    setMe(found); addLog(`${found.username} giriş yaptı`);
  };
  const addAdmin = () => {
    if(!newAdmin.username || !newAdmin.discordId || !newAdmin.password) return alert("Admin alanlarını doldur.");
    if(admins.some(a=>a.discordId===newAdmin.discordId)) return alert("Bu Discord ID zaten admin.");
    setAdmins([{...newAdmin,status:"Aktif",note:"Panelden eklendi"},...admins]);
    addLog(`Admin eklendi: ${newAdmin.username}`);
    setNewAdmin({username:"",discordId:"",password:"",role:"Support"});
  };
  const addPlayer = () => {
    if(!newPlayer.username || !newPlayer.discordId) return alert("Oyuncu alanlarını doldur.");
    setPlayers([{...newPlayer,status:"Aktif"},...players]);
    addLog(`Oyuncu eklendi: ${newPlayer.username}`);
    setNewPlayer({username:"",discordId:"",steamUrl:"",donate:"Yok"});
  };
  const approvePlayer = (id) => {
    const p = pending.find(x=>x.discordId===id); if(!p) return;
    setPlayers([{...p,status:"Aktif"},...players]); setPending(pending.filter(x=>x.discordId!==id));
    addLog(`Oyuncu onaylandı: ${p.username}`);
  };
  const banPlayer = () => {
    if(!banForm.discordId || !banForm.reason) return alert("Ban alanlarını doldur.");
    setBans([{id:uid("BAN"),...banForm,status:"Aktif",by:me.username,createdAt:now()},...bans]);
    addLog(`Ban atıldı: ${banForm.discordId}`);
    setBanForm({discordId:"",reason:"",duration:"PERMA"});
  };
  const webhookTest = () => { sendDiscordLog("YER6 Webhook Test", webhookText); addLog("Discord webhook test gönderildi."); };

  if(!me) return <div className="adminLogin"><Card className="loginCard"><Logo full/><h1>Admin Giriş</h1><p>İlk giriş: Discord ID <b>founder</b> / Şifre <b>123456</b>. Sonra panelden istediğin adminlere şifre ver.</p><Field value={login.discordId} onChange={v=>setLogin({...login,discordId:v})} placeholder="Discord ID"/><Field type="password" value={login.password} onChange={v=>setLogin({...login,password:v})} placeholder="Admin şifresi"/><Btn onClick={doLogin} className="full"><Lock size={16}/> Giriş Yap</Btn><Btn variant="ghost" onClick={close} className="full"><Home size={16}/> Siteye Dön</Btn></Card></div>

  const tabs = ["Dashboard","Admin Şifreleri","Oyuncular","Oyuncu Kayıtları","Formlar","Destekler","Donate","Videolar","Kurallar","Ban Sistemi","Discord","Tema","Loglar"];

  return <div className="admin">
    <aside><Logo/><h2>YER6 Admin</h2><p>{me.username} • {me.role}</p>{tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={tab===t?"active":""}>{t}</button>)}<Btn variant="ghost" onClick={close}><LogOut size={16}/> Siteye Dön</Btn></aside>
    <main><header><div><h1>{tab}</h1><p>Gelişmiş kırmızı admin kontrol paneli</p></div><Btn onClick={()=>addLog("Bildirim kontrol edildi")}><Bell size={16}/> Bildirim</Btn></header>
      {tab==="Dashboard" && <><div className="stats clean"><Stat icon={Users} label="Oyuncu" value={players.length}/><Stat icon={UserPlus} label="Kayıt" value={pending.length}/><Stat icon={Ticket} label="Destek" value={tickets.length}/><Stat icon={Ban} label="Ban" value={bans.length}/></div><div className="grid2"><Card className="form"><h2>Founder Notu</h2><p className="muted">YER6 yönetim paneli; admin şifreleri, oyuncu kayıtları, form, destek, donate, video, ban ve Discord loglarını tek ekranda toplar.</p></Card><Card className="form"><h2>Hızlı İşlemler</h2><div className="quick"><Btn onClick={()=>setTab("Admin Şifreleri")}>Admin Ekle</Btn><Btn onClick={()=>setTab("Oyuncu Kayıtları")}>Kayıtlar</Btn><Btn onClick={()=>setTab("Discord")}>Webhook</Btn></div></Card></div></>}
      {tab==="Admin Şifreleri" && <Card className="form"><h2>Admin Ekle / Şifre Ver</h2><div className="grid4"><Field value={newAdmin.username} onChange={v=>setNewAdmin({...newAdmin,username:v})} placeholder="Admin adı"/><Field value={newAdmin.discordId} onChange={v=>setNewAdmin({...newAdmin,discordId:v})} placeholder="Discord ID"/><Field value={newAdmin.password} onChange={v=>setNewAdmin({...newAdmin,password:v})} placeholder="Şifre"/><select className="field" value={newAdmin.role} onChange={e=>setNewAdmin({...newAdmin,role:e.target.value})}>{roles.map(r=><option key={r.name}>{r.name}</option>)}</select></div><Btn onClick={addAdmin}><UserPlus size={16}/> Admin Oluştur</Btn><div className="list">{admins.map(a=><Row key={a.discordId}><div><b>{a.username}</b><p>{a.discordId} • {a.role}</p><small>Şifre: {a.password}</small></div><Badge>{a.status}</Badge></Row>)}</div></Card>}
      {tab==="Oyuncular" && <Card className="form"><h2>Oyuncu Yönetimi</h2><div className="grid4"><Field value={newPlayer.username} onChange={v=>setNewPlayer({...newPlayer,username:v})} placeholder="Oyuncu adı"/><Field value={newPlayer.discordId} onChange={v=>setNewPlayer({...newPlayer,discordId:v})} placeholder="Discord ID"/><Field value={newPlayer.steamUrl} onChange={v=>setNewPlayer({...newPlayer,steamUrl:v})} placeholder="Steam linki"/><Field value={newPlayer.donate} onChange={v=>setNewPlayer({...newPlayer,donate:v})} placeholder="Donate"/></div><Btn onClick={addPlayer}>Oyuncu Ekle</Btn><div className="list">{players.map(p=><Row key={p.discordId}><div><b>{p.username}</b><p>{p.discordId}</p><small>{p.steamUrl}</small></div><Badge>{p.status}</Badge></Row>)}</div></Card>}
      {tab==="Oyuncu Kayıtları" && <Card className="form"><h2>Bekleyen Oyuncu Kayıtları</h2>{pending.length===0&&<p className="muted">Bekleyen kayıt yok.</p>}<div className="list">{pending.map(p=><Row key={p.discordId}><div><b>{p.username}</b><p>{p.discordId}</p><small>{p.steamUrl}</small></div><div className="actions"><Btn onClick={()=>approvePlayer(p.discordId)}><CheckCircle2 size={16}/> Onayla</Btn><Btn variant="ghost" onClick={()=>setPending(pending.filter(x=>x.discordId!==p.discordId))}><XCircle size={16}/> Reddet</Btn></div></Row>)}</div></Card>}
      {tab==="Formlar" && <Card className="form"><h2>Form Yönetimi</h2>{forms.map(f=><Row key={f.id}><div><b>{f.type}</b><p>{f.name} • {f.discord}</p></div><Badge>{f.status}</Badge></Row>)}</Card>}
      {tab==="Destekler" && <Card className="form"><h2>Destek Talepleri</h2>{tickets.map(t=><Row key={t.id}><div><b>{t.title}</b><p>{t.discordId} • {t.priority}</p></div><Badge>{t.status}</Badge></Row>)}</Card>}
      {tab==="Donate" && <Card className="form"><h2>Donate Yönetimi</h2>{marketSeed.map(m=><Row key={m.name}><div><b>{m.name}</b><p>{m.price} • Stok {m.stock}</p></div><Btn variant="ghost">Düzenle</Btn></Row>)}</Card>}
      {tab==="Videolar" && <Card className="form"><h2>Video Onayları</h2>{videos.map(v=><Row key={v.id}><div><b>{v.name}</b><p>{v.owner}</p></div><Badge>{v.status}</Badge></Row>)}</Card>}
      {tab==="Kurallar" && <Card className="table">{ruleSeed.map(r=><div className="tableRow" key={r.id}><span>{r.id}</span><b>{r.name}</b><Badge>{r.penalty}</Badge></div>)}</Card>}
      {tab==="Ban Sistemi" && <Card className="form"><h2>Ban Paneli</h2><div className="grid3"><Field value={banForm.discordId} onChange={v=>setBanForm({...banForm,discordId:v})} placeholder="Discord ID"/><Field value={banForm.reason} onChange={v=>setBanForm({...banForm,reason:v})} placeholder="Sebep"/><select className="field" value={banForm.duration} onChange={e=>setBanForm({...banForm,duration:e.target.value})}><option>PERMA</option><option>1 Gün</option><option>7 Gün</option><option>30 Gün</option></select></div><Btn onClick={banPlayer}><Ban size={16}/> Ban At</Btn><div className="list">{bans.map(b=><Row key={b.id}><div><b>{b.discordId}</b><p>{b.reason} • {b.duration}</p></div><Badge tone="dark">{b.status}</Badge></Row>)}</div></Card>}
      {tab==="Discord" && <Card className="form"><h2>Discord Bağlantısı</h2><p className="muted">Vercel Environment Variables içine DISCORD_WEBHOOK_URL eklenirse panelden Discord kanalına log gider.</p><Field value={webhookText} onChange={setWebhookText} placeholder="Test mesajı"/><Btn onClick={webhookTest}><Radio size={16}/> Webhook Test</Btn></Card>}
      {tab==="Tema" && <Card className="theme"><button><Palette/> Kırmızı Ultimate tema aktif</button><button><Sparkles/> Animasyonlu arka plan aktif</button><button><Settings/> Admin panel full mod aktif</button></Card>}
      {tab==="Loglar" && <Card className="form"><h2>Loglar</h2><div className="list">{logs.map((l,i)=><Row key={i}><span>{l}</span></Row>)}</div></Card>}
    </main>
  </div>
}

function App() {
  const [admin,setAdmin] = useState(false);
  return admin ? <AdminPanel close={()=>setAdmin(false)}/> : <Site openAdmin={()=>setAdmin(true)}/>;
}

createRoot(document.getElementById("root")).render(<App/>);
