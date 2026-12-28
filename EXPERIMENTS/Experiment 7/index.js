const {MongoClient} = require('mongodb');
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
async function run() {
  await client.connect();
  const db = client.db('studentDB');

  if (!(await db.listCollections({name:'students'}).hasNext())) {
    await db.createCollection('students');
  }
  console.log('Ready:', db.collection('students').namespace);

}
run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => client.close());
