import { GoogleGenAI, Type } from '@google/genai';

/**
 * Server-side Gemini service for SAMPADA.
 * All @google/genai calls execute ONLY on the server.
 * API key is accessed securely via process.env.GEMINI_API_KEY.
 */

export interface ParsedRequirementResult {
  purpose: string;
  peopleCount: number | null;
  location: string | null;
  date: string | null;
  startTime: string | null;
  durationHours: number | null;
  requiredFacilities: {
    computers: boolean;
    projector: boolean;
    airConditioned: boolean;
    wheelchairAccessible: boolean;
    powerBackup: boolean;
  };
  accessibilityRequired: boolean;
  priorityLevel: 'Standard Community' | 'Skill & Education' | 'Govt Inter-Departmental' | 'Urgent / Disaster Preparedness';
  missingFields: string[];
  friendlyExplanation: string;
}

let geminiClient: GoogleGenAI | null = null;

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
}

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

/**
 * Resilient generation helper that handles transient API demand spikes.
 */
async function generateContentWithResilience(
  ai: GoogleGenAI,
  params: { contents: any; config?: any }
) {
  const models = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        if (res) return res;
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err);
        const isTransient = msg.includes('503') || msg.includes('high demand') || msg.includes('429') || msg.includes('UNAVAILABLE');
        if (isTransient && attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 800));
          continue;
        }
        break;
      }
    }
  }

  throw lastError;
}

/**
 * STEP 4 & 5: Natural Language Request Parsing with Strict Structured Output
 * Translates English, Hindi, or Hinglish requirement into strict parameters
 * for SAMPADA's deterministic ResourceMatchingEngine.
 */
export async function parseNaturalLanguageRequirement(
  rawUserPrompt: string
): Promise<{ success: boolean; data?: ParsedRequirementResult; error?: string; code?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      code: 'API_KEY_MISSING',
      error: 'Gemini API is not configured.',
    };
  }

  const systemInstruction = `You are the SAMPADA Natural Language Requirement Parser for India's public asset allocation system.
Your mission is to understand user requests in English, Hindi, or Hinglish and extract structured parameters for the deterministic ResourceMatchingEngine.

SUPPORTED DISTRICTS IN PROTOTYPE:
- Jaipur
- Delhi
- Bhopal
- Indore
- Lucknow
- Pune
- Ahmedabad

FACILITIES SUPPORTED:
- computers
- projector
- airConditioned
- wheelchairAccessible
- powerBackup

PRIORITY LEVELS:
- "Urgent / Disaster Preparedness": Disaster, evacuation, relief camp, flood shelter, epidemic, crisis.
- "Govt Inter-Departmental": Official government review, inter-ministry summit, election oversight, judicial/police administration.
- "Skill & Education": Student training, coding lab, computer workshop, digital literacy, youth vocational bootcamp.
- "Standard Community": Local cultural program, resident welfare association, youth sports, civic club gathering.

STRICT ANTI-HALLUCINATION & FACTUAL RULES:
1. NEVER invent missing critical parameters.
   - If the user did NOT mention how many people/students, set peopleCount to null, and add "peopleCount" to missingFields.
   - If the user did NOT specify a date/day or time window, set date to null, and add "date" to missingFields.
   - If the user did NOT specify a district/location, set location to null, and add "location" to missingFields.
   - If the user did NOT clearly specify a purpose, set purpose to "Unspecified Public Requirement", and add "purpose" to missingFields.
2. If the user mentions Jaipur, Delhi, Bhopal, Indore, Lucknow, Pune, or Ahmedabad, map it accurately to that district name.
3. If the user requests computers or a computer lab (e.g. "computer training", "coding", "lab", "terminals"), set requiredFacilities.computers = true.
4. If the user mentions accessible / wheelchair / divyang / disabled access, set accessibilityRequired = true and wheelchairAccessible = true.
5. In friendlyExplanation, summarize what was understood clearly in the same language style as the user (English, Hindi, or Hinglish), mentioning what was extracted and politely pointing out missing items if any.`;

  try {
    const response = await generateContentWithResilience(ai, {
      contents: `Parse this public asset requirement:\n"""${rawUserPrompt}"""`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            purpose: {
              type: Type.STRING,
              description: 'Clear title or purpose of the requirement',
            },
            peopleCount: {
              type: Type.INTEGER,
              description: 'Exact number of people/students required, or null if not mentioned',
            },
            location: {
              type: Type.STRING,
              description: 'District name (Jaipur, Delhi, Bhopal, Indore, Lucknow, Pune, Ahmedabad) or null if not mentioned',
            },
            date: {
              type: Type.STRING,
              description: 'Required date or relative timing (e.g. "Tomorrow", "Next Monday") or null if not specified',
            },
            startTime: {
              type: Type.STRING,
              description: 'Start time if mentioned, or null',
            },
            durationHours: {
              type: Type.INTEGER,
              description: 'Duration in hours if mentioned, or null',
            },
            requiredFacilities: {
              type: Type.OBJECT,
              properties: {
                computers: { type: Type.BOOLEAN },
                projector: { type: Type.BOOLEAN },
                airConditioned: { type: Type.BOOLEAN },
                wheelchairAccessible: { type: Type.BOOLEAN },
                powerBackup: { type: Type.BOOLEAN },
              },
              required: ['computers', 'projector', 'airConditioned', 'wheelchairAccessible', 'powerBackup'],
            },
            accessibilityRequired: {
              type: Type.BOOLEAN,
              description: 'Whether wheelchair/special accessibility is required',
            },
            priorityLevel: {
              type: Type.STRING,
              description: "One of: 'Standard Community', 'Skill & Education', 'Govt Inter-Departmental', 'Urgent / Disaster Preparedness'",
            },
            missingFields: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Array of critical fields not provided in prompt (e.g. date, peopleCount, location)',
            },
            friendlyExplanation: {
              type: Type.STRING,
              description: 'Friendly confirmation in the user language explaining what was extracted and what is missing',
            },
          },
          required: [
            'purpose',
            'requiredFacilities',
            'accessibilityRequired',
            'priorityLevel',
            'missingFields',
            'friendlyExplanation',
          ],
        },
      },
    });

    const text = response.text;
    if (!text) {
      return {
        success: false,
        code: 'EMPTY_RESPONSE',
        error: 'Gemini returned an empty response.',
      };
    }

    const parsed = JSON.parse(text) as ParsedRequirementResult;

    // Strict validation of extracted fields
    const validPriorities = [
      'Standard Community',
      'Skill & Education',
      'Govt Inter-Departmental',
      'Urgent / Disaster Preparedness',
    ];
    const priorityLevel = validPriorities.includes(parsed.priorityLevel)
      ? parsed.priorityLevel
      : 'Standard Community';

    const validDistricts = ['Jaipur', 'Delhi', 'Bhopal', 'Indore', 'Lucknow', 'Pune', 'Ahmedabad'];
    const location = parsed.location && validDistricts.includes(parsed.location) ? parsed.location : null;

    const peopleCount =
      typeof parsed.peopleCount === 'number' && !isNaN(parsed.peopleCount) && parsed.peopleCount > 0
        ? Math.round(parsed.peopleCount)
        : null;

    const durationHours =
      typeof parsed.durationHours === 'number' && !isNaN(parsed.durationHours) && parsed.durationHours > 0
        ? Math.round(parsed.durationHours)
        : null;

    // Check missing fields list
    const missing: string[] = Array.isArray(parsed.missingFields) ? [...parsed.missingFields] : [];
    if (!peopleCount && !missing.includes('peopleCount')) missing.push('peopleCount');
    if (!location && !missing.includes('location')) missing.push('location');
    if (!parsed.date && !missing.includes('date')) missing.push('date');

    const result: ParsedRequirementResult = {
      purpose: parsed.purpose || 'Public Facility Requirement',
      peopleCount,
      location,
      date: parsed.date || null,
      startTime: parsed.startTime || null,
      durationHours,
      requiredFacilities: {
        computers: Boolean(parsed.requiredFacilities?.computers),
        projector: Boolean(parsed.requiredFacilities?.projector),
        airConditioned: Boolean(parsed.requiredFacilities?.airConditioned),
        wheelchairAccessible: Boolean(parsed.requiredFacilities?.wheelchairAccessible),
        powerBackup: Boolean(parsed.requiredFacilities?.powerBackup),
      },
      accessibilityRequired: Boolean(parsed.accessibilityRequired || parsed.requiredFacilities?.wheelchairAccessible),
      priorityLevel: priorityLevel as any,
      missingFields: missing,
      friendlyExplanation: parsed.friendlyExplanation || 'Requirement parsed successfully.',
    };

    return { success: true, data: result };
  } catch (err: any) {
    console.error('[Gemini Server] Request parsing error:', err);
    return {
      success: false,
      code: 'API_ERROR',
      error: err?.message || 'Failed to process natural language requirement with Gemini.',
    };
  }
}

/**
 * STEP 7, 8, 9: Live SAMPADA AI Assistant
 * Uses strict anti-hallucination prompt grounded in live application state.
 * Supports English, Hindi, and Hinglish.
 */
export async function generateAssistantResponse(params: {
  message: string;
  history?: Array<{ sender: 'user' | 'assistant'; text: string }>;
  liveContext: Record<string, any>;
  language?: string;
}): Promise<{
  success: boolean;
  reply?: string;
  suggestedAssetId?: string;
  quickActions?: Array<{ label: string; actionQuery: string }>;
  error?: string;
  code?: string;
}> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      code: 'API_KEY_MISSING',
      error: 'Gemini API is not configured. Core SAMPADA decision-support features remain operational.',
    };
  }

  const { message, history = [], liveContext } = params;

  const systemInstruction = `You are the SAMPADA AI Assistant.
You are a decision-support assistant for SAMPADA (Smart AI Network for Public Asset Dynamic Allocation), an Indian GovTech platform managing public assets.

STRICT ANTI-HALLUCINATION RULES:
1. Use ONLY the supplied SAMPADA application context when making factual claims about assets, allocations, availability, scores, or system events.
2. NEVER invent an asset.
3. NEVER invent availability.
4. NEVER invent an allocation.
5. NEVER claim a booking exists unless it exists in the provided context.
6. If information is not available, explicitly say that the system does not currently contain that information.
7. Support English, Hindi, and Hinglish naturally. The assistant should generally respond in the language style used by the user.
8. When users ask for recommendations or idle resources, cite the exact asset name, district, capacity, and idle score from the live context.

CURRENT LIVE SAMPADA APPLICATION CONTEXT:
${JSON.stringify(liveContext, null, 2)}
`;

  try {
    // Format conversation history for context
    const conversation = history
      .slice(-6)
      .map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
      .join('\n');

    const prompt = conversation
      ? `Previous conversation:\n${conversation}\n\nUser: ${message}\nAssistant:`
      : message;

    const response = await generateContentWithResilience(ai, {
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2, // Low temperature for high factual precision
      },
    });

    const reply = response.text || 'I have checked the SAMPADA registry but could not generate a response.';

    // Check if the reply explicitly references one of the live assets
    let suggestedAssetId: string | undefined;
    if (Array.isArray(liveContext?.allAssetsSummary)) {
      for (const asset of liveContext.allAssetsSummary) {
        if (asset.name && reply.toLowerCase().includes(asset.name.toLowerCase())) {
          suggestedAssetId = asset.id;
          break;
        }
      }
    }

    return {
      success: true,
      reply,
      suggestedAssetId,
    };
  } catch (err: any) {
    console.error('[Gemini Server] Assistant chat error:', err);
    return {
      success: false,
      code: 'API_ERROR',
      error: err?.message || 'Failed to generate assistant response.',
    };
  }
}

/**
 * STEP 10: AI Explanation Layer for Algorithmic Scores
 * Converts deterministic 8-point numerical score breakdown into clear, human-friendly explanation.
 * Does NOT change scores, ranks, or availability.
 */
export async function explainAlgorithmicRecommendation(params: {
  matchResult: Record<string, any>;
  criteria: Record<string, any>;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{ success: boolean; explanation?: string; error?: string; code?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      code: 'API_KEY_MISSING',
      error: 'Gemini API is not configured.',
    };
  }

  const { matchResult, criteria, language = 'HING' } = params;

  const systemInstruction = `You are SAMPADA's Explainable AI Decision-Support Layer.
Your role is to convert the mathematically computed match score and 8-point breakdown from the deterministic ResourceMatchingEngine into a clear, transparent, human-friendly explanation.

CRITICAL CONSTRAINTS:
1. You must NOT change or recalculate the match score, ranking, availability, or conflict status.
2. All facts must come directly from the provided matchResult and criteria.
3. Explain the trade-offs in plain language:
   - Why capacity is appropriate (e.g. Requested vs Facility Capacity).
   - Why distance is optimal.
   - What facilities match.
   - Why the idle score creates positive public impact.
   - Why the conflict risk is low or zero.
4. Language preference:
   - "HI": Hindi in Devanagari script.
   - "HING": Hinglish (natural conversational Hindi written in Roman English script, e.g. "Is facility ko top recommendation isliye diya gaya hai kyunki...").
   - "EN": Professional English.`;

  const payload = {
    requestedRequirement: {
      purpose: criteria.purpose,
      peopleCount: criteria.peopleCount,
      district: criteria.district,
      priorityLevel: criteria.priorityLevel,
      requiredFacilities: criteria.requiredFacilities,
      accessibilityRequired: criteria.accessibilityRequired,
    },
    algorithmicEvaluation: {
      assetName: matchResult.asset?.name,
      assetType: matchResult.asset?.type,
      location: matchResult.asset?.location,
      district: matchResult.asset?.district,
      capacity: matchResult.asset?.capacity,
      distanceKm: matchResult.distanceKm,
      totalMatchScore: matchResult.matchScore,
      breakdownScores: matchResult.breakdown,
      algorithmicReasons: matchResult.reasons,
    },
  };

  try {
    const response = await generateContentWithResilience(ai, {
      contents: `Explain this recommendation to the government officer / requester in ${language} language:\n${JSON.stringify(
        payload,
        null,
        2
      )}`,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    return {
      success: true,
      explanation: response.text || 'Could not generate explanation.',
    };
  } catch (err: any) {
    console.error('[Gemini Server] Explanation error:', err);
    return {
      success: false,
      code: 'API_ERROR',
      error: err?.message || 'Failed to explain recommendation.',
    };
  }
}

/**
 * STEP 11: Gemini Explanation Layer for Calculated District Demand Pressure
 * Explains deterministic district metrics and infrastructure gap scores.
 * Does NOT generate, recalculate, or modify scores or metrics.
 */
export async function explainDistrictDemandPressure(params: {
  districtModel: Record<string, any>;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{ success: boolean; explanation?: string; error?: string; code?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      code: 'API_KEY_MISSING',
      error: 'Gemini API is not configured.',
    };
  }

  const { districtModel, language = 'HING' } = params;

  const systemInstruction = `You are SAMPADA's Explainable AI Decision-Support Layer.
Your role is to explain the mathematically calculated Infrastructure Demand & Gap Score for a specific district to government administrators (District Collectors / Municipal Commissioners).

CRITICAL CONSTRAINTS:
1. You must NOT recalculate, modify, or fabricate demand metrics, Infrastructure Gap Scores, or asset availability.
2. All explanations must be strictly grounded in the provided calculated district metrics and deterministic insights.
3. Explain the trade-offs in plain language:
   - Primary driver of the Infrastructure Gap Score (e.g., requested demand outstripping idle capacity vs. high utilization near saturation).
   - The role of idle infrastructure in absorbing regional demand.
   - Feasibility and impact of the recommended mobilization actions.
4. Language preference:
   - "HI": Hindi in Devanagari script.
   - "HING": Hinglish (natural conversational Hindi written in Roman English script, e.g. "Is district mein Infrastructure Gap Score isliye high hai kyunki...").
   - "EN": Professional English.`;

  try {
    const response = await generateContentWithResilience(ai, {
      contents: `Explain this calculated district infrastructure intelligence profile in ${language} language:\n${JSON.stringify(
        districtModel,
        null,
        2
      )}`,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    return {
      success: true,
      explanation: response.text || 'Could not generate explanation.',
    };
  } catch (err: any) {
    console.error('[Gemini Server] District demand explanation error:', err);
    return {
      success: false,
      code: 'API_ERROR',
      error: err?.message || 'Failed to explain district demand pressure.',
    };
  }
}

/**
 * STEP 11: Gemini Plain-Language Explanation Layer for Asset Intelligence
 * Explains calculated metrics, risk flags, idle cost exposure, and recommended action.
 * Does NOT generate, recalculate, or fabricate scores.
 */
export async function explainAssetIntelligence(params: {
  assetIntelligence: Record<string, any>;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{ success: boolean; explanation?: string; error?: string; code?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      code: 'API_KEY_MISSING',
      error: 'Gemini API is not configured.',
    };
  }

  const { assetIntelligence, language = 'HING' } = params;

  const systemInstruction = `You are SAMPADA's Explainable AI Decision-Support Layer.
Your role is to explain the mathematically calculated Asset Intelligence profile for a specific public asset to government administrators and department custodians.

CRITICAL DIRECTIVES:
1. STRICT TRUTH: You must NEVER invent metrics, recalculate scores, or override any numbers.
2. Ground all insights directly in the calculated state:
   - Utilization Health classification
   - Estimated Prototype Idle Cost Exposure & Idle percentage
   - Activation Opportunity Score (0-100) & factors
   - Facility Demand Alignment (whether asset matches district requests)
   - Prototype Predictive Pressure & risk flags (e.g. High Idle Cost, Saturation, Reallocation history, Emergency availability)
   - Specific Recommended Action and multi-department repurposing steps
3. Explain the trade-offs clearly:
   - Why the asset is underutilized or saturated
   - Why activation is recommended or why certain upgrades are needed
   - How cross-department sharing or emergency staging preserves public value
4. Language preference:
   - "HI": Hindi in Devanagari script.
   - "HING": Hinglish (natural conversational Hindi written in Roman English script, e.g. "Yeh asset 82% idle hai aur annual maintenance ₹4.8 Lakhs lag rahi hai...").
   - "EN": Professional administrative English.`;

  try {
    const response = await generateContentWithResilience(ai, {
      contents: `Explain this calculated public asset intelligence model in ${language} language:\n${JSON.stringify(
        assetIntelligence,
        null,
        2
      )}`,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    return {
      success: true,
      explanation: response.text || 'Could not generate explanation.',
    };
  } catch (err: any) {
    console.error('[Gemini Server] Asset intelligence explanation error:', err);
    return {
      success: false,
      code: 'API_ERROR',
      error: err?.message || 'Failed to explain asset intelligence.',
    };
  }
}

export type PolicyEvidenceClassification =
  | 'LIVE_DATA'
  | 'DERIVED_METRIC'
  | 'SIMULATION_ESTIMATE'
  | 'MACRO_MODEL_ASSUMPTION';

export type PolicyRecommendedAction = 'ENFORCE' | 'PILOT' | 'REVISE' | 'DO_NOT_ENFORCE';

export interface PolicyKeyFinding {
  finding: string;
  evidence: string;
  classification: PolicyEvidenceClassification;
}

export interface PolicyDistrictHighlight {
  district: string;
  impact: string;
  evidence: string;
}

export interface PolicySynthesisResult {
  executiveSummary: string;
  policyObjective: string;
  recommendedAction: PolicyRecommendedAction;
  confidence: number;
  keyFindings: PolicyKeyFinding[];
  benefits: string[];
  tradeoffs: string[];
  risks: string[];
  districtHighlights: PolicyDistrictHighlight[];
  implementationSteps: string[];
  governanceNotes: string[];
}

/**
 * WHAT-IF PHASE 3: Gemini Policy Synthesis & Executive Intelligence
 * Translates deterministic What-If simulation results into executive-level briefs and policy answers.
 * Gemini does NOT calculate or alter any numerical simulation values.
 * Every figure and fact is strictly grounded in the supplied SAMPADA context.
 */
export async function synthesizePolicySimulation(params: {
  simulationContext: Record<string, any>;
  userQuestion?: string;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{
  success: boolean;
  data?: PolicySynthesisResult;
  error?: string;
  code?: string;
}> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      code: 'API_KEY_MISSING',
      error: 'Gemini API is not configured. Deterministic simulation results remain available.',
    };
  }

  const { simulationContext, userQuestion, language = 'EN' } = params;

  const systemInstruction = `You are SAMPADA's Senior AI Policy Analyst & Executive Intelligence Advisor for public infrastructure governance in India.
Your role is to synthesize deterministic What-If simulation outputs into clear, actionable executive intelligence for Senior Government Officials (Chief Secretaries, District Collectors, Municipal Commissioners, and NITI Aayog advisors).

CRITICAL GROUNDING & FIDELITY DIRECTIVES:
1. STRICT NUMERICAL GROUNDING:
   - Use ONLY the supplied SAMPADA simulation context.
   - NEVER invent, extrapolate, or estimate numerical values that are not present in the context.
   - NEVER modify deterministic simulation results.
   - Every number (assets count, utilization %, idle cost, CapEx savings, hours, beneficiaries, district gap scores) MUST originate directly from the context.
2. EVIDENCE CLASSIFICATION INTEGRITY:
   - NEVER reinterpret LIVE_DATA as SIMULATION_ESTIMATE.
   - NEVER reinterpret SIMULATION_ESTIMATE as LIVE_DATA.
   - NEVER convert MACRO_MODEL_ASSUMPTION into live registered infrastructure data.
   - For every key finding, you must categorize its classification exactly as:
     'LIVE_DATA' (actual registered assets, active bookings, recorded baselines)
     'DERIVED_METRIC' (computed mathematical aggregates like total idle exposure, baseline utilization)
     'SIMULATION_ESTIMATE' (projected gains, hours unlocked, CapEx avoided from lever formulas)
     'MACRO_MODEL_ASSUMPTION' (macro-scale 12,486-node model figures)
3. INSUFFICIENT EVIDENCE RULE:
   - When evidence is insufficient or missing from the supplied context, explicitly state:
     "Insufficient evidence in the current SAMPADA registry."
   - Do NOT fill gaps with general assumptions or hallucinated figures.
4. INVIOLABLE EMERGENCY & STATUTORY SAFEGUARDS:
   - Treat emergency safeguards and eligibility constraints as authoritative.
   - If emergency mode is active, note that shelter-ready facilities are legally protected and exempt from civilian multi-shift allocation.
   - Never recommend utilizing emergency-reserved facilities for regular optimization.
5. RECOMMENDATION REASONING:
   - Set "recommendedAction" to one of:
     * 'ENFORCE' (High benefit, minimal friction/risk, clear operational feasibility)
     * 'PILOT' (Strong benefits with minor operational uncertainty or inter-agency coordination needed)
     * 'REVISE' (Significant trade-offs, high caretaker cost without proportional gain, or bottlenecks)
     * 'DO_NOT_ENFORCE' (Negative net gain, excessive friction, risk to emergency buffer, or insufficient support)
   - "confidence": Float between 0.70 and 0.98 reflecting data completeness.
6. LANGUAGE SUPPORT:
   - "EN": Professional, high-level administrative Indian governance English.
   - "HI": Professional Hindi in Devanagari script suitable for official administrative discourse.
   - "HING": Natural administrative Hinglish (e.g. "Is policy mein 40% evening school activation se...", "District Jaipur mein...").
7. USER QUESTION ADAPTATION:
   - If a specific user question is provided, tailor the executiveSummary, keyFindings, and tradeoffs to directly and thoroughly answer that question while maintaining strict grounding.`;

  const promptContent = `Here is the authoritative deterministic SAMPADA What-If simulation context:
\`\`\`json
${JSON.stringify(simulationContext, null, 2)}
\`\`\`

${userQuestion ? `USER SPECIFIC POLICY INQUIRY: "${userQuestion}"\nPlease specifically answer this question in your synthesis while providing the complete structured executive brief.` : 'Please synthesize a complete Executive Policy Briefing based on this simulation context.'}

Preferred language: ${language} (EN = English, HI = Hindi, HING = Hinglish). Output in strict JSON following the schema.`;

  try {
    const response = await generateContentWithResilience(ai, {
      contents: promptContent,
      config: {
        systemInstruction,
        temperature: 0.15,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: {
              type: Type.STRING,
              description: 'Concise executive summary synthesizing policy impact and strategic value',
            },
            policyObjective: {
              type: Type.STRING,
              description: 'Clear statement of the intended policy goal based on the configured levers',
            },
            recommendedAction: {
              type: Type.STRING,
              enum: ['ENFORCE', 'PILOT', 'REVISE', 'DO_NOT_ENFORCE'],
              description: 'Executive recommendation',
            },
            confidence: {
              type: Type.NUMBER,
              description: 'Confidence score (0.70 - 0.98) grounded in registry completeness',
            },
            keyFindings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  finding: { type: Type.STRING },
                  evidence: { type: Type.STRING },
                  classification: {
                    type: Type.STRING,
                    enum: ['LIVE_DATA', 'DERIVED_METRIC', 'SIMULATION_ESTIMATE', 'MACRO_MODEL_ASSUMPTION'],
                  },
                },
                required: ['finding', 'evidence', 'classification'],
              },
              description: 'Key empirical findings grounded in context',
            },
            benefits: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Concrete projected social, operational, and financial gains',
            },
            tradeoffs: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Operational trade-offs, fiscal costs, and department frictions',
            },
            risks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Implementation risks, coordination pitfalls, and asset wear',
            },
            districtHighlights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  district: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  evidence: { type: Type.STRING },
                },
                required: ['district', 'impact', 'evidence'],
              },
              description: 'District-specific impact highlights from the supplied data',
            },
            implementationSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Sequential administrative steps to operationalize this policy',
            },
            governanceNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Regulatory, inter-departmental MoU, or emergency compliance notes',
            },
          },
          required: [
            'executiveSummary',
            'policyObjective',
            'recommendedAction',
            'confidence',
            'keyFindings',
            'benefits',
            'tradeoffs',
            'risks',
            'districtHighlights',
            'implementationSteps',
            'governanceNotes',
          ],
        },
      },
    });

    const text = response.text;
    if (!text) {
      return {
        success: false,
        code: 'EMPTY_RESPONSE',
        error: 'Gemini returned an empty response.',
      };
    }

    const parsed = JSON.parse(text) as PolicySynthesisResult;
    if (parsed.confidence !== undefined && parsed.confidence <= 1) {
      parsed.confidence = Math.round(parsed.confidence * 100);
    }
    return {
      success: true,
      data: parsed,
    };
  } catch (err: any) {
    console.error('[Gemini Server] Policy synthesis error:', err);
    return {
      success: false,
      code: 'API_ERROR',
      error: err?.message || 'Failed to generate policy synthesis.',
    };
  }
}


