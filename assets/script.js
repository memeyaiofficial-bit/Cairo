
/*
  Shared client-side app logic.
  - Sample products are defined here as APP_PRODUCTS
  - Cart stored in localStorage key 'cp_cart'
  - Users stored in 'cp_users' ; session in 'cp_session'
  - Orders in 'cp_orders'
*/

window.APP_PRODUCTS = [
  { id: 'p1', name:'Paracetamol 500mg', category:'Pain reliever', price: 50, description:'Effective for fever & pain.' },
  { id: 'p2', name:'Cough Syrup 100ml', category:'Cough & Cold', price: 250, description:'Soothes cough.' },
  { id: 'p3', name:'Amoxicillin 500mg', category:'Antibiotic', price: 350, description:'Antibiotic - prescription only.' },
  { id: 'p4', name:'Vitamin C 500mg', category:'Vitamins', price: 180, description:'Boosts immunity.' },
  { id: 'p5', name:'Ibuprofen 200mg', category:'Pain reliever', price: 80, description:'Anti-inflammatory.' },
  { id: 'p6', name:'Antacid Tablets', category:'Digestive', price: 120, description:'Relieves heartburn.' }
];

function getCart(){ try{ return JSON.parse(localStorage.getItem('cp_cart')||'[]'); }catch(e){return[]} }
function saveCart(c){ localStorage.setItem('cp_cart', JSON.stringify(c)); updateCartCount(); }
function updateCartCount(){ const c = getCart().reduce((s,i)=>s+i.qty,0); document.querySelectorAll('#cart-count').forEach(n=>n.textContent=c); }
function addToCart(id){ const cart = getCart(); const ex = cart.find(i=>i.id===id); if(ex){ ex.qty +=1 } else cart.push({id, qty:1}); saveCart(cart); alert('Added to cart'); updateCartCount(); }
function removeFromCart(id){ const cart = getCart().filter(i=>i.id!==id); saveCart(cart); location.reload(); }
function updateQty(id, qty){ qty = parseInt(qty)||1; const cart = getCart(); const it = cart.find(i=>i.id===id); if(it){ it.qty = qty; saveCart(cart); } renderIfExists(); }
function renderIfExists(){ if(typeof renderCart === 'function') renderCart(); if(typeof renderProducts === 'function') renderProducts(); }

// Authentication (simple client-side mock)
function getUsers(){ try{ return JSON.parse(localStorage.getItem('cp_users')||'[]'); }catch(e){return[]} }
function saveUsers(u){ localStorage.setItem('cp_users', JSON.stringify(u)); }
function authRegister({name,email,pass}){
  const users = getUsers();
  if(users.some(x=>x.email===email)) return false;
  users.push({id:'u'+Date.now(), name, email, pass});
  saveUsers(users);
  localStorage.setItem('cp_session', JSON.stringify({email}));
  updateAuthLink();
  return true;
}
function authLogin(email, pass){
  const users = getUsers();
  const ok = users.find(u=>u.email===email && u.pass===pass);
  if(ok){ localStorage.setItem('cp_session', JSON.stringify({email})); updateAuthLink(); return true; }
  return false;
}
function logout(){ localStorage.removeItem('cp_session'); updateAuthLink(); window.location='index.html'; }
function isLoggedIn(){ return !!localStorage.getItem('cp_session'); }
function currentUser(){ try{ return JSON.parse(localStorage.getItem('cp_session')||'{}'); }catch(e){return{}} }
function updateAuthLink(){
  const a = document.getElementById('auth-link');
  if(!a) return;
  if(isLoggedIn()){ a.textContent='Logout'; a.href='#'; a.onclick = ()=>logout(); }
  else { a.textContent='Login'; a.href='login.html'; a.onclick = null; }
}
updateAuthLink();

// Orders
function getOrders(){ try{ return JSON.parse(localStorage.getItem('cp_orders')||'[]'); }catch(e){return[]} }
function saveOrders(o){ localStorage.setItem('cp_orders', JSON.stringify(o)); }
function completeOrder({address, phone}){
  const cart = getCart();
  if(cart.length===0) return null;
  const order = { id: 'ord'+Date.now(), items: cart, created: Date.now(), address, phone, user: currentUser().email||'guest' };
  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  localStorage.removeItem('cp_cart');
  updateCartCount();
  return order;
}

// initialize counts on page load
document.addEventListener('DOMContentLoaded', ()=>{ updateCartCount(); updateAuthLink(); });
