import React, { useEffect, useState, useLayoutEffect } from 'react';
import { useTour } from './useTour';
import { tourHealer, useTourStore } from '@tour-agent/core';
import './styles.css';

export const TourOverlay: React.FC = () => {
  const { isActive, steps, currentStepIndex, stopTour, nextStep, prevStep } = useTour();
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [isHealing, setIsHealing] = useState(false);

  const step = steps[currentStepIndex];

  useEffect(() => {
    let active = true;

    const updateRect = async () => {
      if (!step) return;
      
      // We rely on async AI healing if lost
      setIsHealing(true);
      const el = await tourHealer.locateTarget(step);
      
      if (!active) return; // Prevent state update if unmounted during async call
      
      setIsHealing(false);

      if (el) {
        const rect = el.getBoundingClientRect();
        setTargetRect(rect);
        // smoothly scroll
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // AI failed to heal or couldn't find the element. Wait and maybe retry, or show fallback.
        setTargetRect(null);
      }
    };

    if (isActive) {
      updateRect();
      // Only attach resize/scroll when NOT actively healing via LLM
      const attachListeners = () => {
        window.addEventListener('resize', updateRect);
        window.addEventListener('scroll', updateRect);
      };
      attachListeners();
      
      return () => {
        active = false;
        window.removeEventListener('resize', updateRect);
        window.removeEventListener('scroll', updateRect);
      };
    }
  }, [isActive, step]);

  if (!isActive || !step) return null;

  const getPosition = () => {
    if (!targetRect) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    
    // Position tooltip below the element
    let top = targetRect.bottom + 16;
    let left = targetRect.left;

    // Boundary fixes
    if (top + 200 > window.innerHeight) top = targetRect.top - 200 - 16;
    if (left + 340 > window.innerWidth) left = window.innerWidth - 360;

    return { top: `${top}px`, left: `${left}px` };
  };

  return (
    <>
      <svg className="tour-agent-overlay">
        <defs>
          <mask id="tour-mask">
            <rect width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left - 8}
                y={targetRect.top - 8}
                width={targetRect.width + 16}
                height={targetRect.height + 16}
                rx="8"
                fill="black"
                className="tour-agent-mask-rect"
              />
            )}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.5)" mask="url(#tour-mask)" />
      </svg>
      {targetRect && (
        <div 
          style={{
            position: 'fixed',
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
            boxShadow: '0 0 0 2px #6366f1, 0 0 20px rgba(99, 102, 241, 0.4)',
            borderRadius: '8px',
            pointerEvents: 'none',
            zIndex: 99997,
            transition: 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
          }}
        />
      )}
      <div className="tour-agent-tooltip" style={{ ...getPosition() }}>
        {isHealing && (
          <div className="tour-agent-healing-indicator" style={{ color: '#8b5cf6', fontSize: '12px', marginBottom: '8px' }}>
            ✨ Yapay zeka hedefi onarıyor...
          </div>
        )}
        <div className="tour-agent-content">{step.content}</div>
        <div className="tour-agent-footer">
          <div className="tour-agent-progress">
            {currentStepIndex + 1} / {steps.length}
          </div>
          <div className="tour-agent-actions">
            {currentStepIndex > 0 && <button className="tour-agent-btn" onClick={prevStep}>Geri</button>}
            
            {/* Eğer yeni yaratım aşamasındaysak 'Atla/Geç' seçeneğini son kullanıcıdan saklar, yöneticiye gösterir */}
            {steps[currentStepIndex]?.id.startsWith('dyn-') && currentStepIndex < steps.length - 1 && (
              <button className="tour-agent-btn" onClick={() => useTourStore.skipStep()} title="Bu adımı sil ve atla" style={{ opacity: 0.8 }}>Bu Adımı Atla</button>
            )}

            {currentStepIndex < steps.length - 1 ? (
              <button className="tour-agent-btn tour-agent-btn-primary" onClick={nextStep} disabled={isHealing}>İleri</button>
            ) : (
              <button className="tour-agent-btn tour-agent-btn-primary" onClick={stopTour} disabled={isHealing}>Turu Bitir</button>
            )}
            
            <button className="tour-agent-btn" style={{ marginLeft: '12px', color: '#f87171' }} onClick={stopTour}>Turu Kapat</button>
          </div>
        </div>
      </div>
    </>
  );
};
