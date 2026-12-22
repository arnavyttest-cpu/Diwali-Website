import sqlite3
from pathlib import Path
from flask import Flask, request, jsonify

BASE = Path(__file__).parent
app = Flask(__name__, static_folder="public", static_url_path="")


def connect():
    con = sqlite3.connect(BASE / "diwali.db")
    con.row_factory = sqlite3.Row
    return con


# Create the table the first time the app runs
con = connect()
con.executescript((BASE / "schema.sql").read_text())
con.close()


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/api/responses")
def list_responses():
    con = connect()
    rows = con.execute("SELECT name, city, rating, favourite, message "
                       "FROM responses ORDER BY id DESC LIMIT 12").fetchall()
    stats = con.execute("SELECT COUNT(*) AS total, ROUND(AVG(rating), 1) AS average "
                        "FROM responses").fetchone()
    con.close()
    return jsonify(responses=[dict(r) for r in rows],
                   total=stats["total"], average=stats["average"])


@app.post("/api/responses")
def add_response():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()[:40]
    city = str(data.get("city", "")).strip()[:40]
    favourite = str(data.get("favourite", "")).strip()[:30]
    message = str(data.get("message", "")).strip()[:300]
    rating = data.get("rating")

    if not name or not favourite or not message or rating not in (1, 2, 3, 4, 5):
        return jsonify(error="Missing or invalid fields"), 400

    con = connect()
    # The ? placeholders protect against SQL injection
    con.execute("INSERT INTO responses (name, city, rating, favourite, message) "
                "VALUES (?, ?, ?, ?, ?)", (name, city, rating, favourite, message))
    con.commit()
    con.close()
    return jsonify(ok=True), 201


if __name__ == "__main__":
    app.run()
