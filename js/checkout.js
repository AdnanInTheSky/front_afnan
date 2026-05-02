import { getCart, clearCart, updateCartCount } from './cart.js';
import { API_BASE_URL } from './config.js';

// --- UI Rendering ---

export function renderCartPage() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('total-amount');
    const checkoutBtn = document.querySelector('button[type="submit"]');
    
    if (!container) return; // Not on cart page

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <p class="text-gray-500 mb-4">Your cart is currently empty.</p>
                <a href="index.html" class="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition">
                    Browse Products
                </a>
            </div>
        `;
        if (totalEl) totalEl.innerText = '0';
        if (checkoutBtn) {
            checkoutBtn.disabled = true;
            checkoutBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        const lineTotal = item.price * item.quantity;
        total += lineTotal;
        return `
            <div class="flex justify-between items-center border-b border-gray-100 py-4 last:border-0">
                <div class="flex-1">
                    <h4 class="font-bold text-gray-800 text-lg">${item.name}</h4>
                    <span class="text-sm text-gray-500">Qty: ${item.quantity} × ৳${item.price}</span>
                </div>
                <div class="flex items-center gap-6">
                    <span class="font-bold text-gray-900 text-lg">৳${lineTotal}</span>
                    <button onclick="window.handleRemoveFromCart('${item.productId}')" 
                            class="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-full transition"
                            title="Remove item">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    if (totalEl) totalEl.innerText = total;
    if (checkoutBtn) {
        checkoutBtn.disabled = false;
        checkoutBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
}

// --- Checkout Submission ---

async function handleCheckout(e) {
    e.preventDefault();
    const cart = getCart();

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const formData = new FormData(e.target);
    const customerInfo = Object.fromEntries(formData);
    const btn = document.querySelector('button[type="submit"]');
    const originalBtnText = btn.innerText;

    // UI Loading State
    btn.disabled = true;
    btn.innerText = 'Verifying & Redirecting...';
    btn.classList.add('bg-gray-400', 'cursor-wait');

    try {
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cartItems: cart, customerInfo })
        });

        const data = await response.json();

        if (data.success && data.paymentUrl) {
            // Clear cart immediately so user doesn't resubmit
            clearCart();
            // Redirect to PayStation Hosted Checkout Page
            window.location.href = data.paymentUrl;
        } else {
            alert('Checkout failed: ' + (data.message || 'Unknown error'));
            resetButtonState();
        }
    } catch (error) {
        console.error('Checkout API Error:', error);
        alert('Network error. Please check your connection and try again.');
        resetButtonState();
    }

    function resetButtonState() {
        btn.disabled = false;
        btn.innerText = originalBtnText;
        btn.classList.remove('bg-gray-400', 'cursor-wait');
    }
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    renderCartPage();
    updateCartCount();
    
    // Listen for cart changes to re-render UI dynamically
    window.addEventListener('cart-updated', renderCartPage);

    const form = document.getElementById('checkout-form');
    if (form) form.addEventListener('submit', handleCheckout);
});