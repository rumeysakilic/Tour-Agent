import { ElementContext } from './types';

// Scans the DOM for elements with data-tour-id or data-tour-context
export function scanDOM(): ElementContext[] {
  if (typeof window === 'undefined') return [];
  
  const elements = document.querySelectorAll('[data-tour-id], [data-tour-context]');
  const contexts: ElementContext[] = [];

  elements.forEach((el) => {
    const tourId = el.getAttribute('data-tour-id');
    if (!tourId) return; // For now require ID

    const tourContext = el.getAttribute('data-tour-context');
    
    contexts.push({
      tourId,
      tourContext,
      tagName: el.tagName.toLowerCase()
    });
  });

  return contexts;
}

export function findElementByTourId(tourId: string): HTMLElement | null {
  if (typeof window === 'undefined') return null;
  return document.querySelector(`[data-tour-id="${tourId}"]`) as HTMLElement;
}
