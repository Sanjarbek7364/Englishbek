# Englishbek

Ingliz tilini o‘zbekcha izohlar bilan o‘rgatuvchi veb-ilova. Deutschbek’dagi dars, lug‘at, talaffuz, test, Marra va token qoidalari ingliz tili uchun moslandi.

## Ishga tushirish

Python 3.10 yoki yangiroq versiya kerak. Qo‘shimcha paket o‘rnatish shart emas.

```sh
python3 server.py
```

Brauzerda http://127.0.0.1:3000/ manzilini oching. Serverning `--host`, `--port` va `--database` parametrlarini o‘zgartirish mumkin.

## Kurs

- Beginner — 40 ta dars rejalashtirilgan. Hozir 4 ta dars tayyor.
- Elementary — 50 ta dars rejalashtirilgan.
- Pre-Intermediate — 60 ta dars rejalashtirilgan.
- Intermediate — 70 ta dars rejalashtirilgan.

Birinchi darslar: **To be**, **Introducing yourself**, **Present Simple**, **Daily routine**. Har darsda o‘zbekcha tushuntirish, inglizcha misollar yoki suhbat, tarjima, talaffuz, lug‘at, mustaqil mashq va 5 savolli test bor. Grammatika uchun Raymond Murphy’ning *English Grammar in Use* kitobi mavzu manbasi sifatida olindi. Izohlar, misollar va mashqlar shu ilova uchun yozilgan.

Kamida 4 ta to‘g‘ri javob darsni yakunlaydi. Eng yaxshi natijada olingan har bir yangi to‘g‘ri javob 2 token beradi. Bozorda 10 token 1 olmosga almashtiriladi. Dars ochiq va faol bo‘lgan vaqt hisoblanadi. Bir kun Marra uchun hisoblanishi uchun 5 daqiqa yig‘ilishi kerak.

## Chat va tariflar

O‘quvchi chatdan xabar yuboradi. Xabarlar serverdagi SQLite bazasida saqlanadi. Brauzer suhbatni alohida cookie orqali ochadi. Admin shaxsiy kalitini **ENGLISHBEK_ADMIN_KEY** muhit o‘zgaruvchisiga qo‘yib, serverni ishga tushiradi. Admin sahifasi `/admin.html` manzilida. Admin kalitni o‘sha sahifada kiritib, suhbatlarni ko‘rishi va javob yuborishi mumkin. Kalitni manba kodida yoki Git tarixida saqlamang.

Pro va Plus tugmalari chatda tayyor so‘rov ochadi. Tarif imtiyozlari va haqiqiy to‘lovlar keyingi bosqich uchun qolgan. Profil, dars natijasi, Marra, tokenlar, olmos va qo‘ng‘iroqning o‘qilgan holati joriy brauzerda saqlanadi. SQLite kerak bo‘lganidan, to‘liq chat uchun Python server ishlashi kerak. GitHub Pages faqat statik fayllarni joylaydi.

## Fayllar

- `public/index.html`, `public/app.js`, `public/style.css` — ilova va dizayn.
- `public/lessons.js`, `public/audio/` — kurs dasturi, to‘rtta dars va Flite orqali tayyorlangan inglizcha talaffuz.
- `public/admin.html`, `public/admin.js`, `server.py` — admin chati va SQLite API.
