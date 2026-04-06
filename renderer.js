const cities = [
    "الدار البيضاء - Casablanca", "الرباط - Rabat", "مراكش - Marrakech", "فاس - Fes", 
    "طنجة - Tangier", "أكادير - Agadir", "مكناس - Meknes", "وجدة - Oujda", 
    "القنيطرة - Kenitra", "تطوان - Tetouan", "بني ملال - Beni Mellal", 
    "الناظور - Nador", "آسفي - Safi", "خريبكة - Khouribga", 
    "الجديدة - El Jadida", "المحمدية - Mohammedia"
];

// Translations
const i18n = {
    en: {
        username: "Username", password: "Password", login: "Login", login_error: "Invalid credentials",
        nav_dashboard: "Dashboard", nav_distribution: "Trip Distribution", nav_receiving: "Stock Receiving",
        nav_users: "Manage Users", nav_logout: "Logout", nav_reports: "Reports",
        stat_remaining: "Remaining Stock", stat_received: "Total Received", stat_distributed: "Total Distributed",
        recent_trips: "Recent Trips", col_date: "Date", col_time: "Time", col_route: "Route", col_bus: "Bus #",
        col_pax: "Pax", col_bottles: "Bottles", action: "Action",
        dist_title: "Log Trip Distribution", route_from: "Route From", route_to: "Route To", 
        trip_date: "Trip Date", trip_time: "Trip Time", bus_number: "Bus Number", passengers: "Passengers", 
        bottles_dist: "Bottles Distributed", save_trip: "Save Trip Record",
        recv_title: "Log Incoming Stock", date_received: "Date of Receipt", voucher: "Voucher/Receipt Number", 
        quantity_recv: "Quantity Received", save_receipt: "Save Receiving Record",
        add_user: "Add User", role: "Role", save_user: "Save User", users_list: "System Users",
        monthly_report: "Monthly Report", select_month: "Select Month", generate: "Generate", print_report: "Print",
        app_title: "Premium AquaFlow", report_summary: "Summary", recent_receipts: "Recent Receipts",
        lang_name: "عربي"
    },
    ar: {
        username: "اسم المستخدم", password: "كلمة المرور", login: "تسجيل الدخول", login_error: "بيانات الدخول غير صحيحة",
        nav_dashboard: "لوحة القيادة", nav_distribution: "توزيع الرحلات", nav_receiving: "استلام المخزون",
        nav_users: "إدارة المستخدمين", nav_logout: "تسجيل الخروج", nav_reports: "التقارير",
        stat_remaining: "المخزون المتبقي", stat_received: "إجمالي المستلم", stat_distributed: "إجمالي الموزع",
        recent_trips: "الرحلات الأخيرة", col_date: "التاريخ", col_time: "الوقت", col_route: "المسار", col_bus: "رقم الحافلة",
        col_pax: "الركاب", col_bottles: "القنينات", action: "إجراء",
        dist_title: "تسجيل توزيع رحلة", route_from: "مسار الانطلاق", route_to: "مسار الوصول", 
        trip_date: "تاريخ الرحلة", trip_time: "وقت الرحلة", bus_number: "رقم الحافلة", passengers: "عدد الركاب", 
        bottles_dist: "عدد القنينات الموزعة", save_trip: "حفظ سجل الرحلة",
        recv_title: "تسجيل مخزون وارد", date_received: "تاريخ الاستلام", voucher: "رقم الإيصال/السند", 
        quantity_recv: "الكمية المستلمة", save_receipt: "حفظ سجل الاستلام",
        add_user: "إضافة مستخدم", role: "الصلاحية", save_user: "حفظ المستخدم", users_list: "مستخدمي النظام",
        monthly_report: "التقرير الشهري", select_month: "اختر الشهر", generate: "توليد", print_report: "طباعة",
        app_title: "تطبيق أكوافلو - إدارة المخزون", report_summary: "الملخص", recent_receipts: "سجل استلام المخزون",
        lang_name: "English"
    }
};

let currentLang = 'en';
let currentUser = null;

// Populate City Dropdowns
function populateCities() {
    const selects = document.querySelectorAll('.city-select');
    selects.forEach(select => {
        select.innerHTML = '<option value="">-- Select / اختر --</option>';
        cities.forEach(city => {
            const opt = document.createElement('option');
            opt.value = city.split(' - ')[0]; // use arabic part as value
            opt.textContent = city;
            select.appendChild(opt);
        });
    });
}

// Language logic
document.getElementById('lang-toggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    document.body.className = `lang-${currentLang}`;
    document.querySelector('#lang-toggle span').innerText = i18n[currentLang].lang_name;
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[currentLang][key]) {
            el.innerText = i18n[currentLang][key];
        }
    });

    if (currentUser) {
        // Updated title removed from UI
    }
});

// Login Logic
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!window.api) return;
    const u = document.getElementById('login-user').value;
    const p = document.getElementById('login-pass').value;
    
    const res = await window.api.login({username: u, password: p});
    if (res.success) {
        currentUser = res.user;
        // User info updated - element removed from UI
        if (currentUser.role === 'Admin') document.getElementById('nav-users-item').style.display = 'flex';
        
        document.getElementById('login-screen').classList.remove('active');
        document.getElementById('app-screen').classList.add('active');
        document.getElementById('app-screen').style.display = ''; 
        document.getElementById('login-error').style.display = 'none';
        
        loadDashboardData();
    } else {
        const errorEl = document.getElementById('login-error');
        errorEl.style.display = 'block';
        errorEl.innerText = res.error === 'Invalid credentials' ? (currentLang === 'en' ? 'Invalid credentials' : 'بيانات الدخول غير صحيحة') : res.error;
    }
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
    currentUser = null;
    document.getElementById('app-screen').classList.remove('active');
    document.getElementById('login-screen').classList.add('active');
    document.getElementById('nav-users-item').style.display = 'none';
    document.getElementById('login-form').reset();
    
    // reset nav to dashboard
    document.querySelectorAll('.nav-links li').forEach(n => n.classList.remove('active'));
    document.querySelector('.nav-links li[data-target="dashboard"]').classList.add('active');
    document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
    document.getElementById('dashboard').classList.add('active');
});

// Navigation Logic
const navLinks = document.querySelectorAll('.nav-links li[data-target]');
const views = document.querySelectorAll('.view-section');

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navLinks.forEach(n => n.classList.remove('active'));
        link.classList.add('active');

        const targetId = link.getAttribute('data-target');
        views.forEach(v => v.classList.remove('active'));
        document.getElementById(targetId).classList.add('active');
        
        if(targetId === 'dashboard') loadDashboardData();
        if(targetId === 'receiving') loadReceivingData();
        if(targetId === 'users' && currentUser?.role === 'Admin') loadUsers();
    });
});

function showToast(messageKey, type = 'success') {
    const toast = document.getElementById('toast');
    toast.className = 'toast show ' + type;
    toast.querySelector('span').innerText = messageKey; // Assume we pass literal message for now
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Dashboard Data
async function loadDashboardData() {
    try {
        if(!window.api) return;
        const summary = await window.api.getInventorySummary();
        if(summary.success) {
            document.getElementById('stat-remaining').innerText = summary.remainingStock;
            document.getElementById('stat-received').innerText = summary.totalReceived;
            document.getElementById('stat-distributed').innerText = summary.totalDistributed;
        } else {
            console.error('Failed to load summary:', summary.error);
        }
        
        const trips = await window.api.getRecentTrips();
        if(trips.success) {
            if(currentUser?.role === 'Admin') document.querySelector('.admin-col').style.display = 'table-cell';
            else document.querySelector('.admin-col').style.display = 'none';

            const tbody = document.getElementById('dashboard-trips-body');
            tbody.innerHTML = '';
            trips.data.forEach(trip => {
                const tr = document.createElement('tr');
                let deleteBtn = currentUser?.role === 'Admin' ? `<td><button class="btn btn-danger" style="padding:4px 8px; font-size:12px;" onclick="deleteTrip(${trip.id})"><i class="fa-solid fa-trash"></i></button></td>` : '';
                tr.innerHTML = `
                    <td>${trip.trip_date}</td>
                    <td><span style="background:var(--primary);color:white;padding:2px 6px;border-radius:4px;font-size:11px">${trip.trip_time||'--'}</span></td>
                    <td>${trip.route_from} <i class="fa-solid fa-arrow-${currentLang==='en'?'right':'left'}" style="font-size: 10px; margin: 0 5px; color:#94a3b8"></i> ${trip.route_to}</td>
                    <td><span style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 600; color:black;">${trip.bus_number}</span></td>
                    <td>${trip.passengers}</td>
                    <td><b style="color:var(--primary)">${trip.bottles_distributed}</b></td>
                    ${deleteBtn}
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (e) {
        alert('Error loading dashboard: ' + e.message);
        console.error(e);
    }
}

window.deleteTrip = async (id) => {
    if(confirm(currentLang==='en'?'Delete this trip record?':'هل تريد حذف سجل الرحلة؟')) {
        await window.api.deleteTrip(id);
        loadDashboardData();
    }
};

// User Management Data
async function loadUsers() {
    if(!window.api) return;
    const res = await window.api.getUsers();
    if(res.success) {
        const tbody = document.getElementById('users-body');
        tbody.innerHTML = '';
        res.data.forEach(user => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${user.username}</td>
                <td><span style="background: ${user.role==='Admin'?'#fef08a':'#e2e8f0'}; padding: 4px 8px; border-radius: 6px; font-size: 12px; color:black;">${user.role}</span></td>
                <td>
                    ${user.username !== 'admin' ? `<button class="btn btn-danger" onclick="deleteUser(${user.id})"><i class="fa-solid fa-trash"></i></button>` : '-'}
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

window.deleteUser = async (id) => {
    if(confirm(currentLang==='en'?'Are you sure?':'هل أنت متأكد؟')) {
        await window.api.deleteUser(id);
        loadUsers();
    }
};

document.getElementById('user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!window.api) return;
    const res = await window.api.addUser({
        username: document.getElementById('new-username').value,
        password: document.getElementById('new-password').value,
        role: document.getElementById('new-role').value
    });
    if(res.success) {
        showToast(currentLang==='en'?'User added successfully':'تم إضافة المستخدم بنجاح');
        e.target.reset();
        loadUsers();
    } else {
        showToast(currentLang==='en'?'Error adding user':'خطأ في الإضافة', 'error');
    }
});

// Trip Form
document.getElementById('trip-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!window.api) return;
    const res = await window.api.addTrip({
        routeFrom: document.getElementById('route-from').value,
        routeTo: document.getElementById('route-to').value,
        tripDate: document.getElementById('trip-date').value,
        tripTime: document.getElementById('trip-time').value,
        busNumber: document.getElementById('bus-number').value,
        passengers: document.getElementById('passengers').value,
        bottlesDistributed: document.getElementById('bottles-distributed').value
    });
    if(res.success) {
        showToast(currentLang==='en'?'Trip logged successfully!':'تم تسجيل الرحلة بنجاح!');
        e.target.reset();
        setupDefaults();
    }
});

// Receipt Form
document.getElementById('receipt-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!window.api) return;
    const res = await window.api.addReceipt({
        dateReceived: document.getElementById('date-received').value,
        voucherNumber: document.getElementById('voucher-number').value,
        quantityReceived: document.getElementById('quantity-received').value
    });
    if(res.success) {
        showToast(currentLang==='en'?'Stock receipt logged!':'تم تسجيل الوارد بنجاح!');
        e.target.reset();
        setupDefaults();
        loadReceivingData();
    }
});

// Load Receiving Stock data
async function loadReceivingData() {
    if(!window.api) return;
    const res = await window.api.getRecentReceipts();
    if(res.success) {
        if(currentUser?.role === 'Admin') document.querySelector('.admin-col-receipt').style.display = 'table-cell';
        else document.querySelector('.admin-col-receipt').style.display = 'none';

        const tbody = document.getElementById('receiving-table-body');
        tbody.innerHTML = '';
        res.data.forEach(item => {
            const tr = document.createElement('tr');
            let deleteBtn = currentUser?.role === 'Admin' ? `<td><button class="btn btn-danger" style="padding:4px 8px; font-size:12px;" onclick="deleteReceipt(${item.id})"><i class="fa-solid fa-trash"></i></button></td>` : '';
            tr.innerHTML = `
                <td>${item.date_received}</td>
                <td><span style="background:var(--primary);color:white;padding:2px 6px;border-radius:4px;font-size:11px">${item.voucher_number}</span></td>
                <td><b style="color:var(--success)">${item.quantity_received}</b></td>
                ${deleteBtn}
            `;
            tbody.appendChild(tr);
        });
    }
}

window.deleteReceipt = async (id) => {
    if(confirm(currentLang==='en'?'Delete this receipt record?':'هل تريد حذف سجل الاستلام؟')) {
        await window.api.deleteReceipt(id);
        loadReceivingData();
    }
};

function setupDefaults() {
    document.getElementById('trip-date').valueAsDate = new Date();
    document.getElementById('date-received').valueAsDate = new Date();
    
    const now = new Date();
    document.getElementById('trip-time').value = now.toTimeString().substring(0,5);
    
    // Set default month to current month
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    document.getElementById('report-month').value = currentMonthStr;
}

// Generate Report
document.getElementById('generate-report-btn').addEventListener('click', async () => {
    const m = document.getElementById('report-month').value;
    if(!m) return;
    if(!window.api) return;

    const res = await window.api.getReportData(m);
    if(res.success) {
        document.getElementById('report-title-display').innerText = m;
        document.getElementById('report-tot-received').innerText = res.totalRecv;
        document.getElementById('report-tot-distributed').innerText = res.totalDist;

        const tbody = document.getElementById('report-trips-body');
        tbody.innerHTML = '';
        res.trips.forEach(trip => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding:8px 12px; border-bottom:1px solid #e2e8f0;">${trip.trip_date} ${trip.trip_time||''}</td>
                <td style="padding:8px 12px; border-bottom:1px solid #e2e8f0;">${trip.route_from} - ${trip.route_to}</td>
                <td style="padding:8px 12px; border-bottom:1px solid #e2e8f0;">${trip.bus_number}</td>
                <td style="padding:8px 12px; border-bottom:1px solid #e2e8f0;"><b>${trip.bottles_distributed}</b></td>
            `;
            tbody.appendChild(tr);
        });

        document.getElementById('print-area').classList.add('active-print');
        document.getElementById('print-report-btn').style.display = 'block';
    }
});

// Print Receipts
async function printReceipts() {
    if(!window.api) return;
    const res = await window.api.getRecentReceipts();
    if(res.success) {
        const tbody = document.getElementById('print-receipts-body');
        tbody.innerHTML = '';
        res.data.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding:10px; border-bottom:1px solid #ccc;">${item.date_received}</td>
                <td style="padding:10px; border-bottom:1px solid #ccc;">${item.voucher_number}</td>
                <td style="padding:10px; border-bottom:1px solid #ccc;"><b>${item.quantity_received}</b></td>
            `;
            tbody.appendChild(tr);
        });
        
        // Setup print area
        const printArea = document.getElementById('print-receipts-area');
        printArea.classList.add('active-print');
        
        // Give a tiny delay for rendering
        setTimeout(() => {
            window.print();
            // Cleanup
            printArea.classList.remove('active-print');
        }, 100);
    }
}
window.printReceipts = printReceipts; // Make global for onclick

// Init
window.addEventListener('DOMContentLoaded', () => {
    populateCities();
    setupDefaults();
});
