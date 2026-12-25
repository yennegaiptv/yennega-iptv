import {auth,db} from "./firebase-config.js";
import {onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {collection,doc,getDoc,getDocs,addDoc,setDoc,updateDoc,query,where,orderBy,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const ADMIN_UID="S5LhjYqgztUQRktO3GEni6SboAx2";
const $=id=>document.getElementById(id);
const money=n=>Number(n||0).toLocaleString("fr-FR")+" FCFA";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const page=location.pathname.split("/").pop()||"index.html";
const params=new URLSearchParams(location.search);
let user=null,settings={};
const isAdmin=()=>user?.uid===ADMIN_UID;
const msg=t=>{if($("message"))$("message").textContent=t};
const ERRORS={"auth/email-already-in-use":"Un compte existe déjà avec cet email.","auth/invalid-credential":"Email ou mot de passe incorrect.","auth/invalid-email":"Adresse email invalide.","auth/weak-password":"Mot de passe trop faible.","auth/too-many-requests":"Trop de tentatives. Réessayez plus tard.","auth/network-request-failed":"Pas de connexion Internet.","permission-denied":"Action non autorisée."};
const errorText=e=>ERRORS[e.code]||e.message;
const today=()=>new Date().toLocaleDateString("sv-SE");
const goLogin=()=>location.replace("connexion.html?next="+page);
const afterLogin=()=>{const n=params.get("next");location.href=/^[a-z-]+\.html$/.test(n||"")?n:"mon-compte.html"};

function status(o){
  if(o.status==="active")return o.expiresAt&&String(o.expiresAt)<today()?["Expiré","bad"]:["Actif","ok"];
  if(o.status==="rejected")return ["Rejetée","bad"];
  if(o.status==="pending_activation")return ["Payé, activation en attente","wait"];
  return o.paymentReference?["Paiement en vérification","wait"]:["À payer","wait"];
}
const payable=o=>["pending_payment","rejected"].includes(o.status)&&o.paymentStatus!=="paid";
const card=(o,extra="")=>{const [label,tone]=status(o);return `<article class="order"><div class="row"><b>${esc(o.planName)} · ${money(o.price)}</b><span class="tag ${tone}">${label}</span></div>${extra}</article>`};

function nav(){
  const links=[["index.html","Accueil"],["offres.html","Offres"]];
  if(user)links.push(["mes-commandes.html","Mes commandes"],["mon-compte.html","Mon compte"]);
  if(isAdmin())links.push(["admin.html","Administration"]);
  if(!user)links.push(["connexion.html","Connexion"],["inscription.html","Inscription"]);
  document.querySelector("nav").innerHTML=links.map(([h,t])=>`<a href="${h}"${h===page?' aria-current="page"':""}>${t}</a>`).join("");
}

function form(id,action){
  const f=$(id);if(!f)return;
  f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true;msg("");
    try{await action(f)}catch(x){msg(errorText(x))}finally{b.disabled=false}};
}

form("register-form",async()=>{
  const name=$("name").value.trim();
  const c=await createUserWithEmailAndPassword(auth,$("email").value,$("password").value);
  await updateProfile(c.user,{displayName:name});
  await setDoc(doc(db,"users",c.user.uid),{uid:c.user.uid,email:c.user.email,displayName:name,phone:$("phone").value.trim(),role:"customer",createdAt:serverTimestamp()});
  afterLogin();
});
form("login-form",async()=>{await signInWithEmailAndPassword(auth,$("email").value,$("password").value);afterLogin()});
if($("reset"))$("reset").onclick=async()=>{
  if(!$("email").value)return msg("Saisissez votre email, puis touchez à nouveau « Mot de passe oublié ».");
  try{await sendPasswordResetEmail(auth,$("email").value);msg("Email de réinitialisation envoyé.")}catch(x){msg(errorText(x))}
};
if($("logout"))$("logout").onclick=()=>signOut(auth).then(()=>location.href="index.html");

form("payment-form",async f=>{
  if(!$("order").value)throw Error("Aucune commande à payer.");
  await updateDoc(doc(db,"orders",$("order").value),{paymentMethod:$("method").value,paymentReference:$("reference").value.trim(),paymentNote:$("note").value.trim(),paymentStatus:"unverified",status:"pending_payment",paymentDeclaredAt:serverTimestamp()});
  f.reset();msg("Déclaration envoyée. Suivez la vérification dans « Mes commandes ».");
});
form("plan-form",async f=>{
  await addDoc(collection(db,"plans"),{name:$("plan-name").value.trim(),days:Number($("plan-days").value),price:Number($("plan-price").value),active:true,createdAt:serverTimestamp()});
  f.reset();msg("Offre ajoutée.");await adminPlans();
});
form("settings-form",async()=>{
  await setDoc(doc(db,"settings","payments"),{orangeNumber:$("orange").value.trim(),moovNumber:$("moov").value.trim(),instructions:$("instructions").value.trim(),supportPhone:$("support").value.trim(),updatedAt:serverTimestamp()});
  msg("Paramètres enregistrés.");
});

const myOrders=async()=>(await getDocs(query(collection(db,"orders"),where("customerId","==",user.uid)))).docs
  .map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));

async function plans(){
  const s=await getDocs(query(collection(db,"plans"),where("active","==",true)));
  const list=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.price-b.price);
  $("plans").innerHTML=list.map(p=>`<article class="plan"><h2>${esc(p.name)}</h2><p class="price">${money(p.price)}</p><p>${esc(p.days)} jours</p><button class="btn" data-plan="${p.id}">Choisir cette offre</button></article>`).join("")||"Aucune offre disponible pour le moment.";
  $("plans").querySelectorAll("[data-plan]").forEach(btn=>btn.onclick=async()=>{
    if(!user)return goLogin();
    btn.disabled=true;
    try{
      const p=list.find(x=>x.id===btn.dataset.plan);
      // Réutiliser une commande non payée évite les doublons.
      let id=(await myOrders()).find(o=>o.planId===p.id&&o.price===p.price&&o.status==="pending_payment"&&!o.paymentReference)?.id;
      if(!id)id=(await addDoc(collection(db,"orders"),{customerId:user.uid,customerEmail:user.email,planId:p.id,planName:p.name,days:p.days,price:p.price,status:"pending_payment",paymentStatus:"unverified",paymentMethod:"",paymentReference:"",createdAt:serverTimestamp()})).id;
      location.href="paiement.html?order="+id;
    }catch(x){btn.disabled=false;alert(errorText(x))}
  });
}

async function paymentForm(){
  $("instructions").textContent=`Orange Money : ${settings.orangeNumber||"non configuré"}\nMoov Money : ${settings.moovNumber||"non configuré"}\n${settings.instructions||"Effectuez le paiement puis indiquez la référence."}\nNe communiquez jamais votre code PIN.`;
  const list=(await myOrders()).filter(payable);
  $("order").innerHTML=list.map(o=>`<option value="${o.id}">${esc(o.planName)} — ${money(o.price)}</option>`).join("");
  if(list.some(o=>o.id===params.get("order")))$("order").value=params.get("order");
  if(!list.length)msg("Aucune commande à payer. Choisissez d'abord une offre.");
}

async function customerOrders(){
  $("orders").innerHTML=(await myOrders()).map(o=>card(o,
    (o.expiresAt?`<p>Expiration : ${esc(o.expiresAt)}</p>`:"")+
    (o.activationDetails?`<details><summary>Informations d'activation</summary><pre>${esc(o.activationDetails)}</pre></details>`:"")+
    (payable(o)?`<a class="btn" href="paiement.html?order=${o.id}">Déclarer le paiement</a>`:"")
  )).join("")||'<p>Vous n\'avez pas encore de commande. <a href="offres.html">Voir les offres</a></p>';
}

async function account(){
  const d=(await getDoc(doc(db,"users",user.uid))).data()||{};
  $("profile").innerHTML=`<p><b>Nom :</b> ${esc(d.displayName||user.displayName||"—")}</p><p><b>Email :</b> ${esc(user.email)}</p><p><b>Téléphone :</b> ${esc(d.phone||"—")}</p>`;
}

async function adminPage(){
  for(const [id,key] of [["orange","orangeNumber"],["moov","moovNumber"],["instructions","instructions"],["support","supportPhone"]])$(id).value=settings[key]||"";
  await adminOrders();await adminPlans();
}

async function adminOrders(){
  const s=await getDocs(query(collection(db,"orders"),orderBy("createdAt","desc")));
  const orders=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));
  $("admin-orders").innerHTML=s.docs.map(d=>{const o=d.data(),b=(a,t,c="")=>`<button class="btn ${c}" data-do="${a}" data-id="${d.id}">${t}</button>`;
    return card(o,`<p>Client : ${esc(o.customerEmail||o.customerId)}<br>${esc(o.paymentMethod||"Moyen non déclaré")} · Réf. ${esc(o.paymentReference||"non renseignée")}</p>`+
      (o.status==="pending_payment"?b("paid","Confirmer le paiement")+b("reject","Rejeter","secondary"):o.status==="pending_activation"?b("activate","Activer"):""))}).join("")||"<p>Aucune commande.</p>";
  $("admin-orders").querySelectorAll("[data-do]").forEach(btn=>btn.onclick=async()=>{
    const {id}=btn.dataset,o=orders[id];let data;
    if(btn.dataset.do==="paid"){
      const r=prompt("Référence vérifiée auprès de l'opérateur :",o.paymentReference||"")?.trim();
      if(r)data={paymentReference:r,paymentStatus:"paid",status:"pending_activation",paymentConfirmedAt:serverTimestamp()};
    }else if(btn.dataset.do==="activate"){
      const a=prompt("Informations d'activation à transmettre au client :")?.trim();
      if(!a)return;
      const end=new Date();end.setDate(end.getDate()+Number(o.days||0));
      const exp=prompt("Date d'expiration (AAAA-MM-JJ) :",end.toLocaleDateString("sv-SE"));
      if(exp===null)return;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(exp))return msg("Date invalide : utilisez AAAA-MM-JJ.");
      data={activationDetails:a,expiresAt:exp,status:"active",activatedAt:serverTimestamp()};
    }else if(confirm("Rejeter cette commande ?"))data={status:"rejected"};
    if(!data)return;
    try{await updateDoc(doc(db,"orders",id),data);await adminOrders()}catch(x){msg(errorText(x))}
  });
}

async function adminPlans(){
  const s=await getDocs(collection(db,"plans"));
  $("admin-plans").innerHTML=s.docs.map(d=>{const p=d.data();return `<article class="order"><div class="row"><b>${esc(p.name)} · ${money(p.price)} · ${esc(p.days)} jours</b><span class="tag ${p.active?"ok":"bad"}">${p.active?"Visible":"Masquée"}</span></div><button class="btn secondary" data-toggle="${d.id}" data-active="${p.active}">${p.active?"Masquer":"Afficher"}</button></article>`}).join("")||"<p>Aucune offre.</p>";
  $("admin-plans").querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{
    try{await updateDoc(doc(db,"plans",b.dataset.toggle),{active:b.dataset.active!=="true"});await adminPlans()}catch(x){msg(errorText(x))}
  });
}

function support(){
  let n=String(settings.supportPhone||"").replace(/\D/g,"");
  if(n.length===8)n="226"+n;
  if(n&&!$("help"))document.querySelector("footer").insertAdjacentHTML("afterbegin",`<a id="help" href="https://wa.me/${n}">Assistance WhatsApp</a><br>`);
}

onAuthStateChanged(auth,async u=>{
  user=u;nav();
  if(!u&&["paiement.html","mes-commandes.html","mon-compte.html","admin.html"].includes(page))return goLogin();
  if(page==="admin.html"&&!isAdmin()){document.querySelector("main").innerHTML="<h1>Accès refusé</h1><p>Cette page est réservée à l'administrateur.</p>";return}
  try{
    settings=(await getDoc(doc(db,"settings","payments"))).data()||{};support();
    const run={"offres.html":plans,"paiement.html":paymentForm,"mes-commandes.html":customerOrders,"mon-compte.html":account,"admin.html":adminPage}[page];
    if(run)await run();
  }catch(e){console.error(e);const t="Chargement impossible : "+errorText(e);if($("plans"))$("plans").textContent=t;else msg(t)}
});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error));
