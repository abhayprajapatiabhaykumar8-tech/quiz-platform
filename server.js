const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const DB = path.join(__dirname, "data.json");
const ADMIN_PASSWORD = "admin123"; // change this!

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const load = () => JSON.parse(fs.readFileSync(DB, "utf8"));
const save = (d) => fs.writeFileSync(DB, JSON.stringify(d, null, 2));

// Questions for students (answers hidden)
/* app.get("/api/questions", (req, res) => {
  const { questions } = load();
  res.json(questions.map(({ answer, ...q }) => q));
}); */

app.get("/api/questions", (req, res) => {
  const { questions } = load();
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  res.json(shuffled.map(({ answer, ...q }) => q));
});

// Submit answers -> instant score
app.post("/api/submit", (req, res) => {
  const { name, answers } = req.body; // answers: { questionId: chosenIndex }
  const db = load();
  let score = 0;
  db.questions.forEach((q) => {
    if (answers[q.id] === q.answer) score++;
  });
  const result = { name: name || "Guest", score, total: db.questions.length, date: new Date().toISOString() };
  db.results.push(result);
  save(db);
  res.json(result);
});

// Progress history for a student
app.get("/api/progress/:name", (req, res) => {
  const name = req.params.name.toLowerCase();
  res.json(load().results.filter((r) => r.name.toLowerCase() === name));
});

// ---- Admin ----
const auth = (req, res, next) =>
  req.headers["x-admin-password"] === ADMIN_PASSWORD ? next() : res.status(401).json({ error: "Unauthorized" });

app.get("/api/admin/questions", auth, (req, res) => res.json(load().questions));

app.post("/api/admin/questions", auth, (req, res) => {
  const { question, options, answer } = req.body;
  const db = load();
  const id = db.questions.length ? Math.max(...db.questions.map((q) => q.id)) + 1 : 1;
  db.questions.push({ id, question, options, answer: Number(answer) });
  save(db);
  res.json({ ok: true });
});

app.delete("/api/admin/questions/:id", auth, (req, res) => {
  const db = load();
  db.questions = db.questions.filter((q) => q.id !== Number(req.params.id));
  save(db);
  res.json({ ok: true });
});

app.listen(3000, () => console.log("Running at http://localhost:3000"));
