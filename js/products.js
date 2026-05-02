import { PRODUCTS } from './data.js';
import { addToCart } from './cart.js';

function renderProducts() {
    const container = document.getElementById('product-grid');
    if (!container) return;

    container.innerHTML = PRODUCTS.map(product => `
        <div class="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow">
            <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover rounded-md mb-4">
            <h3 class="text-xl font-bold text-gray-800">${product.name}</h3>
            <p class="text-gray-600 mt-2 text-sm">${product.description}</p>
            <div class="mt-4 flex items-center justify-between">
                <span class="text-2xl font-bold text-blue-600">${product.price}</span>
                <button onclick="window.handleAddToCart('${product.id}')" 
                        class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Make addToCart accessible globally for inline onclick events
window.handleAddToCart = addToCart;

// Run on load
document.addEventListener('DOMContentLoaded', renderProducts);