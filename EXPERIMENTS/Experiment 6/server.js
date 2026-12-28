const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const app = express();
for (const page of ['index', 'about', 'contact']) {
  app.get(page === 'index' ? '/' : '/' + page, async (req, res) => {
    const html = await fs.readFile(path.join(__dirname, 'pages', page + '.html'), 'utf8');
    res.type('html').send(html);
  });
}
app.listen(3000, () => console.log('http://localhost:3000'));
