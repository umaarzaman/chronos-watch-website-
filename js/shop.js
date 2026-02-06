// Shop Logic

const products = [
    { id: 1, name: 'Rolex Day-Date 40 Gold', price: 12500000, image: 'assets/watch-1.jpg', type: 'Gold' },
    { id: 2, name: 'Omega Speedmaster Dark Side', price: 3800000, image: 'assets/watch-2.jpg', type: 'Carbon' },
    { id: 3, name: 'Tag Heuer Carrera Silver', price: 1650000, image: 'assets/watch-3.jpg', type: 'Steel' },
    { id: 4, name: 'Audemars Piguet Royal Oak', price: 18500000, image: 'assets/watch-4.jpg', type: 'Gold' },
    { id: 5, name: 'Breitling Navitimer B01', price: 2450000, image: 'assets/watch-5.jpg', type: 'Steel' },
    { id: 6, name: 'Rolex Submariner Date', price: 4200000, image: 'assets/watch-3.jpg', type: 'Steel' },
];

// Expose to window for access in other scripts
window.products = products;

const grid = document.getElementById('product-grid');
const sortSelect = document.getElementById('sort-select');

function renderProducts(items) {
    grid.innerHTML = '';

    items.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'group bg-neutral-900 rounded-lg overflow-hidden border border-neutral-800 hover:border-gold transition duration-500 opacity-0 transform translate-y-4';

        card.innerHTML = `
            <a href="product.html?id=${product.id}&image=${encodeURIComponent(product.image)}" class="block">
                <div class="h-80 bg-neutral-800 relative overflow-hidden group">
                    <div class="w-full h-full bg-center bg-cover transition duration-700 group-hover:scale-110" style="background-image: ${product.image.includes('gradient') ? product.image : `url('${product.image}')`}"></div>
                    ${index === 0 ? '<span class="absolute top-4 right-4 bg-gold text-deep text-xs font-bold px-3 py-1 z-10">HOT</span>' : ''}
                    <div class="absolute inset-0 bg-black/20 group-hover:bg-transparent transition duration-500"></div>
                </div>
            </a>
            <div class="p-6">
                <a href="product.html?id=${product.id}&image=${encodeURIComponent(product.image)}">
                    <h3 class="text-xl font-serif font-bold mb-2 hover:text-gold transition">${product.name}</h3>
                </a>
                <p class="text-gray-400 text-sm mb-4">Swiss Automatic • ${product.type}</p>
                <div class="flex justify-between items-center">
                    <span class="text-gold font-bold text-lg">$${product.price.toLocaleString()}</span>
                    <button onclick="addToCart({id: ${product.id}, name: '${product.name}', price: ${product.price}, image: '${product.image}'})" class="text-sm border-b border-gray-600 hover:text-gold hover:border-gold transition pb-1">Add to Cart</button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });

    // Stagger Animation
    gsap.to('#product-grid > div', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power2.out'
    });
}

// Initial Render
renderProducts(products);

// Sort Logic
sortSelect.addEventListener('change', (e) => {
    let sorted = [...products];
    const value = e.target.value;

    if (value === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (value === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (value === 'newest') sorted.reverse(); // Mock newest

    renderProducts(sorted);
});
