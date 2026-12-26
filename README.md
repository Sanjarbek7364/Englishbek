# Englishbek 1.6.0

## Multilevel imtihon
Darajalar → Multilevel imtihon. 35 ta Listening, 35 ta Reading, 3 ta Writing va 8 ta Speaking topshirig‘i; taymer, ovoz yozib qayta eshitish va taxminiy B1/B2/C1 natijalar. Imtihon javoblari va yozuvlari qurilmada saqlanadi. Writing va Speaking baholari mustaqil mezonlar asosida belgilanadi.

- Android: `cd android && gradle assembleDebug`. Yangi native imkoniyatlar uchun 1.6.0 APK talab etiladi.
- Windows: `python3 windows/package_windows.py`. ZIP faylni chiqaring va Englishbek.html faylini Chrome yoki Edge orqali oching.
- Brauzerda imtihon: [Multilevel](https://sanjarbek7364.github.io/Englishbek/exam/index.html).


Ingliz tili uchun mustaqil, mobilga mos PWA. Deutschbek'ning yetti bosqichli dars modeli, Marra, token, olmos, chat va reyting tajribasidan foydalanadi; eski Englishbek darslari va audiosi saqlangan.

## Ishlash
GitHub Pages orqali ishga tushiring: https://sanjarbek7364.github.io/Englishbek/

Statik saytning o‘zi server talab qilmaydi. Mahalliy tekshirish: python -m http.server 8000.

- 40 ta dars: A1 24, A2 5, B1 4, B2 3, C1 2, C2 2.
- Har darsda grammatika, lug‘at, matn, 3 mashq testi va yakuniy test. Lug‘at kartochkalari va moslash mashqi bor.
- Mashq testlari +1/−1; yakuniy test +3/−1. Balans 0 dan past tushmaydi. Hisobga kirgan foydalanuvchining natijasi Supabase tomonidan tekshiriladi; faqat mehmonning natijasi mahalliy.
- 365 tayyor talaffuz (41 avvalgi MP3, 324 yangi sun’iy inglizcha MP3). Audio guruhlarga bo‘linib talab bo‘yicha yuklanadi; kurs darajasini oflayn uchun saqlash mumkin.
- Mehmon sifatida o‘qish yoki email/parol yordamida ro‘yxatdan o‘tish. Ma’lumotlar alohida Englishbek Supabase loyihasida. Reytingda faqat ism va o‘quv ko‘rsatkichlari; xabarlar va progress shaxsiy.

## Supabase
`supabase_setup.sql` mustaqil Englishbek loyihasiga bir marta qo‘llanadigan sxema va test kalitlaridir. Client faqat publishable key'dan foydalanadi. RLS va server funksiyalari foydalanuvchi balansi va rollarini nazorat qiladi.

Email tasdiqlash ishlashi uchun Supabase Authentication → URL Configuration'da Site URL va Redirect URLs:
https://sanjarbek7364.github.io/Englishbek/

Admin birinchi marta ro‘yxatdan o‘tganidan so‘ng, loyiha egasi SQL Editor’da aniq admin email manzilini qo‘yib quyidagi buyruqni bajarishi mumkin:
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'ADMIN_EMAIL';
```
Keyin admin hisobdan chiqib qayta kiradi. Admin panel foydalanuvchilarni ko‘rish, tarif belgilash va shaxsiy chatga javob berishni qo‘llaydi. Tariflar hozircha to‘lovsiz va barcha tayyor darslar ochiq; to‘lov tizimi ulanmagan.

To‘liq A1–C2 o‘quv dasturini kengaytirish uchun course.js va serverdagi test kalitlari birga yangilanishi kerak. Audio fayl guruhlari ham tegishli darslarga mos bo‘lishi kerak.
