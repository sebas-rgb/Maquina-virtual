require("dotenv").config();
const express = require("express");
const path = require("path");
const supabase = require("./supabaseClient");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

async function getUsuarios() {
  const { data, error } = await supabase
    .schema("public")
    .from("usuarios")
    .select("*")
    .order("id", { ascending: false });

  if (error) throw error;
  return data;
}

function toPayload(body) {
  const salaryNumber = Number(body.salary);
  if (Number.isNaN(salaryNumber)) {
    throw new Error("salary must be a valid number");
  }

  let contactInfo = null;
  if (body.contact_info && String(body.contact_info).trim() !== "") {
    try {
      contactInfo = JSON.parse(body.contact_info);
    } catch {
      throw new Error("contact_info must be valid JSON");
    }
  }

  return {
    first_name: String(body.first_name || "").trim(),
    last_name: String(body.last_name || "").trim(),
    email: String(body.email || "").trim(),
    birth_date: body.birth_date,
    hire_date: body.hire_date,
    salary: salaryNumber,
    is_active: Boolean(body.is_active),
    contact_info: contactInfo
  };
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/usuarios", async (req, res) => {
  try {
    const usuarios = await getUsuarios();
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/usuarios", async (req, res) => {
  try {
    const payload = toPayload(req.body || {});

    if (!payload.first_name || !payload.last_name || !payload.email || !payload.birth_date || !payload.hire_date) {
      return res.status(400).json({ error: "first_name, last_name, email, birth_date, and hire_date are required" });
    }

    const { data, error } = await supabase
      .schema("public")
      .from("usuarios")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
