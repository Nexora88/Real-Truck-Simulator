# Real Truck Simulator (RTS)

Mobil ve masaüstü tarayıcılar için Three.js tabanlı 3D tır sürüş oyunu.


## Grafik ve varlık kaynakları

Grafik materyalleri ve lisans kayıtları için [ASSET_CREDITS.md](./ASSET_CREDITS.md) dosyasına bakın. Mevcut yüzey dokuları oyun içinde prosedürel üretilir; üçüncü taraf GLB modellerinin tamamı henüz oyuna eklenmiş değildir.

## Özellikler
- Avrupa tipi çekici ve bağlı dorse
- Kokpit, takip ve yan takip kamera modları
- Dokunmatik gaz, fren ve direksiyon kontrolleri
- Korna sesi ve selektör efekti
- Yolda ilerleyen trafik araçları
- Teslimat rotası, görev ödülü ve oyun içi para
- Yakıt tüketimi ve yakıt istasyonu mekaniği
- Sunucu veya hesap gerektirmeyen tek oyunculu oyun

## GitHub Pages
Repository → Settings → Pages → Build and deployment bölümünde Deploy from a branch seç. Branch: main, folder: /(root) ve Save. Yayın adresi: https://nexora88.github.io/Real-Truck-Simulator/

Bu prototip Three.js r170 modülünü jsDelivr CDN üzerinden yükler; ilk açılışta internet gerekir. Tam çevrimdışı sürüm için Three.js dosyası sonraki adımda vendor klasörüne alınabilir.

## Kontroller
- PC: W / ↑ gaz, S / ↓ fren, A-D / ← → direksiyon
- C: kamera, H: korna, F: selektör
- Mobil: ekrandaki gaz, fren, sağ-sol ve işlev düğmeleri

## Geliştirme notu
Bu, geliştirilmeye devam eden oynanabilir bir prototiptir. Son güncellemede PBR benzeri boya/cam/metal materyalleri, prosedürel asfalt-çim dokuları, daha yüksek çözünürlüklü gölge haritası ve çekici/dorse detayları eklendi. Gerçekçi araç fiziği, gelişmiş trafik AI, kayıt sistemi, hasar, görev seçimi ve lisanslı ayrıntılı 3D modeller sonraki sürümlerde geliştirilecektir.
