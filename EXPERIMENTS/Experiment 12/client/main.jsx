import React, {useState, useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

async function request(path = '', method = 'GET', student) {
  const response = await fetch('/students' + path, {
    method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(student)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function Directory() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('Loading students…');

  async function perform(action) {
    setBusy(true);
    try { setMessage(await action()); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    perform(async () => { setRows(await request()); return ''; });
  }, []);

  function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const student = {name:fields.get('name').trim(), age:Number(fields.get('age'))};
    perform(async () => {
      const saved = editing
        ? await request('/' + editing._id, 'PUT', student)
        : await request('', 'POST', student);
      setRows(editing ? rows.map(s => s._id === saved._id ? saved : s) : [saved, ...rows]);
      form.reset();
      setEditing(null);
      setQuery('');
      return editing ? 'Student updated.' : 'Student added.';
    });
  }
  function remove(student) {
    if (!window.confirm('Delete ' + student.name + '?')) return;
    perform(async () => {
      await request('/' + student._id, 'DELETE');
      setRows(rows.filter(s => s._id !== student._id));
      if (editing?._id === student._id) setEditing(null);
      return 'Student deleted.';
    });
  }
  const visible = rows.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));
  return <main>
    <header>FSD WORKSHOP &nbsp; / &nbsp; 12</header>
    <h1>Student directory</h1>
    <form key={editing?._id || 'new'} onSubmit={save}>
      <label>Full name<input name="name" defaultValue={editing?.name} required maxLength="80" /></label>
      <label>Age<input type="number" name="age" min="1" max="120" defaultValue={editing?.age} required /></label>
      <button className="primary" disabled={busy}>{editing ? 'Save changes' : 'Add student'}</button>
      {editing && <button type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>}
    </form>
    <p role="status">{message}</p>
    <section><h2>Students ({rows.length})</h2>
      <input type="search" aria-label="Search by name" placeholder="Search by name" value={query} onChange={e => setQuery(e.target.value)} />
    </section>
    {!busy && !visible.length && <p>{query ? 'No matches.' : 'No students to display.'}</p>}
    {visible.map(s => <article key={s._id}>
      <div><strong>{s.name}</strong><small>Age {s.age}</small></div>
      <button disabled={busy} onClick={() => { setEditing(s); setMessage('Editing ' + s.name); window.scrollTo(0,0); }}>Edit</button>
      <button className="delete" disabled={busy} onClick={() => remove(s)}>Delete</button>
    </article>)}
  </main>;
}
createRoot(document.getElementById('root')).render(<Directory />);
