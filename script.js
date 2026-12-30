const categories = [
  {name:"Pedreiro",icon:"🧱",desc:"Obras e reformas"},
  {name:"Eletricista",icon:"⚡",desc:"Instalações e reparos"},
  {name:"Encanador",icon:"🔧",desc:"Hidráulica e vazamentos"},
  {name:"Pintor",icon:"🎨",desc:"Pintura e acabamento"},
  {name:"Marceneiro",icon:"🪚",desc:"Móveis e madeira"},
  {name:"Jardineiro",icon:"🌿",desc:"Jardins e manutenção"},
  {name:"Mecânico",icon:"🚗",desc:"Manutenção de veículos"},
  {name:"Técnico de ar-condicionado",icon:"❄️",desc:"Instalação e limpeza"}
];

const STORAGE_KEY = "conectago_profissionais_v1";
const $ = (selector) => document.querySelector(selector);
let activeCategory = "";

function loadProviders(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveProviders(providers){ localStorage.setItem(STORAGE_KEY, JSON.stringify(providers)); }
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function phoneDigits(value){ return String(value).replace(/\D/g,""); }
function renderCategories(){
  $("#categoryGrid").innerHTML = categories.map((cat,index)=>`
    <button class="category-card ${activeCategory===cat.name?"active":""}" type="button" data-category="${escapeHTML(cat.name)}">
      <span class="category-icon">${cat.icon}</span><strong>${escapeHTML(cat.name)}</strong><small>${cat.desc}</small>
    </button>`).join("");
  $("#providerCategory").innerHTML = '<option value="">Selecione uma categoria</option>' + categories.map(c=>`<option>${escapeHTML(c.name)}</option>`).join("");
  $("#categoryFilter").innerHTML = '<option value="">Todas as categorias</option>' + categories.map(c=>`<option>${escapeHTML(c.name)}</option>`).join("");
}
function renderProviders(){
  const query = ($("#filterInput").value || $("#searchInput").value).trim().toLocaleLowerCase("pt-BR");
  const selected = $("#categoryFilter").value || activeCategory;
  const providers = loadProviders().filter(p=>{
    const text = `${p.name} ${p.category} ${p.city} ${p.description}`.toLocaleLowerCase("pt-BR");
    return (!query || text.includes(query)) && (!selected || p.category===selected);
  });
  $("#resultCount").textContent = `${providers.length} ${providers.length===1?"profissional":"profissionais"}`;
  $("#emptyState").style.display = providers.length ? "none" : "block";
  $("#professionalGrid").innerHTML = providers.map(p=>{
    const digits = phoneDigits(p.phone);
    const message = encodeURIComponent(`Olá, ${p.name}! Encontrei seu contato no ConectaGO e gostaria de solicitar um orçamento.`);
    const link = `https://wa.me/55${digits}?text=${message}`;
    return `<article class="professional-card">
      <div class="person-top"><div class="avatar">${escapeHTML(p.name.trim().charAt(0).toUpperCase())}</div><div><h3>${escapeHTML(p.name)}</h3><span>Profissional cadastrado</span></div></div>
      <span class="tag">${escapeHTML(p.category)}</span>
      <p>${escapeHTML(p.description || "Entre em contato para saber mais sobre os serviços oferecidos.")}</p>
      <div class="person-location">⌖ ${escapeHTML(p.city)}, Goiás</div>
      <a class="contact-btn" href="${link}" target="_blank" rel="noopener noreferrer">Conversar pelo WhatsApp ↗</a>
    </article>`;
  }).join("");
}
function selectCategory(category){
  activeCategory = activeCategory===category ? "" : category;
  $("#categoryFilter").value = activeCategory;
  $("#filterInput").value = "";
  $("#searchInput").value = "";
  renderCategories(); renderProviders();
  $("#profissionais").scrollIntoView({behavior:"smooth"});
}
$("#categoryGrid").addEventListener("click",event=>{
  const button = event.target.closest("[data-category]");
  if(button) selectCategory(button.dataset.category);
});
$("#searchForm").addEventListener("submit",event=>{
  event.preventDefault(); activeCategory=""; $("#categoryFilter").value="";
  $("#filterInput").value=$("#searchInput").value;
  renderCategories(); renderProviders(); $("#profissionais").scrollIntoView({behavior:"smooth"});
});
$("#filterInput").addEventListener("input",()=>{ $("#searchInput").value=""; renderProviders(); });
$("#categoryFilter").addEventListener("change",()=>{ activeCategory=$("#categoryFilter").value; renderCategories(); renderProviders(); });
$("#providerForm").addEventListener("submit",event=>{
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const digits = phoneDigits(data.phone);
  if(digits.length < 10 || digits.length > 13){
    $("#formMessage").style.color="#b54747";
    $("#formMessage").textContent="Confira o número de WhatsApp. Inclua o DDD.";
    return;
  }
  const providers = loadProviders();
  providers.unshift({...data, phone:digits, id:Date.now()});
  saveProviders(providers);
  event.currentTarget.reset();
  $("#providerCity").value="Trindade";
  $("#formMessage").style.color="#12835e";
  $("#formMessage").textContent="Cadastro salvo! Seu perfil já aparece na lista desta demonstração.";
  activeCategory=""; $("#categoryFilter").value=""; $("#filterInput").value="";
  renderCategories(); renderProviders();
  $("#profissionais").scrollIntoView({behavior:"smooth"});
});
$("#year").textContent = new Date().getFullYear();
renderCategories(); renderProviders();
