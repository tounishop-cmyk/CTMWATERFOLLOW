const { app } = require('electron');
const path = require('path');
const fs = require('fs');

let dbPath;

function getDbPath() {
    if (!dbPath) {
        const userDataPath = app.getPath('userData');
        dbPath = path.join(userDataPath, 'aquaflow_data.json');
    }
    return dbPath;
}

function loadDb() {
    const file = getDbPath();
    if (!fs.existsSync(file)) {
        // Try to seed from local or packaged resources
        const possibleSeedPaths = [
            path.join(__dirname, 'aquaflow_data.json'),
            path.join(process.resourcesPath || '', 'aquaflow_data.json'),
            path.join(app.getAppPath(), 'aquaflow_data.json')
        ];
        
        let seeded = false;
        for (const seedPath of possibleSeedPaths) {
            if (fs.existsSync(seedPath)) {
                try {
                    fs.copyFileSync(seedPath, file);
                    seeded = true;
                    break;
                } catch (e) {}
            }
        }
        
        if (!seeded) {
            // Initialize if no seed found
            const initialData = {
                users: [
                    { id: 1, username: 'admin', password: '123', role: 'Admin' }
                ],
                trips: [],
                receipts: []
            };
            fs.writeFileSync(file, JSON.stringify(initialData, null, 2));
            return initialData;
        }
    }
    
    try {
        const data = fs.readFileSync(file, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        console.error('Failed to parse database file:', e);
        return { users: [], trips: [], receipts: [] };
    }
}

function saveDb(data) {
    const file = getDbPath();
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function generateId(tableArray) {
    if (tableArray.length === 0) return 1;
    return Math.max(...tableArray.map(item => item.id)) + 1;
}

module.exports = {
  authenticateUser: async (u, p) => {
    try {
      const db = loadDb();
      const user = db.users.find(user => user.username === u && user.password === p);
      if (user) return { success: true, user: { id: user.id, username: user.username, role: user.role } };
      return { success: false, error: 'Invalid credentials' };
    } catch (e) { return { success: false, error: e.message }; }
  },

  getUsers: async () => { 
      try { 
          const db = loadDb();
          const safeUsers = db.users.map(u => ({ id: u.id, username: u.username, role: u.role }));
          return { data: safeUsers, success: true }; 
      } catch (e) { return { success: false, error: e.message }; } 
  },
  
  addUser: async ({ username, password, role }) => { 
      try { 
          const db = loadDb();
          if (db.users.some(u => u.username === username)) throw new Error('Username already exists');
          const newUser = { id: generateId(db.users), username, password, role };
          db.users.push(newUser);
          saveDb(db);
          return { success: true }; 
      } catch (e) { return { success: false, error: e.message }; } 
  },
  
  deleteUser: async (id) => { 
      try { 
          const db = loadDb();
          db.users = db.users.filter(u => u.id !== id);
          saveDb(db);
          return { success: true }; 
      } catch (e) { return { success: false, error: e.message }; } 
  },

  getInventorySummary: async () => {
    try {
      const db = loadDb();
      const totalDistributed = db.trips.reduce((sum, t) => sum + Number(t.bottles_distributed), 0);
      const totalReceived = db.receipts.reduce((sum, r) => sum + Number(r.quantity_received), 0);
      return { totalDistributed, totalReceived, remainingStock: totalReceived - totalDistributed, success: true };
    } catch (error) { return { error: error.message, success: false }; }
  },
  
  getRecentTrips: async () => { 
      try { 
          const db = loadDb();
          const sorted = [...db.trips].sort((a, b) => b.id - a.id).slice(0, 50);
          return { data: sorted, success: true }; 
      } catch (e) { return { error: e.message, success: false }; } 
  },
  
  getRecentReceipts: async () => { 
      try { 
          const db = loadDb();
          const sorted = [...db.receipts].sort((a, b) => b.id - a.id).slice(0, 50);
          return { data: sorted, success: true }; 
      } catch (e) { return { error: e.message, success: false }; } 
  },

  addTrip: async (d) => { 
      try { 
          const db = loadDb();
          const newTrip = {
              id: generateId(db.trips),
              route_from: d.routeFrom,
              route_to: d.routeTo,
              trip_date: d.tripDate,
              trip_time: d.tripTime || '',
              bus_number: d.busNumber,
              passengers: Number(d.passengers),
              bottles_distributed: Number(d.bottlesDistributed)
          };
          db.trips.push(newTrip);
          saveDb(db);
          return { success: true, id: newTrip.id }; 
      } catch (e) { return { error: e.message, success: false }; } 
  },
  
  addReceipt: async (d) => { 
      try { 
          const db = loadDb();
          const newReceipt = {
              id: generateId(db.receipts),
              date_received: d.dateReceived,
              voucher_number: d.voucherNumber,
              quantity_received: Number(d.quantityReceived)
          };
          db.receipts.push(newReceipt);
          saveDb(db);
          return { success: true, id: newReceipt.id }; 
      } catch (e) { return { error: e.message, success: false }; } 
  },

  deleteTrip: async (id) => { 
      try { 
          const db = loadDb();
          db.trips = db.trips.filter(t => t.id !== id);
          saveDb(db);
          return { success: true }; 
      } catch (e) { return { success: false, error: e.message }; } 
  },
  
  deleteReceipt: async (id) => { 
      try { 
          const db = loadDb();
          db.receipts = db.receipts.filter(r => r.id !== id);
          saveDb(db);
          return { success: true }; 
      } catch (e) { return { success: false, error: e.message }; } 
  },

  getReportData: async (monthStr) => {
    try {
      const db = loadDb();
      const trips = db.trips.filter(t => t.trip_date.startsWith(monthStr));
      const receipts = db.receipts.filter(r => r.date_received.startsWith(monthStr));
      
      const totalDist = trips.reduce((sum, t) => sum + Number(t.bottles_distributed), 0);
      const totalRecv = receipts.reduce((sum, r) => sum + Number(r.quantity_received), 0);

      return { trips, receipts, totalDist, totalRecv, success: true };
    } catch (e) { return { error: e.message, success: false }; }
  }
};
