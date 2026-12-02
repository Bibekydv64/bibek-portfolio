import { useState, useEffect, useRef, useCallback, useId } from "react";
import { Edit2, Trash2, Plus, X, Check, Code2, Globe, Mail,
         Upload, Download, Shield, LogOut, Cpu, AlertTriangle, Menu,
         MessageCircle, ChevronRight } from "lucide-react";
import { storageService } from "./services/storageService";
import useReveal from "./hooks/useReveal";
import { getSafeUrl, isValidEmail } from "./utils/validation";
import { readFileAsDataUrl, validateImage, validatePdf } from "./utils/fileUpload";

const IMG = `${import.meta.env.BASE_URL}images/profile.jpg`;

// Demo-only client-side hash; this does not provide production authentication.
const ADMIN_HASH = "8a896ecb477b97551cb2a2d48061284bdc37245a1e0ffddd3faa7b6a35ae8aa0"; // bibek123
const failLog = {count:0, lockUntil:0};
async function hashStr(s){
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
const SK = "pf_clean_v1";
const LEGACY_DEFAULT_PROJECTS = [
  ["p1", "Sales Dashboard Analytics", "Interactive Power BI dashboard analyzing $2M+ in sales data with real-time KPIs, trend analysis, and predictive forecasting models."],
  ["p2", "Customer Churn Prediction", "ML model predicting customer churn with 87% accuracy using logistic regression and random forest ensemble methods."],
  ["p3", "Market Basket Analysis", "Association rule mining on retail transaction data to discover product relationships and improve cross-sell recommendations."]
];

const THEMES = {
  darkGold:   { n:"Dark Gold",  bg:"#060606", s1:"#0E0E0E", s2:"#131313", txt:"#F0F0F0", t2:"#888898", bdr:"#1E1E1E", ac:"#C8A951", at:"#000", nav:"rgba(6,6,6,0.96)"   },
  lightBlue:  { n:"Light Blue", bg:"#ECF2FF", s1:"#FFFFFF",  s2:"#E2EDFF", txt:"#161830", t2:"#505878", bdr:"#C5D4F0", ac:"#1554C0", at:"#fff", nav:"rgba(236,242,255,0.96)" },
  midnight:   { n:"Black Smoke",bg:"#0B0D0F", s1:"#141719",  s2:"#1B1F22", txt:"#F4F6F7", t2:"#A3ABB2", bdr:"#30373B", ac:"#C4CDD3", at:"#111416", nav:"rgba(11,13,15,0.96)" }
};
const TKS = ["darkGold","lightBlue","midnight"];

const DEF = {
  hero:{ name:"Bibek Kr.", role:"Full Stack Developer", tagline:"Building practical web applications from responsive interfaces to Flask-powered backends and SQL databases.", image:IMG },
  about:{ bio:"I'm a Full Stack Developer who builds web applications across the frontend and backend. I work with HTML, CSS, and JavaScript to create responsive interfaces, and use Python, Flask, and SQL to build server-side features and data-driven applications. I also use Docker to package and run development environments.", skills:["HTML","CSS","JavaScript","Python","Flask","SQL","MySQL","Docker","Responsive Design"] },
  journey:[
    {id:"journey-1",year:"2026",period:"6 months",title:"Full-Stack Development",description:"Building practical web applications from responsive interfaces to Flask-powered backends and SQL databases."}
  ],
  projects:[
    { id:"p1", title:"Inventory Management System", desc:"A Flask web application with sign-up and dashboard pages for an inventory management workflow.", tech:["Python","Flask","HTML","CSS"], github:"", img:"" },
    { id:"p2", title:"Student Management System", desc:"A Flask and MySQL application for adding, listing, viewing, and deleting student records.", tech:["Python","Flask","MySQL","HTML","CSS"], github:"", img:"" },
    { id:"p3", title:"Employee Management System", desc:"A Flask and MySQL application with employee registration, directory, search, and profile pages.", tech:["Python","Flask","MySQL","HTML","CSS"], github:"", img:"" }
  ],
  resume:{ filename:"Bibek_Kr_Resume.pdf", dataUrl:"" },
  contact:{ email:"bibek@dataanalyst.io", linkedin:"https://linkedin.com/in/bibek", github:"https://github.com/bibek", twitter:"https://twitter.com/bibek", whatsapp:"9779800000000" }
};

function mergePortfolioData(savedData){
  const saved=savedData&&typeof savedData==="object"?savedData:{};
  const merged={
    ...DEF,
    ...saved,
    hero:{...DEF.hero,...saved.hero},
    about:{...DEF.about,...saved.about},
    journey:Array.isArray(saved.journey)
      ?saved.journey
        .filter(item=>item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.period==="string"&&item.period.trim()&&typeof item.title==="string"&&item.title.trim())
        .map((item,index)=>({
          id:typeof item.id==="string"?item.id:`journey-${index}`,
          year:typeof item.year==="string"?item.year:typeof item.year==="number"?String(item.year):"",
          period:item.period,
          title:item.title,
          description:typeof item.description==="string"?item.description:""
        }))
      :DEF.journey,
    resume:{...DEF.resume,...saved.resume},
    contact:{...DEF.contact,...saved.contact},
    projects:Array.isArray(saved.projects)?saved.projects:DEF.projects
  };

  if(merged.hero.role==="Data Analyst") merged.hero.role=DEF.hero.role;
  if(merged.hero.tagline==="Transforming raw data into powerful insights. Driven by curiosity, fueled by analytics.") {
    merged.hero.tagline=DEF.hero.tagline;
  }
  if(typeof merged.about.bio==="string"&&merged.about.bio.startsWith("I'm a passionate Data Analyst")) {
    merged.about.bio=DEF.about.bio;
  }
  if(Array.isArray(merged.about.skills)&&merged.about.skills.includes("Power BI")&&merged.about.skills.includes("Tableau")) {
    merged.about.skills=DEF.about.skills;
  }
  const isLegacyProjectSet=merged.projects.length===LEGACY_DEFAULT_PROJECTS.length&&merged.projects.every((project,index)=>
    project.id===LEGACY_DEFAULT_PROJECTS[index][0]&&
    project.title===LEGACY_DEFAULT_PROJECTS[index][1]&&
    project.desc===LEGACY_DEFAULT_PROJECTS[index][2]
  );
  if(isLegacyProjectSet) merged.projects=DEF.projects;

  return merged;
}

function useTilt(s=10){
  const ref=useRef(null);
  const onMove=useCallback(e=>{
    const el=ref.current; if(!el)return;
    const r=el.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    el.style.transform=`perspective(700px) rotateY(${x*s}deg) rotateX(${-y*s}deg) translateZ(8px)`;
  },[s]);
  const onLeave=useCallback(()=>{ if(ref.current) ref.current.style.transform="perspective(700px) rotateY(0) rotateX(0) translateZ(0)"; },[]);
  return {ref,onMouseMove:onMove,onMouseLeave:onLeave};
}

function SocialLinks({contact,className=""}){
  const whatsappNumber=String(contact.whatsapp||"").replace(/\D/g,"");
  const openExternalInNewTab=typeof window!=="undefined"
    &&typeof window.matchMedia==="function"
    &&window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const links=[
    {label:"LinkedIn",href:getSafeUrl(contact.linkedin),icon:<Globe size={17}/>,color:"#0A66C2",textColor:"#FFFFFF",external:true},
    {label:"GitHub",href:getSafeUrl(contact.github),icon:<Code2 size={17}/>,color:"#181717",textColor:"#FFFFFF",external:true},
    {label:"Twitter",href:getSafeUrl(contact.twitter),icon:<Globe size={17}/>,color:"#1D9BF0",textColor:"#FFFFFF",external:true},
    {label:"Email",href:isValidEmail(contact.email)?`mailto:${contact.email}`:"",icon:<Mail size={17}/>,color:"#D93025",textColor:"#FFFFFF",external:false},
    {label:"WhatsApp",href:whatsappNumber.length>=8&&whatsappNumber.length<=15?`https://wa.me/${whatsappNumber}`:"",icon:<MessageCircle size={17}/>,color:"#25D366",textColor:"#062D16",external:true}
  ].filter(link=>link.href);

  if(!links.length)return null;
  return(
    <ul className={`social-links ${className}`} aria-label="Social and contact links">
      {links.map(link=>(
        <li key={link.label}>
          <a
            className="social-link"
            href={link.href}
            aria-label={link.label}
            title={link.label}
            style={{"--social-brand":link.color,"--social-brand-text":link.textColor}}
            target={link.external&&openExternalInNewTab?"_blank":undefined}
            rel={link.external?"noopener noreferrer":undefined}
          >
            {link.icon}<span className="social-link-label" aria-hidden="true">{link.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function RevealProject({children,delay=0}){
  const ref=useReveal();
  return(
    <div ref={ref} className="pc-wrap" style={{transitionDelay:`${delay}s`}}>
      {children}
    </div>
  );
}

function RevealJourney({children,delay=0}){
  const ref=useReveal();
  return(
    <li ref={ref} className="journey-card" style={{transitionDelay:`${delay}s`}}>
      {children}
    </li>
  );
}

function ProjectCard({p,theme,isAdmin,onEdit,onDelete}){
  const {s1,txt,t2,bdr,ac}=theme;
  const {ref,onMouseMove,onMouseLeave}=useTilt(8);
  const projectUrl=getSafeUrl(p.github);
  const trackGlow=e=>{
    const el=e.currentTarget,r=el.getBoundingClientRect();
    el.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
    el.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
    onMouseMove(e);
  };
  const resetCard=e=>{
    onMouseLeave();
    e.currentTarget.style.borderColor=bdr;
    e.currentTarget.style.boxShadow="none";
  };
  return(
    <div ref={ref} onMouseMove={trackGlow} onMouseLeave={resetCard}
      style={{background:s1,border:`1px solid ${bdr}`,borderRadius:16,padding:24,display:"flex",flexDirection:"column",transition:"border .25s,box-shadow .25s",position:"relative",overflow:"hidden",willChange:"transform"}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor=ac+"66";e.currentTarget.style.boxShadow=`0 16px 50px ${ac}18`;}}>
      {p.img
        ?<img src={p.img} alt={p.title} loading="lazy" decoding="async" style={{width:"100%",height:120,objectFit:"cover",borderRadius:10,marginBottom:14}}/>
        :<div style={{width:"100%",height:90,background:`${ac}10`,borderRadius:10,marginBottom:14,display:"flex",alignItems:"center",justifyContent:"center",border:`1px solid ${ac}22`}}><Cpu size={26} style={{color:ac,opacity:.5}}/></div>}
      <h3 style={{fontSize:15,fontWeight:600,color:txt,marginBottom:7}}>{p.title}</h3>
      <p style={{fontSize:12.5,color:t2,lineHeight:1.7,flex:1,marginBottom:14}}>{p.desc}</p>
      <div style={{display:"flex",flexWrap:"wrap",marginBottom:12}}>
        {(Array.isArray(p.tech)?p.tech:[p.tech]).filter(Boolean).map(t=><span key={t} style={{display:"inline-block",padding:"4px 11px",borderRadius:20,fontSize:11,fontWeight:500,background:ac+"20",color:ac,border:`1px solid ${ac}40`,margin:2}}>{t}</span>)}
      </div>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        {projectUrl&&<a href={projectUrl} target="_blank" rel="noopener noreferrer" style={{color:t2,textDecoration:"none",display:"flex",alignItems:"center",gap:4,fontSize:12,fontWeight:500}}><Code2 size={13}/>Code</a>}
        {isAdmin&&<><button aria-label={`Edit ${p.title}`} onClick={onEdit} style={{marginLeft:"auto",display:"inline-flex",alignItems:"center",gap:5,padding:"5px 11px",borderRadius:6,fontSize:11,fontWeight:500,background:ac+"20",color:ac,border:`1px solid ${ac}40`,cursor:"pointer"}}><Edit2 size={11}/></button>
        <button aria-label={`Delete ${p.title}`} onClick={onDelete} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:28,height:28,borderRadius:6,background:"#ff444420",color:"#ff6666",border:"1px solid #ff444440",cursor:"pointer"}}><Trash2 size={12}/></button></>}
      </div>
    </div>
  );
}

function PortfolioModal({title,onClose,children,theme}){
  const {s1,txt,t2,bdr}=theme;
  const dialogRef=useRef(null);
  useEffect(()=>{
    const previousFocus=document.activeElement;
    const dialog=dialogRef.current;
    const firstFocusable=dialog?.querySelector('input:not([disabled]):not([type="file"]), textarea:not([disabled])')
      ||dialog?.querySelector('button:not([disabled]), a[href]');
    firstFocusable?.focus();
    return ()=>previousFocus instanceof HTMLElement&&previousFocus.focus();
  },[]);
  const trapFocus=e=>{
    if(e.key==="Escape"){onClose();return;}
    if(e.key!=="Tab")return;
    const focusable=Array.from(dialogRef.current?.querySelectorAll('input:not([disabled]):not([type="file"]), textarea:not([disabled]), button:not([disabled]), a[href]')||[]);
    if(!focusable.length){e.preventDefault();return;}
    const first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  };
  return(
    <div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.8)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20,backdropFilter:"blur(6px)"}}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onKeyDown={trapFocus} style={{background:s1,border:`1px solid ${bdr}`,borderRadius:20,padding:30,width:"100%",maxWidth:500,maxHeight:"88vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
          <h2 style={{fontSize:18,fontWeight:700,color:txt}}>{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:t2}}><X size={20}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormInput({label,val,onChange,ta,type="text",ph="",theme}){
  const {s2,txt,bdr}=theme;
  const id=useId();
  return(
    <div style={{marginBottom:14}}>
      {label&&<label htmlFor={id} style={{fontSize:11,fontWeight:600,color:theme.t2,display:"block",marginBottom:5,letterSpacing:.6,textTransform:"uppercase"}}>{label}</label>}
      {ta
        ?<textarea id={id} value={val} onChange={onChange} rows={3} placeholder={ph} style={{width:"100%",padding:"10px 13px",background:s2,border:`1px solid ${bdr}`,borderRadius:8,color:txt,fontFamily:"Poppins,sans-serif",fontSize:13,outline:"none",resize:"vertical",minHeight:80}}/>
        :<input id={id} type={type} value={val} onChange={onChange} placeholder={ph} style={{width:"100%",padding:"10px 13px",background:s2,border:`1px solid ${bdr}`,borderRadius:8,color:txt,fontFamily:"Poppins,sans-serif",fontSize:13,outline:"none"}}/>}
    </div>
  );
}

function SaveCancelRow({onSave,onCancel,theme}){
  const {ac,at}=theme;
  return(
    <div style={{display:"flex",gap:10,marginTop:6}}>
      <button onClick={onSave} style={{flex:1,background:ac,color:at,border:"none",padding:"11px 0",borderRadius:9,fontWeight:600,cursor:"pointer",fontFamily:"Poppins,sans-serif",fontSize:13}}>Save</button>
      <button onClick={onCancel} style={{background:"transparent",color:ac,border:`1.5px solid ${ac}`,padding:"11px 20px",borderRadius:9,fontWeight:600,cursor:"pointer",fontFamily:"Poppins,sans-serif",fontSize:13}}>Cancel</button>
    </div>
  );
}

export default function Portfolio(){
  const [tKey,setTKey]   = useState("midnight");
  const T = THEMES[tKey];
  const {bg,s1,s2,txt,t2,bdr,ac,at,nav} = T;
  const dk = tKey!=="lightBlue";

  /* ── Core state ── */
  const [data,setData]     = useState(DEF);
  const [isAdmin,setIsAdmin] = useState(false);
  const [showLogin,setShowLogin] = useState(false);
  const [loginPw,setLoginPw] = useState("");
  const [loginErr,setLoginErr] = useState("");
  const [editSec,setEditSec] = useState(null);
  const [editD,setEditD]   = useState({});
  const [toast,setToast]   = useState(null);
  const [activeNav,setActiveNav] = useState("home");
  const [mobileMenuOpen,setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const [newSkill,setNewSkill] = useState("");
  const [newProj,setNewProj] = useState({title:"",desc:"",tech:"",github:"",img:""});
  const [editProj,setEditProj] = useState(null);
  const [showAddP,setShowAddP] = useState(false);
  const [scrolled,setScrolled] = useState(false);
  const [loaded,setLoaded] = useState(false);

  /* ── Message state ── */
  const [msgName,setMsgName]   = useState("");
  const [msgEmail,setMsgEmail] = useState("");
  const [msgText,setMsgText]   = useState("");
  const [msgSending,setMsgSending] = useState(false);
  const [msgSent,setMsgSent]   = useState(false);
  const [messages,setMessages] = useState([]);
  const [showInbox,setShowInbox] = useState(false);
  const [unread,setUnread]     = useState(0);

  useEffect(()=>{
    const fn=()=>setScrolled(window.scrollY>30);
    window.addEventListener("scroll",fn,{passive:true});
    return ()=>window.removeEventListener("scroll",fn);
  },[]);

  useEffect(()=>{
    if(!mobileMenuOpen)return undefined;
    const handleKeyDown=event=>{
      if(event.key==="Escape"){
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown",handleKeyDown);
    return ()=>document.removeEventListener("keydown",handleKeyDown);
  },[mobileMenuOpen]);

  useEffect(()=>{
    (async()=>{
      try{
        const d=await storageService.get(SK);
        if(d?.value){
          try { setData(mergePortfolioData(JSON.parse(d.value))); } catch { showT("Saved portfolio data could not be read","warn"); }
        }
        const t=await storageService.get("pf_theme"); if(t?.value&&THEMES[t.value]) setTKey(t.value);
        const m=await storageService.get("pf_msgs");
        if(m?.value){
          try {
            const a=JSON.parse(m.value);
            if(Array.isArray(a)){ setMessages(a); setUnread(a.filter(x=>!x.read).length); }
          } catch { showT("Saved messages could not be read","warn"); }
        }
      }catch{ showT("Browser storage could not be read; current changes may not persist","warn"); }
      setLoaded(true);
    })();
  },[]);

  const showT = (msg,type="ok")=>{ setToast({msg,type}); setTimeout(()=>setToast(null),3000); };
  const persist = async(key,value)=>{
    try{
      const saved=await storageService.set(key,value);
      if(!saved) showT("Storage is unavailable; changes last only for this session","warn");
      return saved;
    }catch{
      showT("Could not save to browser storage","warn");
      return false;
    }
  };
  const save=async d=>persist(SK,JSON.stringify(d));

  const cycleTheme = async()=>{
    const next=TKS[(TKS.indexOf(tKey)+1)%TKS.length];
    setTKey(next); await persist("pf_theme",next);
  };

  const handleLogin = async()=>{
    const now = Date.now();
    if(failLog.lockUntil > now){
      const s = Math.ceil((failLog.lockUntil-now)/1000);
      setLoginErr(`Too many attempts. Wait ${s}s`); return;
    }
    try{
      const h = await hashStr(loginPw);
      if(h === ADMIN_HASH){
        failLog.count=0; failLog.lockUntil=0;
        setIsAdmin(true); setShowLogin(false); setLoginPw(""); setLoginErr(""); showT("Welcome, Admin!");
      } else {
        failLog.count++;
        if(failLog.count>=3) failLog.lockUntil = Date.now()+30000;
        setLoginErr(failLog.count>=3 ? "Locked 30s — too many attempts" : `Wrong password (${3-failLog.count} tries left)`);
      }
    }catch(e){ setLoginErr("Error — try again"); }
  };

  const openEdit = s=>{ setEditSec(s); setEditD(JSON.parse(JSON.stringify(data[s]))); };
  const saveEdit = async()=>{
    if(editSec==="contact"){
      if(editD.email && !isValidEmail(editD.email)){showT("Enter a valid email","warn");return;}
      for(const field of ["linkedin","github","twitter"]){
        if(editD[field]&&!getSafeUrl(editD[field])){showT(`${field} must be a valid web URL`,"warn");return;}
      }
    }
    if(editSec==="journey"&&(!Array.isArray(editD)||editD.some(item=>!item||!/^\d{4}$/.test(String(item.year||"").trim())||!String(item.title||"").trim()))){
      showT("Add a four-digit year and title to each milestone","warn");return;
    }
    const updatedValue=editSec==="journey"
      ?editD.map(item=>({...item,year:String(item.year).trim(),period:String(item.period||"").trim(),title:String(item.title).trim(),description:String(item.description||"").trim()}))
      :editD;
    const u={...data,[editSec]:updatedValue}; setData(u); setEditSec(null);
    if(await save(u)) showT("Saved!");
  };
  const addJourneyMilestone=()=>setEditD(items=>[...items,{
    id:`journey-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    year:"",
    period:"",
    title:"",
    description:""
  }]);
  const updateJourneyMilestone=(index,updates)=>setEditD(items=>items.map((item,itemIndex)=>itemIndex===index?{...item,...updates}:item));
  const removeJourneyMilestone=index=>setEditD(items=>items.filter((_,itemIndex)=>itemIndex!==index));

  const delProj = async id=>{
    const u={...data,projects:data.projects.filter(p=>p.id!==id)};
    setData(u); if(await save(u)) showT("Deleted","warn");
  };
  const addProj = async()=>{
    if(!newProj.title.trim()){showT("Project title is required","warn");return;}
    const p={...newProj,id:"p"+Date.now(),tech:newProj.tech.split(",").map(t=>t.trim()).filter(Boolean)};
    if(newProj.github&&!getSafeUrl(newProj.github)){showT("GitHub URL must be a valid web URL","warn");return;}
    const u={...data,projects:[...data.projects,p]}; setData(u);
    setNewProj({title:"",desc:"",tech:"",github:"",img:""}); setShowAddP(false);
    if(await save(u)) showT("Project added!");
  };
  const saveProj = async()=>{
    if(editProj.github&&!getSafeUrl(editProj.github)){showT("GitHub URL must be a valid web URL","warn");return;}
    const u={...data,projects:data.projects.map(p=>p.id===editProj.id?{...editProj,tech:typeof editProj.tech==="string"?editProj.tech.split(",").map(t=>t.trim()).filter(Boolean):editProj.tech}:p)};
    setData(u); setEditProj(null); if(await save(u)) showT("Updated!");
  };

  const imgUp = async (e,cb)=>{
    const file=e.target.files?.[0]; if(!file)return;
    const error=validateImage(file);
    if(error){ showT(error,"warn"); e.target.value=""; return; }
    try{ cb(await readFileAsDataUrl(file)); }catch(err){ showT(err.message,"warn"); }
  };
  const goTo  = id=>{
    document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    setActiveNav(id);
    if(mobileMenuOpen){
      setMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  };
  const openWA = ()=>{ const n=(data.contact.whatsapp||"").replace(/\D/g,""); if(n) window.open("https://wa.me/"+n,"_blank","noopener,noreferrer"); };

  const sendMsg = async()=>{
    if(!msgName.trim()||!msgEmail.trim()||!msgText.trim()){ showT("Fill all fields","warn"); return; }
    if(!isValidEmail(msgEmail)){ showT("Valid email needed","warn"); return; }
    setMsgSending(true);
    const m={id:"m"+Date.now(),name:msgName.trim(),email:msgEmail.trim(),text:msgText.trim(),time:new Date().toLocaleString(),read:false};
    const arr=[m,...messages]; setMessages(arr); setUnread(arr.filter(x=>!x.read).length);
    const saved=await persist("pf_msgs",JSON.stringify(arr));
    setMsgSending(false); setMsgSent(true); setMsgName(""); setMsgEmail(""); setMsgText("");
    if(saved) showT("Message saved in this browser");
    setTimeout(()=>setMsgSent(false),4000);
  };
  const markRead = async id=>{
    const arr=messages.map(m=>m.id===id?{...m,read:true}:m); setMessages(arr); setUnread(arr.filter(x=>!x.read).length);
    await persist("pf_msgs",JSON.stringify(arr));
  };
  const deleteMsg = async id=>{
    const arr=messages.filter(m=>m.id!==id); setMessages(arr); setUnread(arr.filter(x=>!x.read).length);
    if(await persist("pf_msgs",JSON.stringify(arr))) showT("Deleted","warn");
  };

  const navLinks=["home","about","journey","resume","projects","contact"];

  const css=`
    *{box-sizing:border-box;margin:0;padding:0;}
    .pf{min-height:100vh;background:${bg};color:${txt};font-family:Poppins,system-ui,sans-serif;overflow-x:hidden;}
    .serif{font-family:'Playfair Display',Georgia,serif;}
    .con{max-width:1080px;margin:0 auto;padding:0 24px;}
    .sec{padding:90px 0;}
    @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes spinR{to{transform:rotate(-360deg)}}
    @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
    @keyframes pulse3d{0%,100%{box-shadow:0 0 0 0 ${ac}44}50%{box-shadow:0 0 0 16px transparent}}
    @keyframes navIn{from{opacity:0;transform:translateY(-100%)}to{opacity:1;transform:none}}
    @keyframes toastIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:none}}
    .fi{animation:fadeUp .65s both;}
    .fi2{animation:fadeUp .65s .12s both;}
    .skip-link{position:fixed;top:-60px;left:12px;z-index:2000;padding:10px 14px;background:${ac};color:${at};border-radius:8px;font-weight:600;text-decoration:none;}
    .skip-link:focus{top:12px;}

    /* NAVBAR */
    .nb{
      position:fixed;top:0;left:0;right:0;z-index:500;
      background:${nav};backdrop-filter:blur(22px) saturate(180%);
      border-bottom:1px solid ${bdr};
      box-shadow:0 2px 20px rgba(0,0,0,.18);
      animation:navIn .5s cubic-bezier(.22,.9,.36,1);
      transition:box-shadow .3s,background .3s;
    }
    .nb.scrolled{box-shadow:0 6px 36px rgba(0,0,0,.28);}
    .ni{max-width:1080px;margin:0 auto;padding:0 24px;display:flex;align-items:center;height:62px;gap:8px;}
    .logo{font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:700;color:${ac};cursor:pointer;flex-shrink:0;user-select:none;letter-spacing:.5px;transition:all .25s;background:transparent;border:0;padding:0;}
    .logo:hover{opacity:.82;}
    .logo span{color:${t2};}
    /* Centre links */
    .nav-links{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;list-style:none;}
    .nav-links li{display:flex;}
    .nl{padding:8px 16px;border:0;background:transparent;border-radius:28px;font-family:inherit;font-size:13px;font-weight:500;color:${t2};cursor:pointer;transition:color .25s,background .25s,transform .2s,box-shadow .25s;text-transform:capitalize;white-space:nowrap;user-select:none;}
    .nl:hover{color:${txt};transform:translateY(-1px);}
    .nl.active{color:${at};background:${ac};font-weight:600;box-shadow:0 4px 16px ${ac}55;transform:translateY(-1px);}
    .mobile-menu-toggle{display:none;align-items:center;justify-content:center;width:44px;height:44px;border:1px solid ${bdr};border-radius:10px;background:${s1};color:${txt};cursor:pointer;}
    .mobile-menu-toggle:focus-visible,.nl:focus-visible{outline:2px solid ${ac};outline-offset:3px;}
    /* Right */
    .na{display:flex;align-items:center;gap:7px;flex-shrink:0;}
    .tb{
      display:flex;align-items:center;gap:7px;
      padding:7px 15px 7px 9px;border-radius:22px;
      border:2px solid ${ac}66;
      background:${ac}18;
      color:${txt};cursor:pointer;
      font-family:Poppins,sans-serif;font-size:12.5px;font-weight:600;
      transition:all .22s;
      box-shadow:0 2px 12px ${ac}25;
    }
    .tb:hover{border-color:${ac};background:${ac}30;box-shadow:0 4px 18px ${ac}44;transform:translateY(-1px);}
    .tb:hover{border-color:${ac};color:${ac};background:${ac}10;}
    .sw{width:18px;height:18px;border-radius:50%;background:${ac};box-shadow:0 0 0 2.5px ${bdr},0 0 8px ${ac}80;flex-shrink:0;transition:transform .22s,box-shadow .22s;}
    .tb:hover .sw{transform:scale(1.4) rotate(20deg);box-shadow:0 0 0 2.5px ${ac}55,0 0 14px ${ac};}
    .ab{display:flex;align-items:center;gap:5px;padding:5px 11px;border-radius:20px;border:1.5px solid ${bdr};background:transparent;color:${t2};cursor:pointer;font-family:Poppins,sans-serif;font-size:11.5px;font-weight:500;transition:all .2s;}
    .ab:hover{border-color:${ac};color:${ac};background:${ac}10;}
    .ab.on{border-color:${ac}88;color:${ac};background:${ac}18;}
    .ubadge{position:absolute;top:-5px;right:-5px;background:#ff4444;color:#fff;border-radius:50%;width:15px;height:15px;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid ${nav};}
    @media(max-width:700px){
      .logo{display:block;font-size:19px;}
      .mobile-menu-toggle{display:inline-flex;flex-shrink:0;}
      .tb span,.ab span{display:none;}
      .ni{padding:0 14px;gap:8px;}
      .nav-links{display:none;position:absolute;top:62px;left:0;right:0;flex-direction:column;align-items:stretch;gap:4px;padding:10px 14px 14px;background:${nav};border-bottom:1px solid ${bdr};box-shadow:0 12px 24px rgba(0,0,0,.24);}
      .nav-links.open{display:flex;}
      .nav-links li{width:100%;}
      .nl{width:100%;min-height:44px;padding:12px 14px;text-align:left;font-size:14px;}
    }
    @media(max-width:480px){
      .ni{padding:0 10px;}
      .na{gap:4px;}
      .tb{padding:5px 7px;}
      .ab{padding:5px 8px;}
    }

    /* HERO */
    .hg{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center;min-height:calc(100vh - 62px);padding:80px 0 40px;}
    @media(max-width:768px){.hg{grid-template-columns:1fr;gap:32px;min-height:auto;padding:40px 0;}.pc{display:flex;justify-content:center;order:-1;}}
    .hero-name{font-size:52px;font-weight:700;line-height:1.1;color:${txt};}
    .hero-role{font-size:23px;font-weight:600;line-height:1.35;color:${ac};font-style:italic;margin-bottom:18px;}
    @media(max-width:768px){.hero-name{font-size:36px;}.hero-role{font-size:21px;}}
    /* Photo */
    @keyframes arcSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    @keyframes arcSpinR{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}
    @keyframes glowPulse{0%,100%{filter:drop-shadow(0 0 5px ${ac}99)}50%{filter:drop-shadow(0 0 14px ${ac})}}
    .sphere{position:relative;width:320px;height:320px;animation:floatY 6s ease-in-out infinite;}
    .sphere-wrap{position:relative;width:420px;height:420px;display:inline-flex;align-items:center;justify-content:center;}
    .arc-text{position:absolute;inset:0;animation:arcSpin 22s linear infinite;pointer-events:none;z-index:3;animation:glowPulse 3s ease-in-out infinite,arcSpin 22s linear infinite;}
    .arc-text-r{position:absolute;inset:0;animation:arcSpinR 26s linear infinite;pointer-events:none;z-index:2;}
    .sphere-outer-ring{
      position:absolute;inset:-8px;border-radius:50%;
      background:conic-gradient(from 0deg,${ac}00,${ac}40,${ac}00,${ac}20,${ac}00);
      animation:arcSpin 8s linear infinite;
    }
    @media(max-width:768px){.sphere{width:240px;height:240px;}.sphere-wrap{width:320px;height:320px;}}
    .sphere .gb{position:absolute;inset:-28px;border-radius:50%;background:radial-gradient(ellipse,${ac}28 0%,transparent 68%);}
    .sphere .o1{position:absolute;inset:-12px;border-radius:50%;border:1.5px solid ${ac}55;animation:spin 13s linear infinite;}
    .sphere .od{position:absolute;width:8px;height:8px;border-radius:50%;background:${ac};top:-4px;left:50%;transform:translateX(-50%);box-shadow:0 0 8px ${ac};}
    .sphere .o2{position:absolute;inset:-26px;border-radius:50%;border:1px dashed ${ac}30;animation:spinR 20s linear infinite;}
    .sphere img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:top center;display:block;position:relative;z-index:1;border:3px solid ${ac}88;animation:pulse3d 4s ease-in-out infinite;}
    /* Buttons */
    .btn{background:${ac};color:${at};border:none;padding:14px 32px;border-radius:10px;font-weight:700;font-family:Poppins,sans-serif;cursor:pointer;font-size:15px;transition:all .22s;box-shadow:0 4px 18px ${ac}44;letter-spacing:.3px;}
    .btn:hover{opacity:.88;transform:translateY(-2px);}
    .bto{background:transparent;color:${ac};border:2px solid ${ac};padding:13px 30px;border-radius:10px;font-weight:700;font-family:Poppins,sans-serif;cursor:pointer;font-size:15px;transition:all .22s;letter-spacing:.3px;}
    .bto:hover{background:${ac}15;}
    /* Section */
    .ey{font-size:11px;color:${ac};font-weight:700;letter-spacing:3.5px;text-transform:uppercase;margin-bottom:10px;}
    .st{font-family:'Playfair Display',Georgia,serif;font-size:38px;font-weight:700;color:${txt};}
    .sd{width:52px;height:3px;background:linear-gradient(90deg,${ac},${ac}44);border-radius:2px;margin:12px 0 46px;}
    .ag{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:start;}
    @media(max-width:768px){.ag{grid-template-columns:1fr;gap:30px;}}
    .journey-list{position:relative;display:grid;gap:16px;max-width:820px;margin:0 auto;}
    .journey-list::before{content:"";position:absolute;left:19px;top:20px;bottom:20px;width:2px;background:linear-gradient(${ac}88,${ac}18);}
    .journey-card{position:relative;margin-left:54px;opacity:0;transform:translateY(40px);transition:opacity .6s ease,transform .6s cubic-bezier(.22,.9,.36,1);}
    .journey-card-content{padding:22px 24px;background:${s1};border:1px solid ${bdr};border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.12);transition:transform .22s,border-color .22s,box-shadow .22s;}
    @media(hover:hover) and (pointer:fine){.journey-card-content:hover{transform:translateY(-3px);border-color:${ac}99;box-shadow:0 16px 36px ${ac}22;}}
    .journey-card::before{content:"";position:absolute;left:-42px;top:26px;width:12px;height:12px;border-radius:50%;background:${ac};border:4px solid ${s2};box-shadow:0 0 0 1px ${ac}88;}
    .journey-meta{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:10px;}
    .journey-year{color:${ac};font-size:15px;font-weight:700;letter-spacing:.4px;}
    .journey-period{display:inline-flex;align-items:center;padding:5px 11px;border:1px solid ${ac}44;border-radius:20px;background:${ac}15;color:${ac};font-size:11px;font-weight:700;letter-spacing:.4px;}
    @media(max-width:600px){.journey-list::before{left:15px;}.journey-card{margin-left:42px;}.journey-card-content{padding:18px 16px;}.journey-card::before{left:-34px;}}
    .pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px;}
    .pc-wrap{opacity:0;transform:translateY(40px);transition:opacity .6s ease,transform .6s cubic-bezier(.22,.9,.36,1);}
    @media(prefers-reduced-motion:reduce){
      .pf *, .pf *::before, .pf *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important;}
      .pc-wrap{opacity:1;transform:none;}
    }
    @media(max-width:640px){.pg{grid-template-columns:1fr;}}
    .cg{display:grid;grid-template-columns:1fr 1fr;gap:40px;max-width:840px;margin:0 auto;}
    @media(max-width:700px){.cg{grid-template-columns:1fr;}}
    /* Input */
    .inp{width:100%;padding:10px 13px;background:${s2};border:1px solid ${bdr};border-radius:8px;color:${txt};font-family:Poppins,sans-serif;font-size:13px;outline:none;transition:border .2s;}
    .inp:focus{border-color:${ac};}
    textarea.inp{resize:vertical;min-height:86px;}
    /* Social links */
    .social-links{display:flex;align-items:center;flex-wrap:wrap;gap:9px;list-style:none;padding:0;}
    .social-link{display:inline-flex;align-items:center;justify-content:flex-start;gap:0;max-width:44px;height:44px;padding:0 12px;overflow:hidden;border:1.5px solid ${bdr};border-radius:24px;color:${t2};background:transparent;text-decoration:none;white-space:nowrap;transition:max-width .28s cubic-bezier(.22,.9,.36,1),color .22s,background .22s,border-color .22s,box-shadow .22s,transform .22s;}
    .social-link-label{max-width:0;margin-left:0;overflow:hidden;opacity:0;transform:translateX(-4px);transition:max-width .28s,opacity .2s,margin-left .28s,transform .28s;}
    .social-link:hover,.social-link:focus-visible{max-width:150px;color:var(--social-brand-text);background:var(--social-brand);border-color:var(--social-brand);box-shadow:0 6px 18px rgba(0,0,0,.2);transform:translateY(-3px);}
    .social-link:focus-visible{outline:2px solid ${ac};outline-offset:3px;}
    .social-link:hover .social-link-label,.social-link:focus-visible .social-link-label{max-width:90px;margin-left:8px;opacity:1;transform:none;}
    .hero-social-links{margin-top:18px;}
    .about-social-links{margin-top:18px;}
    @media(hover:none){.social-link{max-width:150px;color:var(--social-brand-text);background:var(--social-brand);border-color:var(--social-brand);}.social-link-label{max-width:90px;margin-left:8px;opacity:1;transform:none;}}
    .skill-chip{display:inline-block;padding:5px 13px;border-radius:20px;font-size:12px;font-weight:500;background:${ac}20;color:${ac};border:1px solid ${ac}40;margin:3px;transition:transform .24s cubic-bezier(.22,.9,.36,1),background .24s,color .24s,border-color .24s,box-shadow .24s;}
    .skill-chip:hover{transform:translateY(-4px) scale(1.07);background:${ac}35;color:${txt};border-color:${ac};box-shadow:0 7px 18px ${ac}35;}
    /* WhatsApp */
    .wa{display:inline-flex;align-items:center;gap:10px;padding:13px 26px;border-radius:11px;background:linear-gradient(135deg,#25D366,#1aad55);color:#fff;font-weight:700;font-size:15px;cursor:pointer;border:none;font-family:Poppins,sans-serif;transition:all .22s;box-shadow:0 5px 20px rgba(37,211,102,.35);}
    .wa:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(37,211,102,.5);}
    /* Acbar */
    .acbar{width:100%;height:1px;background:linear-gradient(90deg,transparent,${ac}44,transparent);}
    /* Toast */
    .toast{position:fixed;top:72px;right:22px;z-index:9999;padding:12px 18px;border-radius:10px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:8px;animation:toastIn .28s;box-shadow:0 10px 28px rgba(0,0,0,.35);}
    /* Edit btn */
    .eb{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:6px;font-size:11.5px;font-weight:500;background:${ac}20;color:${ac};border:1px solid ${ac}44;cursor:pointer;transition:all .2s;}
    .eb:hover{background:${ac}32;}
    /* Contact item */
    .ci{display:flex;align-items:center;gap:13px;margin-bottom:20px;text-decoration:none;color:${t2};font-size:13.5px;transition:color .2s;}
    .ci:hover{color:${ac};}
    .ci-ic{width:42px;height:42px;border-radius:10px;background:${ac}20;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s;}
    .ci:hover .ci-ic{background:${ac}35;transform:scale(1.08);}
    /* Resume card */
    .rc{background:linear-gradient(135deg,${ac}10,${ac}04);border:1px solid ${bdr};border-radius:20px;padding:50px;text-align:center;transition:transform .35s,box-shadow .35s;position:relative;overflow:hidden;}
    .rc:hover{transform:perspective(800px) rotateX(3deg) translateY(-4px);box-shadow:0 28px 70px ${ac}22;}
    ::-webkit-scrollbar{width:5px;} ::-webkit-scrollbar-track{background:${s2};} ::-webkit-scrollbar-thumb{background:${bdr};border-radius:3px;}
  `;

  if(!loaded) return <div style={{background:bg,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Poppins,sans-serif",color:ac,fontSize:18}}>Loading…</div>;

  return(
    <>
      <style>{css}</style>
      <div className="pf">
        <a className="skip-link" href="#main-content">Skip to content</a>

        {/* ══ NAVBAR ══ */}
        <nav aria-label="Main navigation" className={`nb${scrolled?" scrolled":""}`}>
          <div className="ni">
            <button type="button" className="logo" aria-label="Go to home" onClick={()=>goTo("home")}>Bibek <span style={{color:t2}}>Kr</span><span style={{color:ac}}>.</span></button>
            <ul id="primary-navigation" className={`nav-links${mobileMenuOpen?" open":""}`}>
              {navLinks.map(n=><li key={n}><button type="button" className={`nl${activeNav===n?" active":""}`} aria-current={activeNav===n?"location":undefined} onClick={()=>goTo(n)}>{n}</button></li>)}
            </ul>
            <div className="na">
              <button className="tb" aria-label={`Cycle theme. Current theme: ${T.n}`} onClick={cycleTheme} title="Cycle theme"><div className="sw"/><span>{T.n}</span></button>
              <div style={{position:"relative",display:"inline-flex"}}>
                <button className={`ab${isAdmin?" on":""}`} aria-label={isAdmin?"Log out of admin":"Open admin login"} onClick={()=>isAdmin?(setIsAdmin(false),showT("Logged out")):setShowLogin(true)}>
                  {isAdmin?<><LogOut size={12}/><span>Exit</span></>:<><Shield size={12}/><span>Admin</span></>}
                </button>
                {unread>0&&<div className="ubadge">{unread>9?"9+":unread}</div>}
              </div>
              {isAdmin&&<button className="ab on" style={{gap:5}} aria-label="Open message inbox" onClick={()=>setShowInbox(true)}>
                <Mail size={12}/><span>{unread>0?`Inbox (${unread})`:"Inbox"}</span>
              </button>}
            </div>
            <button
              ref={menuButtonRef}
              type="button"
              className="mobile-menu-toggle"
              aria-label={mobileMenuOpen?"Close section navigation":"Open section navigation"}
              aria-expanded={mobileMenuOpen}
              aria-controls="primary-navigation"
              onClick={()=>setMobileMenuOpen(open=>!open)}
            >
              {mobileMenuOpen?<X size={20}/>:<Menu size={20}/>}
            </button>
          </div>
        </nav>

        <main id="main-content">
        {/* ══ HERO ══ */}
        <section id="home" style={{background:bg,position:"relative",overflow:"hidden",paddingTop:62}}>
          <div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse 55% 50% at 70% 50%,${ac}10,transparent 68%)`,pointerEvents:"none"}}/>
          <div className="con">
            <div className="hg">
              <div className="fi">
                <div className="ey">Full Stack Developer · Web Application Builder</div>
                <h1 className="serif hero-name">Hi, I'm<br/><span style={{color:ac}}>{data.hero.name}</span></h1>
                <p className="serif hero-role">{data.hero.role}</p>
                <p style={{fontSize:14.5,lineHeight:1.88,color:t2,maxWidth:460,marginBottom:36}}>{data.hero.tagline}</p>
                <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
                  <button className="btn" onClick={()=>goTo("projects")}>View Projects <ChevronRight size={14} style={{marginLeft:3}}/></button>
                  <button className="bto" onClick={()=>goTo("contact")}>Contact Me</button>
                </div>
                <SocialLinks contact={data.contact} className="hero-social-links"/>
                {isAdmin&&<button className="eb" style={{marginTop:18}} onClick={()=>openEdit("hero")}><Edit2 size={11}/>Edit Hero</button>}
              </div>
              <div className="pc">
                <div className="sphere-wrap">
                  {/* Conic glow ring behind everything */}
                  <div className="sphere-outer-ring"/>

                  {/* Arc 1 — top: "Welcome to my Profile" rotating */}
                  <svg className="arc-text" viewBox="0 0 420 420" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
                    <defs>
                      <path id="fullCircle" d="M 210,210 m -195,0 a 195,195 0 1,1 390,0 a 195,195 0 1,1 -390,0" fill="none"/>
                    </defs>
                    <text style={{fill:ac,fontFamily:"Poppins,sans-serif",fontWeight:700,letterSpacing:"8",textTransform:"uppercase"}}
                          fontSize="16">
                      <textPath href="#fullCircle" startOffset="0%">
                        ✦ Welcome to my Profile ✦ Full Stack Developer ✦ Bibek Kr ✦ 
                      </textPath>
                    </text>
                  </svg>

                  {/* The actual sphere */}
                  <div className="sphere" style={{position:"relative",zIndex:2}}>
                    <div className="gb"/>
                    <div className="o1"><div className="od"/></div>
                    <div className="o2"/>
                    <img src={data.hero.image} alt={data.hero.name} fetchPriority="high" decoding="async"/>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="acbar"/>

        {/* ══ ABOUT ══ */}
        <section id="about" className="sec" style={{background:s2}}>
          <div className="con">
            <div className="ag">
              <div className="fi">
                <div className="ey">About Me</div>
                <h2 className="serif st">Building the Web, <span style={{color:ac}}>End to End</span></h2>
                <div className="sd"/>
                <p style={{fontSize:14.5,lineHeight:1.9,color:t2}}>{data.about.bio}</p>
                <SocialLinks contact={data.contact} className="about-social-links"/>
                {isAdmin&&<button className="eb" style={{marginTop:14}} onClick={()=>openEdit("contact")}><Edit2 size={11}/>Edit Social Links</button>}
                {isAdmin&&<button className="eb" style={{marginTop:20}} onClick={()=>openEdit("about")}><Edit2 size={11}/>Edit About</button>}
              </div>
              <div className="fi2">
                <div className="ey">Core Skills</div>
                <div style={{display:"flex",flexWrap:"wrap",marginTop:10}}>
                  {data.about.skills.map(s=><span key={s} className="skill-chip">{s}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="acbar"/>

        {/* ══ JOURNEY ══ */}
        <section id="journey" className="sec" style={{background:bg}}>
          <div className="con">
            <div style={{textAlign:"center",marginBottom:42}}>
              <div className="ey" style={{textAlign:"center"}}>The Path So Far</div>
              <h2 className="serif st" style={{textAlign:"center"}}>My <span style={{color:ac}}>Journey</span></h2>
              <div className="sd" style={{margin:"12px auto 0"}}/>
            </div>
            {data.journey.length>0
              ?<ol className="journey-list" aria-label="Career and learning milestones" style={{listStyle:"none"}}>
                {data.journey.map((milestone,index)=>(
                  <RevealJourney key={milestone.id||index} delay={index*0.12}>
                    <div className="journey-card-content">
                      <div className="journey-meta">
                        <span className="journey-year">{milestone.year}</span>
                        {milestone.period&&<span className="journey-period">{milestone.period}</span>}
                      </div>
                      <h3 style={{fontSize:18,fontWeight:700,color:txt,marginBottom:8}}>{milestone.title}</h3>
                      {milestone.description&&<p style={{fontSize:13.5,lineHeight:1.75,color:t2}}>{milestone.description}</p>}
                    </div>
                  </RevealJourney>
                ))}
              </ol>
              :<p style={{maxWidth:620,margin:"0 auto",textAlign:"center",color:t2,lineHeight:1.7}}>Journey milestones will appear here soon.</p>}
            {isAdmin&&<div style={{textAlign:"center",marginTop:26}}>
              <button className="eb" onClick={()=>openEdit("journey")}><Edit2 size={11}/>Edit Journey</button>
            </div>}
          </div>
        </section>

        <div className="acbar"/>

        {/* ══ RESUME ══ */}
        <section id="resume" className="sec" style={{background:bg}}>
          <div className="con">
            <div style={{textAlign:"center",marginBottom:50}}>
              <div className="ey" style={{textAlign:"center"}}>Career</div>
              <h2 className="serif st" style={{textAlign:"center"}}>My <span style={{color:ac}}>Resume</span></h2>
              <div className="sd" style={{margin:"12px auto 0"}}/>
            </div>
            <div style={{maxWidth:520,margin:"0 auto"}}>
              <div className="rc">
                <div style={{position:"absolute",top:-18,right:-18,width:90,height:90,borderRadius:"50%",background:`${ac}12`,filter:"blur(20px)"}}/>
                <div style={{width:80,height:80,borderRadius:"50%",background:`${ac}20`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 22px",border:`1px solid ${ac}44`}}>
                  <Download size={32} style={{color:ac}}/>
                </div>
                <h3 className="serif" style={{fontSize:20,fontWeight:700,marginBottom:10,color:txt}}>{data.resume.filename}</h3>
                <p style={{color:t2,marginBottom:32,fontSize:13.5,lineHeight:1.7}}>Download my full resume to explore my experience, education, and achievements.</p>
                <div style={{display:"flex",gap:13,justifyContent:"center",flexWrap:"wrap"}}>
                  {data.resume.dataUrl
                    ?<a href={data.resume.dataUrl} download={data.resume.filename} className="btn" style={{textDecoration:"none",display:"inline-flex",alignItems:"center",gap:8}}><Download size={15}/>Download PDF</a>
                    :<button className="btn" style={{opacity:.45,cursor:"not-allowed"}}>No Resume Yet</button>}
                  {isAdmin&&<label className="bto" style={{cursor:"pointer",display:"inline-flex",alignItems:"center",gap:7}}>
                    <Upload size={13}/>{data.resume.dataUrl?"Replace":"Upload PDF"}
                    <input type="file" accept="application/pdf,.pdf" style={{display:"none"}} onChange={async e=>{
                      const file=e.target.files?.[0]; if(!file)return;
                      const error=validatePdf(file);
                      if(error){showT(error,"warn");e.target.value="";return;}
                      try{
                        const dataUrl=await readFileAsDataUrl(file);
                        const updated={...data,resume:{filename:file.name,dataUrl}};
                        setData(updated);if(await save(updated))showT("Resume uploaded!");
                      }catch(err){showT(err.message,"warn");}
                    }}/>
                  </label>}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="acbar"/>

        {/* ══ PROJECTS ══ */}
        <section id="projects" className="sec" style={{background:s2}}>
          <div className="con">
            <div style={{textAlign:"center",marginBottom:16}}>
              <div className="ey" style={{textAlign:"center"}}>My Work</div>
              <h2 className="serif st" style={{textAlign:"center"}}>Featured <span style={{color:ac}}>Projects</span></h2>
              <div className="sd" style={{margin:"12px auto 18px"}}/>
            </div>
            <p style={{color:t2,fontSize:14.5,textAlign:"center",marginBottom:46}}>Full-stack applications built with Flask, SQL databases, and modern web technologies</p>
            {isAdmin&&<div style={{textAlign:"center",marginBottom:34}}>
              <button className="btn" style={{display:"inline-flex",alignItems:"center",gap:7}} onClick={()=>setShowAddP(true)}><Plus size={14}/>Add Project</button>
            </div>}
            <div className="pg">
              {data.projects.map((p,i)=>{
                return <RevealProject key={p.id} delay={i*0.12}><ProjectCard p={p} theme={T} isAdmin={isAdmin} onEdit={()=>setEditProj({...p,tech:Array.isArray(p.tech)?p.tech.join(", "):p.tech})} onDelete={()=>delProj(p.id)}/></RevealProject>;
              })}
            </div>
          </div>
        </section>

        <div className="acbar"/>

        {/* ══ CONTACT ══ */}
        <section id="contact" className="sec" style={{background:bg}}>
          <div className="con">
            <div style={{textAlign:"center",marginBottom:50}}>
              <div className="ey" style={{textAlign:"center"}}>Get In Touch</div>
              <h2 className="serif st" style={{textAlign:"center"}}>Let's <span style={{color:ac}}>Connect</span></h2>
              <div className="sd" style={{margin:"12px auto 0"}}/>
            </div>
            <div className="cg">
              <div className="fi">
                <h3 style={{fontSize:17,fontWeight:600,marginBottom:20,color:txt}}>Contact Info</h3>
                <a href={"mailto:"+data.contact.email} className="ci">
                  <div className="ci-ic"><Mail size={17} style={{color:ac}}/></div>{data.contact.email}
                </a>
                <div style={{marginBottom:26}}>
                  <p style={{fontSize:13,color:t2,marginBottom:13,lineHeight:1.65}}>Message me directly on WhatsApp — I reply fast!</p>
                  <button className="wa" onClick={openWA}><MessageCircle size={19}/>WhatsApp Me</button>
                  {data.contact.whatsapp&&<p style={{fontSize:11,color:t2,marginTop:7}}>+{(data.contact.whatsapp||"").replace(/\D/g,"")}</p>}
                </div>
                <h3 style={{fontSize:15,fontWeight:600,marginBottom:12,color:txt}}>Social Links</h3>
                <SocialLinks contact={data.contact} className="contact-social-links"/>
                {isAdmin&&<button className="eb" style={{marginTop:18}} onClick={()=>openEdit("contact")}><Edit2 size={11}/>Edit Contact & WhatsApp</button>}
              </div>
              <div className="fi2" style={{background:s1,border:`1px solid ${bdr}`,borderRadius:16,padding:26}}>
                {msgSent?(
                  <div style={{textAlign:"center",padding:"28px 0"}}>
                    <div style={{width:60,height:60,borderRadius:"50%",background:ac+"20",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}><Check size={26} style={{color:ac}}/></div>
                    <h3 style={{fontSize:16,fontWeight:700,color:txt,marginBottom:7}}>Message Saved</h3>
                    <p style={{color:t2,fontSize:13,lineHeight:1.6}}>Thanks <strong style={{color:ac}}>{msgName||"there"}</strong>! This demo saves the message in this browser only; it has not been sent by email.</p>
                    <button className="bto" style={{marginTop:18,fontSize:13,padding:"8px 20px"}} onClick={()=>setMsgSent(false)}>Send Another</button>
                  </div>
                ):(
                  <>
                    <h3 style={{fontSize:17,fontWeight:600,marginBottom:18,color:txt}}>Send a Message</h3>
                    <p style={{fontSize:12,color:t2,lineHeight:1.6,marginBottom:14}}>Demo form: messages are saved only in this browser and are not emailed.</p>
                    <input aria-label="Your name" required placeholder="Your Name *" className="inp" value={msgName} onChange={e=>setMsgName(e.target.value)} style={{width:"100%",marginBottom:10}}/>
                    <input aria-label="Your email" required type="email" placeholder="Your Email *" className="inp" value={msgEmail} onChange={e=>setMsgEmail(e.target.value)} style={{width:"100%",marginBottom:10}}/>
                    <textarea aria-label="Your message" required placeholder="Your Message *" className="inp" rows={4} value={msgText} onChange={e=>setMsgText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&e.ctrlKey&&sendMsg()} style={{width:"100%",marginBottom:14}}/>
                    <button className="btn" style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:msgSending?.65:1}} onClick={sendMsg} disabled={msgSending}>
                      {msgSending?<><div style={{width:14,height:14,border:`2px solid ${at}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>Sending…</>:<><MessageCircle size={14}/>Send Message</>}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
        </main>

        {/* FOOTER */}
        <footer style={{background:s1,borderTop:`1px solid ${bdr}`,padding:"24px 0",textAlign:"center"}}>
          <p style={{color:t2,fontSize:13}}>Made with ❤️ by <span style={{color:ac,fontWeight:600}}>{data.hero.name}</span> · {data.hero.role}</p>
        </footer>

        {/* ══ MODALS ══ */}

        {showLogin&&(
          <PortfolioModal theme={T} title="Admin Login" onClose={()=>{setShowLogin(false);setLoginPw("");setLoginErr("");}}>
            <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:18,color:t2,fontSize:13}}><Shield size={18} style={{color:ac}}/>Enter your admin password</div>
            <div style={{marginBottom:14}}>
              <label style={{fontSize:11,fontWeight:600,color:t2,display:"block",marginBottom:5,letterSpacing:.6,textTransform:"uppercase"}}>Password</label>
              <input type="password" placeholder="Enter password" className="inp" value={loginPw} onChange={e=>setLoginPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} autoFocus style={{width:"100%"}}/>
            </div>
            {loginErr&&<div style={{color:"#ff7777",fontSize:13,marginBottom:12,display:"flex",alignItems:"center",gap:6}}><AlertTriangle size={14}/>{loginErr}</div>}
            <div style={{display:"flex",gap:10}}>
              <button onClick={handleLogin} style={{flex:1,background:ac,color:at,border:"none",padding:"11px 0",borderRadius:9,fontWeight:600,cursor:"pointer",fontFamily:"Poppins,sans-serif",fontSize:13}}>Login</button>
              <button onClick={()=>{setShowLogin(false);setLoginPw("");setLoginErr("");}} style={{background:"transparent",color:ac,border:`1.5px solid ${ac}`,padding:"11px 20px",borderRadius:9,fontWeight:600,cursor:"pointer",fontFamily:"Poppins,sans-serif",fontSize:13}}>Cancel</button>
            </div>
            <p style={{color:t2,fontSize:11,marginTop:14,textAlign:"center",opacity:.8}}>Demo login only — not production authentication.</p>
          </PortfolioModal>
        )}

        {editSec==="hero"&&(
          <PortfolioModal theme={T} title="Edit Hero" onClose={()=>setEditSec(null)}>
            <FormInput theme={T} label="Name" val={editD.name||""} onChange={e=>setEditD({...editD,name:e.target.value})}/>
            <FormInput theme={T} label="Role" val={editD.role||""} onChange={e=>setEditD({...editD,role:e.target.value})}/>
            <FormInput theme={T} label="Tagline" ta val={editD.tagline||""} onChange={e=>setEditD({...editD,tagline:e.target.value})}/>
            <div style={{marginBottom:18}}>
              <label style={{fontSize:11,fontWeight:600,color:t2,display:"block",marginBottom:8,letterSpacing:.6,textTransform:"uppercase"}}>Profile Photo</label>
              {editD.image&&<img src={editD.image} alt="" style={{width:76,height:76,borderRadius:"50%",objectFit:"cover",objectPosition:"top",marginBottom:9,display:"block",border:`2px solid ${ac}55`}}/>}
              <label className="eb" style={{cursor:"pointer"}}><Upload size={11}/>Upload Photo<input type="file" accept="image/*" style={{display:"none"}} onChange={e=>imgUp(e,u=>setEditD({...editD,image:u}))}/></label>
            </div>
            <SaveCancelRow theme={T} onSave={saveEdit} onCancel={()=>setEditSec(null)}/>
          </PortfolioModal>
        )}

        {editSec==="about"&&(
          <PortfolioModal theme={T} title="Edit About" onClose={()=>setEditSec(null)}>
            <FormInput theme={T} label="Bio" ta val={editD.bio||""} onChange={e=>setEditD({...editD,bio:e.target.value})}/>
            <div style={{marginBottom:14}}>
              <label style={{fontSize:11,fontWeight:600,color:t2,display:"block",marginBottom:8,letterSpacing:.6,textTransform:"uppercase"}}>Skills — tap to remove</label>
              <div style={{display:"flex",flexWrap:"wrap",marginBottom:10}}>
                {(editD.skills||[]).map(s=><span key={s} style={{display:"inline-block",padding:"4px 11px",borderRadius:20,fontSize:12,fontWeight:500,background:ac+"20",color:ac,border:`1px solid ${ac}40`,margin:2,cursor:"pointer"}} onClick={()=>setEditD({...editD,skills:editD.skills.filter(x=>x!==s)})}>{s} ×</span>)}
              </div>
              <div style={{display:"flex",gap:8}}>
                <input className="inp" placeholder="Add skill…" value={newSkill} onChange={e=>setNewSkill(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&newSkill.trim()){setEditD({...editD,skills:[...(editD.skills||[]),newSkill.trim()]});setNewSkill("");}}} style={{flex:1}}/>
                <button className="btn" style={{padding:"10px 16px",fontSize:13}} onClick={()=>{if(newSkill.trim()){setEditD({...editD,skills:[...(editD.skills||[]),newSkill.trim()]});setNewSkill("");}}}>Add</button>
              </div>
            </div>
            <SaveCancelRow theme={T} onSave={saveEdit} onCancel={()=>setEditSec(null)}/>
          </PortfolioModal>
        )}

        {editSec==="journey"&&(
          <PortfolioModal theme={T} title="Edit Journey" onClose={()=>setEditSec(null)}>
            <p style={{fontSize:12,color:t2,lineHeight:1.6,marginBottom:16}}>Add a four-digit year, optional duration, milestone title, and details. Entries appear in the same order as this list.</p>
            <div style={{display:"grid",gap:14,marginBottom:16}}>
              {editD.map((milestone,index)=>(
                <div key={milestone.id||index} role="group" aria-label={`Milestone ${index+1}`} style={{padding:14,border:`1px solid ${bdr}`,borderRadius:12,background:s2}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:12}}>
                    <strong style={{fontSize:12,color:txt}}>Milestone {index+1}</strong>
                    <button type="button" className="eb" aria-label={`Remove milestone ${index+1}`} onClick={()=>removeJourneyMilestone(index)}><Trash2 size={11}/>Remove</button>
                  </div>
                  <FormInput theme={T} label="Year *" type="number" val={milestone.year||""} ph="e.g. 2026" onChange={e=>updateJourneyMilestone(index,{year:e.target.value})}/>
                  <FormInput theme={T} label="Duration" val={milestone.period||""} ph="e.g. 6 months" onChange={e=>updateJourneyMilestone(index,{period:e.target.value})}/>
                  <FormInput theme={T} label="Title *" val={milestone.title||""} ph="What did you learn or build?" onChange={e=>updateJourneyMilestone(index,{title:e.target.value})}/>
                  <FormInput theme={T} label="Description" ta val={milestone.description||""} ph="Add a short summary (optional)" onChange={e=>updateJourneyMilestone(index,{description:e.target.value})}/>
                </div>
              ))}
            </div>
            <button type="button" className="bto" style={{width:"100%",marginBottom:16,padding:10,fontSize:13}} onClick={addJourneyMilestone}><Plus size={14} style={{verticalAlign:"middle",marginRight:6}}/>Add milestone</button>
            <SaveCancelRow theme={T} onSave={saveEdit} onCancel={()=>setEditSec(null)}/>
          </PortfolioModal>
        )}

        {editSec==="contact"&&(
          <PortfolioModal theme={T} title="Edit Contact" onClose={()=>setEditSec(null)}>
            <FormInput theme={T} label="Email" val={editD.email||""} onChange={e=>setEditD({...editD,email:e.target.value})}/>
            <FormInput theme={T} label="LinkedIn URL" val={editD.linkedin||""} onChange={e=>setEditD({...editD,linkedin:e.target.value})}/>
            <FormInput theme={T} label="GitHub URL" val={editD.github||""} onChange={e=>setEditD({...editD,github:e.target.value})}/>
            <FormInput theme={T} label="Twitter URL" val={editD.twitter||""} onChange={e=>setEditD({...editD,twitter:e.target.value})}/>
            <div style={{background:"#25D36615",border:"1px solid #25D36640",borderRadius:10,padding:14,marginBottom:14}}>
              <label style={{fontSize:11,fontWeight:600,color:"#25D366",display:"block",marginBottom:7,letterSpacing:.6,textTransform:"uppercase"}}>WhatsApp Number (with country code)</label>
              <input className="inp" style={{borderColor:"#25D36655"}} value={editD.whatsapp||""} onChange={e=>setEditD({...editD,whatsapp:e.target.value.replace(/\D/g,"")})} placeholder="e.g. 9779800000000"/>
              <p style={{fontSize:11,color:t2,marginTop:6}}>Nepal: 977XXXXXXXXXX · India: 91XXXXXXXXXX</p>
            </div>
            <SaveCancelRow theme={T} onSave={saveEdit} onCancel={()=>setEditSec(null)}/>
          </PortfolioModal>
        )}

        {showAddP&&(
          <PortfolioModal theme={T} title="Add Project" onClose={()=>setShowAddP(false)}>
            <FormInput theme={T} label="Title *" val={newProj.title} onChange={e=>setNewProj({...newProj,title:e.target.value})}/>
            <FormInput theme={T} label="Description" ta val={newProj.desc} onChange={e=>setNewProj({...newProj,desc:e.target.value})}/>
            <FormInput theme={T} label="Tech Stack (comma separated)" val={newProj.tech} onChange={e=>setNewProj({...newProj,tech:e.target.value})}/>
            <FormInput theme={T} label="GitHub URL" val={newProj.github} onChange={e=>setNewProj({...newProj,github:e.target.value})}/>
            <div style={{marginBottom:16}}>
              <label style={{fontSize:11,fontWeight:600,color:t2,display:"block",marginBottom:7,letterSpacing:.6,textTransform:"uppercase"}}>Project Image</label>
              {newProj.img&&<img src={newProj.img} alt="" style={{width:80,height:50,objectFit:"cover",borderRadius:6,marginBottom:8,display:"block"}}/>}
              <label className="eb" style={{cursor:"pointer"}}><Upload size={11}/>Upload<input type="file" accept="image/*" style={{display:"none"}} onChange={e=>imgUp(e,u=>setNewProj({...newProj,img:u}))}/></label>
            </div>
            <SaveCancelRow theme={T} onSave={addProj} onCancel={()=>setShowAddP(false)}/>
          </PortfolioModal>
        )}

        {editProj&&(
          <PortfolioModal theme={T} title="Edit Project" onClose={()=>setEditProj(null)}>
            <FormInput theme={T} label="Title" val={editProj.title||""} onChange={e=>setEditProj({...editProj,title:e.target.value})}/>
            <FormInput theme={T} label="Description" ta val={editProj.desc||""} onChange={e=>setEditProj({...editProj,desc:e.target.value})}/>
            <FormInput theme={T} label="Tech Stack (comma separated)" val={editProj.tech||""} onChange={e=>setEditProj({...editProj,tech:e.target.value})}/>
            <FormInput theme={T} label="GitHub URL" val={editProj.github||""} onChange={e=>setEditProj({...editProj,github:e.target.value})}/>
            <div style={{marginBottom:16}}>
              <label style={{fontSize:11,fontWeight:600,color:t2,display:"block",marginBottom:7,letterSpacing:.6,textTransform:"uppercase"}}>Project Image</label>
              {editProj.img&&<img src={editProj.img} alt="" style={{width:80,height:50,objectFit:"cover",borderRadius:6,marginBottom:8,display:"block"}}/>}
              <label className="eb" style={{cursor:"pointer"}}><Upload size={11}/>Change<input type="file" accept="image/*" style={{display:"none"}} onChange={e=>imgUp(e,u=>setEditProj({...editProj,img:u}))}/></label>
            </div>
            <SaveCancelRow theme={T} onSave={saveProj} onCancel={()=>setEditProj(null)}/>
          </PortfolioModal>
        )}

        {showInbox&&(
          <PortfolioModal theme={T} title={`Inbox ${unread>0?"("+unread+" new)":""}`} onClose={()=>setShowInbox(false)}>
            {messages.length===0?(
              <div style={{textAlign:"center",padding:"36px 0",color:t2}}>
                <Mail size={38} style={{opacity:.3,marginBottom:10}}/>
                <p style={{fontSize:14}}>No messages yet.</p>
                <p style={{fontSize:12,marginTop:5,opacity:.7}}>Messages from contact form appear here.</p>
              </div>
            ):(
              <div style={{display:"flex",flexDirection:"column",gap:10,maxHeight:"58vh",overflowY:"auto"}}>
                {messages.map(m=>(
                  <div key={m.id} style={{background:m.read?s2:`${ac}12`,border:`1px solid ${m.read?bdr:ac+"44"}`,borderRadius:11,padding:14,cursor:"pointer"}} onClick={()=>markRead(m.id)}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:7}}>
                      <div style={{display:"flex",alignItems:"center",gap:7}}>
                        {!m.read&&<div style={{width:7,height:7,borderRadius:"50%",background:ac,flexShrink:0}}/>}
                        <div>
                          <p style={{fontWeight:600,fontSize:13.5,color:txt}}>{m.name}</p>
                          <p style={{fontSize:12,color:ac}}>{m.email}</p>
                        </div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:7}}>
                        <span style={{fontSize:10.5,color:t2}}>{m.time}</span>
                        <button aria-label={`Delete message from ${m.name}`} onClick={e=>{e.stopPropagation();deleteMsg(m.id);}} style={{display:"flex",alignItems:"center",justifyContent:"center",width:26,height:26,borderRadius:6,background:"#ff444420",color:"#ff6666",border:"1px solid #ff444440",cursor:"pointer"}}><Trash2 size={11}/></button>
                      </div>
                    </div>
                    <p style={{fontSize:12.5,color:t2,lineHeight:1.65,whiteSpace:"pre-wrap",wordBreak:"break-word"}}>{m.text}</p>
                    <a href={`mailto:${m.email}?subject=Re: Your message&body=Hi ${m.name},%0A%0A`} style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11.5,color:ac,textDecoration:"none",fontWeight:500,marginTop:8,padding:"4px 11px",border:`1px solid ${ac}40`,borderRadius:18}}><Mail size={11}/>Reply via Email</a>
                  </div>
                ))}
              </div>
            )}
            {messages.length>0&&<div style={{marginTop:14,textAlign:"right"}}>
              <button className="bto" style={{fontSize:12,padding:"6px 15px"}} onClick={async()=>{setMessages([]);setUnread(0);if(await persist("pf_msgs","[]"))showT("Cleared","warn");}}>Clear All</button>
            </div>}
          </PortfolioModal>
        )}

        {toast&&(
          <div className="toast" role="status" aria-live="polite" style={{background:toast.type==="warn"?"#2a1212":(dk?"#0d1d0d":"#eaf5ea"),color:toast.type==="warn"?"#ff8888":"#44bb44",border:`1px solid ${toast.type==="warn"?"#ff333330":"#33aa3330"}`}}>
            {toast.type==="warn"?<AlertTriangle size={14}/>:<Check size={14}/>}{toast.msg}
          </div>
        )}
      </div>
    </>
  );
}