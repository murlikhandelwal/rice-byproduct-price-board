import { useState, useEffect } from "react";

const COMMODITIES_DEFAULT = ["Rice Bran", "Husk", "Nakki", "Bhusi"];
const COMMODITY_COLORS = { "Rice Bran":"#f59e0b","Husk":"#a3e635","Nakki":"#38bdf8","Bhusi":"#c084fc" };
const getCColor = c => COMMODITY_COLORS[c] || "#94a3b8";

const SEED_USERS = [
  { id:"u1",name:"Kamal Solvent Plant",username:"kamal",password:"kamal123",type:"trader",
    phone:"9876543210",gst:"22AAAAA0000A1Z5",loadAddr:"Industrial Area, Rajnandgaon",
    unloadAddr:"Kamal Plant, MIDC Rajnandgaon",orderValidity:3,registeredAt:Date.now()-86400000*10 },
  { id:"u2",name:"Jayshree Solvent",username:"jayshree",password:"jay123",type:"trader",
    phone:"9876543211",gst:"22BBBBB0000B1Z5",loadAddr:"",
    unloadAddr:"Jayshree Plant, Rajnandgaon",orderValidity:2,registeredAt:Date.now()-86400000*8 },
  { id:"u3",name:"Abis Exports",username:"abis",password:"abis123",type:"trader",
    phone:"9876543212",gst:"22CCCCC0000C1Z5",loadAddr:"",
    unloadAddr:"Abis Warehouse, NH30",orderValidity:5,registeredAt:Date.now()-86400000*6 },
  { id:"u4",name:"Suresh Rice Mill",username:"suresh",password:"suresh123",type:"trader",
    phone:"9876543213",gst:"22DDDDD0000D1Z5",loadAddr:"Suresh Mill, Village Borsi",
    unloadAddr:"",orderValidity:1,registeredAt:Date.now()-86400000*5 },
  { id:"u5",name:"Ramesh Traders",username:"ramesh",password:"ramesh123",type:"trader",
    phone:"9876543214",gst:"22EEEEE0000E1Z5",loadAddr:"Ramesh Godown, Station Road",
    unloadAddr:"",orderValidity:2,registeredAt:Date.now()-86400000*3 },
  { id:"b1",name:"Vijay Dalal",username:"vijay",password:"vijay123",type:"broker",
    phone:"9876500001",gst:"",loadAddr:"",unloadAddr:"",orderValidity:1,registeredAt:Date.now()-86400000*7 },
  { id:"b2",name:"Rakesh Commission Agent",username:"rakesh",password:"rakesh123",type:"broker",
    phone:"9876500002",gst:"",loadAddr:"",unloadAddr:"",orderValidity:1,registeredAt:Date.now()-86400000*4 },
  { id:"adm",name:"Admin",username:"admin",password:"admin123",type:"admin",
    phone:"",gst:"",loadAddr:"",unloadAddr:"",orderValidity:1,registeredAt:Date.now() },
];

const SEED_QUOTES = [
  { id:"q1",userId:"u1",userName:"Kamal Solvent Plant",side:"buy",commodity:"Rice Bran",
    price:2150,qty:200,note:"Ex-mill pickup preferred",validity:3,status:"open",time:Date.now()-3600000 },
  { id:"q2",userId:"u2",userName:"Jayshree Solvent",side:"buy",commodity:"Rice Bran",
    price:2180,qty:150,note:"",validity:2,status:"open",time:Date.now()-2400000 },
  { id:"q3",userId:"u3",userName:"Abis Exports",side:"buy",commodity:"Rice Bran",
    price:2200,qty:500,note:"Min 50 qtl lot",validity:5,status:"open",time:Date.now()-1200000 },
  { id:"q4",userId:"u4",userName:"Suresh Rice Mill",side:"sell",commodity:"Husk",
    price:180,qty:300,note:"Available immediately",validity:1,status:"open",time:Date.now()-900000 },
  { id:"q5",userId:"u5",userName:"Ramesh Traders",side:"buy",commodity:"Husk",
    price:165,qty:100,note:"Need weekly supply",validity:2,status:"open",time:Date.now()-600000 },
];

function uid() { return Math.random().toString(36).slice(2,9); }
function timeAgo(ts) {
  const d=Math.floor((Date.now()-ts)/1000);
  if(d<60) return `${d}s ago`;
  if(d<3600) return `${Math.floor(d/60)}m ago`;
  if(d<86400) return `${Math.floor(d/3600)}h ago`;
  return `${Math.floor(d/86400)}d ago`;
}
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
}

const INP = { background:"#070d18",border:"1px solid #1e3a5f",color:"#e2e8f0",
  borderRadius:8,padding:"10px 14px",fontSize:14,width:"100%",
  fontFamily:"'Outfit',sans-serif",outline:"none",boxSizing:"border-box" };
const LBL = { color:"#475569",fontSize:11,letterSpacing:1,display:"block",marginBottom:6,fontWeight:700 };
const MODAL = { position:"fixed",inset:0,background:"#000c",zIndex:200,
  display:"flex",alignItems:"center",justifyContent:"center",padding:20 };
const MBOX = { background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:18,
  padding:28,width:"100%",maxWidth:520,maxHeight:"90vh",overflowY:"auto" };

function Btn({ children,onClick,v="primary",sm,style={} }) {
  const vs = {
    primary:{background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#0f0a00"},
    blue:{background:"linear-gradient(135deg,#1d4ed8,#1e40af)",color:"#e2e8f0"},
    green:{background:"linear-gradient(135deg,#16a34a,#15803d)",color:"#fff"},
    red:{background:"linear-gradient(135deg,#dc2626,#b91c1c)",color:"#fff"},
    ghost:{background:"transparent",border:"1px solid #1e293b",color:"#475569"},
    amber:{background:"linear-gradient(135deg,#d97706,#b45309)",color:"#fff"},
  };
  return <button onClick={onClick} style={{ padding:sm?"5px 12px":"10px 20px",borderRadius:9,
    border:"none",cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,
    fontSize:sm?12:14,letterSpacing:0.5,...vs[v],...style }}>{children}</button>;
}

function SideTag({side}) {
  return <span style={{ fontSize:10,fontWeight:800,letterSpacing:1,padding:"2px 8px",borderRadius:20,
    fontFamily:"'Barlow Condensed',sans-serif",
    background:side==="buy"?"#0c2340":"#1a2e0c",color:side==="buy"?"#38bdf8":"#86efac",
    border:`1px solid ${side==="buy"?"#1e4d7b":"#2d5c14"}` }}>{side==="buy"?"BUY":"SELL"}</span>;
}

function TypeBadge({type}) {
  const m = { trader:{bg:"#0c2340",c:"#38bdf8",l:"TRADER"},
    broker:{bg:"#2d1f5e",c:"#a78bfa",l:"BROKER"},
    admin:{bg:"#3d2a00",c:"#f59e0b",l:"ADMIN"} };
  const x=m[type]||m.trader;
  return <span style={{ background:x.bg,color:x.c,padding:"2px 8px",borderRadius:20,
    fontSize:10,fontWeight:800,letterSpacing:1,fontFamily:"'Barlow Condensed',sans-serif",
    border:`1px solid ${x.c}44` }}>{x.l}</span>;
}

function StBadge({s}) {
  const m = { open:{bg:"#0f172a",c:"#64748b",l:"OPEN"},pending:{bg:"#3d2a00",c:"#fbbf24",l:"PENDING"},
    matched:{bg:"#0d3d1f",c:"#4ade80",l:"MATCHED"},rejected:{bg:"#3d0d0d",c:"#f87171",l:"REJECTED"} };
  const x=m[s]||m.open;
  return <span style={{ background:x.bg,color:x.c,padding:"2px 9px",borderRadius:20,
    fontSize:10,fontWeight:800,letterSpacing:1,fontFamily:"'Barlow Condensed',sans-serif",
    border:`1px solid ${x.c}44` }}>{x.l}</span>;
}

// ── Register ────────────────────────────────────────────────────────────────

function RegisterScreen({onRegister,onBack,taken}) {
  const [f,setF]=useState({name:"",username:"",password:"",confirm:"",type:"trader",
    phone:"",gst:"",loadAddr:"",unloadAddr:"",orderValidity:"2"});
  const [err,setErr]=useState("");
  const s=(k,v)=>setF(x=>({...x,[k]:v}));

  function submit() {
    if(!f.name||!f.username||!f.password) return setErr("Name, username and password required.");
    if(f.password!==f.confirm) return setErr("Passwords do not match.");
    if(taken.includes(f.username.toLowerCase())) return setErr("Username already taken.");
    if(f.phone&&!/^\d{10}$/.test(f.phone)) return setErr("Enter valid 10-digit phone.");
    setErr("");
    onRegister({...f,id:uid(),username:f.username.toLowerCase(),
      registeredAt:Date.now(),orderValidity:parseInt(f.orderValidity)||2});
  }

  return (
    <div style={{minHeight:"100vh",background:"#050d1a",display:"flex",
      alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'Outfit',sans-serif"}}>
      <div style={{width:"100%",maxWidth:500}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{fontSize:32,marginBottom:8}}>🌾</div>
          <div style={{color:"#f1f5f9",fontWeight:800,fontSize:22,
            fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1}}>CREATE ACCOUNT</div>
          <div style={{color:"#475569",fontSize:13}}>Rajnandgaon Price Board</div>
        </div>
        <div style={{background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:18,padding:28}}>
          <div style={{marginBottom:18}}>
            <label style={LBL}>REGISTER AS</label>
            <div style={{display:"flex",gap:10}}>
              {["trader","broker"].map(t=>(
                <button key={t} onClick={()=>s("type",t)} style={{
                  flex:1,padding:"10px",borderRadius:9,
                  border:`1px solid ${f.type===t?(t==="broker"?"#a78bfa":"#38bdf8"):"#1e293b"}`,
                  background:f.type===t?(t==="broker"?"#2d1f5e":"#0c2340"):"transparent",
                  color:f.type===t?(t==="broker"?"#a78bfa":"#38bdf8"):"#475569",
                  fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,cursor:"pointer"
                }}>{t==="trader"?"🏭 TRADER / MILLER":"🤝 BROKER / DALAL"}</button>
              ))}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
            <div style={{gridColumn:"1/-1"}}>
              <label style={LBL}>FULL NAME / FIRM NAME *</label>
              <input value={f.name} onChange={e=>s("name",e.target.value)} placeholder="e.g. Kamal Solvent Plant" style={INP}/>
            </div>
            <div>
              <label style={LBL}>USERNAME *</label>
              <input value={f.username} onChange={e=>s("username",e.target.value)} placeholder="kamal" style={INP}/>
            </div>
            <div>
              <label style={LBL}>PHONE NUMBER</label>
              <input value={f.phone} onChange={e=>s("phone",e.target.value)} placeholder="10 digits" style={INP} maxLength={10}/>
            </div>
            <div>
              <label style={LBL}>PASSWORD *</label>
              <input type="password" value={f.password} onChange={e=>s("password",e.target.value)} style={INP}/>
            </div>
            <div>
              <label style={LBL}>CONFIRM PASSWORD *</label>
              <input type="password" value={f.confirm} onChange={e=>s("confirm",e.target.value)} style={INP}/>
            </div>
          </div>
          {f.type==="trader"&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div style={{gridColumn:"1/-1"}}>
                <label style={LBL}>GST NUMBER</label>
                <input value={f.gst} onChange={e=>s("gst",e.target.value.toUpperCase())} placeholder="22AAAAA0000A1Z5" style={INP} maxLength={15}/>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <label style={LBL}>LOADING ADDRESS (dispatch point)</label>
                <input value={f.loadAddr} onChange={e=>s("loadAddr",e.target.value)} placeholder="Mill / Godown address" style={INP}/>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <label style={LBL}>UNLOADING ADDRESS (receiving point)</label>
                <input value={f.unloadAddr} onChange={e=>s("unloadAddr",e.target.value)} placeholder="Plant / Warehouse address" style={INP}/>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <label style={LBL}>DEFAULT ORDER VALIDITY (days)</label>
                <select value={f.orderValidity} onChange={e=>s("orderValidity",e.target.value)} style={INP}>
                  {[1,2,3,5,7,10,15,30].map(d=><option key={d} value={d}>{d} day{d>1?"s":""}</option>)}
                </select>
              </div>
            </div>
          )}
          {err&&<div style={{color:"#f87171",fontSize:13,marginBottom:14,textAlign:"center"}}>{err}</div>}
          <Btn onClick={submit} style={{width:"100%",padding:13,fontSize:15}}>CREATE ACCOUNT →</Btn>
          <div style={{textAlign:"center",marginTop:14}}>
            <button onClick={onBack} style={{background:"none",border:"none",color:"#334155",
              fontSize:13,cursor:"pointer",textDecoration:"underline"}}>← Back to Login</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Login ───────────────────────────────────────────────────────────────────

function LoginScreen({onLogin,onRegister,users}) {
  const [un,setUn]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState(""); const [demo,setDemo]=useState(false);
  function login() {
    const u=users.find(x=>x.username===un.trim().toLowerCase()&&x.password===pw);
    if(u){setErr("");onLogin(u);}else setErr("Invalid username or password.");
  }
  return (
    <div style={{minHeight:"100vh",background:"#050d1a",display:"flex",
      alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'Outfit',sans-serif"}}>
      <div style={{width:"100%",maxWidth:400}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:60,height:60,borderRadius:16,margin:"0 auto 12px",
            background:"linear-gradient(135deg,#f59e0b,#92400e)",display:"flex",
            alignItems:"center",justifyContent:"center",fontSize:28,boxShadow:"0 8px 32px #f59e0b33"}}>🌾</div>
          <div style={{color:"#f1f5f9",fontWeight:800,fontSize:22,
            fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1}}>RAJNANDGAON<br/>PRICE BOARD</div>
          <div style={{color:"#475569",fontSize:12,marginTop:4}}>Rice Byproduct Trade Platform · CG</div>
        </div>
        <div style={{background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:18,padding:28}}>
          <div style={{marginBottom:14}}>
            <label style={LBL}>USERNAME</label>
            <input value={un} onChange={e=>setUn(e.target.value)} placeholder="your username"
              style={INP} onKeyDown={e=>e.key==="Enter"&&login()}/>
          </div>
          <div style={{marginBottom:18}}>
            <label style={LBL}>PASSWORD</label>
            <input type="password" value={pw} onChange={e=>setPw(e.target.value)}
              style={INP} onKeyDown={e=>e.key==="Enter"&&login()}/>
          </div>
          {err&&<div style={{color:"#f87171",fontSize:13,marginBottom:14,textAlign:"center"}}>{err}</div>}
          <Btn onClick={login} style={{width:"100%",padding:13,fontSize:15}}>LOGIN →</Btn>
          <div style={{textAlign:"center",marginTop:14}}>
            <button onClick={onRegister} style={{background:"none",border:"none",
              color:"#38bdf8",fontSize:13,cursor:"pointer"}}>New user? Register here →</button>
          </div>
        </div>
        <div style={{marginTop:14,textAlign:"center"}}>
          <button onClick={()=>setDemo(!demo)} style={{background:"none",border:"none",
            color:"#334155",fontSize:12,cursor:"pointer",textDecoration:"underline"}}>Demo credentials</button>
          {demo&&(
            <div style={{marginTop:10,background:"#0b1526",border:"1px solid #1e293b",
              borderRadius:10,padding:14,textAlign:"left"}}>
              {users.map(u=>(
                <div key={u.id} onClick={()=>{setUn(u.username);setPw(u.password);}}
                  style={{display:"flex",justifyContent:"space-between",marginBottom:5,fontSize:12,cursor:"pointer"}}>
                  <span style={{color:"#64748b"}}>{u.name}
                    <span style={{color:u.type==="broker"?"#a78bfa":u.type==="admin"?"#f59e0b":"#94a3b8",fontSize:10}}> ({u.type})</span>
                  </span>
                  <span style={{color:"#38bdf8",fontFamily:"monospace"}}>{u.username}/{u.password}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Post Quote Modal ─────────────────────────────────────────────────────────

function PostQuoteModal({user,commodities,onPost,onClose}) {
  const [side,setSide]=useState("buy"); const [commodity,setCommodity]=useState(commodities[0]);
  const [price,setPrice]=useState(""); const [qty,setQty]=useState("");
  const [note,setNote]=useState(""); const [validity,setValidity]=useState(user.orderValidity||2);
  function submit() {
    if(!price||!qty) return;
    onPost({id:uid(),userId:user.id,userName:user.name,side,commodity,
      price:parseFloat(price),qty:parseFloat(qty),note,validity:parseInt(validity),status:"open",time:Date.now()});
    onClose();
  }
  return (
    <div style={MODAL} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={MBOX}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{color:"#f1f5f9",fontWeight:800,fontSize:18,fontFamily:"'Barlow Condensed',sans-serif"}}>POST QUOTE</span>
          <button onClick={onClose} style={{background:"#1e293b",border:"none",color:"#64748b",width:28,height:28,borderRadius:6,cursor:"pointer",fontSize:16}}>×</button>
        </div>
        <div style={{marginBottom:16}}>
          <label style={LBL}>I WANT TO</label>
          <div style={{display:"flex",gap:10}}>
            {["buy","sell"].map(sd=>(
              <button key={sd} onClick={()=>setSide(sd)} style={{
                flex:1,padding:"11px",borderRadius:9,
                border:`1px solid ${side===sd?(sd==="buy"?"#38bdf8":"#86efac"):"#1e293b"}`,
                background:side===sd?(sd==="buy"?"#0c2340":"#0a2010"):"transparent",
                color:side===sd?(sd==="buy"?"#38bdf8":"#86efac"):"#475569",
                fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,cursor:"pointer"
              }}>{sd==="buy"?"📦 BUY":"🏷 SELL"}</button>
            ))}
          </div>
        </div>
        <div style={{marginBottom:14}}>
          <label style={LBL}>COMMODITY</label>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {commodities.map(c=>(
              <button key={c} onClick={()=>setCommodity(c)} style={{
                padding:"6px 14px",borderRadius:8,
                border:`1px solid ${commodity===c?getCColor(c):"#1e293b"}`,
                background:commodity===c?getCColor(c)+"22":"transparent",
                color:commodity===c?getCColor(c):"#475569",
                fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer"
              }}>{c}</button>
            ))}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
          <div><label style={LBL}>PRICE (₹/qtl)</label>
            <input type="number" value={price} onChange={e=>setPrice(e.target.value)} placeholder="2200" style={INP}/></div>
          <div><label style={LBL}>QUANTITY (qtl)</label>
            <input type="number" value={qty} onChange={e=>setQty(e.target.value)} placeholder="100" style={INP}/></div>
          <div><label style={LBL}>VALID (days)</label>
            <select value={validity} onChange={e=>setValidity(e.target.value)} style={INP}>
              {[1,2,3,5,7,10].map(d=><option key={d} value={d}>{d}d</option>)}</select></div>
        </div>
        <div style={{marginBottom:20}}>
          <label style={LBL}>NOTE (optional)</label>
          <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Pickup terms, quality, delivery..." style={INP}/>
        </div>
        <Btn onClick={submit} style={{width:"100%",padding:13,fontSize:15,
          background:`linear-gradient(135deg,${getCColor(commodity)},${getCColor(commodity)}bb)`,color:"#050d1a"}}>
          POST {side.toUpperCase()} QUOTE
        </Btn>
      </div>
    </div>
  );
}

// ── Accept Order Modal ───────────────────────────────────────────────────────

function AcceptModal({quote,user,brokers,onConfirm,onClose}) {
  const mySide=quote.side==="buy"?"sell":"buy";
  const [qty,setQty]=useState(quote.qty); const [price,setPrice]=useState(quote.price);
  const [brokerId,setBrokerId]=useState(""); const [note,setNote]=useState("");
  function submit() {
    if(!qty||!price) return;
    const broker=brokers.find(b=>b.id===brokerId)||null;
    onConfirm({quoteId:quote.id,fromUserId:user.id,fromUserName:user.name,
      toUserId:quote.userId,toUserName:quote.userName,commodity:quote.commodity,
      side:mySide,price:parseFloat(price),qty:parseFloat(qty),broker,note,time:Date.now()});
    onClose();
  }
  return (
    <div style={MODAL} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={MBOX}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <span style={{color:"#f1f5f9",fontWeight:800,fontSize:16,fontFamily:"'Barlow Condensed',sans-serif"}}>
            {mySide==="sell"?"📦 SELL TO":"🏷 BUY FROM"} {quote.userName}
          </span>
          <button onClick={onClose} style={{background:"#1e293b",border:"none",color:"#64748b",width:28,height:28,borderRadius:6,cursor:"pointer",fontSize:16}}>×</button>
        </div>
        <div style={{background:"#070d18",borderRadius:10,padding:"12px 16px",marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><SideTag side={quote.side}/><span style={{color:"#94a3b8",fontSize:13,marginLeft:8}}>{quote.userName}</span></div>
            <div style={{textAlign:"right"}}>
              <span style={{color:quote.side==="buy"?"#38bdf8":"#86efac",fontWeight:800,fontSize:20,fontFamily:"'Barlow Condensed',sans-serif"}}>₹{quote.price}/qtl</span>
              <div style={{color:"#475569",fontSize:11}}>{quote.qty} qtl · {quote.commodity}</div>
            </div>
          </div>
          {quote.note&&<div style={{color:"#334155",fontSize:12,marginTop:8}}>{quote.note}</div>}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          <div><label style={LBL}>MY PRICE (₹/qtl)</label>
            <input type="number" value={price} onChange={e=>setPrice(e.target.value)} style={INP}/></div>
          <div><label style={LBL}>MY QUANTITY (qtl)</label>
            <input type="number" value={qty} onChange={e=>setQty(e.target.value)} style={INP}/></div>
        </div>
        <div style={{marginBottom:14}}>
          <label style={LBL}>SELECT BROKER (optional)</label>
          <select value={brokerId} onChange={e=>setBrokerId(e.target.value)} style={INP}>
            <option value="">-- No Broker / Direct --</option>
            {brokers.map(b=><option key={b.id} value={b.id}>{b.name}{b.phone?` · ${b.phone}`:""}</option>)}
          </select>
        </div>
        <div style={{marginBottom:18}}>
          <label style={LBL}>NOTE / LOADING DETAILS</label>
          <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Loading address, schedule, terms..." style={INP}/>
        </div>
        <Btn onClick={submit} v="green" style={{width:"100%",padding:13,fontSize:15}}>SEND ORDER REQUEST →</Btn>
        <div style={{color:"#475569",fontSize:12,textAlign:"center",marginTop:10}}>
          {quote.userName} will receive this and can accept or reject.
        </div>
      </div>
    </div>
  );
}

// ── Order Review Modal ───────────────────────────────────────────────────────

function OrderReviewModal({order,currentUser,onAccept,onReject,onClose}) {
  const isIn=order.toUserId===currentUser.id;
  function waMsg() {
    return encodeURIComponent(
`🌾 *TRADE CONFIRMED — Rajnandgaon Price Board*
━━━━━━━━━━━━━━━━━
📦 Commodity: ${order.commodity}
${order.side==="sell"?"🏷 Seller":"📦 Buyer"}: ${order.fromUserName}
${order.side==="sell"?"📦 Buyer":"🏷 Seller"}: ${order.toUserName}
💰 Price: ₹${order.price}/qtl
📊 Qty: ${order.qty} qtl
💵 Total: ₹${(order.price*order.qty).toLocaleString("en-IN")}
🤝 Broker: ${order.broker?`${order.broker.name} (${order.broker.phone||""})`:"Direct (No Broker)"}
${order.note?`📝 Note: ${order.note}`:""}
📅 Date: ${fmtDate(order.time)}
━━━━━━━━━━━━━━━━━
Ref: #${order.id.toUpperCase()}`);
  }
  return (
    <div style={MODAL} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={MBOX}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <span style={{color:"#f1f5f9",fontWeight:800,fontSize:16,fontFamily:"'Barlow Condensed',sans-serif"}}>
            {order.status==="matched"?"✅ TRADE CONFIRMED":order.status==="pending"&&isIn?"📩 INCOMING ORDER":"📤 ORDER SENT"}
          </span>
          <button onClick={onClose} style={{background:"#1e293b",border:"none",color:"#64748b",width:28,height:28,borderRadius:6,cursor:"pointer",fontSize:16}}>×</button>
        </div>
        <div style={{background:"#070d18",borderRadius:12,padding:"16px 18px",marginBottom:16}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["Commodity",order.commodity],["Type",order.side.toUpperCase()],
              ["Price",`₹${order.price}/qtl`],["Quantity",`${order.qty} qtl`],
              ["Total Value",`₹${(order.price*order.qty).toLocaleString("en-IN")}`],
              ["Broker",order.broker?order.broker.name:"Direct"],
              ["From",order.fromUserName],["To",order.toUserName]
            ].map(([l,v])=>(
              <div key={l}>
                <div style={{color:"#334155",fontSize:10,letterSpacing:1}}>{l.toUpperCase()}</div>
                <div style={{color:"#e2e8f0",fontSize:13,fontWeight:600,marginTop:2}}>{v}</div>
              </div>
            ))}
          </div>
          {order.note&&<div style={{marginTop:12,borderTop:"1px solid #0f1e35",paddingTop:10,color:"#64748b",fontSize:12}}>📝 {order.note}</div>}
        </div>
        {order.status==="pending"&&isIn&&(
          <div style={{display:"flex",gap:10,marginBottom:14}}>
            <Btn onClick={()=>onAccept(order.id)} v="green" style={{flex:1,padding:12}}>✓ ACCEPT</Btn>
            <Btn onClick={()=>onReject(order.id)} v="red" style={{flex:1,padding:12}}>✕ REJECT</Btn>
          </div>
        )}
        {order.status==="matched"&&(
          <div style={{marginBottom:14}}>
            <div style={{color:"#4ade80",textAlign:"center",fontWeight:700,fontSize:13,marginBottom:12,
              padding:"10px",background:"#0d3d1f",borderRadius:10}}>✅ Trade Confirmed! Share with all parties:</div>
            <div style={{display:"flex",gap:10}}>
              <a href={`https://wa.me/?text=${waMsg()}`} target="_blank" rel="noreferrer"
                style={{flex:1,padding:"11px",borderRadius:9,background:"#128C7E",color:"#fff",
                  textAlign:"center",textDecoration:"none",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14}}>
                📱 WHATSAPP
              </a>
              <a href={`mailto:?subject=Trade Confirmed - ${order.commodity}&body=${decodeURIComponent(waMsg())}`}
                style={{flex:1,padding:"11px",borderRadius:9,border:"1px solid #1e3a5f",background:"transparent",
                  color:"#94a3b8",textAlign:"center",textDecoration:"none",
                  fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14}}>
                📧 EMAIL
              </a>
            </div>
          </div>
        )}
        {order.status==="pending"&&!isIn&&(
          <div style={{background:"#3d2a00",borderRadius:10,padding:"12px",color:"#fbbf24",textAlign:"center",fontSize:13}}>
            ⏳ Waiting for {order.toUserName} to respond.
          </div>
        )}
        {order.status==="rejected"&&(
          <div style={{background:"#3d0d0d",borderRadius:10,padding:"12px",color:"#f87171",textAlign:"center",fontSize:13}}>✕ Order rejected.</div>
        )}
      </div>
    </div>
  );
}

// ── Quote Row ────────────────────────────────────────────────────────────────

function QuoteRow({quote,rank,isBest,isOwn,currentUser,brokers,onDelete,onAccept,color}) {
  const [showAccept,setShowAccept]=useState(false);
  const rankColor=rank===1?"#f59e0b":rank===2?"#94a3b8":rank===3?"#cd7c3a":"#334155";
  const isBuy=quote.side==="buy";
  return (
    <>
      {showAccept&&<AcceptModal quote={quote} user={currentUser} brokers={brokers}
        onConfirm={onAccept} onClose={()=>setShowAccept(false)}/>}
      <div style={{display:"flex",alignItems:"center",gap:11,padding:"11px 14px",
        background:isBest?(isBuy?"#0a1f35":"#0a1f15"):"#070d18",borderRadius:11,
        border:`1px solid ${isBest?(isBuy?"#1e4d7b":"#1a4731"):"#0f1e35"}`,transition:"transform 0.12s"}}
        onMouseEnter={e=>e.currentTarget.style.transform="translateX(3px)"}
        onMouseLeave={e=>e.currentTarget.style.transform="translateX(0)"}>
        <div style={{minWidth:26,height:26,borderRadius:7,
          background:rank===1?"linear-gradient(135deg,#f59e0b,#92400e)":"#0f172a",
          border:`1px solid ${rankColor}55`,display:"flex",alignItems:"center",
          justifyContent:"center",color:rankColor,fontWeight:800,fontSize:12,
          fontFamily:"'Barlow Condensed',sans-serif"}}>{rank===1?"★":`#${rank}`}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{color:isBest?"#f1f5f9":"#94a3b8",fontWeight:isBest?700:500,fontSize:14,
            fontFamily:"'Barlow Condensed',sans-serif",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
            {quote.userName}
            {isOwn&&<span style={{color,fontSize:10,marginLeft:6,fontWeight:700}}>● YOU</span>}
          </div>
          <div style={{color:"#334155",fontSize:11,marginTop:1}}>
            {quote.qty} qtl · valid {quote.validity}d · {quote.note||timeAgo(quote.time)}
          </div>
        </div>
        {isBest&&<span style={{fontSize:9,fontWeight:800,letterSpacing:1,padding:"2px 7px",borderRadius:20,
          fontFamily:"'Barlow Condensed',sans-serif",whiteSpace:"nowrap",
          background:isBuy?"#1e4d7b":"#1a4731",color:isBuy?"#38bdf8":"#86efac"}}>BEST</span>}
        <div style={{textAlign:"right"}}>
          <div style={{color:isBuy?"#38bdf8":"#86efac",fontWeight:800,fontSize:21,
            fontFamily:"'Barlow Condensed',sans-serif",lineHeight:1}}>₹{quote.price.toLocaleString("en-IN")}</div>
          <div style={{color:"#334155",fontSize:10}}>per qtl</div>
        </div>
        {isOwn?(
          <button onClick={()=>onDelete(quote.id)} style={{background:"#1e0a0a",border:"none",color:"#7f1d1d",
            width:22,height:22,borderRadius:5,cursor:"pointer",fontSize:14,flexShrink:0,
            display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
        ):(
          <Btn onClick={()=>setShowAccept(true)} v={isBuy?"green":"blue"} sm>{isBuy?"SELL →":"BUY →"}</Btn>
        )}
      </div>
    </>
  );
}

// ── Commodity Panel ──────────────────────────────────────────────────────────

function CommodityPanel({commodity,quotes,user,brokers,onDeleteQuote,onPlaceOrder,onPost,color}) {
  const cq=quotes.filter(q=>q.commodity===commodity&&q.status==="open");
  const buyers=[...cq.filter(q=>q.side==="buy")].sort((a,b)=>b.price-a.price);
  const sellers=[...cq.filter(q=>q.side==="sell")].sort((a,b)=>a.price-b.price);
  const bestBuy=buyers[0]?.price, bestSell=sellers[0]?.price;
  const spread=bestBuy&&bestSell?Math.abs(bestBuy-bestSell):null;
  const sep=(label,count)=>(
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
      <span style={{color:label==="BUYERS"?"#38bdf8":"#86efac",fontWeight:800,fontSize:12,
        fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:2}}>{label}</span>
      <span style={{background:"#0f172a",color:"#334155",fontSize:11,padding:"1px 7px",borderRadius:20,fontWeight:700}}>{count}</span>
      <div style={{flex:1,height:1,background:"#0f1e35"}}/>
    </div>
  );
  return (
    <div>
      {(bestBuy||bestSell)&&(
        <div style={{background:"#070d18",border:"1px solid #0f1e35",borderRadius:12,
          padding:"14px 20px",marginBottom:18,display:"flex",alignItems:"center"}}>
          <div style={{flex:1}}>
            <div style={{color:"#38bdf8",fontWeight:800,fontSize:26,fontFamily:"'Barlow Condensed',sans-serif",lineHeight:1}}>
              {bestBuy?`₹${bestBuy.toLocaleString("en-IN")}`:"—"}</div>
            <div style={{color:"#1e4d7b",fontSize:11,letterSpacing:1,marginTop:2}}>HIGHEST BUY</div>
          </div>
          {spread!==null&&(
            <div style={{textAlign:"center",padding:"0 20px"}}>
              <div style={{color:"#334155",fontSize:11,letterSpacing:1}}>SPREAD</div>
              <div style={{color:"#475569",fontWeight:800,fontSize:18,fontFamily:"'Barlow Condensed',sans-serif"}}>₹{spread.toLocaleString("en-IN")}</div>
            </div>
          )}
          <div style={{flex:1,textAlign:"right"}}>
            <div style={{color:"#86efac",fontWeight:800,fontSize:26,fontFamily:"'Barlow Condensed',sans-serif",lineHeight:1}}>
              {bestSell?`₹${bestSell.toLocaleString("en-IN")}`:"—"}</div>
            <div style={{color:"#1a4731",fontSize:11,letterSpacing:1,marginTop:2}}>LOWEST SELL</div>
          </div>
        </div>
      )}
      {buyers.length>0&&(
        <div style={{marginBottom:18}}>
          {sep("BUYERS",buyers.length)}
          <div style={{display:"flex",flexDirection:"column",gap:7}}>
            {buyers.map((q,i)=><QuoteRow key={q.id} quote={q} rank={i+1} isBest={i===0}
              isOwn={q.userId===user.id} currentUser={user} brokers={brokers}
              onDelete={onDeleteQuote} onAccept={onPlaceOrder} color={color}/>)}
          </div>
        </div>
      )}
      {sellers.length>0&&(
        <div style={{marginBottom:18}}>
          {sep("SELLERS",sellers.length)}
          <div style={{display:"flex",flexDirection:"column",gap:7}}>
            {sellers.map((q,i)=><QuoteRow key={q.id} quote={q} rank={i+1} isBest={i===0}
              isOwn={q.userId===user.id} currentUser={user} brokers={brokers}
              onDelete={onDeleteQuote} onAccept={onPlaceOrder} color={color}/>)}
          </div>
        </div>
      )}
      {buyers.length===0&&sellers.length===0&&(
        <div style={{textAlign:"center",padding:"48px 0",color:"#334155"}}>
          <div style={{fontSize:40,marginBottom:12}}>📋</div>
          <div>No quotes for {commodity} yet.</div>
          <Btn onClick={onPost} v="ghost" sm style={{marginTop:14,color}}>+ Post First Quote</Btn>
        </div>
      )}
    </div>
  );
}

// ── Orders Tab ───────────────────────────────────────────────────────────────

function OrdersTab({orders,currentUser,onAccept,onReject}) {
  const [selected,setSelected]=useState(null);
  const mine=[...orders.filter(o=>o.fromUserId===currentUser.id||o.toUserId===currentUser.id)].sort((a,b)=>b.time-a.time);
  const pending=mine.filter(o=>o.status==="pending"&&o.toUserId===currentUser.id);
  function doAccept(id){onAccept(id);setSelected(o=>o?{...o,status:"matched"}:o);}
  function doReject(id){onReject(id);setSelected(o=>o?{...o,status:"rejected"}:o);}
  return (
    <div>
      {selected&&<OrderReviewModal order={selected} currentUser={currentUser}
        onAccept={doAccept} onReject={doReject} onClose={()=>setSelected(null)}/>}
      {pending.length>0&&(
        <div style={{background:"#3d2a00",border:"1px solid #7c5c00",borderRadius:12,
          padding:"12px 18px",marginBottom:18,display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>📩</span>
          <div>
            <div style={{color:"#fbbf24",fontWeight:700,fontSize:14}}>{pending.length} incoming order{pending.length>1?"s":""} awaiting your response</div>
            <div style={{color:"#92580a",fontSize:12}}>Click on an order below to respond</div>
          </div>
        </div>
      )}
      {mine.length===0?(
        <div style={{textAlign:"center",padding:"60px 0",color:"#334155"}}>
          <div style={{fontSize:40,marginBottom:12}}>📭</div>
          <div>No orders yet. Click SELL → or BUY → on any quote to start.</div>
        </div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {mine.map(o=>{
            const isIn=o.toUserId===currentUser.id;
            const other=isIn?o.fromUserName:o.toUserName;
            return (
              <div key={o.id} onClick={()=>setSelected(o)}
                style={{background:"#0b1526",
                  border:`1px solid ${o.status==="matched"?"#1a4731":o.status==="pending"?"#7c5c00":"#1e293b"}`,
                  borderRadius:12,padding:"14px 18px",cursor:"pointer",transition:"transform 0.12s"}}
                onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
                onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:4}}>
                      <SideTag side={o.side}/><StBadge s={o.status}/>
                      {o.status==="pending"&&isIn&&<span style={{color:"#fbbf24",fontSize:11,fontWeight:700}}>← RESPOND</span>}
                    </div>
                    <div style={{color:"#e2e8f0",fontSize:14,fontWeight:600}}>{isIn?"From":"To"}: {other}</div>
                    <div style={{color:"#475569",fontSize:12,marginTop:2}}>
                      {o.commodity} · {o.qty} qtl{o.broker?` · via ${o.broker.name}`:" · Direct"}
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{color:o.side==="buy"?"#38bdf8":"#86efac",fontWeight:800,fontSize:22,
                      fontFamily:"'Barlow Condensed',sans-serif"}}>₹{o.price}/qtl</div>
                    <div style={{color:"#334155",fontSize:11}}>₹{(o.price*o.qty).toLocaleString("en-IN")} total</div>
                    <div style={{color:"#1e3a5f",fontSize:11,marginTop:2}}>{timeAgo(o.time)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Admin Panel ──────────────────────────────────────────────────────────────

function AdminPanel({users,setUsers,quotes,orders}) {
  const [search,setSearch]=useState("");
  const [filterType,setFilterType]=useState("all");
  const [expandedUser,setExpandedUser]=useState(null);

  const filtered=users.filter(u=>{
    const matchType=filterType==="all"||u.type===filterType;
    const matchSearch=u.name.toLowerCase().includes(search.toLowerCase())||
      u.username.toLowerCase().includes(search.toLowerCase())||
      (u.phone||"").includes(search)||(u.gst||"").toLowerCase().includes(search.toLowerCase());
    return matchType&&matchSearch;
  });

  const stats={
    total:users.filter(u=>u.type!=="admin").length,
    traders:users.filter(u=>u.type==="trader").length,
    brokers:users.filter(u=>u.type==="broker").length,
    totalQuotes:quotes.length,
    totalOrders:orders.length,
    matched:orders.filter(o=>o.status==="matched").length,
  };

  function deleteUser(id) {
    if(window.confirm&&!window.confirm("Delete this user?")) return;
    setUsers(us=>us.filter(u=>u.id!==id));
  }

  return (
    <div>
      {/* Stats row */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))",gap:10,marginBottom:20}}>
        {[["Total Users",stats.total,"#f59e0b"],["Traders",stats.traders,"#38bdf8"],
          ["Brokers",stats.brokers,"#a78bfa"],["Quotes",stats.totalQuotes,"#a3e635"],
          ["Orders",stats.totalOrders,"#94a3b8"],["Trades Done",stats.matched,"#4ade80"]
        ].map(([l,v,c])=>(
          <div key={l} style={{background:"#070d18",border:`1px solid ${c}22`,borderRadius:12,
            padding:"12px 14px",textAlign:"center"}}>
            <div style={{color:c,fontWeight:800,fontSize:24,fontFamily:"'Barlow Condensed',sans-serif"}}>{v}</div>
            <div style={{color:"#334155",fontSize:11,marginTop:2}}>{l}</div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search name, phone, GST..."
          style={{...INP,flex:1,minWidth:200,padding:"9px 14px",fontSize:13}}/>
        <div style={{display:"flex",gap:6}}>
          {["all","trader","broker"].map(t=>(
            <button key={t} onClick={()=>setFilterType(t)} style={{
              padding:"8px 14px",borderRadius:8,border:"none",cursor:"pointer",
              fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:12,letterSpacing:0.5,
              background:filterType===t?"#1e3a5f":"#0b1526",
              color:filterType===t?"#e2e8f0":"#475569"}}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* User List */}
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {filtered.length===0&&(
          <div style={{textAlign:"center",padding:"40px 0",color:"#334155"}}>No users found.</div>
        )}
        {filtered.map(u=>{
          const isExpanded=expandedUser===u.id;
          const uQuotes=quotes.filter(q=>q.userId===u.id).length;
          const uOrders=orders.filter(o=>o.fromUserId===u.id||o.toUserId===u.id).length;
          const uMatched=orders.filter(o=>(o.fromUserId===u.id||o.toUserId===u.id)&&o.status==="matched").length;
          return (
            <div key={u.id} style={{background:"#0b1526",border:"1px solid #1e293b",borderRadius:12,overflow:"hidden"}}>
              {/* Row */}
              <div onClick={()=>setExpandedUser(isExpanded?null:u.id)}
                style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",cursor:"pointer",
                  transition:"background 0.15s"}}
                onMouseEnter={e=>e.currentTarget.style.background="#0f1e35"}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                {/* Avatar */}
                <div style={{width:38,height:38,borderRadius:10,flexShrink:0,
                  background:u.type==="broker"?"#2d1f5e":u.type==="admin"?"#3d2a00":"#0c2340",
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>
                  {u.type==="broker"?"🤝":u.type==="admin"?"⚙":"🏭"}
                </div>
                {/* Info */}
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                    <span style={{color:"#e2e8f0",fontWeight:700,fontSize:14,
                      whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{u.name}</span>
                    <TypeBadge type={u.type}/>
                  </div>
                  <div style={{color:"#475569",fontSize:12}}>
                    @{u.username} · {u.phone||"No phone"} · Joined {fmtDate(u.registeredAt)}
                  </div>
                </div>
                {/* Mini stats */}
                <div style={{display:"flex",gap:14,flexShrink:0}}>
                  {[["Quotes",uQuotes,"#f59e0b"],["Orders",uOrders,"#38bdf8"],["Trades",uMatched,"#4ade80"]].map(([l,v,c])=>(
                    <div key={l} style={{textAlign:"center"}}>
                      <div style={{color:c,fontWeight:800,fontSize:16,fontFamily:"'Barlow Condensed',sans-serif"}}>{v}</div>
                      <div style={{color:"#334155",fontSize:10}}>{l}</div>
                    </div>
                  ))}
                </div>
                <span style={{color:"#334155",fontSize:16,flexShrink:0}}>{isExpanded?"▲":"▼"}</span>
              </div>

              {/* Expanded details */}
              {isExpanded&&(
                <div style={{borderTop:"1px solid #0f1e35",padding:"16px 18px",
                  background:"#070d18"}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                    {[["Username","@"+u.username],["Phone",u.phone||"—"],
                      ["GST",u.gst||"—"],["Order Validity",(u.orderValidity||"—")+" days"],
                      ...(u.type==="trader"?[
                        ["Loading Address",u.loadAddr||"—"],
                        ["Unloading Address",u.unloadAddr||"—"]
                      ]:[])
                    ].map(([l,v])=>(
                      <div key={l}>
                        <div style={{color:"#334155",fontSize:10,letterSpacing:1}}>{l.toUpperCase()}</div>
                        <div style={{color:"#94a3b8",fontSize:13,marginTop:2,wordBreak:"break-all"}}>{v}</div>
                      </div>
                    ))}
                  </div>
                  {u.type!=="admin"&&(
                    <button onClick={()=>deleteUser(u.id)} style={{
                      background:"#3d0d0d",border:"1px solid #7f1d1d",color:"#f87171",
                      padding:"7px 16px",borderRadius:8,cursor:"pointer",
                      fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13}}>
                      ✕ Remove User
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [screen,setScreen]=useState("login");
  const [user,setUser]=useState(null);
  const [users,setUsers]=useState(SEED_USERS);
  const [commodities]=useState(COMMODITIES_DEFAULT);
  const [quotes,setQuotes]=useState(SEED_QUOTES);
  const [orders,setOrders]=useState([]);
  const [activeCommodity,setActiveCommodity]=useState(null);
  const [activeTab,setActiveTab]=useState("board");
  const [showPost,setShowPost]=useState(false);
  const [storageReady,setStorageReady]=useState(false);

  const brokers=users.filter(u=>u.type==="broker");

  // ── Load from persistent storage on first mount ──
  useEffect(()=>{
    async function load() {
      try {
        const r=await window.storage.get("pb-users");
        if(r && r.value) {
          const saved=JSON.parse(r.value);
          if(saved && saved.length>0) setUsers(saved);
        }
      } catch(e){ /* first time — no saved users yet, use seed */ }
      try {
        const r=await window.storage.get("pb-quotes");
        if(r && r.value) { const saved=JSON.parse(r.value); if(saved && saved.length>0) setQuotes(saved); }
      } catch(e){}
      try {
        const r=await window.storage.get("pb-orders");
        if(r && r.value) { const saved=JSON.parse(r.value); if(saved && saved.length>0) setOrders(saved); }
      } catch(e){}
      setStorageReady(true);
    }
    load();
  },[]);

  // ── Save users whenever they change (after initial load) ──
  useEffect(()=>{
    if(!storageReady) return;
    window.storage.set("pb-users", JSON.stringify(users)).catch(()=>{});
  },[users, storageReady]);

  useEffect(()=>{
    if(!storageReady) return;
    window.storage.set("pb-quotes", JSON.stringify(quotes)).catch(()=>{});
  },[quotes, storageReady]);

  useEffect(()=>{
    if(!storageReady) return;
    window.storage.set("pb-orders", JSON.stringify(orders)).catch(()=>{});
  },[orders, storageReady]);

  useEffect(()=>{
    if(user&&user.type!=="admin"&&commodities.length>0&&!activeCommodity) setActiveCommodity(commodities[0]);
  },[user,commodities]);

  function handleLogin(u){
    setUser(u);
    setScreen("app");
    setActiveCommodity(null);
    setActiveTab(u.type==="admin"?"admin":"board");
  }

  function handleRegister(newUser){
    setUsers(us=>[...us,newUser]);
    setScreen("login");
  }

  function handlePlaceOrder(data){
    const o={...data,id:uid(),status:"pending"};
    setOrders(os=>[o,...os]);
    setQuotes(qs=>qs.map(q=>q.id===data.quoteId?{...q,status:"pending"}:q));
    setActiveTab("orders");
  }
  function handleAccept(id){
    const o=orders.find(x=>x.id===id);
    setOrders(os=>os.map(x=>x.id===id?{...x,status:"matched"}:x));
    if(o) setQuotes(qs=>qs.map(q=>q.id===o.quoteId?{...q,status:"matched"}:q));
  }
  function handleReject(id){
    const o=orders.find(x=>x.id===id);
    setOrders(os=>os.map(x=>x.id===id?{...x,status:"rejected"}:x));
    if(o) setQuotes(qs=>qs.map(q=>q.id===o.quoteId?{...q,status:"open"}:q));
  }

  // Show loading spinner until storage is ready
  if(!storageReady) return (
    <div style={{minHeight:"100vh",background:"#050d1a",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16}}>
      <div style={{fontSize:36}}>🌾</div>
      <div style={{color:"#475569",fontFamily:"'Outfit',sans-serif",fontSize:14}}>Loading platform data...</div>
    </div>
  );

  if(screen==="register") return <RegisterScreen
    onRegister={handleRegister}
    onBack={()=>setScreen("login")} taken={users.map(u=>u.username)}/>;
  if(screen==="login") return <LoginScreen onLogin={handleLogin}
    onRegister={()=>setScreen("register")} users={users}/>;

  const color=getCColor(activeCommodity);
  const pendingIn=orders.filter(o=>o.toUserId===user.id&&o.status==="pending").length;
  const isAdmin=user.type==="admin";

  const tabs=isAdmin
    ? [["admin","👥 REGISTERED USERS"]]
    : [["board","📊 PRICE BOARD"],["orders","📦 MY ORDERS"],["profile","👤 PROFILE"]];

  return (
    <div style={{minHeight:"100vh",background:"#050d1a",fontFamily:"'Outfit',sans-serif",paddingBottom:60}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Outfit:wght@400;500;700&display=swap');
        * { box-sizing:border-box; }
        ::-webkit-scrollbar{width:5px;} ::-webkit-scrollbar-track{background:#0f172a;}
        ::-webkit-scrollbar-thumb{background:#1e3a5f;border-radius:3px;}
      `}</style>

      {showPost&&<PostQuoteModal user={user} commodities={commodities}
        onPost={q=>{setQuotes(qs=>[q,...qs]);}} onClose={()=>setShowPost(false)}/>}

      {/* Header */}
      <div style={{background:"#07111f",borderBottom:"1px solid #0f2040",
        padding:"12px 20px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:20}}>🌾</span>
          <div>
            <div style={{color:"#f1f5f9",fontWeight:800,fontSize:14,
              fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:0.5}}>RAJNANDGAON PRICE BOARD</div>
            <div style={{color:"#334155",fontSize:10}}>Rice Byproduct Trade · Chhattisgarh</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <div style={{textAlign:"right"}}>
            <div style={{color:"#94a3b8",fontSize:13,fontWeight:600}}>{user.name}</div>
            <div style={{color:isAdmin?"#f59e0b":user.type==="broker"?"#a78bfa":"#475569",
              fontSize:10,fontWeight:800,letterSpacing:1}}>{user.type.toUpperCase()}</div>
          </div>
          {!isAdmin&&<Btn onClick={()=>setShowPost(true)} style={{padding:"8px 14px",fontSize:13}}>+ POST</Btn>}
          <Btn onClick={()=>{setUser(null);setScreen("login");setActiveCommodity(null);}}
            v="ghost" style={{padding:"7px 12px",fontSize:12}}>Logout</Btn>
        </div>
      </div>

      {/* Main Tabs */}
      <div style={{background:"#07111f",borderBottom:"1px solid #0f2040",padding:"0 20px",display:"flex",overflowX:"auto"}}>
        {tabs.map(([t,l])=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{
            padding:"12px 18px",border:"none",background:"transparent",
            borderBottom:activeTab===t?"3px solid #f59e0b":"3px solid transparent",
            color:activeTab===t?"#f59e0b":"#475569",fontFamily:"'Barlow Condensed',sans-serif",
            fontWeight:800,fontSize:13,letterSpacing:0.8,cursor:"pointer",
            display:"flex",alignItems:"center",gap:6,whiteSpace:"nowrap"}}>
            {l}
            {t==="orders"&&pendingIn>0&&(
              <span style={{background:"#f59e0b",color:"#0f0a00",fontSize:10,fontWeight:800,padding:"1px 6px",borderRadius:20}}>{pendingIn}</span>
            )}
          </button>
        ))}
      </div>

      {/* Price Board */}
      {activeTab==="board"&&(
        <>
          <div style={{background:"#07111f",borderBottom:"1px solid #0f2040",padding:"0 20px",display:"flex",overflowX:"auto"}}>
            {commodities.map(c=>{
              const isAct=activeCommodity===c; const col=getCColor(c);
              const cnt=quotes.filter(q=>q.commodity===c&&q.status==="open").length;
              return (
                <button key={c} onClick={()=>setActiveCommodity(c)} style={{
                  padding:"10px 18px",border:"none",background:"transparent",
                  borderBottom:isAct?`3px solid ${col}`:"3px solid transparent",
                  color:isAct?col:"#475569",fontFamily:"'Barlow Condensed',sans-serif",
                  fontWeight:800,fontSize:13,cursor:"pointer",whiteSpace:"nowrap",
                  display:"flex",alignItems:"center",gap:7}}>
                  {c}
                  {cnt>0&&<span style={{background:isAct?col+"33":"#0f172a",
                    color:isAct?col:"#334155",fontSize:11,fontWeight:800,padding:"1px 7px",borderRadius:20}}>{cnt}</span>}
                </button>
              );
            })}
          </div>
          <div style={{maxWidth:740,margin:"0 auto",padding:"20px"}}>
            {activeCommodity&&<CommodityPanel commodity={activeCommodity} quotes={quotes} user={user}
              brokers={brokers} onDeleteQuote={id=>setQuotes(qs=>qs.filter(q=>q.id!==id))}
              onPlaceOrder={handlePlaceOrder} onPost={()=>setShowPost(true)} color={color}/>}
          </div>
        </>
      )}

      {/* Orders */}
      {activeTab==="orders"&&(
        <div style={{maxWidth:740,margin:"0 auto",padding:"20px"}}>
          <OrdersTab orders={orders} currentUser={user} onAccept={handleAccept} onReject={handleReject}/>
        </div>
      )}

      {/* Profile */}
      {activeTab==="profile"&&(
        <div style={{maxWidth:560,margin:"0 auto",padding:"20px"}}>
          <div style={{background:"#0b1526",border:"1px solid #1e293b",borderRadius:14,padding:"18px 20px",marginBottom:14}}>
            <div style={{color:"#475569",fontSize:11,letterSpacing:1,marginBottom:14}}>MY PROFILE</div>
            {[["Name",user.name],["Username","@"+user.username],["Account Type",user.type.toUpperCase()],
              ["Phone",user.phone||"Not provided"],["GST Number",user.gst||"Not provided"],
              ["Loading Address",user.loadAddr||"Not provided"],["Unloading Address",user.unloadAddr||"Not provided"],
              ["Order Validity",(user.orderValidity||2)+" days"],["Member Since",fmtDate(user.registeredAt)]
            ].map(([l,v])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid #0f1e35"}}>
                <span style={{color:"#475569",fontSize:13}}>{l}</span>
                <span style={{color:"#94a3b8",fontSize:13,fontWeight:600,textAlign:"right",maxWidth:"60%",wordBreak:"break-all"}}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{background:"#0b1526",border:"1px solid #1e293b",borderRadius:14,padding:"18px 20px"}}>
            <div style={{color:"#475569",fontSize:11,letterSpacing:1,marginBottom:14}}>MY ACTIVITY</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
              {[["Active Quotes",quotes.filter(q=>q.userId===user.id&&q.status==="open").length,"#f59e0b"],
                ["Orders Sent",orders.filter(o=>o.fromUserId===user.id).length,"#38bdf8"],
                ["Trades Done",orders.filter(o=>(o.fromUserId===user.id||o.toUserId===user.id)&&o.status==="matched").length,"#4ade80"]
              ].map(([l,v,c])=>(
                <div key={l} style={{background:"#070d18",borderRadius:10,padding:"14px",border:`1px solid ${c}22`,textAlign:"center"}}>
                  <div style={{color:c,fontWeight:800,fontSize:28,fontFamily:"'Barlow Condensed',sans-serif"}}>{v}</div>
                  <div style={{color:"#334155",fontSize:11,marginTop:4}}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Admin — Registered Users */}
      {activeTab==="admin"&&isAdmin&&(
        <div style={{maxWidth:860,margin:"0 auto",padding:"20px"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
            <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#f59e0b,#d97706)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>👥</div>
            <div>
              <div style={{color:"#f1f5f9",fontWeight:800,fontSize:18,fontFamily:"'Barlow Condensed',sans-serif"}}>REGISTERED USERS</div>
              <div style={{color:"#475569",fontSize:12}}>All traders and brokers on the platform</div>
            </div>
          </div>
          <AdminPanel users={users} setUsers={setUsers} quotes={quotes} orders={orders}/>
        </div>
      )}
    </div>
  );
}
