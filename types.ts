
export interface GemstoneAnalysis {
  identification?: {
    primary: string;
    likelyOrigin: string;
    geologicalSource: string;
    originCharacteristics: string;
    confidenceScore: number;
    reasoning: string;
  };
  visualEvaluation?: {
    color: {
      description: string;
      hue: string;
      tone: string;
      saturation: string;
    };
    clarity: {
      grade: string;
      inclusions: string;
    };
    cut: {
      shape: string;
      symmetry: string;
      polish: string;
    };
    caratEstimate: string;
  };
  estimatedValue?: {
    priceRange: string;
    valuationFactors: string[];
  };
  recommendations?: string[];
  disclaimer: string;
  analysisError?: {
    type: 'BLURRY' | 'BAD_LIGHTING' | 'NOT_A_GEM' | 'TOO_FAR' | 'UNKNOWN';
    message: string;
    userGuidance: string[];
  };
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
