const http = require('node:http');
http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8', 'X-Lab': 'FSD'});
  res.end('Hello World');
}).listen(3000, () => console.log('http://localhost:3000'));
