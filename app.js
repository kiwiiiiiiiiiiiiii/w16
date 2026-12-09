/* ============================================================
   QUIZ APPLICATION — Main Logic
   ============================================================ */
(function () {
  "use strict";

  /* ---------- State ---------- */
  let userName = "";
  let currentQ = 0;
  let userAnswers = new Array(QUIZ_QUESTIONS.length).fill(null);

  /* ---------- DOM Refs ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const screenWelcome = $("#screen-welcome");
  const screenQuiz = $("#screen-quiz");
  const screenResults = $("#screen-results");
  const nameInput = $("#user-name");
  const nameError = $("#name-error");
  const btnStart = $("#btn-start");
  const btnPrev = $("#btn-prev");
  const btnNext = $("#btn-next");
  const btnSubmit = $("#btn-submit");
  const btnRetake = $("#btn-retake");
  const questionText = $("#question-text");
  const optionsList = $("#options-list");
  const questionBadge = $("#question-number-badge");
  const progressText = $("#quiz-progress-text");
  const progressFill = $("#progress-bar-fill");
  const topicLabel = $("#quiz-topic-label");
  const quizUserName = $("#quiz-user-name");
  const questionDots = $("#question-dots");
  const modalOverlay = $("#modal-submit");
  const modalCancel = $("#modal-cancel");
  const modalConfirm = $("#modal-confirm");
  const modalMessage = $("#modal-message");

  /* ---------- Screens ---------- */
  function showScreen(screen) {
    [screenWelcome, screenQuiz, screenResults].forEach((s) =>
      s.classList.remove("active")
    );
    screen.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Welcome ---------- */
  nameInput.addEventListener("input", () => {
    const v = nameInput.value.trim();
    btnStart.disabled = v.length < 2;
    if (v.length >= 2) nameError.textContent = "";
  });

  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !btnStart.disabled) btnStart.click();
  });

  btnStart.addEventListener("click", () => {
    const v = nameInput.value.trim();
    if (v.length < 2) {
      nameError.textContent = "कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।";
      nameInput.focus();
      return;
    }
    userName = v;
    quizUserName.textContent = userName;
    currentQ = 0;
    userAnswers.fill(null);
    buildDots();
    renderQuestion();
    showScreen(screenQuiz);
  });

  /* ---------- Question Dots (mini-map) ---------- */
  function buildDots() {
    questionDots.innerHTML = "";
    QUIZ_QUESTIONS.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "dot";
      dot.title = `प्रश्न ${i + 1}`;
      dot.setAttribute("aria-label", `प्रश्न ${i + 1} पर जाएँ`);
      dot.addEventListener("click", () => {
        currentQ = i;
        renderQuestion();
      });
      questionDots.appendChild(dot);
    });
  }

  function updateDots() {
    const dots = questionDots.querySelectorAll(".dot");
    dots.forEach((d, i) => {
      d.classList.toggle("answered", userAnswers[i] !== null);
      d.classList.toggle("current", i === currentQ);
    });
  }

  /* ---------- Render Question ---------- */
  function renderQuestion() {
    const q = QUIZ_QUESTIONS[currentQ];
    const card = $("#question-card");
    card.classList.remove("slide-in");
    void card.offsetWidth; // trigger reflow
    card.classList.add("slide-in");

    questionBadge.textContent = `Q${currentQ + 1}`;
    questionText.textContent = q.question;
    topicLabel.textContent = q.topic;
    progressText.textContent = `${currentQ + 1} / ${QUIZ_QUESTIONS.length}`;
    progressFill.style.width = `${((currentQ + 1) / QUIZ_QUESTIONS.length) * 100}%`;

    const labels = ["A", "B", "C", "D"];
    optionsList.innerHTML = "";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      if (userAnswers[currentQ] === i) btn.classList.add("selected");
      btn.innerHTML = `<span class="option-label">${labels[i]}</span><span class="option-text">${opt}</span>`;
      btn.addEventListener("click", () => selectOption(i));
      optionsList.appendChild(btn);
    });

    // Nav state
    btnPrev.disabled = currentQ === 0;
    if (currentQ === QUIZ_QUESTIONS.length - 1) {
      btnNext.style.display = "none";
      btnSubmit.style.display = "inline-flex";
      btnSubmit.disabled = !allAnswered();
    } else {
      btnNext.style.display = "inline-flex";
      btnSubmit.style.display = "none";
      btnNext.disabled = userAnswers[currentQ] === null;
    }

    updateDots();
  }

  function selectOption(idx) {
    userAnswers[currentQ] = idx;
    const btns = optionsList.querySelectorAll(".option-btn");
    btns.forEach((b, i) => b.classList.toggle("selected", i === idx));
    btnNext.disabled = false;
    if (currentQ === QUIZ_QUESTIONS.length - 1) {
      btnSubmit.disabled = !allAnswered();
    }
    updateDots();
  }

  function allAnswered() {
    return userAnswers.every((a) => a !== null);
  }

  /* ---------- Navigation ---------- */
  btnPrev.addEventListener("click", () => {
    if (currentQ > 0) {
      currentQ--;
      renderQuestion();
    }
  });

  btnNext.addEventListener("click", () => {
    if (userAnswers[currentQ] === null) return;
    if (currentQ < QUIZ_QUESTIONS.length - 1) {
      currentQ++;
      renderQuestion();
    }
  });

  /* ---------- Submit Modal ---------- */
  btnSubmit.addEventListener("click", () => {
    const unanswered = userAnswers.filter((a) => a === null).length;
    if (unanswered > 0) {
      modalMessage.textContent = `आपके ${unanswered} प्रश्न अनुत्तरित हैं। कृपया सबमिट करने से पहले सभी प्रश्नों के उत्तर दें।`;
      modalConfirm.style.display = "none";
    } else {
      modalMessage.textContent =
        `आपने सभी ${QUIZ_QUESTIONS.length} प्रश्नों के उत्तर दे दिए हैं। क्या आप अपनी परीक्षा सबमिट करने के लिए तैयार हैं?`;
      modalConfirm.style.display = "inline-flex";
    }
    modalOverlay.classList.add("open");
  });

  modalCancel.addEventListener("click", () => {
    modalOverlay.classList.remove("open");
  });

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) modalOverlay.classList.remove("open");
  });

  modalConfirm.addEventListener("click", () => {
    modalOverlay.classList.remove("open");
    showResults();
  });

  /* ---------- Results ---------- */
  function showResults() {
    let correct = 0;
    let incorrect = 0;
    let skipped = 0;

    QUIZ_QUESTIONS.forEach((q, i) => {
      if (userAnswers[i] === null) skipped++;
      else if (userAnswers[i] === q.correct) correct++;
      else incorrect++;
    });

    const total = QUIZ_QUESTIONS.length;
    const pct = Math.round((correct / total) * 100);

    // Score ring animation
    const circumference = 2 * Math.PI * 70;
    const fill = $("#score-ring-fill");
    fill.style.strokeDasharray = circumference;
    fill.style.strokeDashoffset = circumference;

    setTimeout(() => {
      fill.style.strokeDashoffset = circumference - (correct / total) * circumference;
    }, 300);

    // Animate score number
    animateCounter("score-number", correct, 1200);
    $("#score-percent").textContent = `${pct}%`;
    $("#results-user-name").textContent = userName;
    $("#stat-correct").textContent = correct;
    $("#stat-incorrect").textContent = incorrect;
    $("#stat-skipped").textContent = skipped;

    // Grade
    const gradeEl = $("#score-grade");
    let grade, gradeClass;
    if (pct >= 90) { grade = "अति उत्तम (Outstanding)"; gradeClass = "grade-a"; }
    else if (pct >= 75) { grade = "उत्कृष्ट (Excellent)"; gradeClass = "grade-b"; }
    else if (pct >= 60) { grade = "अच्छा (Good)"; gradeClass = "grade-c"; }
    else if (pct >= 40) { grade = "औसत (Average)"; gradeClass = "grade-d"; }
    else { grade = "सुधार की आवश्यकता"; gradeClass = "grade-f"; }
    gradeEl.textContent = grade;
    gradeEl.className = `score-grade ${gradeClass}`;

    // Filter buttons
    $("#filter-correct-btn").textContent = `✓ सही (${correct})`;
    $("#filter-incorrect-btn").textContent = `✗ गलत (${incorrect})`;

    // Build results list
    buildResultsList("all");
    showScreen(screenResults);
  }

  function buildResultsList(filter) {
    const list = $("#results-list");
    list.innerHTML = "";
    const labels = ["A", "B", "C", "D"];

    QUIZ_QUESTIONS.forEach((q, i) => {
      const chosen = userAnswers[i];
      const isCorrect = chosen === q.correct;
      const isSkipped = chosen === null;
      const status = isSkipped ? "skipped" : isCorrect ? "correct" : "incorrect";

      if (filter === "correct" && status !== "correct") return;
      if (filter === "incorrect" && status !== "incorrect") return;

      const card = document.createElement("div");
      card.className = `result-card result-${status}`;
      card.innerHTML = `
        <div class="result-header">
          <span class="result-badge result-badge-${status}">${
        status === "correct" ? "✓ सही" : status === "incorrect" ? "✗ गलत" : "— अनुत्तरित"
      }</span>
          <span class="result-qnum">Q${i + 1}</span>
          <span class="result-topic">${q.topic}</span>
        </div>
        <p class="result-question">${q.question}</p>
        <div class="result-options">
          ${q.options
            .map(
              (opt, oi) =>
                `<div class="result-option ${oi === q.correct ? "is-correct" : ""} ${
                  oi === chosen && oi !== q.correct ? "is-wrong" : ""
                } ${oi === chosen ? "is-chosen" : ""}">
                  <span class="ro-label">${labels[oi]}</span>
                  <span class="ro-text">${opt}</span>
                  ${oi === q.correct ? '<span class="ro-tag correct-tag">✓ सही उत्तर</span>' : ""}
                  ${oi === chosen && oi !== q.correct ? '<span class="ro-tag wrong-tag">आपका उत्तर</span>' : ""}
                </div>`
            )
            .join("")}
        </div>
        <div class="result-explanation">
          <strong>व्याख्या:</strong> ${q.explanation}
        </div>
      `;
      list.appendChild(card);
    });
  }

  // Filter buttons
  $$(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      buildResultsList(btn.dataset.filter);
    });
  });

  /* ---------- Counter Animation ---------- */
  function animateCounter(id, target, duration) {
    const el = document.getElementById(id);
    let start = 0;
    const startTime = performance.now();
    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  /* ---------- Retake ---------- */
  btnRetake.addEventListener("click", () => {
    userAnswers.fill(null);
    currentQ = 0;
    buildDots();
    renderQuestion();
    showScreen(screenQuiz);
  });

  /* ---------- Keyboard Nav ---------- */
  document.addEventListener("keydown", (e) => {
    if (!screenQuiz.classList.contains("active")) return;
    if (e.key === "ArrowRight" && !btnNext.disabled && btnNext.style.display !== "none")
      btnNext.click();
    if (e.key === "ArrowLeft" && !btnPrev.disabled) btnPrev.click();
    if (["1", "2", "3", "4"].includes(e.key)) selectOption(parseInt(e.key) - 1);
    if (["a", "A"].includes(e.key)) selectOption(0);
    if (["b", "B"].includes(e.key)) selectOption(1);
    if (["c", "C"].includes(e.key)) selectOption(2);
    if (["d", "D"].includes(e.key)) selectOption(3);
  });
})();
