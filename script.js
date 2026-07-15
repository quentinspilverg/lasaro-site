/* ==========================================================================
   LÁSARO — Catálogo real de productos
   ========================================================================== */
const PRODUCTS = [
  { id:'collar-corazon',   category:'collar',  name:'Collar Corazón 20mm',          colors:['Dorado','Plateado','Rose Gold'], price:19990, img:'images/collar_corazon_20mm.jpg' },
  { id:'collar-redondo',   category:'collar',  name:'Collar Redondo 20mm',          colors:['Dorado','Plateado'],             price:19990, img:'images/collar_redondo_20mm.jpg' },
  { id:'collar-carta',     category:'collar',  name:'Collar Carta Mensaje Oculto',  colors:['Rose Gold','Plateado'],          price:24990, img:'images/collar_carta_mensaje_oculto.jpg' },
  { id:'collar-militar',   category:'collar',  name:'Collar Militar 30mm',          colors:['Dorado','Plateado'],             price:19990, img:'images/collar_militar_30mm.jpg' },
  { id:'esclava',          category:'pulsera', name:'Esclava',                      colors:['Plateado','Dorado'],             price:14990, img:'images/esclava.jpg' },
  { id:'pulsera-eslabones',category:'pulsera', name:'Pulsera de Eslabones',         colors:['Plateado','Dorado'],             price:14990, img:'images/pulsera_eslabones.jpg' },
  { id:'pulsera-ajustable',category:'pulsera', name:'Pulsera Ajustable 6x35mm',     colors:['Plateado'],                      price:14990, img:'images/pulsera_ajustable.jpg' },
  { id:'llavero-redondo',  category:'llavero', name:'Llavero Redondo',              colors:['Dorado','Plateado','Rose Gold'], price:13990, img:'images/llavero_redondo.jpg' },
  { id:'llavero-corazon',  category:'llavero', name:'Llavero Corazón',              colors:['Rose Gold','Plateado'],          price:13990, img:'images/llavero_corazon.jpg' },
];

const CLP = n => '$' + n.toLocaleString('es-CL');

/* Ejemplos reales de clientes (galería tipo Instagram) — distintos del catálogo */
const GALLERY_EXAMPLES = [
  { img:'images/ejemplos/ejemplo_perro_dorado.jpg', alt:'Collar corazón grabado con foto de mascota' },
  { img:'images/ejemplos/ejemplo_perro_texto.jpg', alt:'Collar corazón grabado con mensaje "Max, mi compañero de aventuras"' },
  { img:'images/ejemplos/ejemplo_camion.jpg', alt:'Collar redondo grabado con fotografía de camión' },
  { img:'images/ejemplos/ejemplo_gaspar_agustin.jpg', alt:'Collar redondo grabado con el nombre Gaspar Agustín' },
  { img:'images/ejemplos/ejemplo_huellas.jpg', alt:'Collar corazón grabado con mensaje de mascota' },
  { img:'images/ejemplos/ejemplo_perro_ilustracion.jpg', alt:'Llavero redondo grabado con retrato de perro' },
  { img:'images/ejemplos/ejemplo_gato_1.jpg', alt:'Collar corazón grabado con fotografía de gato' },
  { img:'images/ejemplos/ejemplo_gato_2.jpg', alt:'Collar corazón grabado con fotografía de gato' },
  { img:'images/ejemplos/ejemplo_familia_llavero.jpg', alt:'Llavero corazón grabado con foto familiar' },
  { img:'images/ejemplos/ejemplo_mama_llavero.jpg', alt:'Llavero corazón grabado con mensaje "Mamá, te amo"' },
];

/* ==========================================================================
   Estado del personalizador y carrito
   ========================================================================== */
const state = {
  frontPhoto: null,
  backPhoto: null,
  cart: JSON.parse(localStorage.getItem('lasaro_cart') || '[]'),
};

function saveCart(){
  localStorage.setItem('lasaro_cart', JSON.stringify(state.cart));
  renderCart();
}

/* ==========================================================================
   Render: Galería (usa las fotos reales de producto)
   ========================================================================== */
function renderGallery(){
  const gallery = document.getElementById('gallery');
  gallery.innerHTML = GALLERY_EXAMPLES.map(ex => `
    <img src="${ex.img}" alt="${ex.alt}" data-full="${ex.img}">
  `).join('');
  gallery.querySelectorAll('img').forEach(img=>{
    img.addEventListener('click', ()=> openLightbox(img.dataset.full, img.alt));
  });
}

function openLightbox(src, alt){
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightboxImg').alt = alt;
  document.getElementById('lightbox').classList.add('open');
}
document.getElementById('lightboxClose').addEventListener('click', ()=>{
  document.getElementById('lightbox').classList.remove('open');
});
document.getElementById('lightbox').addEventListener('click', e=>{
  if(e.target.id === 'lightbox') e.currentTarget.classList.remove('open');
});

/* ==========================================================================
   Render: Catálogo de productos + filtros
   ========================================================================== */
function renderProducts(filter='todos'){
  const grid = document.getElementById('productsGrid');
  const list = filter === 'todos' ? PRODUCTS : PRODUCTS.filter(p=>p.category===filter);
  grid.innerHTML = list.map(p => `
    <div class="product-card">
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      <div class="product-info">
        <h3>${p.name}</h3>
        <p class="product-colors">${p.colors.join(' · ')}</p>
        <p class="product-price">${CLP(p.price)}</p>
        <button class="btn btn-outline" data-personalize="${p.id}">Personalizar</button>
      </div>
    </div>
  `).join('');
  grid.querySelectorAll('[data-personalize]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById('productSelect').value = btn.dataset.personalize;
      updateProductSelection();
      document.getElementById('personalizar').scrollIntoView({behavior:'smooth'});
    });
  });
}

document.getElementById('filters').addEventListener('click', e=>{
  const btn = e.target.closest('.filter-btn');
  if(!btn) return;
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(btn.dataset.filter);
});

/* ==========================================================================
   Personalizador — pasos
   ========================================================================== */
const productSelect = document.getElementById('productSelect');
const colorSelect = document.getElementById('colorSelect');

productSelect.innerHTML = PRODUCTS.map(p=>`<option value="${p.id}">${p.name} — ${CLP(p.price)}</option>`).join('');

function updateProductSelection(){
  const product = PRODUCTS.find(p=>p.id === productSelect.value);
  colorSelect.innerHTML = product.colors.map(c=>`<option>${c}</option>`).join('');
  document.getElementById('basePrice').textContent = CLP(product.price);
  document.getElementById('productSelectImg').src = product.img;
  document.getElementById('productSelectImg').alt = product.name;
  applyColorFilter();
  updatePreview();
}
function applyColorFilter(){
  const img = document.getElementById('productSelectImg');
  const color = colorSelect.value;
  img.classList.remove('filter-dorado','filter-plateado','filter-rose-gold');
  if(/plateado/i.test(color)) img.classList.add('filter-plateado');
  else if(/rose/i.test(color)) img.classList.add('filter-rose-gold');
  else img.classList.add('filter-dorado');
}
productSelect.addEventListener('change', updateProductSelection);
colorSelect.addEventListener('change', ()=>{ applyColorFilter(); updatePreview(); });

// Navegación por pasos
document.querySelectorAll('.btn-next').forEach(btn=>{
  btn.addEventListener('click', ()=> goToStep(btn.dataset.next));
});
document.querySelectorAll('.btn-prev').forEach(btn=>{
  btn.addEventListener('click', ()=> goToStep(btn.dataset.prev));
});
document.getElementById('stepsNav').addEventListener('click', e=>{
  const tab = e.target.closest('.step-tab');
  if(tab) goToStep(tab.dataset.step);
});
function goToStep(step){
  document.querySelectorAll('.step-panel').forEach(p=> p.classList.toggle('active', p.dataset.step===step));
  document.querySelectorAll('.step-tab').forEach(t=> t.classList.toggle('active', t.dataset.step===step));
}

// Contadores de caracteres
function bindCounter(inputId, counterId, max){
  const input = document.getElementById(inputId);
  const counter = document.getElementById(counterId);
  input.addEventListener('input', ()=>{
    counter.textContent = `${input.value.length}/${max}`;
    updatePreview();
  });
}
bindCounter('frontText','frontTextCounter',50);
bindCounter('backText','backTextCounter',50);
bindCounter('notes','notesCounter',120);
document.getElementById('frontFont').addEventListener('change', updatePreview);
document.getElementById('backFont').addEventListener('change', updatePreview);
document.getElementById('qty').addEventListener('input', updatePreview);

// Dropzones (foto frontal / posterior)
function bindDropzone(dropId, inputId, stateKey, imgId, placeholderId){
  const drop = document.getElementById(dropId);
  const input = document.getElementById(inputId);
  drop.addEventListener('click', ()=> input.click());
  drop.addEventListener('dragover', e=>{ e.preventDefault(); drop.classList.add('dragover'); });
  drop.addEventListener('dragleave', ()=> drop.classList.remove('dragover'));
  drop.addEventListener('drop', e=>{
    e.preventDefault(); drop.classList.remove('dragover');
    if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  input.addEventListener('change', ()=>{ if(input.files[0]) handleFile(input.files[0]); });

  function handleFile(file){
    if(!['image/jpeg','image/png'].includes(file.type)){
      alert('Solo se aceptan imágenes JPG o PNG.');
      return;
    }
    const reader = new FileReader();
    reader.onload = ()=>{
      state[stateKey] = reader.result;
      drop.classList.add('has-file');
      drop.querySelector('span').textContent = file.name;
      updatePreview();
    };
    reader.readAsDataURL(file);
  }
}
bindDropzone('dropFront','frontPhoto','frontPhoto');
bindDropzone('dropBack','backPhoto','backPhoto');

// Vista previa en vivo
function updatePreview(){
  const product = PRODUCTS.find(p=>p.id === productSelect.value);
  const qty = Math.max(1, parseInt(document.getElementById('qty').value) || 1);

  const frontText = document.getElementById('frontText').value;
  const backText = document.getElementById('backText').value;
  const frontFont = document.getElementById('frontFont').value;
  const backFont = document.getElementById('backFont').value;

  const frontTextEl = document.getElementById('frontTextPreview');
  frontTextEl.textContent = frontText;
  frontTextEl.style.fontFamily = frontFont;

  const backTextEl = document.getElementById('backTextPreview');
  backTextEl.textContent = backText;
  backTextEl.style.fontFamily = backFont;

  toggleLocketPhoto('frontImgPreview','frontPlaceholder', state.frontPhoto);
  toggleLocketPhoto('backImgPreview','backPlaceholder', state.backPhoto);

  const total = product.price * qty;
  document.getElementById('previewPrice').textContent = CLP(total);
}
function toggleLocketPhoto(imgId, placeholderId, dataUrl){
  const img = document.getElementById(imgId);
  const placeholder = document.getElementById(placeholderId);
  if(dataUrl){
    img.src = dataUrl; img.hidden = false; placeholder.hidden = true;
  } else {
    img.hidden = true; placeholder.hidden = false;
  }
}

/* ==========================================================================
   Carrito
   ========================================================================== */
document.getElementById('addToCart').addEventListener('click', ()=>{
  const product = PRODUCTS.find(p=>p.id === productSelect.value);
  const qty = Math.max(1, parseInt(document.getElementById('qty').value) || 1);

  const item = {
    lineId: Date.now(),
    productId: product.id,
    name: product.name,
    img: product.img,
    color: colorSelect.value,
    frontPhoto: state.frontPhoto,
    frontText: document.getElementById('frontText').value,
    frontFont: document.getElementById('frontFont').selectedOptions[0].textContent,
    backPhoto: state.backPhoto,
    backText: document.getElementById('backText').value,
    backFont: document.getElementById('backFont').selectedOptions[0].textContent,
    notes: document.getElementById('notes').value,
    qty,
    unitPrice: product.price,
  };
  state.cart.push(item);
  saveCart();
  openCart();

  // reset del formulario de personalización
  state.frontPhoto = null; state.backPhoto = null;
  document.getElementById('frontText').value = '';
  document.getElementById('backText').value = '';
  document.getElementById('notes').value = '';
  document.getElementById('qty').value = 1;
  ['dropFront','dropBack'].forEach(id=>{
    const d = document.getElementById(id);
    d.classList.remove('has-file');
    d.querySelector('span').textContent = 'Arrastra tu foto aquí o haz clic para seleccionar';
  });
  ['frontTextCounter','backTextCounter'].forEach(id=> document.getElementById(id).textContent='0/50');
  document.getElementById('notesCounter').textContent = '0/120';
  goToStep('1');
  updatePreview();
});

function renderCart(){
  const wrap = document.getElementById('cartItems');
  document.getElementById('cartCount').textContent = state.cart.reduce((a,i)=>a+i.qty,0);

  if(state.cart.length === 0){
    wrap.innerHTML = '<p class="cart-empty">Tu carrito está vacío.</p>';
    document.getElementById('cartTotal').textContent = CLP(0);
    return;
  }
  wrap.innerHTML = state.cart.map(item => `
    <div class="cart-item" data-line="${item.lineId}">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <strong>${item.name} (${item.color}) x${item.qty}</strong>
        ${item.frontText ? `Frontal: "${item.frontText}"<br>` : ''}
        ${item.backText ? `Posterior: "${item.backText}"<br>` : ''}
        ${CLP(item.unitPrice * item.qty)}
      </div>
      <button class="cart-item-remove" data-remove="${item.lineId}">Quitar</button>
    </div>
  `).join('');

  wrap.querySelectorAll('[data-remove]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      state.cart = state.cart.filter(i=> i.lineId !== Number(btn.dataset.remove));
      saveCart();
    });
  });

  const total = state.cart.reduce((a,i)=> a + i.unitPrice*i.qty, 0) + getShippingCost();
  document.getElementById('cartTotal').textContent = CLP(total);
}

function getShippingCost(){
  const sel = document.getElementById('cartRegion');
  return sel && sel.value !== '' ? Number(sel.value) : 0;
}

const cartRegionEl = document.getElementById('cartRegion');
cartRegionEl.addEventListener('change', ()=>{
  const hasRegion = cartRegionEl.value !== '';
  const cost = getShippingCost();
  const costLine = document.getElementById('shippingCostLine');
  const addressBlock = document.getElementById('cartAddress');

  costLine.hidden = !hasRegion;
  document.getElementById('shippingCostValue').textContent = cost > 0 ? CLP(cost) : 'A consultar';
  addressBlock.hidden = !hasRegion;

  renderCart();
});

/* Drawer open/close */
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
function openCart(){ cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); }
function closeCart(){ cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); }
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

/* ==========================================================================
   Checkout — Flow (pasarela de pago)
   ========================================================================== */
document.getElementById('checkoutBtn').addEventListener('click', async ()=>{
  if(state.cart.length === 0){ alert('Tu carrito está vacío.'); return; }

  if(cartRegionEl.value === ''){
    alert('Selecciona tu región / zona de entrega para continuar.');
    cartRegionEl.focus();
    return;
  }
  const comuna = document.getElementById('cartComuna').value.trim();
  const calle = document.getElementById('cartCalle').value.trim();
  const numero = document.getElementById('cartNumero').value.trim();
  const tipoVivienda = document.getElementById('cartTipoVivienda').value;
  const indicaciones = document.getElementById('cartIndicaciones').value.trim();

  if(!comuna || !calle || !numero){
    alert('Completa comuna, calle y número para continuar.');
    return;
  }

  const email = prompt('Ingresa tu correo para recibir el comprobante de pago:');
  if(!email) return;

  const total = state.cart.reduce((a,i)=> a + i.unitPrice*i.qty, 0) + getShippingCost();
  const subject = `Pedido LÁSARO — ${state.cart.length} producto(s)`;
  const address = { comuna, calle, numero, tipoVivienda, indicaciones, region: cartRegionEl.selectedOptions[0].textContent };

  const btn = document.getElementById('checkoutBtn');
  const originalText = btn.textContent;
  btn.textContent = 'Redirigiendo a pago…';
  btn.disabled = true;

  try{
    const res = await fetch('/.netlify/functions/create-payment', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ amount: total, email, subject, order: state.cart, address })
    });
    const data = await res.json();
    if(data.url){
      window.location.href = data.url; // redirige al checkout de Flow
    } else {
      throw new Error(data.error || 'No se pudo iniciar el pago');
    }
  }catch(err){
    console.error(err);
    alert('No se pudo conectar con la pasarela de pago. Intenta nuevamente o contáctanos por WhatsApp.');
    btn.textContent = originalText;
    btn.disabled = false;
  }
});

/* ==========================================================================
   Navegación móvil
   ========================================================================== */
document.getElementById('navToggle').addEventListener('click', ()=>{
  document.getElementById('navLeft').classList.toggle('open');
});
document.querySelectorAll('.nav a').forEach(a=>{
  a.addEventListener('click', ()=> document.getElementById('navLeft').classList.remove('open'));
});

/* ==========================================================================
   Init
   ========================================================================== */
renderGallery();
renderProducts();
updateProductSelection();
renderCart();
