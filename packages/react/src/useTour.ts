import { useState, useEffect } from 'react';
import { useTourStore, TourState } from '@tour-agent/core';

export function useTour() {
  const [state, setState] = useState<TourState>(useTourStore.getState());

  useEffect(() => {
    const unsubscribe = useTourStore.subscribe(setState);
    return () => unsubscribe();
  }, []);

  return {
    ...state,
    startTour: useTourStore.startTour.bind(useTourStore),
    stopTour: useTourStore.stopTour.bind(useTourStore),
    nextStep: useTourStore.nextStep.bind(useTourStore),
    prevStep: useTourStore.prevStep.bind(useTourStore),
    getCurrentStep: useTourStore.getCurrentStep.bind(useTourStore)
  };
}
