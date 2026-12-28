import fs from 'node:fs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const LOCAL_MONGOD =
  'C:\\Users\\rahul\\AppData\\Local\\Programs\\MongoDB\\MongoDB\\Server\\9.0\\bin\\mongod.exe';

export async function startTestDatabase() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'campusplus-test-jwt-secret-key-at-least-32-chars';

  const options = fs.existsSync(LOCAL_MONGOD)
    ? { binary: { systemBinary: LOCAL_MONGOD } }
    : {};

  mongoServer = await MongoMemoryServer.create(options);
  await mongoose.connect(mongoServer.getUri(), { dbName: 'campusplus_test' });
}

export async function clearTestDatabase() {
  if (mongoose.connection.readyState !== 1) return;
  const collections = await mongoose.connection.db.listCollections().toArray();
  for (const col of collections) {
    await mongoose.connection.db.collection(col.name).deleteMany({});
  }
}

export async function stopTestDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
}
