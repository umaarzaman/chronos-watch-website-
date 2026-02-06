// Main Global Logic

// Shop State
const state = {
    cart: JSON.parse(localStorage.getItem('cart')) || [],
    darkMode: localStorage.getItem('darkMode') !== 'false' // Default to true
};

document.addEventListener('DOMContentLoaded', () => {
    // Init Styles
    updateTheme();

    // Smooth Page Reveal
    gsap.to('#loader', {
        opacity: 0,
        duration: 0.8,
        delay: 0.5,
        onComplete: () => {
            document.getElementById('loader').style.display = 'none';
        }
    });

    // Mobile Menu Toggle
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            // Animate items
            if (!mobileMenu.classList.contains('hidden')) {
                gsap.from('#mobile-menu a', {
                    y: 20,
                    opacity: 0,
                    stagger: 0.1,
                    duration: 0.4
                });
            }
        });
    }

    // Scroll Effect for Navbar
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('glass-nav');
            nav.classList.remove('bg-transparent');
        } else {
            nav.classList.remove('glass-nav');
            nav.classList.add('bg-transparent');
        }
    });

    // Initialize Cart System
    initCartDrawer();
    updateCartUI();

    // Attach click event to cart icon in navbar
    const cartIcon = document.querySelector('.relative.cursor-pointer');
    if (cartIcon) {
        cartIcon.addEventListener('click', () => toggleCart(true));
    }
});

/* --- Cart Drawer Logic --- */

function initCartDrawer() {
    // Inject Drawer HTML
    const drawerHTML = `
        <div id="cart-overlay" class="fixed inset-0 bg-black/80 z-[55] hidden backdrop-blur-sm transition-opacity duration-300 opacity-0" onclick="toggleCart(false)"></div>
        <div id="cart-drawer" class="fixed inset-y-0 right-0 w-full md:w-96 bg-neutral-900 shadow-2xl transform translate-x-full transition-transform duration-300 z-[60] border-l border-gray-800 flex flex-col font-sans">
            <div class="p-6 border-b border-gray-800 flex justify-between items-center bg-black">
                <h2 class="text-xl font-serif font-bold text-gold">Your Cart (<span id="drawer-count">0</span>)</h2>
                <button onclick="toggleCart(false)" class="text-gray-400 hover:text-white transition">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
            <div id="cart-items" class="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                <!-- Items injected here -->
                <div class="text-center text-gray-500 mt-10">Your cart is empty.</div>
            </div>
            <div class="p-6 border-t border-gray-800 bg-black space-y-4">
                <div class="flex justify-between text-lg font-medium">
                <span id="cart-total" class="text-gold font-bold">$0</span>
            </div>
            <button onclick="openCheckout()" class="w-full bg-gold text-deep py-4 font-bold tracking-wider hover:bg-white transition duration-300 uppercase">Checkout</button>
        </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', drawerHTML);
}

window.toggleCart = (show) => {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');

    if (show) {
        drawer.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        // Small timeout for opacity transition
        setTimeout(() => overlay.classList.remove('opacity-0'), 10);
        renderCartItems();
    } else {
        drawer.classList.add('translate-x-full');
        overlay.classList.add('opacity-0');
        setTimeout(() => overlay.classList.add('hidden'), 300);
    }
};

window.addToCart = (product) => {
    // Check if item exists (optional: quantity logic) - for now just add mock unique items or simple list
    // Let's add simple ID generation if not present to distinguish duplicates if allowed
    const cartItem = {
        ...product,
        uniqueId: Date.now(),
        // Ensure image is preserved
        image: product.image
    };

    state.cart.push(cartItem);
    saveCart();
    updateCartUI();
    toggleCart(true); // Open drawer
};

window.removeFromCart = (uniqueId) => {
    state.cart = state.cart.filter(item => item.uniqueId !== uniqueId);
    saveCart();
    updateCartUI();
    renderCartItems(); // Re-render logic
};

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(state.cart));
}

function updateCartUI() {
    // Navbar count
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.innerText = state.cart.length;
        gsap.from(cartCount, { scale: 1.5, duration: 0.2 });
    }

    // Drawer count
    const drawerCount = document.getElementById('drawer-count');
    if (drawerCount) drawerCount.innerText = state.cart.length;
}

function renderCartItems() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');

    if (state.cart.length === 0) {
        container.innerHTML = '<div class="flex flex-col items-center justify-center h-40 text-gray-500 space-y-4"><p>Your cart is currently empty.</p><a href="shop.html" onclick="toggleCart(false)" class="text-gold hover:underline">Start Shopping</a></div>';
        totalEl.innerText = '$0';
        return;
    }

    container.innerHTML = '';
    let total = 0;

    state.cart.forEach(item => {
        total += item.price;

        let backgroundStyle = item.image || getGradient(item.name);
        // If it's a file path and not a gradient/color, wrap in url()
        if (!backgroundStyle.includes('gradient') && !backgroundStyle.startsWith('#') && !backgroundStyle.startsWith('rgb')) {
            backgroundStyle = `url('${backgroundStyle}') center/cover no-repeat`;
        }

        const itemEl = document.createElement('div');
        itemEl.className = 'flex items-center space-x-4 bg-neutral-800/50 p-4 rounded border border-neutral-700 animate-fade-in-right';
        itemEl.innerHTML = `
            <div class="h-16 w-16 bg-neutral-700 rounded overflow-hidden flex-shrink-0 flex items-center justify-center">
                <div class="w-full h-full" style="background: ${backgroundStyle}"></div>
            </div>
            <div class="flex-1">
                <h4 class="font-serif font-bold text-sm text-white">${item.name}</h4>
                <p class="text-xs text-gray-400">Swiss Automatic</p>
                <div class="mt-1 flex justify-between items-center">
                    <span class="text-gold font-bold">Rs. ${item.price.toLocaleString()}</span>
                    <button onclick="removeFromCart(${item.uniqueId})" class="text-gray-500 hover:text-red-500 text-xs transition uppercase font-bold tracking-wider">Remove</button>
                </div>
            </div>
        `;
        container.appendChild(itemEl);
    });

    totalEl.innerText = 'Rs. ' + total.toLocaleString();
}

function getGradient(name) {
    if (name.includes('Gold')) return 'linear-gradient(45deg, #D4AF37, #222)';
    if (name.includes('Black') || name.includes('Obsidian')) return 'linear-gradient(45deg, #111, #000)';
    if (name.includes('Silver')) return 'linear-gradient(45deg, #eee, #999)';
    return 'linear-gradient(45deg, #333, #555)';
}


/* --- Checkout Logic --- */
function initCheckout() {
    // Inject Modal HTML if not exists
    if (!document.getElementById('checkout-modal')) {
        const modal = document.createElement('div');
        modal.id = 'checkout-modal';
        modal.className = 'fixed inset-0 z-[60] hidden flex items-center justify-center';
        modal.innerHTML = `
            <div class="absolute inset-0 bg-black/80 backdrop-blur-sm" onclick="closeCheckout()"></div>
            <div class="bg-neutral-900 border border-gold p-8 rounded-lg shadow-2xl w-full max-w-md relative z-10 animate-fade-in-up">
                <button onclick="closeCheckout()" class="absolute top-4 right-4 text-gray-500 hover:text-white">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                
                <h2 class="text-2xl font-serif font-bold text-gold mb-6 text-center">Secure Checkout</h2>
                
                <form id="checkout-form" class="space-y-4" onsubmit="handleCheckout(event)">
                    <div>
                        <label class="block text-gray-400 text-sm mb-1">Full Name</label>
                        <input type="text" required class="w-full bg-neutral-800 border border-neutral-700 rounded px-4 py-2 text-white focus:border-gold outline-none">
                    </div>
                    <div>
                        <label class="block text-gray-400 text-sm mb-1">WhatsApp Number</label>
                        <input type="tel" value="03322201339" class="w-full bg-neutral-800 border border-neutral-700 rounded px-4 py-2 text-white focus:border-gold outline-none">
                    </div>
                    <div>
                        <label class="block text-gray-400 text-sm mb-1">Shipping Address</label>
                        <textarea required rows="3" class="w-full bg-neutral-800 border border-neutral-700 rounded px-4 py-2 text-white focus:border-gold outline-none"></textarea>
                    </div>
                    
                    <div class="border-t border-neutral-800 pt-4 mt-4">
                        <div class="flex justify-between text-lg font-bold mb-4">
                            <span>Total</span>
                            <span id="checkout-total" class="text-gold">Rs. 0</span>
                        </div>
                        <button type="submit" class="w-full bg-gold text-deep py-3 font-bold hover:bg-white transition duration-300">PLACE ORDER</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
    }
}

window.openCheckout = () => {
    toggleCart(false); // Close cart
    const modal = document.getElementById('checkout-modal');
    const totalEl = document.getElementById('checkout-total');
    let total = state.cart.reduce((sum, item) => sum + item.price, 0);

    if (totalEl) totalEl.innerText = 'Rs. ' + total.toLocaleString();
    if (modal) modal.classList.remove('hidden');
};

window.closeCheckout = () => {
    const modal = document.getElementById('checkout-modal');
    if (modal) modal.classList.add('hidden');
};

window.handleCheckout = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;

    btn.innerText = 'PROCESSING...';
    btn.disabled = true;

    setTimeout(() => {
        alert('Order Placed Successfully! We will contact you on WhatsApp shortly.');
        state.cart = [];
        saveCart();
        updateCartUI();
        renderCartItems();
        closeCheckout();
        btn.innerText = originalText;
        btn.disabled = false;
    }, 1500);
};

// Auto-init
initCheckout();

window.toggleTheme = () => {
    state.darkMode = !state.darkMode;
    localStorage.setItem('darkMode', state.darkMode);
    updateTheme();
};

function updateTheme() {
    const html = document.documentElement;
    if (state.darkMode) {
        html.classList.add('dark');
        document.body.style.backgroundColor = '#050505';
        document.body.style.color = 'white';
    } else {
        html.classList.remove('dark');
        document.body.style.backgroundColor = '#f4f4f4';
        document.body.style.color = '#1a1a1a';
    }
}
