// Hardcoded JSON structure for initial player data
function createDefaultData() {
  return {
    playerName: "Guest",
    games: [
      { id: "rps", title: "Rock-Paper-Scissors", highScore: 0 },
      { id: "guess", title: "Guess the Number", highScore: 0 },
      { id: "memory", title: "Memory Match", highScore: 0 }
    ]
  };
}

// Retrieve saved JSON data from localStorage
function getGameData() {
  const saved = localStorage.getItem("miniGameHubData");
  if (!saved) {
    return createDefaultData();
  }
  return JSON.parse(saved);
}

// Save updated JSON data to localStorage
function saveGameData(data) {
  localStorage.setItem("miniGameHubData", JSON.stringify(data));
}

// Update player name and all high score displays across the page
function refreshUI() {
  const data = getGameData();

  document.getElementById("display-player").textContent = data.playerName;
  const labels = document.querySelectorAll(".player-label");
  for (let i = 0; i < labels.length; i++) {
    labels[i].textContent = data.playerName;
  }

  document.getElementById("rps-high").textContent = data.games[0].highScore;
  document.getElementById("guess-high").textContent = data.games[1].highScore;
  document.getElementById("memory-high").textContent = data.games[2].highScore;

  // Rebuild home scoreboard list dynamically
  const scoreList = document.getElementById("score-list");
  scoreList.innerHTML = "";
  for (let i = 0; i < data.games.length; i++) {
    const li = document.createElement("li");
    li.textContent = data.games[i].title + " - High Score: " + data.games[i].highScore + " wins";
    scoreList.appendChild(li);
  }
}

// Switch between visible sections (SPA navigation)
function showSection(sectionId) {
  const sections = document.querySelectorAll(".page-section");
  const navButtons = document.querySelectorAll(".nav-btn");

  for (let i = 0; i < sections.length; i++) {
    sections[i].classList.remove("active");
  }
  for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].classList.remove("active");
    if (navButtons[i].getAttribute("data-target") === sectionId) {
      navButtons[i].classList.add("active");
    }
  }

  document.getElementById(sectionId).classList.add("active");
}

// Navigation bar button clicks
const navButtons = document.querySelectorAll(".nav-btn");
for (let i = 0; i < navButtons.length; i++) {
  navButtons[i].addEventListener("click", function () {
    const target = navButtons[i].getAttribute("data-target");
    showSection(target);
  });
}

// ---------------- PLAYER SETUP FORM ----------------
document.getElementById("player-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const nameInput = document.getElementById("player-name").value.trim();
  const gameSelect = document.getElementById("game-select").value;
  const errorMsg = document.getElementById("form-error");

  if (nameInput === "" || gameSelect === "") {
    errorMsg.textContent = "Please enter your name and choose a game.";
    return;
  }

  errorMsg.textContent = "";
  const data = getGameData();
  data.playerName = nameInput;
  saveGameData(data);
  refreshUI();
  showSection(gameSelect);
});

document.getElementById("reset-scores").addEventListener("click", function () {
  localStorage.removeItem("miniGameHubData");
  refreshUI();
});

// ---------------- GAME 1: ROCK-PAPER-SCISSORS ----------------
let rpsSessionWins = 0;
const rpsButtons = document.querySelectorAll(".rps-btn");

for (let i = 0; i < rpsButtons.length; i++) {
  rpsButtons[i].addEventListener("click", function () {
    const choices = ["Rock", "Paper", "Scissors"];
    const playerChoice = rpsButtons[i].getAttribute("data-choice");
    const computerChoice = choices[Math.floor(Math.random() * choices.length)];
    const resultBox = document.getElementById("rps-result");

    if (playerChoice === computerChoice) {
      resultBox.textContent = "Tie! Both chose " + playerChoice + ".";
    } else if (
      (playerChoice === "Rock" && computerChoice === "Scissors") ||
      (playerChoice === "Paper" && computerChoice === "Rock") ||
      (playerChoice === "Scissors" && computerChoice === "Paper")
    ) {
      rpsSessionWins++;
      document.getElementById("rps-current").textContent = rpsSessionWins;
      resultBox.textContent = "You win! " + playerChoice + " beats " + computerChoice + ".";

      const data = getGameData();
      if (rpsSessionWins > data.games[0].highScore) {
        data.games[0].highScore = rpsSessionWins;
        saveGameData(data);
        refreshUI();
      }
    } else {
      resultBox.textContent = "You lose! " + computerChoice + " beats " + playerChoice + ".";
    }
  });
}

// ---------------- GAME 2: GUESS THE NUMBER ----------------
let secretNumber = Math.floor(Math.random() * 20) + 1;
let guessSessionWins = 0;

document.getElementById("guess-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const guessInput = document.getElementById("guess-input");
  const guess = Number(guessInput.value);
  const resultBox = document.getElementById("guess-result");

  if (!guess || guess < 1 || guess > 20) {
    resultBox.textContent = "Please enter a valid number between 1 and 20.";
    return;
  }

  if (guess === secretNumber) {
    guessSessionWins++;
    document.getElementById("guess-current").textContent = guessSessionWins;
    resultBox.textContent = "Correct! It was " + secretNumber + ". A new number is ready!";

    const data = getGameData();
    if (guessSessionWins > data.games[1].highScore) {
      data.games[1].highScore = guessSessionWins;
      saveGameData(data);
      refreshUI();
    }

    secretNumber = Math.floor(Math.random() * 20) + 1;
    guessInput.value = "";
  } else if (guess < secretNumber) {
    resultBox.textContent = "Too low! Try a higher number.";
  } else {
    resultBox.textContent = "Too high! Try a lower number.";
  }
});

document.getElementById("new-number-btn").addEventListener("click", function () {
  secretNumber = Math.floor(Math.random() * 20) + 1;
  document.getElementById("guess-result").textContent = "New secret number generated! Guess 1 - 20.";
});

// ---------------- GAME 3: MEMORY MATCH ----------------
let memorySessionWins = 0;
let flippedCards = [];
let matchedPairs = 0;
let lockBoard = false;

function setupMemoryBoard() {
  const board = document.getElementById("memory-board");
  board.innerHTML = "";
  flippedCards = [];
  matchedPairs = 0;
  lockBoard = false;

  // 4 pairs of letters (8 cards total)
  const symbols = ["A", "A", "B", "B", "C", "C", "D", "D"];
  symbols.sort(function () {
    return Math.random() - 0.5;
  });

  for (let i = 0; i < symbols.length; i++) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.textContent = "?";
    card.setAttribute("data-symbol", symbols[i]);

    card.addEventListener("click", function () {
      if (lockBoard || card.classList.contains("flipped") || card.classList.contains("matched")) {
        return;
      }

      card.classList.add("flipped");
      card.textContent = card.getAttribute("data-symbol");
      flippedCards.push(card);

      if (flippedCards.length === 2) {
        checkMemoryMatch();
      }
    });

    board.appendChild(card);
  }
}

function checkMemoryMatch() {
  const card1 = flippedCards[0];
  const card2 = flippedCards[1];
  const resultBox = document.getElementById("memory-result");

  if (card1.getAttribute("data-symbol") === card2.getAttribute("data-symbol")) {
    card1.classList.add("matched");
    card2.classList.add("matched");
    flippedCards = [];
    matchedPairs++;
    resultBox.textContent = "Match found! (" + matchedPairs + "/4 pairs)";

    if (matchedPairs === 4) {
      memorySessionWins++;
      document.getElementById("memory-current").textContent = memorySessionWins;
      resultBox.textContent = "You cleared the board! Click Restart Board to play again.";

      const data = getGameData();
      if (memorySessionWins > data.games[2].highScore) {
        data.games[2].highScore = memorySessionWins;
        saveGameData(data);
        refreshUI();
      }
    }
  } else {
    lockBoard = true;
    resultBox.textContent = "Not a match. Try again!";
    setTimeout(function () {
      card1.classList.remove("flipped");
      card2.classList.remove("flipped");
      card1.textContent = "?";
      card2.textContent = "?";
      flippedCards = [];
      lockBoard = false;
    }, 700);
  }
}

document.getElementById("reset-memory-btn").addEventListener("click", function () {
  document.getElementById("memory-result").textContent = "Click two cards to find matching pairs!";
  setupMemoryBoard();
});

// Initialize page on load
refreshUI();
setupMemoryBoard();