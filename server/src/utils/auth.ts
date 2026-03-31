import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import type { AuthTokenPayload, AuthUser, RefreshTokenPayload } from '../models/auth.model.js';
import { JWT_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN, JWT_REFRESH_SECRET, JWT_SECRET } from './config.js';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is required in environment variables');
}

if (!JWT_REFRESH_SECRET) {
  throw new Error('JWT_REFRESH_SECRET is required in environment variables');
}

const ACCESS_SECRET: Secret = JWT_SECRET;
const REFRESH_SECRET: Secret = JWT_REFRESH_SECRET;
const TOKEN_TTL: SignOptions['expiresIn'] = JWT_EXPIRES_IN as SignOptions['expiresIn'];
const REFRESH_TTL: SignOptions['expiresIn'] = JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'];

export function signAccessToken(user: AuthUser): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  const options: SignOptions = {
    expiresIn: TOKEN_TTL,
  };

  return jwt.sign(payload, ACCESS_SECRET, options);
}

export function signRefreshToken(user: AuthUser): { token: string; jti: string } {
  const jti = randomUUID();
  const payload: RefreshTokenPayload = {
    sub: user.id,
    jti,
    tokenType: 'refresh',
  };

  const options: SignOptions = {
    expiresIn: REFRESH_TTL,
  };

  const token = jwt.sign(payload, REFRESH_SECRET, options);
  return { token, jti };
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, ACCESS_SECRET);

  if (!decoded || typeof decoded === 'string') {
    throw new Error('Invalid token payload');
  }

  const payload = decoded as Partial<AuthTokenPayload>;
  if (!payload.sub || !payload.email || !payload.role || !payload.name) {
    throw new Error('Token missing required claims');
  }

  return {
    sub: payload.sub,
    email: payload.email,
    role: payload.role,
    name: payload.name,
  };
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, REFRESH_SECRET);

  if (!decoded || typeof decoded === 'string') {
    throw new Error('Invalid refresh token payload');
  }

  const payload = decoded as Partial<RefreshTokenPayload>;
  if (!payload.sub || !payload.jti || payload.tokenType !== 'refresh' || typeof payload.exp !== 'number') {
    throw new Error('Refresh token missing required claims');
  }

  return {
    sub: payload.sub,
    jti: payload.jti,
    tokenType: 'refresh',
    exp: payload.exp,
  };
}
