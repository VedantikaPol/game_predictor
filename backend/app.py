from flask import Flask, request, jsonify
from flask_cors import CORS
from game_logic import calculate_result

app = Flask(__name__)
CORS(app)  # ✅ Added to allow frontend (port 5500) to talk to backend (port 5000)

@app.route("/")
def home():
    return "API is running 🚀"

@app.route("/calculate", methods=["POST"])
def calculate():
    data = request.json
    
    numbers = data["numbers"]
    guesses = data["guesses"]

    result = calculate_result(numbers, guesses)
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True, port=5000)  # ✅ Explicitly set port to 5000