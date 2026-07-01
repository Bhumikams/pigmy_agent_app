// Pigmy Collection Agent App - Frontend JavaScript

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Application State
const appState = {
    user: null,
    token: localStorage.getItem('token'),
    currentPage: 'login',
    customers: [],
    selectedCustomer: null
};

// Sample data for demo (replace with API calls)
const sampleData = {
    customers: [
        {
            _id: '1',
            customerId: 'C001',
            name: 'Rajesh Kumar',
            phone: '9876543210',
            address: { area: 'MG Road', city: 'Bangalore' },
            balance: 15000,
            assignedAgent: 'agent1'
        },
        {
            _id: '2',
            customerId: 'C002',
            name: 'Priya Sharma',
            phone: '9876543211',
            address: { area: 'Koramangala', city: 'Bangalore' },
            balance: 8500,
            assignedAgent: 'agent1'
        },
        {
            _id: '3',
            customerId: 'C003',
            name: 'Mohammed Ali',
            phone: '9876543212',
            address: { area: 'Jayanagar', city: 'Bangalore' },
            balance: 22000,
            assignedAgent: 'agent1'
        },
        {
            _id: '4',
            customerId: 'C004',
            name: 'Lakshmi Devi',
            phone: '9876543213',
            address: { area: 'Malleshwaram', city: 'Bangalore' },
            balance: 12500,
            assignedAgent: 'agent1'
        },
        {
            _id: '5',
            customerId: 'C005',
            name: 'Suresh Babu',
            phone: '9876543214',
            address: { area: 'Indiranagar', city: 'Bangalore' },
            balance: 18000,
            assignedAgent: 'agent1'
        }
    ],
    todayCollection: 45000,
    totalCollection: 285000,
    commissionEarned: 5700,
    pendingCustomers: 8
};

// Utility Functions
const showSpinner = () => {
    document.getElementById('loadingSpinner').style.display = 'flex';
};

const hideSpinner = () => {
    document.getElementById('loadingSpinner').style.display = 'none';
};

const showError = (elementId, message) => {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    setTimeout(() => {
        errorElement.style.display = 'none';
    }, 5000);
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
};

const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN');
};

// API Functions
const apiCall = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(appState.token && { Authorization: `Bearer ${appState.token}` })
        },
        ...options
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

// Authentication Functions
const login = async (email, password) => {
    try {
        showSpinner();

        // For demo purposes, simulate login
        // Replace with actual API call: const response = await apiCall('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

        if (email === 'admin@example.com' && password === 'password123') {
            const mockResponse = {
                data: {
                    token: 'mock_jwt_token_123',
                    user: {
                        id: '1',
                        name: 'John Doe',
                        email: email,
                        role: 'agent',
                        phone: '9876543210'
                    }
                }
            };

            appState.token = mockResponse.data.token;
            appState.user = mockResponse.data.user;
            localStorage.setItem('token', appState.token);
            localStorage.setItem('user', JSON.stringify(appState.user));

            showPage('dashboard');
            loadDashboardData();
            hideSpinner();
            return true;
        } else {
            hideSpinner();
            showError('loginError', 'Invalid credentials. Use admin@example.com / password123');
            return false;
        }
    } catch (error) {
        hideSpinner();
        showError('loginError', error.message);
        return false;
    }
};

const logout = () => {
    appState.token = null;
    appState.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showPage('login');
    document.getElementById('header').style.display = 'none';
};

const checkAuth = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        appState.token = token;
        appState.user = JSON.parse(user);
        showPage('dashboard');
        loadDashboardData();
        return true;
    }
    return false;
};

// Page Navigation
const showPage = (pageId) => {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    document.getElementById(`${pageId}Page`).classList.add('active');
    appState.currentPage = pageId;

    // Show/hide header based on page
    const header = document.getElementById('header');
    if (pageId === 'login') {
        header.style.display = 'none';
    } else {
        header.style.display = 'block';
        updateActiveNavButton(pageId);
    }
};

const updateActiveNavButton = (pageId) => {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.page === pageId) {
            btn.classList.add('active');
        }
    });
};

// Dashboard Functions
const loadDashboardData = async () => {
    try {
        // Update greeting
        const greeting = document.getElementById('dashboardGreeting');
        if (appState.user) {
            greeting.textContent = `Welcome back, ${appState.user.name}!`;
        }

        // For demo purposes, use sample data
        document.getElementById('todayCollection').textContent = formatCurrency(sampleData.todayCollection);
        document.getElementById('totalCollection').textContent = formatCurrency(sampleData.totalCollection);
        document.getElementById('commissionEarned').textContent = formatCurrency(sampleData.commissionEarned);
        document.getElementById('pendingCustomers').textContent = sampleData.pendingCustomers;

        loadRecentActivities();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
};

const loadRecentActivities = () => {
    const activitiesContainer = document.getElementById('recentActivities');
    const activities = [
        { customer: 'Rajesh Kumar', amount: 2000, time: '2 hours ago' },
        { customer: 'Priya Sharma', amount: 1500, time: '4 hours ago' },
        { customer: 'Mohammed Ali', amount: 3000, time: '6 hours ago' }
    ];

    activitiesContainer.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-info">
                <strong>${activity.customer}</strong> - ${formatCurrency(activity.amount)}
            </div>
            <div class="activity-time">${activity.time}</div>
        </div>
    `).join('');
};

// Customer Functions
const loadCustomers = async (searchTerm = '') => {
    try {
        showSpinner();

        // For demo purposes, use sample data
        let customers = sampleData.customers;

        if (searchTerm) {
            customers = customers.filter(customer => 
                customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                customer.customerId.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        displayCustomers(customers);
        hideSpinner();
    } catch (error) {
        hideSpinner();
        console.error('Error loading customers:', error);
    }
};

const displayCustomers = (customers) => {
    const customerList = document.getElementById('customerList');

    if (customers.length === 0) {
        customerList.innerHTML = '<div class="no-customers">No customers found</div>';
        return;
    }

    customerList.innerHTML = customers.map(customer => `
        <div class="customer-card">
            <div class="customer-info">
                <h3>${customer.name}</h3>
                <div class="customer-details">
                    <p><strong>ID:</strong> ${customer.customerId}</p>
                    <p><strong>Phone:</strong> ${customer.phone}</p>
                    <p><strong>Area:</strong> ${customer.address.area}</p>
                    <p><strong>Balance:</strong> ${formatCurrency(customer.balance)}</p>
                </div>
            </div>
            <div class="customer-actions">
                <button class="btn btn-primary btn-sm" onclick="showAddDeposit('${customer._id}')">
                    Add Deposit
                </button>
                <button class="btn btn-secondary btn-sm" onclick="viewCustomerDetails('${customer._id}')">
                    View Details
                </button>
            </div>
        </div>
    `).join('');
};

const showAddDeposit = (customerId) => {
    const customer = sampleData.customers.find(c => c._id === customerId);
    if (!customer) return;

    appState.selectedCustomer = customer;

    // Display customer info
    const customerInfo = document.getElementById('depositCustomerInfo');
    customerInfo.innerHTML = `
        <div class="customer-info-card">
            <h3>${customer.name}</h3>
            <p><strong>ID:</strong> ${customer.customerId}</p>
            <p><strong>Phone:</strong> ${customer.phone}</p>
            <p><strong>Current Balance:</strong> ${formatCurrency(customer.balance)}</p>
        </div>
    `;

    // Set today's date
    document.getElementById('depositDate').value = new Date().toISOString().split('T')[0];

    showPage('addDeposit');
};

const submitDeposit = async (formData) => {
    try {
        showSpinner();

        // For demo purposes, simulate API call
        setTimeout(() => {
            hideSpinner();
            showReceiptModal({
                receiptNumber: 'RCP' + Date.now(),
                date: new Date().toLocaleDateString(),
                customer: appState.selectedCustomer,
                amount: formData.amount,
                paymentMethod: formData.paymentMethod,
                remarks: formData.remarks,
                agent: appState.user
            });
        }, 1000);

    } catch (error) {
        hideSpinner();
        console.error('Error submitting deposit:', error);
    }
};

// Receipt Functions
const showReceiptModal = (receiptData) => {
    const modal = document.getElementById('receiptModal');
    const content = document.getElementById('receiptContent');

    content.innerHTML = `
        <div class="receipt-header">
            <h3>PIGMY COLLECTION RECEIPT</h3>
            <p>Receipt No: ${receiptData.receiptNumber}</p>
        </div>
        <div class="receipt-details">
            <div class="receipt-row">
                <span>Date:</span>
                <span>${receiptData.date}</span>
            </div>
            <div class="receipt-row">
                <span>Customer:</span>
                <span>${receiptData.customer.name}</span>
            </div>
            <div class="receipt-row">
                <span>Customer ID:</span>
                <span>${receiptData.customer.customerId}</span>
            </div>
            <div class="receipt-row">
                <span>Amount:</span>
                <span><strong>${formatCurrency(receiptData.amount)}</strong></span>
            </div>
            <div class="receipt-row">
                <span>Payment Method:</span>
                <span>${receiptData.paymentMethod.toUpperCase()}</span>
            </div>
            <div class="receipt-row">
                <span>Agent:</span>
                <span>${receiptData.agent.name}</span>
            </div>
            ${receiptData.remarks ? `
            <div class="receipt-row">
                <span>Remarks:</span>
                <span>${receiptData.remarks}</span>
            </div>
            ` : ''}
        </div>
    `;

    modal.style.display = 'block';
};

const closeReceiptModal = () => {
    document.getElementById('receiptModal').style.display = 'none';
    showPage('customers');
    loadCustomers();
};

const printReceipt = () => {
    window.print();
};

const sendWhatsApp = () => {
    const receiptContent = document.getElementById('receiptContent').textContent;
    const message = encodeURIComponent(`Receipt Details:\n${receiptContent}`);
    const whatsappUrl = `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, '_blank');
};

// Route Functions
const loadRoutes = () => {
    const routeCustomers = document.getElementById('routeCustomers');
    const customers = sampleData.customers;

    // Group customers by area
    const customersByArea = customers.reduce((acc, customer) => {
        const area = customer.address.area;
        if (!acc[area]) acc[area] = [];
        acc[area].push(customer);
        return acc;
    }, {});

    routeCustomers.innerHTML = Object.entries(customersByArea).map(([area, customers]) => `
        <div class="route-area">
            <h4>${area} (${customers.length} customers)</h4>
            ${customers.map(customer => `
                <div class="route-customer">
                    <div class="customer-info">
                        <strong>${customer.name}</strong>
                        <small>${customer.customerId}</small>
                    </div>
                    <div class="customer-status">
                        <span class="status-pending">Pending</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `).join('');
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication on page load
    if (!checkAuth()) {
        showPage('login');
    }

    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        await login(email, password);
    });

    // Navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            if (page) {
                showPage(page);
                if (page === 'customers') loadCustomers();
                if (page === 'routes') loadRoutes();
            }
        });
    });

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Customer search
    document.getElementById('customerSearch').addEventListener('input', (e) => {
        const searchTerm = e.target.value;
        loadCustomers(searchTerm);
    });

    // Deposit form submission
    document.getElementById('depositForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            customerId: appState.selectedCustomer._id,
            amount: parseFloat(document.getElementById('depositAmount').value),
            date: document.getElementById('depositDate').value,
            remarks: document.getElementById('depositRemarks').value,
            paymentMethod: document.getElementById('paymentMethod').value
        };
        submitDeposit(formData);
    });

    // Receipt modal controls
    document.getElementById('closeReceiptModal').addEventListener('click', closeReceiptModal);
    document.getElementById('printReceiptBtn').addEventListener('click', printReceipt);
    document.getElementById('whatsappReceiptBtn').addEventListener('click', sendWhatsApp);

    // Close modal when clicking outside
    document.getElementById('receiptModal').addEventListener('click', (e) => {
        if (e.target.id === 'receiptModal') {
            closeReceiptModal();
        }
    });

    // Mobile menu toggle
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        const nav = document.querySelector('.nav');
        nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
    });
});

// Global functions for inline onclick handlers
window.showAddDeposit = showAddDeposit;
window.viewCustomerDetails = (customerId) => {
    console.log('View customer details:', customerId);
    // Implement customer details view
};
window.showPage = showPage;
document.getElementById('showRegisterBtn').onclick = () => {
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('registerPage').style.display = 'block';
};

document.getElementById('registerForm').onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const phone = document.getElementById('regPhone').value;

  // Basic client validation (sample)
  if (password.length < 6) {
    document.getElementById('registerMsg').innerText = 'Password must be at least 6 characters.';
    return;
  }

  const response = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, phone })
  });

  const data = await response.json();
  if (response.ok) {
    document.getElementById('registerMsg').innerText = 'Registration successful! You can now log in.';
    // Optionally redirect to login page
  } else {
    document.getElementById('registerMsg').innerText = data.message || 'Registration failed.';
  }
};
