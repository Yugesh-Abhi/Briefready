import { buildHealthPayload } from '../server/src/handlers/analyzeHandler.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { statusCode, body } = buildHealthPayload();
  return res.status(statusCode).json(body);
}
