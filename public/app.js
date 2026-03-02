const form = document.getElementById("userForm");
const statusEl = document.getElementById("status");
const reloadBtn = document.getElementById("reloadBtn");
const tableEl = document.getElementById("table");

function renderTable(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    tableEl.innerHTML = "<p>No records.</p>";
    return;
  }

  const cols = Array.from(rows.reduce((s, r) => {
    Object.keys(r || {}).forEach((k) => s.add(k));
    return s;
  }, new Set()));

  const head = `<tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>`;
  const body = rows.map((r) => `<tr>${cols.map((c) => {
    const v = r[c];
    const text = v == null ? "" : (typeof v === "object" ? JSON.stringify(v) : String(v));
    return `<td><pre>${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre></td>`;
  }).join("")}</tr>`).join("");

  tableEl.innerHTML = `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

async function loadUsuarios() {
  const res = await fetch("/usuarios");
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || "Failed loading usuarios");
  renderTable(data);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusEl.className = "";
  statusEl.textContent = "Saving...";

  const fd = new FormData(form);
  const payload = {
    first_name: fd.get("first_name"),
    last_name: fd.get("last_name"),
    email: fd.get("email"),
    birth_date: fd.get("birth_date"),
    hire_date: fd.get("hire_date"),
    salary: fd.get("salary"),
    is_active: form.elements.is_active.checked,
    contact_info: fd.get("contact_info")
  };

  try {
    const res = await fetch("/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Failed saving user");

    statusEl.className = "ok";
    statusEl.textContent = "User created";
    form.reset();
    form.elements.is_active.checked = true;
    await loadUsuarios();
  } catch (error) {
    statusEl.className = "error";
    statusEl.textContent = error.message;
  }
});

reloadBtn.addEventListener("click", async () => {
  try {
    await loadUsuarios();
  } catch (error) {
    statusEl.className = "error";
    statusEl.textContent = error.message;
  }
});

loadUsuarios().catch((error) => {
  statusEl.className = "error";
  statusEl.textContent = error.message;
});
