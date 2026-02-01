// 1. Configuración de Supabase (¡No borrar!)
const supabaseUrl = 'https://yvyrbmlzlfrqatxwfemm.supabase.co';
const supabaseKey = 'sb_publishable_eSJ74_4UWZLS-YX3l5RfRQ_NptwqBGG'; // Usa tu llave pública aquí
const _supabase = supabase.createClient(supabaseUrl, supabaseKey);

// 2. Variables del Carrito
let cart = [];
const productGrid = document.getElementById('product-grid');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCountElement = document.getElementById('cart-count');

// 3. Función Principal: Cargar Productos
async function loadProducts(category = 'todos') {
    // Mostrar un mensaje de carga elegante
    productGrid.innerHTML = `<div class="col-span-full text-center py-20">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-green"></div>
        <p class="mt-4 text-gray-500 font-medium">Cargando productos frescos...</p>
    </div>`;

    let query = _supabase.from('productos').select('*');
    
    if (category !== 'todos') {
        query = query.eq('categoria', category);
    }

    const { data, error } = await query.order('id', { ascending: false });

    if (error) {
        productGrid.innerHTML = `<p class="col-span-full text-center text-red-500">Error al conectar con la base de datos.</p>`;
        return;
    }

    // Dibujar los productos
    productGrid.innerHTML = data.map(product => `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden flex flex-col">
            <div class="relative h-44 md:h-56 overflow-hidden">
                <img src="${product.imagen}" alt="${product.nombre}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                <div class="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase text-brand-darkGreen shadow-sm">
                    ${product.categoria}
                </div>
            </div>
            <div class="p-4 flex flex-col flex-1">
                <h3 class="font-bold text-gray-800 text-sm md:text-base mb-1 line-clamp-2">${product.nombre}</h3>
                <div class="mt-auto pt-4 flex items-center justify-between">
                    <div>
                        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Precio</p>
                        <span class="text-xl font-black text-brand-darkGreen">S/ ${parseFloat(product.precio).toFixed(2)}</span>
                    </div>
                    <button onclick="addToCart(${product.id}, '${product.nombre}', ${product.precio}, '${product.imagen}')" 
                        class="bg-brand-green text-white h-11 w-11 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20 active:scale-90 transition-all hover:bg-brand-darkGreen">
                        <i class="ph-bold ph-plus text-xl"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 4. Lógica del Carrito
function addToCart(id, name, price, img) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id, name, price, img, quantity: 1 });
    }
    updateCartUI();
    openCart();
}

function updateCartUI() {
    // Actualizar contador
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCountElement.innerText = totalItems;
    cartCountElement.classList.toggle('hidden', totalItems === 0);

    // Actualizar lista
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="flex gap-4 items-center bg-gray-50 p-3 rounded-xl">
            <img src="${item.img}" class="w-16 h-16 rounded-lg object-cover">
            <div class="flex-1">
                <h4 class="font-bold text-sm text-gray-800">${item.name}</h4>
                <p class="text-brand-darkGreen font-bold">S/ ${(item.price * item.quantity).toFixed(2)}</p>
                <div class="flex items-center gap-2 mt-1">
                    <button onclick="changeQty(${item.id}, -1)" class="text-gray-400 hover:text-red-500"><i class="ph ph-minus-circle"></i></button>
                    <span class="text-xs font-bold">${item.quantity}</span>
                    <button onclick="changeQty(${item.id}, 1)" class="text-gray-400 hover:text-brand-green"><i class="ph ph-plus-circle"></i></button>
                </div>
            </div>
        </div>
    `).join('');

    // Actualizar total
    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    cartTotalElement.innerText = `S/ ${total.toFixed(2)}`;
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
        updateCartUI();
    }
}

// 5. Abrir/Cerrar Carrito
const sidebar = document.getElementById('cart-sidebar');
const overlay = document.getElementById('cart-overlay');

function openCart() {
    overlay.classList.remove('hidden');
    setTimeout(() => {
        overlay.classList.add('opacity-100');
        sidebar.classList.remove('translate-x-full');
    }, 10);
}

document.getElementById('cart-btn').onclick = openCart;
document.getElementById('close-cart').onclick = () => {
    sidebar.classList.add('translate-x-full');
    overlay.classList.remove('opacity-100');
    setTimeout(() => overlay.classList.add('hidden'), 300);
};

// 6. Filtros de Categoría
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const cat = btn.dataset.category;
        loadProducts(cat);
    });
});

// Inicializar
document.addEventListener('DOMContentLoaded', () => loadProducts());