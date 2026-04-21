import React from 'react';
import { createRoot } from 'react-dom/client';
import { TourProvider } from './TourProvider';
import { TourOverlay } from './TourOverlay';
import { useTourStore, scanDOM, createOpenAIAdapter } from '@tour-agent/core';

/**
 * TourAgent Gelişmiş Akıllı Widget Sınıfı
 * Her türlü web uygulamasına (React, Vue, Vanilla JS) saniyeler içinde zeka katar.
 */
export class TourAgentWidget {
  private static isInitialized = false;
  private static aiProvider: any = null;

  /**
   * Widget'ı başlatır ve Yapay Zeka ayarlarını yapar.
   */
  static init(config: { apiKey?: string } = {}) {
    if (typeof window === 'undefined' || this.isInitialized) return;

    // 1. Yapay Zeka Adaptörünü Hazırla
    this.aiProvider = createOpenAIAdapter({ apiKey: config.apiKey || 'mock' });

    // 2. UI Konteynırını Oluştur
    const container = document.createElement('div');
    container.id = 'tour-agent-intelligent-widget';
    container.style.position = 'fixed';
    container.style.zIndex = '999999';
    document.body.appendChild(container);

    const root = createRoot(container);
    root.render(
      <TourProvider>
        <TourOverlay />
      </TourProvider>
    );

    this.isInitialized = true;
    console.log("🚀 TourAgent: Akıllı Widget başarıyla yüklendi.");
  }

  /**
   * AKILLI METHOD: Kullanıcıdan gelen doğal dil isteğini (prompt) anlar.
   * Hafızada varsa saniyesinde başlatır, yoksa AI ile o an üretir.
   */
  static async ask(prompt: string) {
    if (!this.isInitialized) this.init();
    
    const cleanPrompt = prompt.toLowerCase().trim();
    
    // 1. HAFIZA KONTROLÜ (LocalStorage - Kayıtlı Rotalar)
    const saved = localStorage.getItem('tourAgent_memory');
    const memory = saved ? JSON.parse(saved) : {};
    
    if (memory[cleanPrompt]) {
      console.log("🧠 TourAgent: Hafızadan getiriliyor...");
      useTourStore.startTour(memory[cleanPrompt]);
      return;
    }

    // 2. HAFIZADA YOKSA: Canlı Üretim (AI Scan)
    console.log("✨ TourAgent: Hafızada yok, AI ile rota çiziliyor...");
    const elements = scanDOM();
    const steps = await this.aiProvider.generateTour({ metadata: { intent: cleanPrompt } }, elements);
    
    // 3. Otomatik etiketle (Budama/Skip mekanizması için)
    const taggedSteps = steps.map((s: any, i: number) => ({ ...s, id: `dyn-${i}` }));

    // 4. Turu Başlat
    useTourStore.startTour(taggedSteps);

    // 5. HAFIZAYA KAYDET (Gelecek sefer saniyesinde gelmesi için)
    memory[cleanPrompt] = taggedSteps;
    localStorage.setItem('tourAgent_memory', JSON.stringify(memory));
  }

  /**
   * Standart Manuel Başlatma (Liste üzerinden)
   */
  static startTour(steps: any[]) {
    if (!this.isInitialized) this.init();
    useTourStore.startTour(steps);
  }

  static stopTour() {
    useTourStore.stopTour();
  }
}

// Global Erişim İçin
if (typeof window !== 'undefined') {
  (window as any).TourAgent = TourAgentWidget;
}
