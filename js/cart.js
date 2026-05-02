import { PRODUCTS } from './data.js';

// --- Core Cart Logic ---

export function getCart() {
    try {
        return JSON.parse(localStorage.getItem('cart')) || [];
    } catch (e) {
        console.error('Failed to parse cart from localStorage', e);
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    // Dispatch event so other modules (like checkout.js) know to update UI
    window.dispatchEvent(new Event('cart-updated'));
}

export function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) {
        console.error(`Product ${productId} not found in catalog`);
        return;
    }

    let cart = getCart();
    const existingItem = cart.find(item => item.productId === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCart(cart);
    updateCartCount();
    
    // Visual feedback for the button clicked
    if (window.event && window.event.target) {
        const btn = window.event.target.closest('button');
        if (btn) {
            const originalText = btn.innerText;
            btn.innerText = 'Added ✓';
            btn.classList.add('bg-green-600', 'cursor-default');
            setTimeout(() => {
                btn.innerText = originalText;
                btn.classList.remove('bg-green-600', 'cursor-default');
            }, 1200);
        }
    }
}

export function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.productId !== productId);
    saveCart(cart);
    updateCartCount();
}

export function clearCart() {
    localStorage.removeItem('cart');
    window.dispatchEvent(new Event('cart-updated'));
    updateCartCount();
}

export function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cart-count');
    if (badge) {
        badge.innerText = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

// --- Global Attachments for HTML onclick events ---
window.handleAddToCart = addToCart;
window.handleRemoveFromCart = removeFromCart;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', updateCartCount);