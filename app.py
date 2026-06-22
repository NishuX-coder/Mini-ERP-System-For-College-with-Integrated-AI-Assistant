from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from dotenv import load_dotenv
import os
import requests

# ─── LOAD ENV ─────────────────────────────
load_dotenv()

# ─── INIT APP ─────────────────────────────
app = Flask(__name__)
CORS(app)

# ─── DATABASE CONFIG ──────────────────────
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///chat.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ─── MODEL ────────────────────────────────
class Chat(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    question = db.Column(db.String(500))
    answer = db.Column(db.String(2000))

# ─── CREATE DB ────────────────────────────
with app.app_context():
    db.create_all()

# ─── API KEY ──────────────────────────────
API_KEY = os.getenv("OPENROUTER_API_KEY")

# ─────────────────────────────────────────
# 🚀 CHAT ROUTE
# ─────────────────────────────────────────
@app.route("/chat", methods=["POST"])
def chat():
    try:
        # ✅ SAFE JSON READ
        data = request.get_json(silent=True) or {}

        question = (data.get("question") or "").strip()

        print("\n📩 Question:", question)

        # ❌ VALIDATION
        if not question:
            return jsonify({"error": "Question required"}), 400

        if not API_KEY:
            return jsonify({"error": "Missing OPENROUTER_API_KEY"}), 500

        # ─── OPENROUTER CALL ───────────────
        url = "https://openrouter.ai/api/v1/chat/completions"

        headers = {
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost",
            "X-Title": "RAIT ERP Chatbot"
        }

        payload = {
            "model": "openai/gpt-4o-mini",
            "messages": [
                {
                    "role": "system",
                    "content": "You are a helpful engineering study assistant. Give clear, short explanations."
                },
                {
                    "role": "user",
                    "content": question
                }
            ],
            "temperature": 0.7,
            "max_tokens": 800
        }

        response = requests.post(
            url,
            headers=headers,
            json=payload,
            timeout=60
        )

        print("📡 API Status:", response.status_code)

        # ❌ API ERROR
        if response.status_code != 200:
            print("❌ API Error:", response.text)
            return jsonify({"error": "AI service failed"}), 500

        result = response.json()

        # ❌ INVALID RESPONSE
        if "choices" not in result or not result["choices"]:
            return jsonify({"error": "Invalid AI response"}), 500

        answer = result["choices"][0]["message"]["content"]

        print("🤖 Answer:", answer[:100], "...")

        # ─── SAVE TO DB ───────────────────
        try:
            chat_row = Chat(question=question, answer=answer)
            db.session.add(chat_row)
            db.session.commit()
        except Exception as db_err:
            print("⚠️ DB Error:", db_err)

        # ✅ SUCCESS RESPONSE
        return jsonify({"answer": answer})

    except Exception as e:
        print("🔥 SERVER ERROR:", str(e))
        return jsonify({"error": "Server error"}), 500


# ─────────────────────────────────────────
# 📜 HISTORY ROUTE
# ─────────────────────────────────────────
@app.route("/history", methods=["GET"])
def history():
    try:
        rows = Chat.query.order_by(Chat.id.desc()).limit(50).all()

        return jsonify([
            {
                "question": r.question,
                "answer": r.answer
            }
            for r in rows
        ])

    except Exception as e:
        print("History Error:", str(e))
        return jsonify([])


# ─────────────────────────────────────────
# 🚀 RUN SERVER
# ─────────────────────────────────────────
if __name__ == "__main__":
    # ✅ VERY IMPORTANT (prevents restart bug)
    app.run(port=5001, debug=False, use_reloader=False)