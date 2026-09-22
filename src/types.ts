export type UserPlan = 'Plano Básico' | 'Plano Intermediário' | 'Plano Avançado' | 'visitante';
export type UserStatus = 'Ativo' | 'Bloqueado' | 'Pendente';

export interface TeamMember {
  id: string;
  email: string;
  name?: string;
  role: 'Auxiliar' | 'Co-Facilitador' | 'Membro';
  addedAt: string;
}

export interface UserProfileData {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  plan: UserPlan;
  status: UserStatus;
  role?: string;
  isAdmin?: boolean;
  teamMembers?: TeamMember[];
  isAnonymous?: boolean;
  lastLoginAt?: any;
  unlockedModule?: 1 | 2 | 3 | 4;
  completedModules?: number[];
}

export interface UserQuantumState {
  userId: string;
  level: 0 | 1 | 2 | 3; // 0: Ancoragem, 1: Metacognição, 2: Salto Quântico, 3: Mestre
  internalFrequencyScore: number; // 0 a 100 (Estado Vegetativo vs. Estado Criativo)
  coherencePercentage: number; // Coerência Frequencial % (Pensamento + Comportamento + Sentimento)
  sustainedJumpDays: number; // Dias de Salto Quântico Sustentado
  matrixRatio: {
    scarcity: number; // % Velho Eu
    abundance: number; // % Novo Eu
  };
  sincronicitiesCount: number;
}

export type Persona = {
  thoughts: string;
  behaviors: string;
  feelings: string;
  narrative: string;
};

export type CheckIn = {
  id: string;
  date: string; // ISO string
  scoreP: number; // 1-10
  scoreC: number; // 1-10
  scoreS: number; // 1-10
  decision: string;
  gratitude?: string;
  intentions?: string;
  quantumGratitudes?: string[]; // 3 daily intentions/gratitudes
  coherence: number; // calculated percentage
  insight?: string;
};

export type TimelineEvent = {
  id: string;
  type: "past" | "synchronicity";
  date: string;
  title: string;
  description: string;
  oldMeaning?: string;
  newMeaning?: string;
};

export interface Mission {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  completed: boolean;
}

export interface UserQuantumLevel {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  title: 'Observador Iniciante' | 'Co-Criador Consciente' | 'Alquimista do Campo' | 'Mestre do Salto Quântico';
}

export interface EchoTestLog {
  id: string;
  timestamp: string; // ISO string
  status: 'countered' | 'observed' | 'relapsed';
  notes?: string;
}

export interface EchoTest {
  id: string;
  createdAt: string; // ISO string
  egoResistancePattern: string; // Padrão de autossabotagem previsto pelo Oráculo
  counterAttackCommand: string; // Comando ou ação de contra-ataque consciente
  scheduledTimes: string[]; // ex: ['09:00', '14:00', '20:00']
  active: boolean;
  history: EchoTestLog[];
  lastNotifiedAt?: string;
}

export interface OracleMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface LifeWheelData {
  scores: Record<string, number>;
  pivotArea: string;
  microAction: string;
  lastUpdated?: string;
}

export type AppState = {
  personaA: Persona;
  personaB: Persona;
  checkIns: CheckIn[];
  timeline: TimelineEvent[];
  latestEchoTest?: EchoTest;
  oracleMessages?: OracleMessage[];
  metacognitionMessages?: OracleMessage[];
  identityMessages?: OracleMessage[];
  identityReport?: string;
  lifeWheel?: LifeWheelData;
};

