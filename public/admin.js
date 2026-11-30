const pw = () => document.getElementById("pw").value;
const headers = () => ({ "Content-Type": "application/json", "x-admin-password": pw() });

async function loadList() {
  const res = await fetch("/api/admin/questions", { headers: headers() });
  if (!res.ok) return alert("Wrong password");
  const qs = await res.json();
  document.getElementById("list").innerHTML = qs
    .map(
      (q) => `<div class="card"><b>${q.question}</b><br>
      ${q.options.map((o, i) => `${i + 1}. ${o}${i === q.answer ? " ✅" : ""}`).join("<br>")}<br><br>
      <button class="danger" onclick="del(${q.id})">Delete</button></div>`
    )
    .join("");
}

async function del(id) {
  await fetch("/api/admin/questions/" + id, { method: "DELETE", headers: headers() });
  loadList();
}

document.getElementById("loadBtn").addEventListener("click", loadList);

document.getElementById("addBtn").addEventListener("click", async () => {
  const body = {
    question: document.getElementById("q").value,
    options: ["o1", "o2", "o3", "o4"].map((id) => document.getElementById(id).value),
    answer: Number(document.getElementById("ans").value) - 1,
  };
  await fetch("/api/admin/questions", { method: "POST", headers: headers(), body: JSON.stringify(body) });
  loadList();
});
