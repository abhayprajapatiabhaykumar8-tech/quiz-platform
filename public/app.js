const quizEl = document.getElementById("quiz");

async function loadQuiz() {
  const res = await fetch("/api/questions");
  const questions = await res.json();
  quizEl.innerHTML = "";
  questions.forEach((q, i) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML =
      `<h3>${i + 1}. ${q.question}</h3>` +
      q.options
        .map((o, idx) => `<label class="opt"><input type="radio" name="q${q.id}" value="${idx}" /> ${o}</label>`)
        .join("");
    quizEl.appendChild(div);
  });
  window.questions = questions;
}

document.getElementById("submitBtn").addEventListener("click", async () => {
  const name = document.getElementById("name").value.trim() || "Guest";
  const answers = {};
  window.questions.forEach((q) => {
    const chosen = document.querySelector(`input[name="q${q.id}"]:checked`);
    if (chosen) answers[q.id] = Number(chosen.value);
  });

  const res = await fetch("/api/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, answers }),
  });
  const r = await res.json();
  document.getElementById("resultBox").style.display = "block";
  document.getElementById("result").textContent = `Score: ${r.score} / ${r.total}`;

  const hist = await (await fetch("/api/progress/" + encodeURIComponent(name))).json();
  document.getElementById("history").innerHTML = hist
    .map((h) => `<li>${new Date(h.date).toLocaleString()} — ${h.score}/${h.total}</li>`)
    .join("");
});
document.getElementById("retryBtn").addEventListener("click", () => {
  document.getElementById("resultBox").style.display = "none";
  loadQuiz();
  window.scrollTo(0, 0);
});

loadQuiz();
