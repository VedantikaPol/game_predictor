let numPlayers, numFields, rounds, currentRound = 1;
let scores = [];
let playerNames = [];

// 🔹 Create player name inputs
function createPlayerNameInputs() {
    let container = document.getElementById("playerNames");
    container.innerHTML = "";

    let count = Number(document.getElementById("numPlayers").value);

    for (let i = 0; i < count; i++) {
        container.innerHTML += `
            Player ${i + 1} Name:
            <input type="text" id="playerName${i}" placeholder="Enter name"><br>
        `;
    }
}

// 🔹 Start game
function startGame() {
    numPlayers = Number(document.getElementById("numPlayers").value);
    rounds = Number(document.getElementById("numRounds").value);
    numFields = Number(document.getElementById("numFields").value);

    if (numPlayers <= 0 || rounds <= 0 || numFields <= 0) {
        alert("Please enter valid numbers!");
        return;
    }

    scores = new Array(numPlayers).fill(0);

    // Get player names safely
    playerNames = [];
    for (let i = 0; i < numPlayers; i++) {
        let input = document.getElementById(`playerName${i}`);
        let name = input ? input.value.trim() : "";
        playerNames.push(name || `Player ${i + 1}`);
    }

    // Switch screens
    document.getElementById("setup").style.display = "none";
    document.getElementById("game").style.display = "block";

    currentRound = 1;

    createInputs();
    updateRoundInfo();
    updateScores();
}

// 🔹 Create number fields + guess inputs
function createInputs() {
    let numbersDiv = document.getElementById("numbers");
    let playersDiv = document.getElementById("players");

    numbersDiv.innerHTML = "";
    playersDiv.innerHTML = "";

    for (let i = 0; i < numFields; i++) {
        numbersDiv.innerHTML += `<input type="number" class="num" min="0" max="100">`;
    }

    for (let i = 0; i < numPlayers; i++) {
        playersDiv.innerHTML += `
            ${playerNames[i]}:
            <input type="number" class="guess" min="0" max="100"><br>
        `;
    }
}

// 🔹 Autofill numbers
function autoFill() {
    document.querySelectorAll(".num").forEach(input => {
        input.value = Math.floor(Math.random() * 100);
    });
}

// 🔹 Calculate result
async function calculate() {
    let numbers = Array.from(document.querySelectorAll(".num"))
        .map(i => Number(i.value));

    let guesses = Array.from(document.querySelectorAll(".guess"))
        .map(i => Number(i.value));

    // Validation
    if (numbers.some(isNaN) || guesses.some(isNaN)) {
        alert("Please fill all fields!");
        return;
    }

    try {
        let res = await fetch("http://127.0.0.1:5000/calculate", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ numbers })
        });

        let data = await res.json();
        let percentage = data.percentage;

        // Find closest guess
        let closestIndex = 0;
        let minDiff = Math.abs(guesses[0] - percentage);

        for (let i = 1; i < guesses.length; i++) {
            let diff = Math.abs(guesses[i] - percentage);
            if (diff < minDiff) {
                minDiff = diff;
                closestIndex = i;
            }
        }

        scores[closestIndex]++;

        document.getElementById("result").innerText =
            `Round Winner: ${playerNames[closestIndex]} | Percentage: ${percentage.toFixed(2)}`;

        updateScores();

        // Check win condition
        if (scores[closestIndex] >= rounds) {
            document.getElementById("result").innerText +=
                `\n🏆 FINAL WINNER: ${playerNames[closestIndex]}`;
            disableGame();
        }

    } catch (error) {
        alert("Backend not running! Start your server.");
        console.error(error);
    }
}

// 🔹 Update score display
function updateScores() {
    let text = "Scores: ";
    scores.forEach((s, i) => {
        text += `${playerNames[i]}: ${s}   `;
    });
    document.getElementById("scores").innerText = text;
}

// 🔹 Next round
function nextRound() {
    if (scores.some(s => s >= rounds)) return;

    currentRound++;
    createInputs();
    updateRoundInfo();
    document.getElementById("result").innerText = "";
}

// 🔹 Round info
function updateRoundInfo() {
    document.getElementById("roundInfo").innerText =
        `Round ${currentRound}`;
}

// 🔹 Disable game after win
function disableGame() {
    document.querySelectorAll("input").forEach(i => i.disabled = true);
}