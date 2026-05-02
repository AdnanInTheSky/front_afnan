import { API_BASE_URL } from './config.js';

// --- LOGIN LOGIC ---
async function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
            credentials: 'include' // Important for sending session cookies
        });

        const data = await response.json();
        if (data.success) {
            window.location.href = '/admin/dashboard.html';
        } else {
            alert(data.message || 'Invalid credentials');
        }
    } catch (error) {
        alert('Login failed');
    }
}

// --- DASHBOARD LOGIC ---
async function loadOrders() {
    const container = document.getElementById('orders-table-body');
    if (!container) return;

    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/admin/orders`, {
            method: 'GET',
            credentials: 'include'
        });

        if (response.status === 401) {
            window.location.href = '/admin/login.html';
            return;
        }

        const data = await response.json();
        if (data.success && data.data) {
            renderOrders(data.data, container);
        }
    } catch (error) {
        container.innerHTML = '<tr><td colspan="5" class="text-center text-red-500">Failed to load orders</td></tr>';
    }
}

function renderOrders(orders, container) {
    if (orders.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="text-center py-4">No orders found.</td></tr>';
        return;
    }

    container.innerHTML = orders.map(order => {
        const statusClass = order.status === 'paid' ? 'bg-green-100 text-green-800' :
                            order.status === 'failed' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800';
        
        const date = new Date(order.createdAt).toLocaleDateString();
        
        return `
            <tr class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 font-mono text-sm">${order.invoiceNumber}</td>
                <td class="px-4 py-3">
                    <div class="font-bold">${order.customerName}</div>
                    <div class="text-xs text-gray-500">${order.customerEmail}</div>
                </td>
                <td class="px-4 py-3 font-bold">৳${order.totalAmount}</td>
                <td class="px-4 py-3">
                    <span class="px-2 py-1 rounded-full text-xs font-bold uppercase ${statusClass}">${order.status}</span>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">${date}</td>
            </tr>
        `;
    }).join('');
}

async function handleLogout() {
    await fetch(`${API_BASE_URL.replace('/api', '')}/admin/logout`, { method: 'POST', credentials: 'include' });
    window.location.href = '/admin/login.html';
}

// Initialize based on page
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    if (window.location.pathname.includes('dashboard.html')) {
        loadOrders();
        document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    }
});