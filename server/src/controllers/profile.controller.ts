import type { Request, Response } from 'express';
import type { Profile } from '../models/profile.model.js';
// import { getProfilesCollection } from '../services/mongo.service.js';

interface StoredProfile extends Profile {
  userId: string;
  updatedAt: Date;
  createdAt: Date;
}

export async function createProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const body = req.body as Partial<Profile>;

  if (typeof body.landSize !== 'number' || typeof body.income !== 'number' || typeof body.govtJob !== 'boolean') {
    res.status(400).json({
      error: 'Invalid payload. Required: { landSize: number, income: number, govtJob: boolean }',
    });
    return;
  }

  const profile: StoredProfile = {
    userId: req.user.sub,
    landSize: body.landSize,
    income: body.income,
    govtJob: body.govtJob,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const profilesCol = await getProfilesCollection();
  const existing = await profilesCol.findOne({ userId: req.user.sub });
  if (existing) {
    await profilesCol.updateOne(
      { userId: req.user.sub },
      {
        $set: {
          landSize: profile.landSize,
          income: profile.income,
          govtJob: profile.govtJob,
          updatedAt: new Date(),
        },
      },
    );
  } else {
    await profilesCol.insertOne(profile);
  }

  res.status(201).json({
    message: existing ? 'Profile updated' : 'Profile created',
    profile,
    forUser: req.user.email,
  });
}

export async function getMyProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const profilesCol = await getProfilesCollection();
  const profile = await profilesCol.findOne({ userId: req.user.sub }, { projection: { _id: 0, userId: 0 } });

  if (!profile) {
    res.status(404).json({ error: 'Profile not found. Create one first at POST /api/profile' });
    return;
  }

  res.json({
    userId: req.user.sub,
    email: req.user.email,
    profile,
  });
}
