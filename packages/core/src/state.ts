import { TourState, TourStep } from './types';

type Listener = (state: TourState) => void;

class TourStore {
  private state: TourState = {
    isActive: false,
    currentStepIndex: 0,
    steps: [],
    context: {}
  };

  private listeners: Set<Listener> = new Set();

  getState(): TourState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  startTour(steps: TourStep[]) {
    this.state = {
      ...this.state,
      isActive: true,
      currentStepIndex: 0,
      steps
    };
    this.notify();
  }

  stopTour() {
    this.state = {
      ...this.state, // Preserve other state maybe
      isActive: false
    };
    this.notify();
  }

  nextStep() {
    if (this.state.currentStepIndex < this.state.steps.length - 1) {
      this.state = {
        ...this.state,
        currentStepIndex: this.state.currentStepIndex + 1
      };
      this.notify();
    } else {
      this.stopTour(); // Tour finished
    }
  }

  prevStep() {
    if (this.state.currentStepIndex > 0) {
      this.state = {
        ...this.state,
        currentStepIndex: this.state.currentStepIndex - 1
      };
      this.notify();
    }
  }

  skipStep() {
    if (this.state.steps.length === 0) return;
    const newSteps = [...this.state.steps];
    newSteps.splice(this.state.currentStepIndex, 1);
    
    let newIndex = this.state.currentStepIndex;
    if (newIndex >= newSteps.length) {
      newIndex = Math.max(0, newSteps.length - 1);
    }
    
    if (newSteps.length === 0) {
      this.stopTour();
      return;
    }
    
    this.state = {
      ...this.state,
      steps: newSteps,
      currentStepIndex: newIndex
    };
    this.notify();
  }

  getCurrentStep(): TourStep | null {
    if (!this.state.isActive || this.state.steps.length === 0) return null;
    return this.state.steps[this.state.currentStepIndex];
  }
}

export const useTourStore = new TourStore();
