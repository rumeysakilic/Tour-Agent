import { AIProvider, TourStep, ElementContext, TourContext } from './types';

export const createOpenAIAdapter = (config: { apiKey: string }): AIProvider => {
  return {
    async generateTour(context: TourContext, availableElements: ElementContext[]): Promise<TourStep[]> {
      const intent = (context.metadata?.intent as string || '').toLowerCase();
      
      // MOCK AI ENGINE: Gelen "prompt" metnindeki kelimeleri analiz edip sadece ilgili bileşenleri seçer.
      let filteredElements = availableElements;

      if (intent.includes('satın') || intent.includes('ödeme') || intent.includes('onay')) {
        // Satın alma bir süreçtir: Ararsın, Analiz edersin ve Alırsın.
        filteredElements = availableElements.filter(e => 
          e.tourId.includes('search') || 
          e.tourId.includes('chart') || 
          e.tourId.includes('action-')
        );
      } else if (intent.includes('arama') || intent.includes('bul')) {
        filteredElements = availableElements.filter(e => e.tourId.includes('search'));
      } else if (intent.includes('profil') || intent.includes('hesap') || intent.includes('kullanıcı')) {
        filteredElements = availableElements.filter(e => e.tourId.includes('profile') || e.tourId.includes('welcome'));
      } else if (intent.includes('ayar') || intent.includes('teknik') || intent.includes('yapılandırma') || intent.includes('panel')) {
        filteredElements = availableElements.filter(e => e.tourId.includes('settings'));
      } else if (intent.includes('analiz') || intent.includes('grafik') || intent.includes('veri') || intent.includes('istatistik')) {
        filteredElements = availableElements.filter(e => e.tourId.includes('chart') || e.tourId.includes('box'));
      } else if (intent.includes('iletişim') || intent.includes('mesaj') || intent.includes('destek')) {
        filteredElements = availableElements.filter(e => e.tourId.includes('message'));
      }

      if (filteredElements.length === 0) {
        filteredElements = availableElements.slice(0, 4); 
      }

      return filteredElements.map((el, idx) => {
        let text = `${el.tagName} özelliğini buradan kullanabilirsiniz.`;
        if (el.tourId.includes('search')) text = 'Milyonlarca veri içinde saniyeler içinde arama yapmanızı sağlayan global arama çubuğu.';
        if (el.tourId.includes('profile')) text = 'Şifre değiştirme, faturalar ve kişisel hesap yöntemlerini buradan yaparsınız.';
        if (el.tourId.includes('settings')) text = 'Kritik veritabanı ayarlarının olduğu tehlikeli bölgedir. Sadece yetkili adminler müdahale etmelidir.';
        if (el.tourId.includes('action')) text = 'Artık her şey hazırsa, işlemi tamamlayıp doğrudan ödemeye/onaya geçmek için bu butonu kullanacaksınız.';
        if (el.tourId.includes('chart')) text = 'Haftalık ve aylık gelir gider durumunuzu raporlayan finansal analiz grafiğiniz.';
        if (el.tourId.includes('message')) text = 'Takım arkadaşlarınızla veya doğrudan teknik destekle konuşabileceğiniz canlı mesajlaşma panaklı.';

        return {
          id: `auto-step-${idx}`,
          targetId: el.tourId,
          content: text,
        };
      });
    },

    async healStep(brokenStep: TourStep, currentDOMState: ElementContext[]) {
      return { found: false };
    }
  };
};
