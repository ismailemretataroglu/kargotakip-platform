# Kargo Takip

Kargo firmaları için gönderi takip ve bildirim otomasyonu. Müşteri takip numarasıyla gönderisinin nerede olduğunu görür. İşletme panelinden gönderi oluşturulur ve durumu güncellenir. Her durum değişikliğinde alıcıya otomatik SMS ve e-posta kuyruğa girer, 24 saat hareketsiz kalan gönderiler kendiliğinden "gecikmede" olarak işaretlenir.

![Müşteri takip sayfası](docs/track.png)

## Öne çıkanlar

- **Durum makinesi:** Gönderi yalnızca izin verilen sırayla ilerler (kabul → yolda → şube → dağıtım → teslim). Kurallar domain modelinde (`Shipment.changeStatus`) korunur, geçersiz geçiş `409 Conflict` döner.
- **Olay tabanlı bildirimler:** Durum değişikliği bir uygulama olayı yayınlar. Dinleyici, işlem (transaction) başarıyla kaydedildikten sonra bildirimi kuyruğa yazar (`@TransactionalEventListener`). Zamanlanmış bir görev kuyruğu işler, hata olursa 3 kez dener.
- **Gecikme tespiti:** Her 15 dakikada çalışan görev, belirlenen süre (varsayılan 24 saat) boyunca hareket görmeyen gönderileri işaretler ve alıcıya bilgi verir.
- **Güvenlik:** Stateless JWT (HS256), BCrypt ile saklanan şifreler, ADMIN / OPERATOR rolleri. Müşteri sayfası herkese açık ama alıcının telefonu ve e-postası API yanıtlarında hiç yer almaz.
- **Test:** Birim testleri ve Testcontainers ile gerçek PostgreSQL üstünde çalışan API testleri (yetki, doğrulama, gizlilik kuralları dahil).
- **Altyapı:** Flyway ile sürümlenen veritabanı şeması, Swagger/OpenAPI dokümanı, Docker Compose ile tek komutla çalışan sistem, GitHub Actions ile her push'ta test.

## Ekranlar

| İşletme paneli | Gönderi detayı ve durum güncelleme |
|---|---|
| ![Panel](docs/panel.png) | ![Detay](docs/detail.png) |

<img src="docs/mobile.png" alt="Mobil görünüm" width="260">

## Mimari

```mermaid
flowchart LR
    M[Müşteri] -->|takip no| W[React web]
    O[Operatör / Yönetici] -->|JWT| W
    W -->|/api| A[Spring Boot API]
    A --> DB[(PostgreSQL)]
    A -- ShipmentStatusChangedEvent --> L[Bildirim dinleyicisi]
    L --> Q[(Bildirim kuyruğu)]
    S1[[Bildirim gönderici<br/>her 10 sn]] --> Q
    S1 --> SMS[SMS / E-posta]
    S2[[Gecikme kontrolü<br/>her 15 dk]] --> DB
```

## Teknolojiler

| Katman | Kullanılan |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA, Spring Security (OAuth2 Resource Server, JWT), Bean Validation |
| Veritabanı | PostgreSQL 16, Flyway |
| Web | React 19, TypeScript, React Router, Vite |
| Test | JUnit 5, AssertJ, MockMvc, Testcontainers |
| Altyapı | Docker, Docker Compose, nginx, GitHub Actions, springdoc-openapi |

## Çalıştırma

### Tek komutla (Docker)

```bash
docker compose --profile full up --build
```

- Web: http://localhost:3000 (takip sayfası), http://localhost:3000/panel (işletme paneli)
- API dokümanı: http://localhost:8080/swagger-ui.html
- Demo hesabı: `admin` / `admin123`. İlk açılışta 7 örnek gönderi eklenir.

Gerçek bir ortamda `.env.example` dosyasını `.env` olarak kopyalayıp `JWT_SECRET` ve `ADMIN_PASSWORD` değerlerini değiştirin.

### Geliştirme modu

```bash
docker compose up -d            # sadece PostgreSQL (localhost:5433)
./mvnw spring-boot:run          # API (localhost:8080)

cd web
npm install
npm run dev                     # web (localhost:5173), /api istekleri 8080'e yönlenir
```

### Testler

```bash
./mvnw test        # Docker açık olmalı (Testcontainers)
```

## API

| Metot | Adres | Yetki | Açıklama |
|---|---|---|---|
| POST | `/api/auth/login` | Herkes | Giriş, JWT döner |
| GET | `/api/auth/me` | Giriş yapmış | Oturumdaki kullanıcı |
| GET | `/api/shipments/{takipNo}` | Herkes | Gönderi takibi (kişisel bilgiler gizli) |
| GET | `/api/shipments?delayed=true` | Giriş yapmış | Gönderi listesi, isteğe bağlı sadece gecikenler |
| POST | `/api/shipments` | Giriş yapmış | Gönderi oluştur |
| PATCH | `/api/shipments/{takipNo}/status` | Giriş yapmış | Durum güncelle |
| GET | `/api/notifications?trackingNumber=` | Giriş yapmış | Bildirim geçmişi |
| GET / POST | `/api/users` | ADMIN | Çalışan hesapları |

Hatalar RFC 9457 `ProblemDetail` biçiminde döner. Doğrulama hatalarında alan bazlı `errors` nesnesi bulunur.

## Proje yapısı

```
src/main/java/com/emre/kargotakip
├── shipment/       Gönderi modeli, durum makinesi, servis, API, gecikme görevi
├── notification/   Bildirim kuyruğu, mesaj şablonları, gönderici görev
├── user/           Çalışan hesapları ve roller
├── security/       JWT üretimi/doğrulama, güvenlik kuralları, giriş
└── common/         Hata yönetimi, OpenAPI ayarları
src/main/resources/db/migration   Flyway şema dosyaları
web/src
├── pages/          Takip sayfası, giriş, panel sayfaları
├── components/     Güzergah şeridi, hareket geçmişi, durum etiketi
├── api/            Tip tanımları ve API istemcisi
└── auth/           Oturum yönetimi (React Context)
```

## Notlar

SMS ve e-posta gönderimi şu an loglama yapan sahte göndericilerle çalışır (`LogSmsSender`, `LogEmailSender`). Gerçek bir sağlayıcı eklemek için `NotificationSender` arayüzünü uygulayan yeni bir sınıf yazmak yeterli.
