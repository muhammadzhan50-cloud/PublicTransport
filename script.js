// script.js
(function() {
    // ---------- storage keys ----------
    const STORAGE_KEYS = {
        USERS: 'ptm_users',
        BUSES: 'ptm_buses',
        COMMUTERS: 'ptm_commuters',
        SERVICES: 'ptm_services',
        CURRENT_USER: 'ptm_current_user'
    };

    // ---------- initial data helpers ----------
    function loadCollection(key, defaultValue = []) {
        const data = localStorage.getItem(key);
        if (data) {
            try { return JSON.parse(data); } catch { return defaultValue; }
        }
        return defaultValue;
    }

    function saveCollection(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // ---------- seed default users if empty ----------
    let users = loadCollection(STORAGE_KEYS.USERS);
    if (users.length === 0) {
        users = [
            { username: 'admin', password: 'admin123', email: 'admin@demo.com' },
            { username: 'demo', password: 'demo', email: 'demo@demo.com' }
        ];
        saveCollection(STORAGE_KEYS.USERS, users);
    }

    // other collections
    let buses = loadCollection(STORAGE_KEYS.BUSES);
    let commuters = loadCollection(STORAGE_KEYS.COMMUTERS);
    let services = loadCollection(STORAGE_KEYS.SERVICES);

    // ---------- DOM references ----------
    const loginPage = document.getElementById('login-page');
    const registerPage = document.getElementById('register-page');
    const dashboardPage = document.getElementById('dashboard-page');

    // login elements
    const loginUser = document.getElementById('login-username');
    const loginPass = document.getElementById('login-password');
    const loginBtn = document.getElementById('login-btn');
    const loginError = document.getElementById('login-error');
    const registerNavBtn = document.getElementById('register-nav-btn');

    // registration elements
    const regUser = document.getElementById('reg-username');
    const regEmail = document.getElementById('reg-email');
    const regPass = document.getElementById('reg-password');
    const regConfirm = document.getElementById('reg-confirm');
    const createBtn = document.getElementById('create-account-btn');
    const backToLoginBtn = document.getElementById('back-to-login-btn');
    const regError = document.getElementById('reg-error');
    const regSuccess = document.getElementById('reg-success');

    // dashboard components
    const logoutBtn = document.getElementById('logout-btn');
    const statBuses = document.getElementById('stat-buses');
    const statCommuters = document.getElementById('stat-commuters');
    const statServices = document.getElementById('stat-services');

    // add buttons
    const addBusBtn = document.getElementById('add-bus-btn');
    const addCommuterBtn = document.getElementById('add-commuter-btn');
    const addServiceBtn = document.getElementById('add-service-btn');

    // tables
    const busTbody = document.querySelector('#bus-table tbody');
    const commuterTbody = document.querySelector('#commuter-table tbody');
    const serviceTbody = document.querySelector('#service-table tbody');

    // input fields for add forms
    const busNumber = document.getElementById('bus-number');
    const busRoute = document.getElementById('bus-route');
    const busCapacity = document.getElementById('bus-capacity');
    const commuterName = document.getElementById('commuter-name');
    const commuterCard = document.getElementById('commuter-card');
    const serviceName = document.getElementById('service-name');
    const serviceCity = document.getElementById('service-city');

    // ---------- helper: show view ----------
    function showView(view) {
        loginPage.style.display = 'none';
        registerPage.style.display = 'none';
        dashboardPage.style.display = 'none';
        if (view === 'login') loginPage.style.display = 'block';
        else if (view === 'register') registerPage.style.display = 'block';
        else if (view === 'dashboard') dashboardPage.style.display = 'block';
    }

    // ---------- check authentication ----------
    function requireAuth() {
        const current = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        if (!current) {
            showView('login');
            return false;
        }
        return true;
    }

    // ---------- render dashboard (tables + stats) ----------
    function renderDashboard() {
        if (!requireAuth()) return;

        // refresh collections from storage
        buses = loadCollection(STORAGE_KEYS.BUSES);
        commuters = loadCollection(STORAGE_KEYS.COMMUTERS);
        services = loadCollection(STORAGE_KEYS.SERVICES);

        // stats
        statBuses.textContent = buses.length;
        statCommuters.textContent = commuters.length;
        statServices.textContent = services.length;

        // bus table
        busTbody.innerHTML = '';
        buses.forEach((bus, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${bus.number || ''}</td>
                <td>${bus.route || ''}</td>
                <td>${bus.capacity || ''}</td>
                <td><button class="delete-btn" data-type="bus" data-index="${index}">✕</button></td>
            `;
            busTbody.appendChild(tr);
        });

        // commuter table
        commuterTbody.innerHTML = '';
        commuters.forEach((comm, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${comm.name || ''}</td>
                <td>${comm.cardNumber || ''}</td>
                <td><button class="delete-btn" data-type="commuter" data-index="${index}">✕</button></td>
            `;
            commuterTbody.appendChild(tr);
        });

        // service table
        serviceTbody.innerHTML = '';
        services.forEach((serv, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${serv.name || ''}</td>
                <td>${serv.city || ''}</td>
                <td><button class="delete-btn" data-type="service" data-index="${index}">✕</button></td>
            `;
            serviceTbody.appendChild(tr);
        });

        // attach delete events (delegation would be cleaner, but we reattach directly)
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = btn.dataset.type;
                const idx = btn.dataset.index;
                if (type === 'bus') {
                    buses.splice(idx, 1);
                    saveCollection(STORAGE_KEYS.BUSES, buses);
                } else if (type === 'commuter') {
                    commuters.splice(idx, 1);
                    saveCollection(STORAGE_KEYS.COMMUTERS, commuters);
                } else if (type === 'service') {
                    services.splice(idx, 1);
                    saveCollection(STORAGE_KEYS.SERVICES, services);
                }
                renderDashboard(); // refresh
            });
        });
    }

    // ---------- LOGIN ----------
    loginBtn.addEventListener('click', () => {
        const username = loginUser.value.trim();
        const password = loginPass.value.trim();
        loginError.textContent = '';

        if (!username || !password) {
            loginError.textContent = ' Please fill both fields.';
            return;
        }

        users = loadCollection(STORAGE_KEYS.USERS);
        const found = users.find(u => u.username === username && u.password === password);
        if (found) {
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, username);
            showView('dashboard');
            renderDashboard();
            loginUser.value = ''; loginPass.value = '';
        } else {
            loginError.textContent = 'Invalid username or password.';
        }
    });

    // navigate to register
    registerNavBtn.addEventListener('click', () => {
        showView('register');
        // clear messages/fields
        regUser.value = ''; regEmail.value = ''; regPass.value = ''; regConfirm.value = '';
        regError.textContent = ''; regSuccess.textContent = '';
    });

    // back to login from register
    backToLoginBtn.addEventListener('click', () => {
        showView('login');
        loginError.textContent = '';
    });

    // ---------- REGISTER ----------
    createBtn.addEventListener('click', () => {
        const username = regUser.value.trim();
        const email = regEmail.value.trim();
        const password = regPass.value.trim();
        const confirm = regConfirm.value.trim();

        regError.textContent = ''; regSuccess.textContent = '';

        if (!username || !email || !password || !confirm) {
            regError.textContent = ' All fields required.';
            return;
        }
        if (password !== confirm) {
            regError.textContent = ' Passwords do not match.';
            return;
        }

        users = loadCollection(STORAGE_KEYS.USERS);
        if (users.some(u => u.username === username)) {
            regError.textContent = ' Username already taken.';
            return;
        }

        // save new user
        users.push({ username, password, email });
        saveCollection(STORAGE_KEYS.USERS, users);
        regSuccess.textContent = ' Account created! Redirecting...';
        setTimeout(() => {
            showView('login');
            loginError.textContent = '';
        }, 1200);
    });

    // ---------- DASHBOARD actions ----------
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        showView('login');
        loginUser.value = ''; loginPass.value = ''; loginError.textContent = '';
    });

    // add bus
    addBusBtn.addEventListener('click', () => {
        const number = busNumber.value.trim();
        const route = busRoute.value.trim();
        const capacity = busCapacity.value.trim();
        if (!number || !route || !capacity) {
            alert('Please fill all bus fields');
            return;
        }
        buses.push({ number, route, capacity });
        saveCollection(STORAGE_KEYS.BUSES, buses);
        busNumber.value = ''; busRoute.value = ''; busCapacity.value = '';
        renderDashboard();
    });

    // add commuter
    addCommuterBtn.addEventListener('click', () => {
        const name = commuterName.value.trim();
        const card = commuterCard.value.trim();
        if (!name || !card) {
            alert('Please fill name and card number');
            return;
        }
        commuters.push({ name, cardNumber: card });
        saveCollection(STORAGE_KEYS.COMMUTERS, commuters);
        commuterName.value = ''; commuterCard.value = '';
        renderDashboard();
    });

    // add service
    addServiceBtn.addEventListener('click', () => {
        const name = serviceName.value.trim();
        const city = serviceCity.value.trim();
        if (!name || !city) {
            alert('Please fill service name and city');
            return;
        }
        services.push({ name, city });
        saveCollection(STORAGE_KEYS.SERVICES, services);
        serviceName.value = ''; serviceCity.value = '';
        renderDashboard();
    });

    // ---------- route guard on page load ----------
    window.addEventListener('load', () => {
        const currentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        if (currentUser) {
            showView('dashboard');
            renderDashboard();
        } else {
            showView('login');
        }
    });

    // protect dashboard if someone tries to manually show it (redundant but safe)
    // also re-render when returning from register etc.
    // delete handler already inside renderDashboard
})();