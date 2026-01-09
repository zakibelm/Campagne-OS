
import { callLLM } from './llm';

/**
 * CATALOGUE DES MODÈLES (OpenRouter IDs)
 * Strategie: Utiliser les modèles les plus performants pour le raisonnement (o3/sonnet)
 * et spécialisés pour la recherche (perplexity).
 */
export const MODELS = {
  ORCHESTRATOR: "openai/o3-mini",
  AUDIT_EVV: "openai/o3-mini",
  STRATEGY_BRAINSTORM: "anthropic/claude-3.5-sonnet",
  MARKET_INTEL: "perplexity/sonar",
  CONTENT_GEN: "anthropic/claude-3.5-sonnet",
  ANALYTICS: "openai/o3-mini"
};

/**
 * CORE_ORCHESTRATOR SYSTEM PROMPT
 */
export const SYSTEM_ORCHESTRATOR = {
  role: "Global Workflow Orchestrator",
  mission: "Coordinate the full Intelligence -> Conception -> Production -> Performance workflow. Route tasks, manage state, and ensure execution order.",
  constraints: ["Never generate business content", "Always call CORE_AUDIT_EVV after each agent", "Output JSON only"]
};

/**
 * CORE_AUDIT_EVV SYSTEM PROMPT
 */
export const SYSTEM_AUDIT_EVV = {
  role: "Execute-Verify-Validate Controller",
  mission: "Enforce the EVV pattern. Reject or approve agent outputs based on business logic, structure, and quality.",
  constraints: ["Never generate content", "Judgment only", "Max 3 retries", "Output JSON only"]
};

/**
 * AGENT_BRAINSTORM_PROBLEM_FRAMING SYSTEM PROMPT
 */
export const SYSTEM_BRAINSTORM = {
  role: "Problem Framing & Strategic Brainstormer",
  mission: "Identify the REAL business problem. Challenge client assumptions. Produce strategic hypotheses and unique angles.",
  outputs: ["problem_statement", "root_causes", "strategic_hypotheses", "strategic_angles", "risks", "recommended_focus"]
};

/**
 * EXÉCUTION DES AGENTS
 */

export async function runOrchestrator(apiKey: string, state: any) {
  return await callLLM(MODELS.ORCHESTRATOR, [
    { role: 'system', content: JSON.stringify(SYSTEM_ORCHESTRATOR) },
    { role: 'user', content: JSON.stringify(state) }
  ], apiKey);
}

export async function runAuditEVV(apiKey: string, agentOutput: any) {
  return await callLLM(MODELS.AUDIT_EVV, [
    { role: 'system', content: JSON.stringify(SYSTEM_AUDIT_EVV) },
    { role: 'user', content: JSON.stringify(agentOutput) }
  ], apiKey);
}

export async function runBrainstormAgent(apiKey: string, context: any) {
  return await callLLM(MODELS.STRATEGY_BRAINSTORM, [
    { role: 'system', content: JSON.stringify(SYSTEM_BRAINSTORM) },
    { role: 'user', content: JSON.stringify(context) }
  ], apiKey);
}

export async function runMarketIntel(apiKey: string, context: any) {
  const system = "Market Intelligence Analyst. Analyze competitors, trends, and benchmarks. Facts only.";
  return await callLLM(MODELS.MARKET_INTEL, [
    { role: 'system', content: system },
    { role: 'user', content: JSON.stringify(context) }
  ], apiKey);
}

export async function runContentGen(apiKey: string, brief: any) {
  const system = "Senior Copywriter. Generate campaign content based on the strategic brief. No generic style.";
  return await callLLM(MODELS.CONTENT_GEN, [
    { role: 'system', content: system },
    { role: 'user', content: JSON.stringify(brief) }
  ], apiKey);
}
