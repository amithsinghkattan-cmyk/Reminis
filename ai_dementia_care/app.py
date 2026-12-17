from flask import Flask, render_template, request, jsonify
import sqlite3
import json
import numpy as np
# from sklearn.linear_model import LinearRegression # (Uncomment for full ML model)

app = Flask(__name__)

# --- DATABASE SETUP ---
def init_db():
    conn = sqlite3.connect('dementia_care.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS patient_data 
                 (id INTEGER PRIMARY KEY, activity TEXT, score INTEGER, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)''')
    conn.commit()
    conn.close()

init_db()

# --- ROUTES ---
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/games')
def games():
    return render_template('games.html')

@app.route('/dashboard')
def dashboard():
    # Fetch data for caregiver
    conn = sqlite3.connect('dementia_care.db')
    c = conn.cursor()
    c.execute("SELECT activity, score, timestamp FROM patient_data ORDER BY timestamp DESC LIMIT 10")
    data = c.fetchall()
    conn.close()
    return render_template('dashboard.html', data=data)

# --- APIs ---
@app.route('/api/sync', methods=['POST'])
def sync_offline_data():
    """Syncs data stored in localStorage when the user comes back online."""
    data = request.json
    if not data:
        return jsonify({"status": "error", "message": "No data provided"}), 400
    
    conn = sqlite3.connect('dementia_care.db')
    c = conn.cursor()
    for item in data:
        c.execute("INSERT INTO patient_data (activity, score) VALUES (?, ?)", 
                  (item.get('activity', 'unknown'), item.get('score', 0)))
    conn.commit()
    conn.close()
    return jsonify({"status": "success", "message": "Offline data synced to server."})

@app.route('/api/adaptive-difficulty', methods=['POST'])
def adaptive_difficulty():
    """Simulated ML Model: Adjusts game difficulty based on past scores."""
    data = request.json
    recent_scores = data.get('scores', [50])
    
    # Simple ML heuristic: If average score is high, increase difficulty
    avg_score = np.mean(recent_scores)
    if avg_score > 80:
        difficulty = "Hard"
    elif avg_score > 50:
        difficulty = "Medium"
    else:
        difficulty = "Easy"
        
    return jsonify({"suggested_difficulty": difficulty, "avg_score": avg_score})

if __name__ == '__main__':
    # Run the Flask dev server
    app.run(debug=True, port=5000)