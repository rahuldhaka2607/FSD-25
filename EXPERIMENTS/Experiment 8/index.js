const {MongoClient} = require('mongodb');
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
async function run() {
  await client.connect();
  const db = client.db('studentDB');

  const students = db.collection('students');
  const {insertedIds} = await students.insertMany([
    {name:'Asha',age:19}, {name:'Ravi',age:21}, {name:'Neha',age:22},
    {name:'Kabir',age:20}, {name:'Sara',age:23}
  ]);
  console.log('Inserted:', insertedIds);
  console.log('Older than 20:', await students.find({age:{$gt:20}}).toArray());
  const updated = await students.updateOne({_id:insertedIds[0]}, {$set:{age:21}});
  console.log('Updated:', updated.modifiedCount);
  const removed = await students.deleteOne({_id:insertedIds[4]});
  console.log('Deleted:', removed.deletedCount);

}
run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => client.close());
