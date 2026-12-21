import "./questions.js";

(() => {
  "use strict";

  const TOTAL_QUESTIONS = 100;
  const DEFAULT_REVIEW_QUIZ_QUESTION_COUNT = 10;
  const QUESTIONS_PER_ROUND = 5;
  const ROUND_SECONDS = 75;
  const REVIEW_STORAGE_KEY = "herbalExamReviewRecordsV1";
  const MIDTERM_IDS = new Set([
    "003", "004", "005", "006", "019", "025", "030", "031", "034", "041", "046", "053", "054", "058", "059", "076", "077",
    "007", "008", "009", "012", "018", "021", "032", "033", "045", "060", "065", "069", "070", "075", "082", "106", "108",
    "014", "016", "022", "024", "026", "039", "042", "068", "071", "081", "085", "086", "125", "138", "146", "150", "173",
    "015", "056", "061", "062", "083", "152", "157", "160", "178", "183", "185", "193", "194", "195", "196", "207", "217",
    "035", "036", "047", "052", "057", "087", "092", "094", "099", "100", "117", "118", "120", "123", "133", "139", "154",
    "028", "048", "073", "078", "084", "089", "134", "136", "153", "174", "176", "179", "181", "192", "206", "222", "231",
    "110", "124", "155", "163", "164", "166", "200", "220", "235", "244", "247", "272", "278", "286", "297", "305", "317",
    "109", "135", "137", "140", "158", "159", "162", "169", "177", "187", "198", "268", "270", "292", "304", "326", "334",
    "184", "188", "189", "212", "215", "216", "223", "224", "225", "241", "257", "266", "267", "269", "275", "303", "309",
    "221", "229", "239", "249", "258", "259", "260", "263", "274", "282", "283", "294", "296", "318", "338", "340",
    "197", "203", "204", "209", "245", "246", "250", "273", "295", "307", "311", "313", "315", "316", "324", "327", "337",
    "233", "236", "237", "240", "251", "255", "264", "276", "281", "287", "288", "291", "302", "310", "312", "325", "330",
  ]);

  const elements = {
    home: document.querySelector("#home-screen"),
    records: document.querySelector("#records-screen"),
    quiz: document.querySelector("#quiz-screen"),
    break: document.querySelector("#break-screen"),
    result: document.querySelector("#result-screen"),
    galleryCount: document.querySelector("#gallery-count"),
    startError: document.querySelector("#start-error"),
    questionNumber: document.querySelector("#question-number"),
    roundQuestion: document.querySelector("#round-question"),
    roundLabel: document.querySelector("#round-label"),
    roundQuestions: document.querySelector("#round-questions"),
    questionNavList: document.querySelector("#question-nav-list"),
    previousQuestionButton: document.querySelector("#previous-question-button"),
    skipQuestionButton: document.querySelector("#skip-question-button"),
    nextQuestionButton: document.querySelector("#next-question-button"),
    answerForm: document.querySelector("#answer-form"),
    submitButton: document.querySelector("#submit-button"),
    answerHint: document.querySelector("#answer-hint"),
    feedback: document.querySelector("#feedback"),
    nextButton: document.querySelector("#next-button"),
    timerDisplay: document.querySelector("#timer-display"),
    timerCard: document.querySelector(".timer-card"),
    timerBar: document.querySelector("#timer-bar"),
    timerTrack: document.querySelector(".timer-track"),
    scoreLabel: document.querySelector("#score-label"),
    scoreValue: document.querySelector("#score-value"),
    correctCount: document.querySelector("#correct-count"),
    progressValue: document.querySelector("#progress-value"),
    progressBar: document.querySelector("#progress-bar"),
    progressTotal: document.querySelector("#progress-total"),
    sessionSummary: document.querySelector("#session-summary"),
    quitButton: document.querySelector("#quit-button"),
    breakTitle: document.querySelector("#break-title"),
    breakDescription: document.querySelector("#break-description"),
    roundScore: document.querySelector("#round-score"),
    breakTotalScore: document.querySelector("#break-total-score"),
    continueButton: document.querySelector("#continue-button"),
    finalScore: document.querySelector("#final-score"),
    finalScoreTotal: document.querySelector("#final-score-total"),
    finalCorrect: document.querySelector("#final-correct"),
    finalRounds: document.querySelector("#final-rounds"),
    resultDescription: document.querySelector("#result-description"),
    restartButton: document.querySelector("#restart-button"),
    openRecordsButton: document.querySelector("#open-records-button"),
    startRecordsQuizButton: document.querySelector("#start-records-quiz-button"),
    recordsQuizDialog: document.querySelector("#records-quiz-dialog"),
    recordsQuizForm: document.querySelector("#records-quiz-form"),
    recordsQuizAvailable: document.querySelector("#records-quiz-available"),
    recordsQuizCount: document.querySelector("#records-quiz-count"),
    recordsQuizAll: document.querySelector("#records-quiz-all"),
    recordsQuizError: document.querySelector("#records-quiz-error"),
    recordsQuizCancelButton: document.querySelector("#records-quiz-cancel-button"),
    recordsHomeButton: document.querySelector("#records-home-button"),
    recordsCount: document.querySelector("#records-count"),
    recordsEmpty: document.querySelector("#records-empty"),
    recordsList: document.querySelector("#records-list"),
    homeRecordStorageError: document.querySelector("#home-record-storage-error"),
    recordStorageError: document.querySelector("#record-storage-error"),
    reviewCount: document.querySelector("#review-count"),
    reviewEmpty: document.querySelector("#review-empty"),
    reviewList: document.querySelector("#review-list"),
  };

  const gallery = Array.isArray(window.HERB_QUESTIONS) ? window.HERB_QUESTIONS : [];
  let questions = [];
  let roundStartIndex = 0;
  let score = 0;
  let correctCount = 0;
  let roundCorrect = 0;
  let currentQuestionOffset = 0;
  let skippedQuestionOffsets = new Set();
  let roundDeadline = 0;
  let timerId = null;
  let roundSubmitted = false;
  let reviewItems = [];
  let selectedExam = "midterm";
  let quizMode = "exam";
  let reviewQuizSelection = { all: false, count: 0 };
  let totalQuestions = 0;
  let examQuestions = [];
  let recordStorageError = "";
  let reviewRecords = loadReviewRecords();

  function updateVisualViewportHeight() {
    const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--visual-viewport-height", `${height}px`);
    if (document.body.classList.contains("is-answering")) {
      window.requestAnimationFrame(() => {
        const questionCard = elements.quiz.querySelector(".question-card");
        if (questionCard) questionCard.scrollIntoView({ block: "start" });
      });
    }
  }

  updateVisualViewportHeight();
  window.addEventListener("resize", updateVisualViewportHeight);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateVisualViewportHeight);
  }

  elements.galleryCount.textContent = String(gallery.length);
  updateRecordSummary();

  function showScreen(screen) {
    [elements.home, elements.records, elements.quiz, elements.break, elements.result].forEach((item) => {
      item.hidden = item !== screen;
    });
    document.body.classList.toggle("is-quiz", screen === elements.quiz);
    document.body.classList.remove("is-answering");
  }

  function loadReviewRecords() {
    try {
      const saved = window.localStorage.getItem(REVIEW_STORAGE_KEY);
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new TypeError("錯題記錄格式不正確");
      }
      return Object.fromEntries(
        Object.entries(parsed)
          .filter(([id, record]) => gallery.some((question) => question.id === id)
            && record && typeof record === "object")
          .map(([id, record]) => [id, {
            incorrectCount: Number.isInteger(record.incorrectCount) && record.incorrectCount > 0
              ? record.incorrectCount
              : 0,
            flagged: record.flagged === true,
            lastAnswer: typeof record.lastAnswer === "string" ? record.lastAnswer : "",
          }])
          .filter(([, record]) => record.incorrectCount > 0 || record.flagged),
      );
    } catch (error) {
      recordStorageError = "無法讀取錯題記錄，請確認瀏覽器儲存設定。";
      console.error("讀取錯題記錄失敗：", error);
      return {};
    }
  }

  function saveReviewRecords() {
    try {
      window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviewRecords));
      recordStorageError = "";
    } catch (error) {
      recordStorageError = "錯題記錄無法儲存，請確認瀏覽器儲存空間或隱私設定。";
      console.error("儲存錯題記錄失敗：", error);
    }
    updateRecordSummary();
  }

  function updateRecordSummary() {
    const count = Object.keys(reviewRecords).length;
    elements.openRecordsButton.textContent = `錯題記錄（${count}）`;
    elements.startRecordsQuizButton.disabled = count === 0;
    elements.recordsCount.textContent = `${count} 題`;
    [elements.homeRecordStorageError, elements.recordStorageError].forEach((message) => {
      message.textContent = recordStorageError;
      message.hidden = !recordStorageError;
    });
  }

  function getSavedReviewQuestions() {
    return Object.keys(reviewRecords)
      .map((id) => gallery.find((question) => question.id === id))
      .filter(Boolean);
  }

  function setQuestionFlag(question, flagged) {
    const existing = reviewRecords[question.id] || {
      incorrectCount: 0,
      flagged: false,
      lastAnswer: "",
    };
    existing.flagged = flagged;
    if (existing.incorrectCount === 0 && !flagged) {
      delete reviewRecords[question.id];
    } else {
      reviewRecords[question.id] = existing;
    }
    saveReviewRecords();
  }

  function recordIncorrectAnswer(question, answer) {
    const existing = reviewRecords[question.id] || {
      incorrectCount: 0,
      flagged: false,
      lastAnswer: "",
    };
    existing.incorrectCount += 1;
    existing.lastAnswer = answer;
    reviewRecords[question.id] = existing;
    saveReviewRecords();
  }

  function renderRecordsList() {
    const records = Object.entries(reviewRecords)
      .map(([id, record]) => ({
        question: gallery.find((item) => item.id === id),
        record,
      }))
      .filter(({ question }) => Boolean(question))
      .sort((left, right) => left.question.id.localeCompare(right.question.id));
    elements.recordsList.replaceChildren();
    elements.recordsEmpty.hidden = records.length !== 0;
    records.forEach(({ question, record }) => {
      const item = document.createElement("article");
      item.className = "review-item record-item";
      const image = document.createElement("img");
      image.src = question.image;
      image.alt = `第 ${question.id} 題藥材圖片`;
      const body = document.createElement("div");
      body.className = "review-copy";
      const title = document.createElement("strong");
      title.textContent = `第 ${question.id} 題`;
      const status = document.createElement("span");
      const labels = [];
      if (record.incorrectCount > 0) labels.push(`答錯 ${record.incorrectCount} 次`);
      if (record.flagged) labels.push("已標記有疑問");
      status.textContent = labels.join("・");
      const answer = document.createElement("span");
      answer.textContent = `正確答案：${question.answer}`;
      body.append(title, status, answer);
      if (record.incorrectCount > 0) {
        const lastAnswer = document.createElement("span");
        lastAnswer.textContent = `最近錯誤答案：${record.lastAnswer || "未作答"}`;
        body.append(lastAnswer);
      }
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "record-remove-button";
      removeButton.textContent = "移除此題記錄";
      removeButton.setAttribute("aria-label", `移除第 ${question.id} 題錯題記錄`);
      removeButton.addEventListener("click", () => {
        delete reviewRecords[question.id];
        saveReviewRecords();
        renderRecordsList();
      });
      item.append(image, body, removeButton);
      elements.recordsList.append(item);
    });
    updateRecordSummary();
  }

  function shuffle(items) {
    const shuffled = items.slice();
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }

  function normalizeAnswer(value) {
    return value.normalize("NFC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  }

  function isCorrectAnswer(value, question) {
    const answer = normalizeAnswer(value);
    if (!answer) return false;
    if (question.id === "214") {
      return normalizeAnswer("茜草") === answer;
    }
    const accepted = [question.answer, ...(question.aliases || [])];
    return accepted.some((candidate) => normalizeAnswer(candidate) === answer);
  }

  function currentRoundNumber() {
    return Math.floor(roundStartIndex / QUESTIONS_PER_ROUND) + 1;
  }

  function updateScore() {
    elements.scoreValue.textContent = String(score);
    elements.scoreLabel.textContent = `得分 ${score}`;
    elements.correctCount.innerHTML = `${correctCount} <small>/ ${totalQuestions}</small>`;
    const completed = Math.min(roundStartIndex + (roundSubmitted ? QUESTIONS_PER_ROUND : 0), totalQuestions);
    const percentage = Math.round((completed / totalQuestions) * 100);
    elements.progressValue.textContent = `${percentage}%`;
    elements.progressBar.style.width = `${percentage}%`;
    elements.progressTotal.textContent = `${totalQuestions} 題`;
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remaining = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function updateTimer() {
    const milliseconds = Math.max(0, roundDeadline - Date.now());
    const seconds = Math.ceil(milliseconds / 1000);
    elements.timerDisplay.textContent = formatTime(seconds);
    elements.timerBar.style.width = `${(milliseconds / (ROUND_SECONDS * 1000)) * 100}%`;
    elements.timerTrack.setAttribute("aria-valuenow", String(seconds));
    elements.timerCard.classList.toggle("is-low", seconds <= 15);
    if (milliseconds <= 0) submitRound(true);
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startRoundTimer() {
    stopTimer();
    roundDeadline = Date.now() + ROUND_SECONDS * 1000;
    updateTimer();
    timerId = window.setInterval(updateTimer, 200);
  }

  function renderRound() {
    const roundQuestions = questions.slice(roundStartIndex, roundStartIndex + QUESTIONS_PER_ROUND);
    roundSubmitted = false;
    currentQuestionOffset = 0;
    skippedQuestionOffsets = new Set();
    elements.roundQuestions.replaceChildren();
    elements.questionNavList.replaceChildren();
    const roundEnd = Math.min(roundStartIndex + QUESTIONS_PER_ROUND, totalQuestions);
    elements.questionNumber.textContent = `QUESTIONS ${String(roundStartIndex + 1).padStart(2, "0")}–${String(roundEnd).padStart(2, "0")} / ${totalQuestions}`;
    elements.roundQuestion.textContent = `本回合 ${roundQuestions.length} 題`;
    elements.roundLabel.textContent = `第 ${currentRoundNumber()} 回合`;
    elements.submitButton.hidden = false;
    elements.submitButton.disabled = false;
    elements.nextButton.hidden = true;
    elements.feedback.hidden = true;
    elements.feedback.textContent = "";
    elements.answerHint.textContent = "可留白；未作答將計為錯題並記錄";
    elements.skipQuestionButton.disabled = false;

    roundQuestions.forEach((question, offset) => {
      const card = document.createElement("article");
      card.className = "round-question-card";
      card.dataset.index = String(offset);
      card.hidden = offset !== 0;
      const number = document.createElement("span");
      number.className = "round-question-number";
      number.textContent = `QUESTION ${String(roundStartIndex + offset + 1).padStart(2, "0")}`;
      const frame = document.createElement("div");
      frame.className = "round-photo-frame";
      const image = document.createElement("img");
      image.src = question.image;
      image.alt = `第 ${roundStartIndex + offset + 1} 題藥材圖片`;
      frame.append(image);
      const label = document.createElement("label");
      const inputId = `answer-input-${offset}`;
      label.htmlFor = inputId;
      label.textContent = "答案";
      const input = document.createElement("input");
      input.id = inputId;
      input.className = "round-answer-input";
      input.type = "text";
      input.autocomplete = "off";
      input.placeholder = "輸入藥材名稱";
      input.dataset.offset = String(offset);
      input.addEventListener("focus", () => {
        document.body.classList.add("is-answering");
        updateVisualViewportHeight();
        window.setTimeout(() => {
          if (!document.body.classList.contains("is-answering")) return;
          const questionCard = elements.quiz.querySelector(".question-card");
          if (questionCard) questionCard.scrollIntoView({ block: "start" });
        }, 100);
      });
      input.addEventListener("blur", () => {
        document.body.classList.remove("is-answering");
      });
      input.addEventListener("input", () => {
        if (input.value.trim()) skippedQuestionOffsets.delete(offset);
        updateQuestionNavigation();
      });
      input.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" || event.isComposing) return;
        event.preventDefault();
        if (offset < elements.roundQuestions.children.length - 1) {
          setCurrentQuestion(offset + 1);
        }
      });
      const flag = document.createElement("button");
      flag.type = "button";
      flag.className = "question-flag";
      const savedFlag = Boolean(reviewRecords[question.id] && reviewRecords[question.id].flagged);
      flag.setAttribute("aria-pressed", String(savedFlag));
      flag.setAttribute("aria-label", savedFlag
        ? `取消標記第 ${roundStartIndex + offset + 1} 題有疑問`
        : `標記第 ${roundStartIndex + offset + 1} 題有疑問`);
      flag.classList.toggle("is-marked", savedFlag);
      flag.textContent = "▲";
      flag.addEventListener("click", () => {
        const marked = flag.getAttribute("aria-pressed") !== "true";
        flag.setAttribute("aria-pressed", String(marked));
        flag.setAttribute("aria-label", marked
          ? `取消標記第 ${roundStartIndex + offset + 1} 題有疑問`
          : `標記第 ${roundStartIndex + offset + 1} 題有疑問`);
        flag.classList.toggle("is-marked", marked);
        setQuestionFlag(question, marked);
        updateQuestionNavigation();
      });
      const answerLine = document.createElement("div");
      answerLine.className = "answer-line";
      answerLine.append(input, flag);
      const answerReveal = document.createElement("div");
      answerReveal.className = "answer-reveal";
      answerReveal.hidden = true;
      card.append(number, frame, label, answerLine, answerReveal);
      elements.roundQuestions.append(card);

      const navButton = document.createElement("button");
      navButton.type = "button";
      navButton.className = "question-nav-button";
      navButton.dataset.offset = String(offset);
      navButton.setAttribute("aria-label", `前往第 ${offset + 1} 題`);
      const navNumber = document.createElement("span");
      navNumber.className = "question-nav-number";
      navNumber.textContent = String(offset + 1);
      const navStatus = document.createElement("span");
      navStatus.className = "question-nav-status";
      navButton.append(navNumber, navStatus);
      navButton.addEventListener("click", () => setCurrentQuestion(offset));
      elements.questionNavList.append(navButton);
    });

    updateScore();
    updateQuestionNavigation();
    if (!window.matchMedia("(max-width: 760px)").matches) {
      elements.roundQuestions.querySelector("input").focus();
    }
  }

  function setCurrentQuestion(offset) {
    const cards = [...elements.roundQuestions.children];
    if (offset < 0 || offset >= cards.length) return;
    currentQuestionOffset = offset;
    cards.forEach((card, index) => {
      card.hidden = index !== offset;
    });
    updateQuestionNavigation();
    if (!roundSubmitted) {
      cards[offset].querySelector("input").focus();
    }
  }

  function updateQuestionNavigation() {
    const cards = [...elements.roundQuestions.children];
    [...elements.questionNavList.children].forEach((button, offset) => {
      const input = cards[offset].querySelector("input");
      const flagged = cards[offset].querySelector(".question-flag").getAttribute("aria-pressed") === "true";
      const answered = Boolean(input.value.trim());
      const skipped = skippedQuestionOffsets.has(offset);
      const status = button.querySelector(".question-nav-status");
      const current = offset === currentQuestionOffset;
      button.classList.toggle("is-current", offset === currentQuestionOffset);
      button.classList.toggle("is-answered", answered && !flagged);
      button.classList.toggle("is-flagged", flagged);
      button.classList.toggle("is-unanswered", !answered && !flagged);
      button.setAttribute("aria-current", current ? "step" : "false");
      status.textContent = flagged ? "?" : answered ? "✓" : skipped ? "↷" : "—";
      button.setAttribute("aria-label", `第 ${offset + 1} 題${current ? "，目前題目" : ""}，${flagged ? "有疑問" : answered ? "已作答" : skipped ? "已跳過，未作答" : "未作答"}`);
    });
    elements.previousQuestionButton.disabled = currentQuestionOffset === 0;
    elements.nextQuestionButton.disabled = currentQuestionOffset === cards.length - 1;
  }

  function beginRound() {
    showScreen(elements.quiz);
    renderRound();
    startRoundTimer();
  }

  function startGame() {
    elements.startError.hidden = true;
    examQuestions = selectedExam === "midterm"
      ? gallery.filter((question) => MIDTERM_IDS.has(question.id))
      : gallery;
    totalQuestions = TOTAL_QUESTIONS;
    if (examQuestions.length < totalQuestions) {
      elements.startError.textContent = `目前考試範圍只有 ${examQuestions.length} 張圖片，無法開始。`;
      elements.startError.hidden = false;
      return;
    }
    questions = shuffle(examQuestions).slice(0, totalQuestions);
    quizMode = "exam";
    elements.sessionSummary.textContent = selectedExam === "midterm"
      ? `期中 ${totalQuestions} 題・${Math.ceil(totalQuestions / QUESTIONS_PER_ROUND)} 回合・滿分 ${totalQuestions}`
      : `期末 ${totalQuestions} 題・${Math.ceil(totalQuestions / QUESTIONS_PER_ROUND)} 回合・滿分 ${totalQuestions}`;
    resetQuizProgress();
  }

  function openRecordsQuizDialog() {
    const savedQuestions = getSavedReviewQuestions();
    if (savedQuestions.length === 0) return;

    elements.recordsQuizAvailable.textContent = `錯題本目前有 ${savedQuestions.length} 題。`;
    elements.recordsQuizCount.max = String(savedQuestions.length);
    elements.recordsQuizCount.value = String(Math.min(DEFAULT_REVIEW_QUIZ_QUESTION_COUNT, savedQuestions.length));
    elements.recordsQuizCount.disabled = false;
    elements.recordsQuizCount.removeAttribute("aria-invalid");
    elements.recordsQuizAll.checked = false;
    elements.recordsQuizError.hidden = true;
    elements.recordsQuizDialog.showModal();
    elements.recordsQuizCount.focus();
  }

  function startRecordsQuiz(questionCount, allQuestions = false) {
    const savedQuestions = getSavedReviewQuestions();
    if (savedQuestions.length === 0) return;

    const selectedCount = allQuestions
      ? savedQuestions.length
      : Math.min(questionCount, savedQuestions.length);
    reviewQuizSelection = { all: allQuestions, count: selectedCount };
    questions = shuffle(savedQuestions).slice(0, selectedCount);
    totalQuestions = questions.length;
    quizMode = "records";
    elements.sessionSummary.textContent = `錯題隨機抽考 ${totalQuestions} 題・${Math.ceil(totalQuestions / QUESTIONS_PER_ROUND)} 回合`;
    resetQuizProgress();
  }

  function resetQuizProgress() {
    roundStartIndex = 0;
    score = 0;
    correctCount = 0;
    roundCorrect = 0;
    reviewItems = [];
    beginRound();
  }

  function submitRound(timedOut) {
    if (roundSubmitted) return;
    roundSubmitted = true;
    stopTimer();
    const inputs = [...elements.roundQuestions.querySelectorAll("input")];
    const roundQuestions = questions.slice(roundStartIndex, roundStartIndex + QUESTIONS_PER_ROUND);
    roundCorrect = 0;
    inputs.forEach((input, offset) => {
      const correct = isCorrectAnswer(input.value.trim(), roundQuestions[offset]);
      input.disabled = true;
      input.setAttribute("aria-invalid", correct ? "false" : "true");
      const card = input.closest(".round-question-card");
      card.classList.toggle("is-correct", correct);
      card.classList.toggle("is-incorrect", !correct);
      const answerReveal = card.querySelector(".answer-reveal");
      answerReveal.classList.toggle("is-correct", correct);
      answerReveal.classList.toggle("is-incorrect", !correct);
      const result = document.createElement("strong");
      result.textContent = correct ? "答對" : "答錯";
      const userAnswer = document.createElement("span");
      userAnswer.textContent = `你的答案：${input.value.trim() || "未作答"}`;
      const correctAnswer = document.createElement("span");
      correctAnswer.textContent = `正確答案：${roundQuestions[offset].id === "214" ? "茜草" : roundQuestions[offset].answer}`;
      answerReveal.replaceChildren(result, userAnswer, correctAnswer);
      answerReveal.hidden = false;
      const flagged = card.querySelector(".question-flag").getAttribute("aria-pressed") === "true";
      if (!correct) recordIncorrectAnswer(roundQuestions[offset], input.value.trim() || "未作答");
      if (!correct || flagged) {
        reviewItems.push({
          question: roundQuestions[offset],
          userAnswer: input.value.trim() || (skippedQuestionOffsets.has(offset) ? "未作答（已跳過）" : "未作答"),
          flagged,
        });
      }
      card.querySelector(".question-flag").disabled = true;
      if (correct) {
        roundCorrect += 1;
        score += 1;
        correctCount += 1;
      }
    });
    elements.submitButton.hidden = true;
    elements.nextButton.hidden = false;
    elements.feedback.className = `feedback ${roundCorrect ? "is-correct" : "is-incorrect"}`;
    elements.feedback.textContent = timedOut
      ? `時間到，本回合依答案判定，答對 ${roundCorrect} 題，得分 ${roundCorrect} 分。`
      : `本回合答對 ${roundCorrect} 題，得分 ${roundCorrect} 分。`;
    elements.feedback.hidden = false;
    elements.skipQuestionButton.disabled = true;
    updateQuestionNavigation();
    updateScore();
    elements.nextButton.focus();
  }

  function advanceRound() {
    if (!roundSubmitted) return;
    roundStartIndex += QUESTIONS_PER_ROUND;
    if (roundStartIndex >= totalQuestions) {
      finishGame();
    } else {
      finishRound();
    }
  }

  function finishRound() {
    elements.breakTitle.textContent = `第 ${currentRoundNumber() - 1} 回合完成`;
    elements.breakDescription.textContent = "回合成績已記錄，準備好繼續了嗎？";
    elements.roundScore.textContent = `${roundCorrect} / ${QUESTIONS_PER_ROUND}`;
    elements.breakTotalScore.textContent = String(score);
    elements.continueButton.textContent = `開始第 ${currentRoundNumber()} 回合 →`;
    showScreen(elements.break);
  }

  function finishGame() {
    stopTimer();
    elements.finalScore.textContent = String(score);
    elements.finalScoreTotal.textContent = String(totalQuestions);
    elements.finalCorrect.textContent = String(correctCount);
    elements.finalRounds.textContent = `完成 ${Math.ceil(totalQuestions / QUESTIONS_PER_ROUND)} 回合`;
    elements.resultDescription.textContent = quizMode === "records"
      ? `錯題隨機抽考 ${totalQuestions} 題已完成，看看這次的成果。`
      : `${totalQuestions} 題辨識已完成，看看這次的成果。`;
    renderReviewList();
    showScreen(elements.result);
  }

  function renderReviewList() {
    elements.reviewList.replaceChildren();
    elements.reviewCount.textContent = `${reviewItems.length} 題`;
    elements.reviewEmpty.hidden = reviewItems.length !== 0;
    reviewItems.forEach(({ question, userAnswer, flagged }) => {
      const item = document.createElement("article");
      item.className = "review-item";
      const image = document.createElement("img");
      image.src = question.image;
      image.alt = `${question.answer} 題目圖片`;
      const body = document.createElement("div");
      body.className = "review-copy";
      const title = document.createElement("strong");
      title.textContent = `第 ${question.id} 題${flagged ? " ・ 已標記疑問" : " ・ 答錯"}`;
      const original = document.createElement("span");
      original.textContent = `你的答案：${userAnswer}`;
      const correct = document.createElement("span");
      correct.textContent = `正確答案：${question.answer}`;
      body.append(title, original, correct);
      item.append(image, body);
      elements.reviewList.append(item);
    });
  }

  function quitGame() {
    if (window.confirm("確定要結束本次測驗嗎？目前進度將不會保留。")) {
      stopTimer();
      showScreen(elements.home);
    }
  }

  document.querySelectorAll(".exam-option").forEach((button) => {
    button.addEventListener("click", () => {
      selectedExam = button.dataset.exam;
      startGame();
    });
  });
  elements.openRecordsButton.addEventListener("click", () => {
    renderRecordsList();
    showScreen(elements.records);
  });
  elements.startRecordsQuizButton.addEventListener("click", openRecordsQuizDialog);
  elements.recordsQuizAll.addEventListener("change", () => {
    elements.recordsQuizCount.disabled = elements.recordsQuizAll.checked;
    elements.recordsQuizError.hidden = true;
  });
  elements.recordsQuizCount.addEventListener("input", () => {
    elements.recordsQuizCount.removeAttribute("aria-invalid");
    elements.recordsQuizError.hidden = true;
  });
  elements.recordsQuizCancelButton.addEventListener("click", () => elements.recordsQuizDialog.close());
  elements.recordsQuizForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const savedQuestionCount = getSavedReviewQuestions().length;
    const requestedCount = Number(elements.recordsQuizCount.value);
    const allQuestions = elements.recordsQuizAll.checked;
    if (savedQuestionCount === 0) {
      elements.recordsQuizError.textContent = "目前沒有可抽考的錯題記錄。";
      elements.recordsQuizError.hidden = false;
      return;
    }
    if (!allQuestions && (!Number.isInteger(requestedCount) || requestedCount < 1 || requestedCount > savedQuestionCount)) {
      elements.recordsQuizError.textContent = `請輸入 1 至 ${savedQuestionCount} 之間的整數，或選擇全部錯題。`;
      elements.recordsQuizError.hidden = false;
      elements.recordsQuizCount.setAttribute("aria-invalid", "true");
      elements.recordsQuizCount.focus();
      return;
    }
    elements.recordsQuizError.hidden = true;
    elements.recordsQuizDialog.close();
    startRecordsQuiz(requestedCount, allQuestions);
  });
  elements.recordsHomeButton.addEventListener("click", () => showScreen(elements.home));
  elements.answerForm.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.classList.contains("round-answer-input")) {
      event.preventDefault();
      event.stopPropagation();
      if (currentQuestionOffset < elements.roundQuestions.children.length - 1) {
        setCurrentQuestion(currentQuestionOffset + 1);
      }
    }
  }, true);
  elements.answerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (event.submitter === null) {
      if (currentQuestionOffset < elements.roundQuestions.children.length - 1) {
        setCurrentQuestion(currentQuestionOffset + 1);
      }
      return;
    }
    if (Date.now() >= roundDeadline) {
      submitRound(true);
      return;
    }
    const unansweredCount = [...elements.roundQuestions.querySelectorAll("input")]
      .filter((input) => !input.value.trim()).length;
    if (unansweredCount > 0 && !window.confirm(`本回合還有 ${unansweredCount} 題未作答，仍要交卷嗎？未作答會計為錯題並加入錯題本。`)) {
      const firstUnanswered = [...elements.roundQuestions.querySelectorAll("input")]
        .findIndex((input) => !input.value.trim());
      setCurrentQuestion(firstUnanswered);
      return;
    }
    submitRound(false);
  });
  elements.previousQuestionButton.addEventListener("click", () => {
    setCurrentQuestion(currentQuestionOffset - 1);
  });
  elements.skipQuestionButton.addEventListener("click", () => {
    const input = elements.roundQuestions.children[currentQuestionOffset].querySelector("input");
    if (input.value.trim() && !window.confirm("跳過此題會清除目前答案，確定繼續嗎？")) return;
    input.value = "";
    skippedQuestionOffsets.add(currentQuestionOffset);
    updateQuestionNavigation();
    if (currentQuestionOffset < elements.roundQuestions.children.length - 1) {
      setCurrentQuestion(currentQuestionOffset + 1);
    }
  });
  elements.nextQuestionButton.addEventListener("click", () => {
    setCurrentQuestion(currentQuestionOffset + 1);
  });
  elements.nextButton.addEventListener("click", advanceRound);
  elements.continueButton.addEventListener("click", beginRound);
  elements.quitButton.addEventListener("click", quitGame);
  elements.restartButton.addEventListener("click", () => {
    if (quizMode === "records") {
      startRecordsQuiz(reviewQuizSelection.count, reviewQuizSelection.all);
    } else {
      startGame();
    }
  });

  const testQuestionId = new URLSearchParams(window.location.search).get("test");
  if (testQuestionId) {
    const testQuestion = gallery.find((question) => question.id === testQuestionId);
    if (testQuestion) {
      questions = [testQuestion];
      totalQuestions = 1;
      quizMode = "exam";
      elements.sessionSummary.textContent = `單題測試・第 ${testQuestion.id} 題`;
      resetQuizProgress();
    }
  }

  const testQuestionId = new URLSearchParams(window.location.search).get("test");
  if (testQuestionId) {
    const testQuestion = gallery.find((question) => question.id === testQuestionId);
    if (testQuestion) {
      questions = [testQuestion];
      totalQuestions = 1;
      quizMode = "exam";
      elements.sessionSummary.textContent = `單題測試・第 ${testQuestion.id} 題`;
      resetQuizProgress();
    }
  }
})();
