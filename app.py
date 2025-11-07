from flask import Flask, request, jsonify
from flask_cors import CORS
import json, time, os

app = Flask(__name__)
CORS(app)

DATA_FILE = "takipler.json"
COOLDOWN = 60 * 60 * 2  # 2 saat (saniye)

def load_follows():
    if not os.path.exists(DATA_FILE) or os.path.getsize(DATA_FILE) == 0:
        return []
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_follows(follows):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(follows, f, ensure_ascii=False, indent=2)

@app.route("/takipler", methods=["GET"])
def takipler():
    return jsonify(load_follows())

@app.route("/takip-et", methods=["POST"])
def takip_et():
    data = request.get_json()
    if not data or "kullanici" not in data:
        return jsonify({"hata": "Kullanıcı adı eksik."}), 400

    kullanici = data["kullanici"].strip()
    if not kullanici:
        return jsonify({"hata": "Kullanıcı adı boş bırakılamaz."}), 400

    takipler = load_follows()

    # Spam / bekleme kontrolü
    for t in takipler[::-1]:
        if t["kullanici"] == kullanici:
            kalan = COOLDOWN - (time.time() - t["timestamp"])
            if kalan > 0:
                return jsonify({
                    "hata": "Bekleme süresi devam ediyor.",
                    "kalan": int(kalan)
                }), 429
            break

    yeni_takip = {
        "kullanici": kullanici,
        "timestamp": time.time()
    }

    takipler.append(yeni_takip)
    save_follows(takipler)

    return jsonify({"mesaj": "Takip başarılı!"})

if __name__ == "__main__":
    app.run(debug=True)
