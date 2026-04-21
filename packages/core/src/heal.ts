import { scanDOM } from './scanner';
import { AIProvider, TourStep } from './types';

class TourHealer {
  private cache: Map<string, string> = new Map(); // brokenId -> workingId
  private aiProvider: AIProvider | null = null;

  setAIProvider(provider: AIProvider) {
    this.aiProvider = provider;
  }

  // Attempts to find an element in DOM.
  // Triggers progressive self-healing pipeline if not found natively.
  async locateTarget(step: TourStep): Promise<HTMLElement | null> {
    if (typeof window === 'undefined') return null;

    // 1. Check if ID works directly
    const directResult = this.locateById(step.targetId);
    if (directResult) return directResult;

    // 2. Check if we healed this before in this session (Memory)
    const cachedId = this.cache.get(step.targetId);
    if (cachedId) {
      const cacheResult = this.locateById(cachedId);
      if (cacheResult) return cacheResult;
    }

    // 3. Fallback to similar context matching synchronously
    const elements = scanDOM();
    if (step.context) {
       const exactContextMatch = elements.find(el => el.tourContext === step.context);
       if (exactContextMatch) {
         this.cache.set(step.targetId, exactContextMatch.tourId);
         return this.locateById(exactContextMatch.tourId);
       }
    }

    // 4. Ultimate Fallback: AI Healing (LLM Semantic Recovery)
    if (this.aiProvider) {
      try {
        const aiHeal = await this.aiProvider.healStep(step, elements);
        if (aiHeal.found && aiHeal.newTargetId) {
           // AI found replacing logic meaning
           this.cache.set(step.targetId, aiHeal.newTargetId);
           return this.locateById(aiHeal.newTargetId);
        }
      } catch (e) {
        console.error('TourAgent: AI Healing attempt failed', e);
      }
    }

    // Graceful Abort: Incorrect pointing is worse than not pointing.
    console.warn(`TourAgent: Failed to gracefully heal step ${step.id}. Aborting element focus.`);
    return null;
  }

  private locateById(id: string): HTMLElement | null {
    return document.querySelector(`[data-tour-id="${id}"]`) as HTMLElement;
  }
}

export const tourHealer = new TourHealer();
