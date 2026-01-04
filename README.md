# 📦 CargoTracker - Universal Tracking System

Modern, full-stack kargo takip uygulaması. Tüm kargolarınızı tek bir platformda takip edin!

## 🎯 Özellikler

✅ Kullanıcı kaydı ve giriş (JWT)
✅ Çoklu kargo firması desteği (USPS, FedEx, UPS, DHL)
✅ Gerçek zamanlı takip (AfterShip API)
✅ Responsive tasarım (TailwindCSS)
✅ Tracking geçmişi
✅ Kargo yönetimi (Ekle, Sil, Güncelle)

## 🛠️ Teknolojiler

**Backend:** Node.js, Express, PostgreSQL, JWT
**Frontend:** React, TailwindCSS, Axios
**API:** AfterShip (Ücretsiz 100 kargo/ay)

## 📋 Gereksinimler

- Node.js v18+
- PostgreSQL v14+
- AfterShip API Key (ücretsiz)

## 🚀 Kurulum

**Detaylı kurulum için:** `KURULUM_REHBERI.md` dosyasını okuyun!

### Hızlı Başlangıç

```bash
# 1. Database oluştur
createdb cargotracker
psql cargotracker < database/schema.sql

# 2. Backend kur
cd backend
npm install
cp .env.example .env
# .env dosyasını düzenle (DATABASE_URL, AFTERSHIP_API_KEY)
npm run dev

# 3. Frontend kur (yeni terminal)
cd frontend
npm install
npm start
```

## 📖 Kullanım

1. `http://localhost:3000` adresini aç
2. Kayıt ol veya giriş yap
3. "+ Add Shipment" ile kargo ekle
4. Test tracking numarası: `9400128206447638505678` (USPS)
5. Detayları görüntüle ve takip et!

## 🔑 AfterShip API Key Alma

1. https://www.aftership.com adresine kayıt ol (ücretsiz)
2. Settings → API & Webhook → API Key
3. Kopyala ve `.env` dosyasına ekle

## 📸 Screenshots

[Ekran görüntüleri buraya gelecek]

## 🤝 Katkıda Bulunma

Pull request'ler kabul edilmektedir!

## 📄 Lisans

MIT License

## 📞 İletişim

Sorularınız için issue açın veya email gönderin.

---

**Made with ❤️ for Software Engineering Course**
