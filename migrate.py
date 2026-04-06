import sqlite3
import json
import os

db_path = 'c:\\Users\\ritec\\Desktop\\CTMWATER26\\aquaflow.db'
json_path = 'c:\\Users\\ritec\\Desktop\\CTMWATER26\\aquaflow_data.json'

def migrate():
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}")
        return

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    data = {
        "users": [],
        "trips": [],
        "receipts": []
    }

    try:
        # Export users
        cursor.execute("SELECT * FROM users")
        for row in cursor.fetchall():
            data["users"].append({
                "id": row["id"],
                "username": row["username"],
                "password": row["password"],
                "role": row["role"]
            })
    except Exception as e:
        print("Could not export users:", e)

    try:
        # Export trips
        cursor.execute("SELECT * FROM trips")
        for row in cursor.fetchall():
            data["trips"].append({
                "id": row["id"],
                "route_from": row["route_from"],
                "route_to": row["route_to"],
                "trip_date": row["trip_date"],
                "trip_time": row["trip_time"] if "trip_time" in row.keys() else "",
                "bus_number": row["bus_number"],
                "passengers": row["passengers"],
                "bottles_distributed": row["bottles_distributed"]
            })
    except Exception as e:
        print("Could not export trips:", e)

    try:
        # Export receipts
        cursor.execute("SELECT * FROM receipts")
        for row in cursor.fetchall():
            data["receipts"].append({
                "id": row["id"],
                "date_received": row["date_received"],
                "voucher_number": row["voucher_number"],
                "quantity_received": row["quantity_received"]
            })
    except Exception as e:
        print("Could not export receipts:", e)

    conn.close()

    if len(data["users"]) == 0:
        data["users"].append({ "id": 1, "username": "admin", "password": "123", "role": "Admin" })

    appdata = os.environ.get('APPDATA')
    
    paths_to_save = [
        json_path,
        os.path.join(appdata, 'Electron', 'aquaflow_data.json'),
        os.path.join(appdata, 'premium-aquaflow', 'aquaflow_data.json')
    ]

    for p in paths_to_save:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        try:
            with open(p, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"Successfully migrated data to {p}!")
        except Exception as e:
            print(f"Skipped writing to {p} (not found or locked)")

if __name__ == '__main__':
    migrate()
