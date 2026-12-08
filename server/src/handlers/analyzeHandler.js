import { analyzeDeterministically } from '../analyzer/deterministicAnalyzer.js';
import { analyzeWithLLM, getEngineStatus } from '../analyzer/llmAnalyzer.js';

export function buildHealthPayload() {
  const status = getEngineStatus();
  return {
    statusCode: 200,
    body: {
      ok: true,
      service: 'BriefReady API',
      engine: status
    }
  };
}

export async function handleAnalyzePayload(body) {
  const { requestText } = body || {};

  if (typeof requestText !== 'string' || !requestText.trim()) {
    return {
      statusCode: 400,
      body: { error: 'Please paste a client project request before analysing.' }
    };
  }

  if (requestText.length > 20000) {
    return {
      statusCode: 400,
      body: { error: 'Request text exceeds the 20,000 character limit.' }
    };
  }

  const status = getEngineStatus();

  if (status.llmConnected) {
    try {
      const result = await analyzeWithLLM(requestText, status);
      return { statusCode: 200, body: result };
    } catch (err) {
      const fallback = analyzeDeterministically(requestText);
      fallback.engine = {
        ...fallback.engine,
        warning: `${status.provider} API call failed (${err.message}). Analysed using local rule engine instead.`
      };
      return { statusCode: 200, body: fallback };
    }
  }

  const result = analyzeDeterministically(requestText);
  return { statusCode: 200, body: result };
}
