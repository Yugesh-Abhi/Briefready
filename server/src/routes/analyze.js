import { Router } from 'express';
import { buildHealthPayload, handleAnalyzePayload } from '../handlers/analyzeHandler.js';

const router = Router();

router.get('/health', (_req, res) => {
  const { statusCode, body } = buildHealthPayload();
  res.status(statusCode).json(body);
});

router.post('/analyze', async (req, res) => {
  const { statusCode, body } = await handleAnalyzePayload(req.body);
  res.status(statusCode).json(body);
});

export default router;
