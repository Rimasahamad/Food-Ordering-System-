// Rimas Foods — simple food ordering system (no backend)
const MENU = [
  {id:'B1',cat:'Burgers',name:'Classic Beef Burger',price:950,emoji:'🍔',desc:'Beef patty, lettuce, tomato, house sauce.'},
  {id:'B2',cat:'Burgers',name:'Chicken Burger',price:850,emoji:'🍗',desc:'Crispy chicken, coleslaw, mayo.'},
  {id:'B3',cat:'Burgers',name:'Veggie Burger',price:800,emoji:'🥬',desc:'Grilled veggie patty, cheese, pickles.'},
  {id:'P1',cat:'Pasta',name:'Creamy Alfredo',price:1100,emoji:'🍝',desc:'Penne, rich white sauce, parmesan.'},
  {id:'P2',cat:'Pasta',name:'Spicy Arrabbiata',price:1000,emoji:'🌶️',desc:'Tomato-chili sauce, herbs.'},
  {id:'R1',cat:'Rice',name:'Chicken Fried Rice',price:900,emoji:'🍚',desc:'Wok-fried rice, egg, veggies.'},
  {id:'R2',cat:'Rice',name:'Seafood Nasi Goreng',price:1200,emoji:'🦐',desc:'Indonesian style fried rice.'},
  {id:'D1',cat:'Drinks',name:'Iced Lemon Tea',price:350,emoji:'🍋',desc:'Refreshing and zesty.'},
  {id:'D2',cat:'Drinks',name:'Mango Lassi',price:500,emoji:'🥭',desc:'Sweet, creamy mango yogurt.'},
  {id:'S1',cat:'Dessert',name:'Chocolate Brownie',price:600,emoji:'🍫',desc:'Fudgy brownie square.'},
  {id:'S2',cat:'Dessert',name:'Fruit Salad',price:550,emoji:'🍓',desc:'Mixed seasonal fruits.'},
];

const state = {
  cart: JSON.parse(localStorage.getItem('rimas_cart')||'[]'),
  orders: JSON.parse(localStorage.getItem('rimas_orders')||'[]'),
};

function save(){ localStorage.setItem('rimas_cart', JSON.stringify(state.cart)); localStorage.setItem('rimas_orders', JSON.stringify(state.orders)); }

function formatLKR(n){ return 'LKR ' + n.toLocaleString(); }
function qs(s){ return document.querySelector(s); }
function qsa(s){ return Array.from(document.querySelectorAll(s)); }

function show(id){
  qsa('.view').forEach(v=> v.hidden = true);
  qs('#view-'+id).hidden = false;
  window.scrollTo({top:0,behavior:'smooth'});
}
qsa('[data-nav]').forEach(b=> b.addEventListener('click',()=>{
  const to = b.getAttribute('data-nav');
  if(to==='cart') renderCart();
  show(to);
}));

qs('#year').textContent = new Date().getFullYear();

function renderMenu(){
  const grid = qs('#menuGrid');
  const q = (qs('#searchBox').value||'').toLowerCase();
  const cat = qs('#categoryFilter').value;
  const items = MENU.filter(it=> (!cat || it.cat===cat) && (!q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q)));
  grid.innerHTML = items.map(it=>`
    <div class="card menu-item">
      <div class="menu-thumb">${it.emoji}</div>
      <div class="menu-meta">
        <h4 class="menu-title">${it.name} <span class="badge">${it.cat}</span></h4>
        <div class="muted">${it.desc}</div>
        <div class="row" style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <div class="price">${formatLKR(it.price)}</div>
          <button class="btn primary" data-add="${it.id}">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('') || '<div class="card muted">No items found.</div>';
  qsa('[data-add]').forEach(btn=> btn.onclick = ()=> addToCart(btn.getAttribute('data-add')));
}
qs('#searchBox').addEventListener('input', renderMenu);
qs('#categoryFilter').addEventListener('change', renderMenu);

function cartCount(){ return state.cart.reduce((s,i)=>s+i.qty,0); }
function addToCart(id){
  const it = MENU.find(x=>x.id===id);
  const found = state.cart.find(x=>x.id===id);
  if(found) found.qty += 1;
  else state.cart.push({id:it.id,name:it.name,price:it.price,qty:1});
  save(); updateCartCount();
}
function updateCartCount(){ qs('#cartCount').textContent = cartCount(); }
updateCartCount();

function renderCart(){
  const empty = qs('#cartEmpty');
  const area = qs('#cartArea');
  if(state.cart.length===0){
    empty.hidden = false; area.hidden = true;
    return;
  }
  empty.hidden = true; area.hidden = false;
  const list = qs('#cartList');
  list.innerHTML = state.cart.map(row=>`
    <div class="cart-row">
      <div class="left">
        <div class="menu-thumb">🥡</div>
        <div>
          <div><strong>${row.name}</strong></div>
          <div class="muted">${formatLKR(row.price)} each</div>
        </div>
      </div>
      <div class="qty">
        <button class="btn" data-dec="${row.id}">−</button>
        <span>${row.qty}</span>
        <button class="btn" data-inc="${row.id}">＋</button>
        <button class="btn danger" data-del="${row.id}">Delete</button>
      </div>
    </div>
  `).join('');
  qsa('[data-inc]').forEach(b=> b.onclick = ()=> changeQty(b.getAttribute('data-inc'), +1));
  qsa('[data-dec]').forEach(b=> b.onclick = ()=> changeQty(b.getAttribute('data-dec'), -1));
  qsa('[data-del]').forEach(b=> b.onclick = ()=> removeItem(b.getAttribute('data-del')));
  // summary
  const subtotal = state.cart.reduce((s,r)=> s + r.price*r.qty, 0);
  const tax = Math.round(subtotal * 0.08);
  const delivery = subtotal>0 ? 200 : 0;
  const total = subtotal + tax + delivery;
  qs('#sumSubtotal').textContent = formatLKR(subtotal);
  qs('#sumTax').textContent = formatLKR(tax);
  qs('#sumDelivery').textContent = formatLKR(delivery);
  qs('#sumTotal').textContent = formatLKR(total);
}
function changeQty(id,delta){
  const r = state.cart.find(x=>x.id===id);
  if(!r) return;
  r.qty += delta;
  if(r.qty<=0) state.cart = state.cart.filter(x=>x.id!==id);
  save(); renderCart(); updateCartCount();
}
function removeItem(id){
  state.cart = state.cart.filter(x=>x.id!==id);
  save(); renderCart(); updateCartCount();
}

qs('#goCheckout').addEventListener('click', ()=>{
  if(state.cart.length===0) return;
  prepareCheckout();
  show('checkout');
});

function prepareCheckout(){
  const wrap = qs('#summaryItems');
  wrap.innerHTML = state.cart.map(r=>`
    <div class="row"><span>${r.name} × ${r.qty}</span><span>${formatLKR(r.price*r.qty)}</span></div>
  `).join('');
  const subtotal = state.cart.reduce((s,r)=> s + r.price*r.qty, 0);
  const tax = Math.round(subtotal * 0.08);
  const delivery = subtotal>0 ? 200 : 0;
  const total = subtotal + tax + delivery;
  qs('#coSubtotal').textContent = formatLKR(subtotal);
  qs('#coTax').textContent = formatLKR(tax);
  qs('#coDelivery').textContent = formatLKR(delivery);
  qs('#coTotal').textContent = formatLKR(total);
}

qs('#checkoutForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  if(state.cart.length===0) return;
  const fd = new FormData(e.target);
  const order = {
    id: 'R' + Math.random().toString(36).slice(2,8).toUpperCase(),
    at: new Date().toISOString(),
    name: fd.get('name'),
    phone: fd.get('phone'),
    address: fd.get('address'),
    notes: fd.get('notes')||'',
    payment: fd.get('payment'),
    items: JSON.parse(JSON.stringify(state.cart)),
    totals: calcTotals(),
  };
  state.orders.push(order);
  state.cart = [];
  save();
  qs('#successName').textContent = order.name || 'Customer';
  qs('#successOrderId').textContent = order.id;
  updateCartCount();
  show('success');
});

function calcTotals(){
  const subtotal = state.cart.reduce((s,r)=> s + r.price*r.qty, 0);
  const tax = Math.round(subtotal * 0.08);
  const delivery = subtotal>0 ? 200 : 0;
  const total = subtotal + tax + delivery;
  return {subtotal, tax, delivery, total};
}

renderMenu();
show('home');
