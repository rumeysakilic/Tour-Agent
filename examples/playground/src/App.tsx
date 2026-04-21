import React, { useState, useEffect } from 'react'
import { useTour } from '@tour-agent/react'
import { scanDOM, createOpenAIAdapter } from '@tour-agent/core'
import { useTourStore } from '@tour-agent/core/dist/index.js'
import '@tour-agent/react/dist/index.css'

const aiProvider = createOpenAIAdapter({ apiKey: 'mock' });

interface TourIntent {
  id: string;
  name: string;
  prompt: string; // Karşılaştırma için orijinal niyet metni
  savedSteps?: any[];
}

export const App = () => {
  const { startTour, isActive } = useTour();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedTours, setSavedTours] = useState<TourIntent[]>([]);
  
  const [isCreating, setIsCreating] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0); // Sayfa yenilendiğinde kesin olarak en başa dön
    const loaded = localStorage.getItem('tourAgent_tourIntents');
    if (loaded && JSON.parse(loaded).length > 0) {
      setSavedTours(JSON.parse(loaded));
    }
  }, []);

  useEffect(() => {
    if (!isActive && isCreating && pendingPrompt) {
      // @ts-ignore
      const finalSteps = window.__TOUR_STORE_REF__ ? window.__TOUR_STORE_REF__.getState().steps : []; 
      
      if (finalSteps && finalSteps.length > 0) {
        const shortName = pendingPrompt.length > 25 ? pendingPrompt.substring(0, 25) + '...' : pendingPrompt;
        const playbackSteps = finalSteps.map((s: any, i: number) => ({ ...s, id: `final_${Date.now()}_${i}` }));

        const newTour: TourIntent = {
          id: `tour_${Date.now()}`,
          name: `💾 "${shortName}" (Kaydedildi)`,
          prompt: pendingPrompt.toLowerCase().trim(),
          savedSteps: playbackSteps
        };

        const updatedTours = [...savedTours, newTour];
        setSavedTours(updatedTours);
        localStorage.setItem('tourAgent_tourIntents', JSON.stringify(updatedTours));
      }
      setIsCreating(false);
      setPendingPrompt('');
    }
  }, [isActive, isCreating, pendingPrompt, savedTours]);

  const playSavedTour = (tour: TourIntent) => {
    if (tour.savedSteps && tour.savedSteps.length > 0) {
      startTour(tour.savedSteps);
    }
  };

  const handleDynamicStart = async () => {
    const cleanPrompt = prompt.toLowerCase().trim();
    if (!cleanPrompt) return;

    // YENİ: Hafıza kontrolü - Eğer bu konu daha önce kaydedilmişse direkt onu başlat
    const existingTour = savedTours.find(t => t.prompt === cleanPrompt);
    if (existingTour) {
      console.log("TourAgent: Hafızada bulundu, kayıtlı tur başlatılıyor...");
      playSavedTour(existingTour);
      setPrompt('');
      return;
    }

    setIsGenerating(true);
    const elements = scanDOM();

    // AI Motoru artık kelime analizi yaparak filtreleme yapar!
    const generatedSteps = await aiProvider.generateTour(
      { persona: 'end-user', metadata: { intent: prompt } }, 
      elements
    );

    // AI yavaşlığı / hissi efekti
    await new Promise(resolve => setTimeout(resolve, 1000));

    const tailoredSteps = generatedSteps.map((step, idx) => ({
      ...step,
      id: `dyn-${idx}`, 
      content: `[Özel Analiz]\n\n${step.content}`
    }));

    setIsCreating(true);
    setPendingPrompt(prompt);
    
    // @ts-ignore
    import('@tour-agent/core').then(core => window.__TOUR_STORE_REF__ = core.useTourStore);

    setIsGenerating(false);
    startTour(tailoredSteps);
    setPrompt('');
  };

  const clearMemory = () => {
    setSavedTours([]);
    localStorage.removeItem('tourAgent_tourIntents');
  };

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 data-tour-id="welcome-logo" data-tour-context="site-logo" style={{ color: '#8b5cf6', margin: 0, fontSize: '24px' }}>
          Zengin Veri Platformu
        </h1>
        
        <div data-tour-id="user-profile" data-tour-context="header-user-menu" style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '24px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#6366f1' }}></div>
          <span style={{ color: 'white', fontWeight: '500' }}>Rumey (Yönetici)</span>
        </div>
      </header>

      <section>
        
        <div style={{ 
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)', 
            padding: '24px', 
            borderRadius: '16px',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            marginBottom: '40px'
        }}>
          <h3 style={{ margin: '0 0 12px 0', color: '#8b5cf6' }}>💬 Zeki Tur Motoru (Yeni Versiyon)</h3>
          <p style={{ margin: '0 0 16px 0', color: '#a1a1aa' }}>
            Artık yazdıklarınıza göre sadece gerekli yerleri seçeceğim. Sayfada bir sürü yeni bileşen var!<br/> 
            Şunları deneyin: <b>"Grafikleri göster"</b>, <b>"Satın alma nasıl yapılıyor"</b>, <b>"Bana mesajları anlat"</b>
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="text" 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Örn: 'Sadece analiz grafiklerini bana göster'"
              disabled={isActive || isGenerating}
              onKeyDown={(e) => e.key === 'Enter' && handleDynamicStart()}
              style={{
                flex: 1,
                padding: '14px 16px',
                borderRadius: '8px',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: 'white',
                fontSize: '15px',
                outline: 'none'
              }}
            />
            <button 
              onClick={handleDynamicStart}
              disabled={isActive || isGenerating || !prompt.trim()}
              style={{ 
                 padding: '0 24px', 
                 cursor: (isActive || isGenerating || !prompt.trim()) ? 'not-allowed' : 'pointer', 
                 background: (isActive || isGenerating || !prompt.trim()) ? '#3f3f46' : '#8b5cf6', 
                 color: 'white',
                 border: 'none',
                 borderRadius: '8px',
                 fontWeight: 'bold',
                 transition: 'all 0.2s ease'
              }}
            >
              {isGenerating ? 'Düşünüyor...' : 'Turu Başlat'}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '40px', background: 'rgba(16, 185, 129, 0.05)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, color: '#10b981', fontSize: '15px' }}>📚 Hazır Kütüphane</h3>
            {savedTours.length > 0 && (
              <button onClick={clearMemory} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '12px' }}>Arşivi Temizle</button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {savedTours.length === 0 && <span style={{ color: '#a1a1aa', fontSize: '13px' }}>Henüz kayıtlı tur yok. Zeki motora komut verin!</span>}
            {savedTours.map((tour) => (
              <button
                key={tour.id}
                onClick={() => playSavedTour(tour)}
                disabled={isActive || isGenerating}
                style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  color: 'white',
                  padding: '10px 16px',
                  borderRadius: '24px',
                  cursor: (isActive || isGenerating) ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                  opacity: isActive || isGenerating ? 0.5 : 1
                }}
              >
                <span>▶</span> {tour.name}
              </button>
            ))}
          </div>
        </div>

        <p style={{ color: '#6b7280', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Dashboard İerikleri</p>
        
        {/* YENİ ZENGİN ARAYÜZ BİLEŞENLERİ */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
          <div data-tour-id="search-bar" data-tour-context="global-search-input" style={{ flex: 1 }}>
            <input type="text" placeholder="Gelişmiş veri arama..." disabled style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)', background: '#1a1a24', color: 'white', fontSize: '16px' }} />
          </div>
          
          <div data-tour-id="messages-panel" data-tour-context="messages-widget" style={{ flex: 1, background: 'rgba(56, 189, 248, 0.05)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(56, 189, 248, 0.2)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: '#38bdf8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>💬</div>
            <div>
              <h4 style={{ margin: 0, color: '#38bdf8' }}>Canlı Mesajlar</h4>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '13px' }}>2 Yeni Bildirim</p>
            </div>
          </div>
        </div>
        
        <div data-tour-id="chart-box" data-tour-context="analytics-chart" style={{ background: 'rgba(255,255,255,0.02)', padding: '30px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ margin: '0 0 20px 0' }}>Finansal Analiz Grafiği</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '100px', borderBottom: '1px solid #333', paddingBottom: '12px' }}>
            <div style={{ width: '40px', height: '40%', background: '#6366f1', borderRadius: '4px' }}></div>
            <div style={{ width: '40px', height: '70%', background: '#8b5cf6', borderRadius: '4px' }}></div>
            <div style={{ width: '40px', height: '100%', background: '#10b981', borderRadius: '4px' }}></div>
            <div style={{ width: '40px', height: '60%', background: '#f59e0b', borderRadius: '4px' }}></div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div data-tour-id="settings-panel" data-tour-context="advanced-configuration-panel" style={{ flex: 1, background: 'rgba(239, 68, 68, 0.05)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#f87171' }}>Sistem Ayarları</h3>
            <p style={{ margin: 0, color: '#e4e4e7', lineHeight: '1.6', fontSize: '14px' }}>Sunucu güvenliği yapılandırmaları.</p>
          </div>

          <button data-tour-id="action-button" data-tour-context="primary-checkout-action" style={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none', padding: '24px', borderRadius: '16px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}>
            Satın Al / İşlemi Onayla
          </button>
        </div>

      </section>
    </div>
  )
}
