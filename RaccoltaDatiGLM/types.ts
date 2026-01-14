export interface FormData {
  clientType: 'new' | 'existing';
  
  // Anagrafica
  fullName: string;
  dob: string;
  
  // Famiglia
  maritalStatus: string;
  spouseAge: string;
  spouseJob: string;
  childrenCount: number;
  childrenAges: string;
  peopleToProtect: string;
  
  // Lavoro & Reddito
  jobCategory: string;
  jobDetail: string;
  annualIncome: string;
  startWorkYear: string;
  savingsCapacity: string;
  
  // Patrimonio & Debiti
  patrimonyType: string;
  debtResidual: string;
  debtInstallment: string;
  debtEndYear: string;
  
  // Tutele Attive (Checkbox state)
  hasLifePolicy: boolean;
  hasAccidentPolicy: boolean;
  hasLTCPolicy: boolean;
  hasHealthPolicy: boolean;
  hasHomePolicy: boolean;
  hasProLiability: boolean;
  pensionFundAmount: string;

  // Obiettivi (Checkbox state)
  goalHouse: boolean;
  goalCar: boolean;
  goalUniversity: boolean;
  goalEmergency: boolean;
  goalWedding: boolean;
  goalPension: boolean;
  
  // Note
  notes: string;
}

export const initialFormData: FormData = {
  clientType: 'new',
  fullName: '',
  dob: '',
  maritalStatus: 'coniugato',
  spouseAge: '',
  spouseJob: '',
  childrenCount: 0,
  childrenAges: '',
  peopleToProtect: '',
  jobCategory: 'dipendente',
  jobDetail: '',
  annualIncome: '',
  startWorkYear: '',
  savingsCapacity: '',
  patrimonyType: 'none',
  debtResidual: '',
  debtInstallment: '',
  debtEndYear: '',
  hasLifePolicy: false,
  hasAccidentPolicy: false,
  hasLTCPolicy: false,
  hasHealthPolicy: false,
  hasHomePolicy: false,
  hasProLiability: false,
  pensionFundAmount: '',
  goalHouse: false,
  goalCar: false,
  goalUniversity: false,
  goalEmergency: false,
  goalWedding: false,
  goalPension: false,
  notes: ''
};