const WA_NUMBER = "243974267409"; // Vérifiez ce numéro avant publication.
const $ = id => document.getElementById(id);
const sample = [
 {id:1,name:"Produit exemple 1",desc:"Remplacez cet exemple par votre article.",fc:15000,usd:5,image:""},
 {id:2,name:"Produit exemple 2",desc:"Ajoutez vos photos, descriptions et prix.",fc:30000,usd:10,image:""}
];
let products = JSON.parse(localStorage.getItem("ngp_products")||"null") || sample;
let cart = [];
let editId = null;
let adminOpen = false;
let currency = "FC";
function persist(){localStorage.setItem("ngp_products",JSON.stringify(products));}
function money(p){return currency==="FC"?`${Number(p.fc||0).toLocaleString("fr-FR")} FC`:`${Number(p.usd||0).toLocaleString("fr-FR")} USD`;}
function renderProducts(){
 const q=$("search").value.toLowerCase();
 const shown=products.filter(p=>(p.name+" "+p.desc).toLowerCase().includes(q));
 $("count").textContent=`${shown.length} produit(s)`;
 $("products").innerHTML=shown.length?shown.map(p=>`<article class="product">
 <img src="${p.image||''}" alt="" onerror="this.style.visibility='hidden'">
 <div class="pad"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.desc||"")}</p><div class="price">${money(p)}</div><button class="primary" onclick="addCart(${p.id})">Ajouter au panier</button></div></article>`).join(""):"<p>Aucun produit trouvé.</p>";
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function addCart(id){const p=products.find(x=>x.id===id);if(p)cart.push(p);renderCart();}
function renderCart(){
 $("cartCount").textContent=`${cart.length} article(s)`;
 $("cartItems").innerHTML=cart.length?cart.map((p,i)=>`<div class="cart-line"><span>${escapeHtml(p.name)} · ${money(p)}</span><button onclick="removeCart(${i})">Retirer</button></div>`).join(""):"Votre panier est vide.";
 const total=cart.reduce((s,p)=>s+Number(currency==="FC"?p.fc:p.usd||0),0);
 $("total").textContent=currency==="FC"?`${total.toLocaleString("fr-FR")} FC`:`${total.toLocaleString("fr-FR")} USD`;
 $("orderBtn").disabled=!cart.length;
}
function removeCart(i){cart.splice(i,1);renderCart();}
$("currency").onchange=e=>{currency=e.target.value;renderProducts();renderCart();};
$("search").oninput=renderProducts;
$("orderBtn").onclick=()=>{
 const lines=cart.map(p=>`- ${p.name}: ${money(p)}`).join("\n");
 const total=cart.reduce((s,p)=>s+Number(currency==="FC"?p.fc:p.usd||0),0);
 const msg=`Bonjour NGITSI PRO, je souhaite commander :\n${lines}\nTotal estimé : ${total} ${currency}\nMerci de me confirmer la disponibilité.`;
 window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");
};
function getPin(){return localStorage.getItem("ngp_pin");}
$("loginBtn").onclick=()=>{
 const entered=$("pin").value;
 if(!getPin()){if(!/^\d{4}$/.test(entered)){alert("Choisissez un code de 4 chiffres pour créer votre administration.");return;}localStorage.setItem("ngp_pin",entered);}
 else if(entered!==getPin()){alert("Code incorrect.");return;}
 adminOpen=true;$("loginArea").classList.add("hidden");$("adminArea").classList.remove("hidden");renderAdmin();
};
$("logoutBtn").onclick=()=>{adminOpen=false;$("adminArea").classList.add("hidden");$("loginArea").classList.remove("hidden");$("pin").value="";};
$("saveProduct").onclick=()=>{
 const name=$("pName").value.trim();if(!name){alert("Entrez le nom du produit.");return;}
 const finish=image=>{
  const data={id:editId??Date.now(),name,desc:$("pDesc").value.trim(),fc:Number($("pFC").value||0),usd:Number($("pUSD").value||0),image:image||""};
  if(editId!==null)products=products.map(p=>p.id===editId?data:p);else products.unshift(data);
  persist();clearForm();renderProducts();renderAdmin();
 };
 const file=$("pImage").files[0];
 if(file){const r=new FileReader();r.onload=()=>finish(r.result);r.readAsDataURL(file);}
 else {const old=products.find(p=>p.id===editId);finish(old?.image||"");}
};
function clearForm(){editId=null;["pName","pDesc","pFC","pUSD","pImage"].forEach(id=>$(id).value="");$("saveProduct").textContent="Enregistrer le produit";$("cancelEdit").classList.add("hidden");}
$("cancelEdit").onclick=clearForm;
function editProduct(id){const p=products.find(x=>x.id===id);if(!p)return;editId=id;$("pName").value=p.name;$("pDesc").value=p.desc;$("pFC").value=p.fc;$("pUSD").value=p.usd;$("saveProduct").textContent="Enregistrer les modifications";$("cancelEdit").classList.remove("hidden");window.scrollTo({top:document.body.scrollHeight,behavior:"smooth"});}
function deleteProduct(id){if(confirm("Supprimer ce produit ?")){products=products.filter(p=>p.id!==id);persist();renderProducts();renderAdmin();}}
function renderAdmin(){$("adminProducts").innerHTML=products.map(p=>`<div class="admin-row"><span>${escapeHtml(p.name)}</span><span><button class="smallbtn" onclick="editProduct(${p.id})">Modifier</button><button class="smallbtn" onclick="deleteProduct(${p.id})">Supprimer</button></span></div>`).join("")||"Aucun produit.";}
$("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
let deferredPrompt;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").classList.remove("hidden");});
$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;}else alert("Dans Chrome, ouvrez le menu ⋮ puis choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil ».");};