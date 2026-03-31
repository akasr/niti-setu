import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import type { AuthUser, DbRefreshToken, DbUser, RefreshTokenPayload } from '../models/auth.model.js';
// import { getRefreshTokensCollection, getUsersCollection } from '../services/mongo.service.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/auth.js';

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
const signRefreshTokenSafe: (user: AuthUser) => { token: string; jti: string } = signRefreshToken;
// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
const verifyRefreshTokenSafe: (token: string) => RefreshTokenPayload = verifyRefreshToken;

function toAuthUser(user: DbUser & { _id?: ObjectId }): AuthUser {
  if (!user._id) {
    throw new Error('Invalid user document without _id');
  }

  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

async function storeRefreshToken(userId: string, refreshToken: string, jti: string): Promise<void> {
  const refreshTokensCol = await getRefreshTokensCollection();
  const payload = verifyRefreshTokenSafe(refreshToken);
  if (typeof payload.exp !== 'number') {
    throw new Error('Refresh token is missing exp claim');
  }

  const expiresAt = new Date(payload.exp * 1000);

  const doc: DbRefreshToken = {
    userId,
    jti,
    tokenHash: hashToken(refreshToken),
    expiresAt,
    revokedAt: null,
    createdAt: new Date(),
  };

  await refreshTokensCol.insertOne(doc);
}

async function createSession(user: AuthUser): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = signAccessToken(user);
  const { token: refreshToken, jti } = signRefreshTokenSafe(user);
  await storeRefreshToken(user.id, refreshToken, jti);
  return { accessToken, refreshToken };
}

export async function signup(req: Request, res: Response): Promise<void> {
  const body = req.body as { email?: unknown; password?: unknown; name?: unknown };
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';

  if (!email || !password || !name) {
    res.status(400).json({ error: 'name, email and password are required' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters' });
    return;
  }

  const usersCol = await getUsersCollection();
  const existing = await usersCol.findOne({ email });
  if (existing) {
    res.status(409).json({ error: 'User already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  const userDoc: DbUser = {
    email,
    name,
    role: 'user',
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  const created = await usersCol.insertOne(userDoc);
  const authUser: AuthUser = {
    id: String(created.insertedId),
    email: userDoc.email,
    name: userDoc.name,
    role: userDoc.role,
  };

  const session = await createSession(authUser);
  res.status(201).json({
    user: authUser,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const body = req.body as { email?: unknown; password?: unknown };
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'email and password are required' });
    return;
  }

  const usersCol = await getUsersCollection();
  const user = (await usersCol.findOne({ email })) as (DbUser & { _id?: ObjectId }) | null;
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const authUser = toAuthUser(user);
  const session = await createSession(authUser);

  res.json({
    user: authUser,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const body = req.body as { refreshToken?: unknown };
  const refreshToken = typeof body.refreshToken === 'string' ? body.refreshToken : '';

  if (!refreshToken) {
    res.status(400).json({ error: 'refreshToken is required' });
    return;
  }

  let payload: RefreshTokenPayload;
  try {
    payload = verifyRefreshTokenSafe(refreshToken);
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
    return;
  }

  const refreshTokensCol = await getRefreshTokensCollection();
  const tokenHash = hashToken(refreshToken);
  const tokenRecord = (await refreshTokensCol.findOne({
    jti: payload.jti,
    userId: payload.sub,
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })) as (DbRefreshToken & { _id?: ObjectId }) | null;

  if (!tokenRecord) {
    res.status(401).json({ error: 'Refresh token revoked or expired' });
    return;
  }

  await refreshTokensCol.updateOne({ _id: tokenRecord._id }, { $set: { revokedAt: new Date() } });

  const usersCol = await getUsersCollection();
  const user = (await usersCol.findOne({ _id: new ObjectId(payload.sub) })) as (DbUser & { _id?: ObjectId }) | null;
  if (!user) {
    res.status(401).json({ error: 'User no longer exists' });
    return;
  }

  const authUser = toAuthUser(user);
  const session = await createSession(authUser);
  res.json({
    user: authUser,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const body = req.body as { refreshToken?: unknown };
  const refreshToken = typeof body.refreshToken === 'string' ? body.refreshToken : '';

  if (!refreshToken) {
    res.status(400).json({ error: 'refreshToken is required' });
    return;
  }

  let payload: RefreshTokenPayload;
  try {
    payload = verifyRefreshTokenSafe(refreshToken);
  } catch {
    res.status(200).json({ message: 'Logged out' });
    return;
  }

  const refreshTokensCol = await getRefreshTokensCollection();
  await refreshTokensCol.updateOne(
    {
      jti: payload.jti,
      userId: payload.sub,
      tokenHash: hashToken(refreshToken),
      revokedAt: null,
    },
    { $set: { revokedAt: new Date() } },
  );

  res.status(200).json({ message: 'Logged out' });
}

export function me(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  res.json({ user: req.user });
}
