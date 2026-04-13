export interface Chapter {
  id: string;
  title: string;
  content: string;
  lastModified: number;
}

export interface SpecialNote {
  id: string;
  title: string;
  category: 'Character' | 'Worldbuilding' | 'Rule' | 'Plot';
  content: string;
}

export interface Critique {
  hardFlaws: string[];
  stylisticWeaknesses: { quote: string; flaw: string }[];
  superFanPerspective: string;
  webnovelOptimization: {
    mobileReadability: string;
    hookCliffhanger: string;
  };
  actionableFixes: string[];
}
