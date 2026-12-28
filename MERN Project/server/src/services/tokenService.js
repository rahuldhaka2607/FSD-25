import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export function signAuthToken(user, rememberMe = true) {
  const payload = {
    sub: String(user._id),
    role: user.role,
    isDemo: Boolean(user.isDemo),
    tokenVersion: user.tokenVersion || 0,
  };

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: rememberMe ? env.jwtExpiresIn : '12h',
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export function getAuthCookieOptions(rememberMe = true) {
  const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : undefined;
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    ...(maxAge ? { maxAge } : {}),
  };
}

export function setAuthCookie(res, token, rememberMe = true) {
  res.cookie(env.jwtCookieName, token, getAuthCookieOptions(rememberMe));
}

export function clearAuthCookie(res) {
  res.clearCookie(env.jwtCookieName, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  });
}

export function createResetToken() {
  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
}

export function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}
