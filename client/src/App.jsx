import { useEffect, useState } from "react";

const emptyForm = { title: "", description: "", instructor: "", price: "", category: "" };

// backend url, set at build time. empty means same origin
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function request(path, method = "GET", body) {
  const res = await fetch(API_URL + "/courses" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export default function App() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null); // title of the course being edited
  const [error, setError] = useState("");

  // run an action, then reload the list
  async function run(action) {
    try {
      if (action) await action();
      setCourses(await request("/"));
      setError("");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  useEffect(() => {
    run();
  }, []);

  function reset() {
    setForm(emptyForm);
    setEditing(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await run(() =>
      editing === null
        ? request("/", "POST", form)
        : request("/" + encodeURIComponent(editing), "PUT", form)
    );
    if (ok) reset();
  }

  function handleEdit(course) {
    const values = {};
    for (const key in emptyForm) values[key] = course[key] ?? "";
    setForm(values);
    setEditing(course.title);
  }

  async function handleDelete(title) {
    const ok = await run(() => request("/" + encodeURIComponent(title), "DELETE"));
    if (ok && editing === title) reset();
  }

  return (
    <div>
      <h1>Courses</h1>
      {error && <p>Error: {error}</p>}

      <h2>{editing === null ? "Add course" : `Edit ${editing}`}</h2>
      <form onSubmit={handleSubmit}>
        {Object.keys(emptyForm).map((key) => (
          <p key={key}>
            <label>
              {key}:{" "}
              <input
                type={key === "price" ? "number" : "text"}
                min="0"
                step="any"
                required={key === "title"}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          </p>
        ))}
        <button>{editing === null ? "Add" : "Save"}</button>{" "}
        {editing !== null && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      <h2>All courses</h2>
      {courses.length === 0 && <p>No courses.</p>}
      <ul>
        {courses.map((c) => (
          <li key={c._id}>
            <b>{c.title}</b> - {c.description} | {c.instructor} | {c.category} | ${c.price ?? 0} |{" "}
            {c.enrolledStudents} students{" "}
            <button onClick={() => handleEdit(c)}>Edit</button>{" "}
            <button onClick={() => handleDelete(c.title)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
