
export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export enum StepId {
  P0_INTELLIGENCE = 'P0_INTELLIGENCE',
  P1_COPYWRITING = 'P1_COPYWRITING',
  P2_ANALYSIS = 'P2_ANALYSIS',
  P3_QUALITY_CONTROL = 'P3_QUALITY_CONTROL'
}

export enum SubStepId {
  P0_A_CONTEXT = 'P0_A_CONTEXT',
  P0_B_MARKET = 'P0_B_MARKET',
  P0_C_BENCHMARK = 'P0_C_BENCHMARK',
  P0_D_LEAD_INTEL = 'P0_D_LEAD_INTEL',
  P0_E_SYNTHESIS = 'P0_E_SYNTHESIS'
}

export interface StepResult {
  stepId: StepId;
  status: JobStatus;
  content?: string;
  modelUsed: string;
  subSteps?: SubStepResult[];
}

export interface SubStepResult {
  id: SubStepId;
  name: string;
  status: JobStatus;
  content?: string;
  modelUsed: string;
}

export interface CampaignJob {
  id: string;
  clientName: string;
  objective: string;
  targetAudience: string;
  website?: string;
  status: JobStatus;
  createdAt: number;
  steps: StepResult[];
}
