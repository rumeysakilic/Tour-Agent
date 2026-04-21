export interface TourStep {
  id: string;
  targetId: string; // The data-tour-id
  content: string;
  context?: string; // Semantic hint
}

export interface TourContext {
  userId?: string;
  persona?: string;
  metadata?: Record<string, any>;
}

export interface TourState {
  isActive: boolean;
  currentStepIndex: number;
  steps: TourStep[];
  context: TourContext;
}

export interface AIProvider {
  generateTour(context: TourContext, availableElements: ElementContext[]): Promise<TourStep[]>;
  healStep(brokenStep: TourStep, currentDOMState: ElementContext[]): Promise<TargetHealResult>;
}

export interface ElementContext {
  tourId: string;
  tourContext: string | null;
  tagName: string;
  // Other semantic info
}

export interface TargetHealResult {
  found: boolean;
  newTargetId?: string;
}
