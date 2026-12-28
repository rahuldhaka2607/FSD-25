import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

const parseOrigins = (raw) => {
  const defaults = ['http://localhost:5173', 'http://127.0.0.1:5173'];
  if (!raw) return defaults;
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export const env = {
  nodeEnv,
  isProduction,
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campusplus',
  jwtSecret:
    process.env.JWT_SECRET ||
    (isProduction ? '' : 'campusplus-local-dev-jwt-secret-change-in-prod-32c'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  jwtCookieName: process.env.JWT_COOKIE_NAME || 'campusplus_token',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL),
  campusTimezone: process.env.CAMPUS_TIMEZONE || 'Asia/Kolkata',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};

export function validateEnv() {
  const missing = [];
  if (env.isProduction) {
    if (!process.env.MONGODB_URI) missing.push('MONGODB_URI');
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      missing.push('JWT_SECRET (at least 32 characters)');
    }
  }
  if (missing.length > 0) {
    throw new Error(`Missing required environment configuration: ${missing.join(', ')}`);
  }
}
