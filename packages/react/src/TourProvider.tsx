import React, { ReactNode } from 'react';
import { TourOverlay } from './TourOverlay';

interface TourProviderProps {
  children: ReactNode;
}

export const TourProvider: React.FC<TourProviderProps> = ({ children }) => {
  return (
    <>
      {children}
      <TourOverlay />
    </>
  );
};
