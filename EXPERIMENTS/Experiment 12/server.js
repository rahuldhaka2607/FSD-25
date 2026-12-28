const express = require('express');
const {MongoClient} = require('mongodb');
const app = express();
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
const port = Number(process.env.PORT || 3000);
app.use(express.json({limit:'16kb'}));
app.use('/students', require('./routes/students')(client.db('studentDB').collection('students')));
app.use(express.static(require('node:path').join(__dirname, 'dist')));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({error:status === 500 ? 'Database operation failed' : 'Invalid request body'});
});
client.connect().then(() => {
  app.listen(port, '0.0.0.0', () => console.log('http://localhost:' + port + '/'));
}).catch(error => {
  console.error('MongoDB connection failed:', error.message);
  process.exitCode = 1;
});
