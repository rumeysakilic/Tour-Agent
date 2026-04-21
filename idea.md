# tour-agent

*Canlı ürünün içinde koşan, kullanıcının gerçek state'inden çalışan, tasarım değiştiğinde kendini iyileştiren ve yapay zeka zekasıyla kişiselleşen ajan tabanlı ürün adaptasyon tur sistemi.*

> Bu belge IDEA standardını takip etmektedir. Hiçbir kod yazılmadan önce tour-agent'ın ne olduğunu, neden var olması gerektiğini açıklar.

---

## 1. Tez (Thesis)

Ürün adaptasyon turları; geliştirici için sıkıcı, kullanıcı için çoğunlukla faydasız, yönetim için görünmez bir yatırım olmuştur. Sebebi basittir: mevcut araçlar turu ya kırılgan bir script'e, ya ürünün kendisinden kopuk bir simülasyona mahkûm eder. Her iki model de er ya da geç kullanıcıya yalan söyler.

**tour-agent, turu ürünün içine taşır.** Geliştirici tarafından seçilen yapay zeka zekasını ve ürünün kendi bileşenlerine gömülü bağlam işaretçilerini kullanarak; mevcut turlar arasından en uygununu bulan, yoksa anında yenisini üreten, tasarım değiştiğinde kendi kendini iyileştiren ve kullanıcının o anki gerçek durumundan çalışan, her ürüne uyarlanabilen bir ajan motorudur.

---

## 2. Problem (Problem)

Ürün ekipleri kullanıcıyı ürüne alıştırmaya çalışırken dört köklü sorunla boğuşur:

- **Kırılganlık:** Elle yazılmış tur script'leri ürünle birlikte evrilmez. Tasarım değiştiğinde sessizce bozulur; geliştirici bunu aylarca fark etmez, kullanıcı ise çoktan turu kapatmıştır. Bakım yükü zamanla katlanır ve sonunda turlar terk edilir.
- **Kopukluk:** Ekran kaydına dayalı simülasyon araçları kullanıcıyı dondurulmuş bir kopyada gezdirirler. Kullanıcı kendi hesabında, kendi verisiyle, kendi adımında değildir. Ürüne yeni özellik eklenir, simülasyon bunu bilmez; kullanıcının mevcut durumu ne olursa olsun her seferinde aynı yerden başlar.
- **Kişiselleştirme Yokluğu:** Hiçbir mevcut araç kullanıcının o anki durumunu okuyarak turu o noktadan başlatamaz, o bağlama göre adımları uyarlayamaz. Her kullanıcı aynı turu görür.
- **Erişim Engeli:** Kurumsal tur araçları küçük ve orta ekipler için kurulum maliyeti, bakım yükü ve fiyatlandırma açısından fiilen erişilemezdir. Hafif araçlar ise yukarıdaki sorunları çözmez; sadece daha kolay bozulur.

Sonuçta turlar ya bozulur ya sahte hisseder; her iki durumda da kullanıcı turu kapatır.

---

## 3. Nasıl Çalışır (How It Works)

### Temel İçgörü 1 — Tur, Ürünün Sözleşmesidir

Mevcut araçlar turu ürünün dışında tutar: ayrı bir script dosyasında, ayrı bir SaaS platformunda, ayrı bir kayıt sisteminde. Bu ayrılık kaçınılmaz olarak kopukluğa yol açar.

tour-agent'ın cevabı farklıdır: tur bilgisi ürünün kendi bileşenlerine gömülür. Her bileşen kendi kimliğini ve ne işe yaradığını taşır. Bu işaretçiler ürünün versiyon kontrolünde yaşar ve kod incelemesinden geçer. Bir tasarım değiştiğinde bileşenin görünümü değişir ama taşıdığı anlam değişmez — tur bu anlama tutunur, görünüme değil. Bu, turun hedefini ürünün kendi sözleşmesine dönüştürür.

### Temel İçgörü 2 — Yapay Zeka: Geliştirici Seçer, Sistem Çalışır

tour-agent belirli bir yapay zeka modeline bağlı değildir. Geliştirici tercih ettiği modeli ve kendi proje kimlik bilgilerini yapılandırmaya girer; sistem bu seçimi taşır.

Yapay zekanın katkısı üç noktada gerçekleşir. Birincisi, kullanıcının bir isteği olduğunda sistem önce geliştirici tarafından önceden tanımlanmış turları tarar. Eşleşme varsa doğrudan oraya yönlenir — yapay zeka çağrısı yapılmaz. Eşleşme yoksa yapay zeka, ürün bileşenlerinin bağlam bilgisini okuyarak anında yeni bir tur üretir. İkincisi, bileşen işaretçileri kaybolduğunda yapay zeka mevcut arayüzden hedefi yeniden tespit eder. Üçüncüsü, tur metnini kullanıcının bağlamına, personasına ve sektörüne göre uyarlar.

Yapay zekanın ürettiği tur hiçbir zaman o anda görünür olmayan bir bileşeni hedef alamaz. Sistem, arayüz hazır olmadan adımı başlatmaz.

### Temel İçgörü 3 — CLI Aracı: Sıfır Emekle Tur İskeleti

Geliştirici projesinde bir komut çalıştırır. Bu araç kaynak dosyaları tarar, bağlam işaretçisi taşıyan tüm bileşenleri bulur, bu bilgiyi yapay zekaya göndererek kullanıma hazır bir tur tanımı üretir. Geliştirici bu çıktıyı doğrudan kullanabilir ya da şablona uyarak kendisi düzenleyebilir. Her iki yol da aynı motor tarafından çalıştırılır.

### Temel İçgörü 4 — Self-Healing: Bozulmak Yerine İyileşmek

Tasarım değiştiğinde, bileşen taşındığında ya da yeniden adlandırıldığında tur çökmez. Sistem kademeli bir iyileştirme süreci başlatır: önce doğrudan eşleşmeyi dener, bulamazsa daha önce iyileştirdiği bir karar varsa oraya bakar, hâlâ bulamazsa anlam benzerliğine dayalı yerel bir analiz yapar, bu da yetmezse yapay zekaya danışır.

Her kademede geçerli olan tek bir ilke vardır: yanlış bileşeni işaret etmek, hiçbir şey yapmamaktan daha kötüdür. Sistem emin olmadığında geri çekilir. Yıkıcı eylemlerin otomatik tetiklenmesi ayrıca engellenir.

### Temel İçgörü 5 — Kişiselleştirme: Aynı Tur, Kullanıcıya Özel Yol

Tur adımları sabit metinler taşımak zorunda değildir. Kullanıcının bir adımda yaptığı seçim sonraki adımın hem hedefini hem metnini belirler. Aynı tur tanımı, kullanıcının o anki bağlamına göre farklı bir yol izler; geliştirici bunun için ayrı tur dosyaları yazmaz.

İleri aşamada aynı tur tanımından sektöre veya personaya özelleşmiş tonlama versiyonları üretilir. İçerik değişmez; ses tonu ve örnek seçimi kişiye göre ayarlanır. Netflix'in aynı içerik için farklı görseller sunması gibi: tur aynı, deneyim farklı.

### Temel İçgörü 6 — Oturum Sürekliliği: Her Seferinde Baştan Değil

Tur her zaman en baştan başlamak zorunda değildir. Kullanıcı sayfayı yenilediğinde ya da gezinip döndüğünde sistem nerede kaldığını bilir ve oradan devam eder. Çok sayfalı turlarda her adım bir sayfa koşuluna ve arayüzün o adım için hazır olduğunu gösteren bir sinyale bağlıdır; sistem bu sinyal gelmeden adımı başlatmaz.

### Temel İçgörü 7 — Analytics: Görünmez Başarısızlıkları Gün Yüzüne Çıkarmak

Sistem ne kadar iyi olursa olsun, turların gerçekte ne yaptığı görülmedikçe iyileşme mümkün değildir. Analytics katmanı üçüncü parti bir araç değildir; motorun kendi sinyallerinden beslenen, ürün ekibinin ve ajanın okuyabileceği minimal bir kayıt katmanıdır.

Takip edilenler kasıtlı olarak sınırlıdır ve hepsi eyleme dönüştürülebilirdir: hangi adımda kullanıcılar turu terk etti, hangi adımda sistem hedefi bulamadı, hangi istekler karşılıksız kaldı, tur sonrası kullanıcı hedefe ulaşabildi mi. Karşılıksız istekler yazılmamış turların listesidir. Yüksek iyileşme oranı olan bir adım ise o noktanın kırılgan olduğunun sinyalidir.

Bu katman ekran görüntüsü almaz, arayüz içeriğini dışarı göndermez, kullanıcı girdisi kaydetmez. Verinin nereye gideceği yapılandırmayla belirlenir; varsayılan olarak hiçbir yere gitmez.

---

## 4. Ne Yapmaz (What It Does Not Do)

- **Chatbot Değildir:** Kullanıcıyla serbest konuşma yürütmez. Tek bir merkezi işi vardır: kullanıcının ürünün içinde doğru anda, doğru yerde, doğru ipucunu alması. Tüm yan özellikler bu merkeze hizmet eder; merkez kaybolursa ürün kaybolur.
- **Ayrı Bir Bilgi Tabanı Değildir:** Ürünün dışında bir dokümantasyon sistemi ya da wiki yönetmez. Tüm bilgi ürünün kendi bileşenlerine gömülü yaşar.
- **Simülasyon Değildir:** Kullanıcıyı dondurulmuş bir kopya içinde gezdirmez. Her tur kullanıcının gerçek oturumunda, gerçek durumunda koşar.
- **Sessiz Başarısızlığa İzin Vermez:** Yanlış bileşeni işaret etmek yerine geri çekilir. Görünmez hatalar analytics katmanıyla ekibe yansıtılır; geliştirici en kısa sürede haberdar edilir.

---

## 5. Neden Şimdi (Why Now)

- **Yapay Zeka Maliyetlerinin Çöküşü:** Birkaç yıl önce her tur isteği için yapay zeka çağrısı yapmak ekonomik olarak savunulamazdı. Bugün bu maliyet önemsizleşti. Zekayı doğrudan tur motoruna gömmenin önündeki ekonomik engel kalktı.
- **Ajan Araçlarının Olgunlaşması:** Anlam benzerliğine dayalı yerel analiz, bağlam tabanlı karar verme ve kendi kendini iyileştirme mekanizmaları artık tarayıcıda hafif biçimde çalıştırılabilir durumda. Bu, geliştirici yükünü gerçek anlamda minimize eden araçların inşa edilebileceği ilk dönemdir.
- **Ürünler Karmaşıklaşıyor, Kullanıcı Sabrı Azalıyor:** SaaS ürünleri her geçen gün daha fazla özellik barındırıyor. Adaptasyon katmanı artık "iyi olsa güzel olur" değil, elde tutma oranının doğrudan değişkeni. Bozulan ya da sahte hissettiren turların faturası churn olarak geri dönüyor.
- **"Süper Solo-Geliştirici" Yükselişi:** Küçük ekipler ve bireysel geliştiriciler, kurumsal tur araçlarının lisans maliyetlerini ve bakım yüklerini karşılayamıyor. Minimal kurulumla çalışan, ajan tabanlı bir motor bu boşluğu ilk kez gerçekçi biçimde kapatabilir.

---

## 6. Kim Fayda Sağlar (Who Benefits)

- **SaaS Ürün Ekipleri:** Kullanıcı aktivasyonunu ve özellik keşfini artırmak isteyen, ama tur bakımına harcayacak bant genişliği olmayan küçük ve orta ölçekli ekipler. Minimal bir işaretçi yatırımıyla sistemin geri kalanını ajana devrederler.
- **Bireysel Geliştiriciler ve Indie Hacker'lar:** Mevcut araçların kırılganlığından bıkmış, kurumsal çözümlerin ağırlığını kaldıramayan bireyler. Birkaç satır kurulumla üretim kalitesinde, kendi kendini taşıyan bir tur altyapısına kavuşurlar.
- **Ürün Yöneticileri ve Büyüme Ekipleri:** Analytics katmanı sayesinde hangi adımda kullanıcıların turu terk ettiğini, hangi isteklerin karşılıksız kaldığını somut olarak görebilen ve bu veriyi doğrudan tur revizyonuna dönüştüren ekipler.
- **Farklı Sektörlere Aynı Ürünü Sunan Platformlar:** Tek bir tur tanımından sektöre veya müşteri segmentine özel tonlama versiyonları üreterek her kullanıcıya kendi diline konuşan bir deneyim sunmak isteyen ekipler.

---

## 7. Özet (Summary)

tour-agent, ürün adaptasyon turlarını ilk kez kendi kendini taşıyabilir hale getiren bir ajan motorudur.

Geliştirici ürününün bileşenlerine bağlam işaretçileri ekler, tercih ettiği yapay zeka modelini yapılandırır ve paketi başlatır. Komut satırı aracı kaynak kodu tarayarak tur iskeletini otomatik üretir. Motor kullanıcının isteğini mevcut turlarla eşleştirir; eşleşme yoksa yapay zeka bileşenlerin bağlam bilgisini okuyarak anında yeni bir tur oluşturur. Tasarım değiştiğinde sistem kendi kendini iyileştirir; emin olmadığında geri çekilir, asla yanlış yere işaret etmez. Analytics katmanı hangi adımın kırılgan olduğunu, hangi isteğin karşılıksız kaldığını ekibe görünür kılar ve tur zamanla kendi hatalarından öğrenir.

Sonuçta tur ürünle birlikte evrilir, çünkü ürünün içindedir. Gerçek hisseder, çünkü gerçektir.

---

## Not

Bu doküman kasıtlı olarak soyuttur. Mimari detaylar, paket yapısı, arayüzün görsel dili, iyileşme mekanizmasının iç işleyişi, analytics'in veri şeması — hepsi mevcut kod tabanına, ekibin önceliklerine ve ürünün bağlamına bağlıdır.

Bu dokümanı yapay zeka ajanına ver, mevcut repo durumunu okumasını iste ve birlikte bir sonraki küçük, tur merkezli iyileştirmeyi seçin. Merkez kaybolursa ürün kaybolur; merkez korunursa ürün zamanla kendini taşır.
