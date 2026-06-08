import os
import psycopg2

from flask import Flask, jsonify

app = Flask(__name__)

DB_HOST = os.getenv("DB_HOST", "parking-db")
DB_NAME = os.getenv("DB_NAME", "parking_db")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "postgres")

conn = psycopg2.connect(
    host=DB_HOST,
    database=DB_NAME,
    user=DB_USER,
    password=DB_PASSWORD
)

def init_db():
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS parking_slots (
            id SERIAL PRIMARY KEY,
            slot VARCHAR(20),
            status VARCHAR(20)
        )
    """)

    cur.execute("""
        INSERT INTO parking_slots (slot, status)
        SELECT 'A1', 'available'
        WHERE NOT EXISTS (
            SELECT 1 FROM parking_slots WHERE slot='A1'
        )
    """)

    cur.execute("""
        INSERT INTO parking_slots (slot, status)
        SELECT 'A2', 'occupied'
        WHERE NOT EXISTS (
            SELECT 1 FROM parking_slots WHERE slot='A2'
        )
    """)

    conn.commit()
    cur.close()

init_db()

@app.route("/")
def home():
    return jsonify({
        "service": "parking-slot-service",
        "language": "Python",
        "framework": "Flask"
    })

@app.route("/health")
def health():
    return jsonify({
        "service": "parking-slot-service",
        "database": "PostgreSQL",
        "status": "healthy"
    })

@app.route("/slots")
def slots():

    cur = conn.cursor()

    cur.execute("""
        SELECT id, slot, status
        FROM parking_slots
        ORDER BY id
    """)

    rows = cur.fetchall()

    cur.close()

    return jsonify({
        "data": [
            {
                "id": row[0],
                "slot": row[1],
                "status": row[2]
            }
            for row in rows
        ]
    })

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000
    )