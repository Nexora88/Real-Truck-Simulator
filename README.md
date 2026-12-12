# Real Truck Simulator (RTS)

Mobil ve masaüstü tarayıcılar için Three.js tabanlı 3D tır sürüş oyunu.


## Grafik ve varlık kaynakları

Grafik materyalleri ve lisans kayıtları için [ASSET_CREDITS.md](./ASSET_CREDITS.md) dosyasına bakın. Ana çekici+dorse modeli CC0 lisanslı GLB olarak GitHub Pages derlemesinde indirilir, doğrulanır ve `assets/semi-truck.glb` yolundan oyuna yüklenir. Yol ve çevre ayrıntılarının bir bölümü RTS tarafından prosedürel üretilir.

## Özellikler
- Avrupa tipi çekici ve bağlı dorse
- Kokpit HUD katmanı, takip ve yan takip kamera modları
- CC0 lisanslı gerçek GLB çekici+dorse varlığı (Pages derlemesinde indirilip SHA-256 ile doğrulanır)
- Yol kenarı depo/bina kümeleri ve aydınlatma direkleri
- Dokunmatik gaz, fren ve direksiyon kontrolleri
- Korna sesi ve selektör efekti
- Yolda ilerleyen trafik araçları
- Teslimat rotası, görev ödülü ve oyun içi para
- Yakıt tüketimi ve yakıt istasyonu mekaniği
- Sunucu veya hesap gerektirmeyen tek oyunculu oyun

## GitHub Pages
Repository → Settings → Pages → Build and deployment bölümünde Deploy from a branch seç. Branch: main, folder: /(root) ve Save. Yayın adresi: https://nexora88.github.io/Real-Truck-Simulator/

Three.js r170 modülleri jsDelivr CDN üzerinden yüklenir; ilk açılışta internet gerekir. Ana tır modeli dağıtım derlemesinde `assets/semi-truck.glb` olarak paketlenir. Masaüstü ve Android cihaz testleri tamamlanmadan sürüm üretim kalitesinde kabul edilmez.

## Kontroller
- PC: W / ↑ gaz, S / ↓ fren, A-D / ← → direksiyon
- C: kamera, H: korna, F: selektör
- Mobil: ekrandaki gaz, fren, sağ-sol ve işlev düğmeleri

## Geliştirme notu
Bu, geliştirilmeye devam eden oynanabilir bir prototiptir. Son güncellemede PBR benzeri boya/cam/metal materyalleri, prosedürel asfalt-çim dokuları, daha yüksek çözünürlüklü gölge haritası ve çekici/dorse detayları eklendi. Gerçekçi araç fiziği, gelişmiş trafik AI, kayıt sistemi, hasar, görev seçimi ve lisanslı ayrıntılı 3D modeller sonraki sürümlerde geliştirilecektir.


## Türkiye harita verisi

Oynanabilir ilk bölge İstanbul–Kocaeli–Sakarya–Düzce–Bolu–Ankara koridorudur. Yol geometrileri dağıtım sırasında OpenStreetMap Overpass API üzerinden `scripts/build_turkey_map.py` ile alınır ve `assets/turkey-roads.json` dosyasına dönüştürülür. OSM yol ağı `src/turkey-map.js` ile Three.js sahnesine aktarılır. Veri lisansı ODbL-1.0; ekranda ve dağıtım kredilerinde © OpenStreetMap contributors atfı gösterilir. Harita kapsamı tüm Türkiye değildir; ilk bölgesel kesittir.

## Kokpit

Kokpit görünümünde gösterge paneli, direksiyon, vites kolu, havalandırma, cam çerçevesi ve yan aynalar Three.js 3D geometrileriyle oluşturulur (`src/cockpit-3d.js`). Bu iç mekân henüz lisanslı, fotogerçekçi bir üretici kabin modeli değildir; fiziksel modelleme ve araçla hizalama çalışması devam etmektedir.
