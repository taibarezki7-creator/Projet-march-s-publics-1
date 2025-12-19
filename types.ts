
export type ConsultationType = 'Travaux' | 'Etude/Suivi' | 'Etude' | 'Acquisition';
export type QualifCategory = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';

export type QualifActivity = 
  | 'Travaux Publics' 
  | 'Bâtiment' 
  | 'Hydraulique' 
  | 'Travaux Publics ou Bâtiment' 
  | 'Bâtiment ou Hydraulique' 
  | 'Travaux Publics ou Hydraulique';

export interface Equipment {
  id: string;
  type: string;
  justification: string;
}

export interface HumanResource {
  id: string;
  role: string;
  specialty: string;
  count: number;
}

export interface Offer {
  id: string;
  consultationId: string;
  companyName: string;
  qualificationActivity: QualifActivity;
  category: string;
  dateQualif: string;
  
  // Section 2: Candidature
  hasDeclarationCandidature: boolean;
  hasProbits: boolean;
  hasDeclarationSouscrire: boolean;
  financialYears: string[];
  workerCount: number;
  
  // Section 3 & 4: Moyens
  humanResources: HumanResource[];
  equipment: Equipment[];
  
  // Section 5: Technique (Pièces restantes)
  hasSubmission: boolean;
  hasCahierCharge: boolean;
  hasPlanning: boolean;
  
  // Section 5: Financier
  offerAmountTTC: number;
  offerAmountCorrected?: number;
  
  // Section 6: Délai
  executionDelay: number; // Modifié en number
  
  observation: string;
}

export interface CommissionMember {
  id: string;
  civility: 'M.' | 'Mme' | 'Mlle';
  firstName: string;
  lastName: string;
  role: string;
}

export interface Consultation {
  id: string;
  number: string;
  title: string;
  launchDate: string;
  daysToPrepare: number;
  openingDate: string;
  openingNumber: string;
  openingTime: string;
  choiceNumber: string;
  choiceDate: string;
  choiceTime: string;
  offers: Offer[];
  withdrawnCount: number;
  receivedCount: number;
  absentMembers: string[];
}

export interface AppState {
  consultations: Consultation[];
  commissionMembers: CommissionMember[];
}
