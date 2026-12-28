const http = require('node:http');
const students = new Map();
let next = 1;
http.createServer(async (req, res) => {
  function send(status, data) {
    res.writeHead(status, {'Content-Type':'application/json'});
    res.end(JSON.stringify(data));
  }
  const route = /^\/students(?:\/(\d+))?$/.exec(req.url.split('?')[0]);
  if (!route) return send(404, 'Use /students');
  const id = Number(route[1]);
  const item = route[1] !== undefined;
  if (item && !students.has(id)) return send(404, 'Student not found');
  if (req.method === 'GET') return send(200, item ? students.get(id) : [...students.values()]);
  if (item && req.method === 'DELETE') {
    students.delete(id);
    return send(200, 'Deleted');
  }
  if (req.method !== (item ? 'PUT' : 'POST')) return send(405, 'Method not allowed');
  try {
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 16384) return send(413, 'Body too large');
    }
    const {name,age} = JSON.parse(body);
    if (typeof name !== 'string' || !name.trim() || !Number.isInteger(age) || age < 1)
      return send(400, 'Provide name and positive integer age');
    const student = {_id: item ? id : next++, name:name.trim(), age};
    students.set(student._id, student);
    send(item ? 200 : 201, student);
  } catch { send(400, 'Invalid JSON'); }
}).listen(3000, () => console.log('http://localhost:3000/students'));
