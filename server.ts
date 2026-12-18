import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  isGeminiConfigured,
  parseNaturalLanguageRequirement,
  generateAssistantResponse,
  explainAlgorithmicRecommendation,
  explainDistrictDemandPressure,
  explainAssetIntelligence,
  synthesizePolicySimulation,
} from './server/geminiService';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // API Health & Status Endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      platform: 'SAMPADA',
      geminiConfigured: isGeminiConfigured(),
    });
  });

  // Gemini Configuration Status
  app.get('/api/gemini/status', (req, res) => {
    const configured = isGeminiConfigured();
    res.json({
      configured,
      model: 'gemini-3.8-flash',
      message: configured
        ? 'Gemini 3.8 Flash intelligence layer active.'
        : 'Gemini API is not configured. Core SAMPADA decision-support features remain operational.',
    });
  });

  // STEP 4 & 5: Natural Language Request Parsing Endpoint
  app.post('/api/gemini/parse-request', async (req, res) => {
    const { text } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Text requirement string is required.',
      });
    }

    try {
      const result = await parseNaturalLanguageRequirement(text);
      return res.json(result);
    } catch (error: any) {
      console.error('[Server /api/gemini/parse-request] Unhandled error:', error);
      return res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        error: error?.message || 'Server error while parsing request.',
      });
    }
  });

  // STEP 7, 8, 9: SAMPADA AI Assistant Chat Endpoint
  app.post('/api/gemini/chat', async (req, res) => {
    const { message, history, liveContext, language } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'User message is required.',
      });
    }

    try {
      const result = await generateAssistantResponse({
        message,
        history,
        liveContext: liveContext || {},
        language,
      });
      return res.json(result);
    } catch (error: any) {
      console.error('[Server /api/gemini/chat] Unhandled error:', error);
      return res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        error: error?.message || 'Server error while generating assistant response.',
      });
    }
  });

  // STEP 10: Explainable AI Recommendation Layer Endpoint
  app.post('/api/gemini/explain-recommendation', async (req, res) => {
    const { matchResult, criteria, language } = req.body || {};
    if (!matchResult || !criteria) {
      return res.status(400).json({
        success: false,
        error: 'Both matchResult and criteria are required.',
      });
    }

    try {
      const result = await explainAlgorithmicRecommendation({
        matchResult,
        criteria,
        language,
      });
      return res.json(result);
    } catch (error: any) {
      console.error('[Server /api/gemini/explain-recommendation] Unhandled error:', error);
      return res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        error: error?.message || 'Server error while explaining recommendation.',
      });
    }
  });

  // STEP 11: Explain District Infrastructure Pressure Endpoint
  app.post('/api/gemini/explain-district', async (req, res) => {
    const { districtModel, language } = req.body || {};
    if (!districtModel) {
      return res.status(400).json({
        success: false,
        error: 'districtModel is required.',
      });
    }

    try {
      const result = await explainDistrictDemandPressure({
        districtModel,
        language,
      });
      return res.json(result);
    } catch (error: any) {
      console.error('[Server /api/gemini/explain-district] Unhandled error:', error);
      return res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        error: error?.message || 'Server error while explaining district demand pressure.',
      });
    }
  });

  // STEP 11: Explain Asset Intelligence & Predictive Utilization Endpoint
  app.post('/api/gemini/explain-asset', async (req, res) => {
    const { assetIntelligence, language } = req.body || {};
    if (!assetIntelligence) {
      return res.status(400).json({
        success: false,
        error: 'assetIntelligence is required.',
      });
    }

    try {
      const result = await explainAssetIntelligence({
        assetIntelligence,
        language,
      });
      return res.json(result);
    } catch (error: any) {
      console.error('[Server /api/gemini/explain-asset] Unhandled error:', error);
      return res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        error: error?.message || 'Server error while explaining asset intelligence.',
      });
    }
  });

  // STEP 12: WHAT-IF PHASE 3 - Policy Synthesis & Executive Intelligence Endpoint
  app.post('/api/gemini/policy-synthesis', async (req, res) => {
    const { simulationContext, userQuestion, language } = req.body || {};
    if (!simulationContext) {
      return res.status(400).json({
        success: false,
        error: 'simulationContext is required.',
      });
    }

    try {
      const result = await synthesizePolicySimulation({
        simulationContext,
        userQuestion,
        language,
      });
      return res.json(result);
    } catch (error: any) {
      console.error('[Server /api/gemini/policy-synthesis] Unhandled error:', error);
      return res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        error: error?.message || 'Server error while synthesizing policy simulation.',
      });
    }
  });

  // Vite Middleware / Static Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAMPADA Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
