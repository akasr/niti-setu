import 'dotenv/config';

const PORT = process.env.PORT;
const MONGO_URI = process.env.MONGO_URI;
const LLM_API_KEY = process.env.LLM_API_KEY;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MODEL_NAME = process.env.MODEL_NAME;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1d';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? JWT_SECRET;
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN ?? '7d';

export {
  PORT,
  MONGO_URI,
  LLM_API_KEY,
  GOOGLE_API_KEY,
  MODEL_NAME,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN,
};
