# تطبيق أسعار الصرف (مجاني بالكامل)

مكوّنان: `worker/` خادم الأسعار على Cloudflare، و`www/` التطبيق الذي يُبنى منه ملف APK على GitHub.

## 1) تشغيل الخادم (مرة واحدة)
```
cd worker
npx wrangler login
npx wrangler kv namespace create RATES      # انسخ الـ id إلى wrangler.toml
npx wrangler secret put ADMIN_TOKEN         # اختر رمزاً سرياً طويلاً
npx wrangler deploy                         # سيعطيك رابطاً مثل https://exchange-rates-api.xxx.workers.dev
```

## 2) بناء ملف APK
1. ارفع المشروع كله إلى مستودع GitHub.
2. من Settings ← Secrets and variables ← Actions ← Variables أضف متغيراً `API_URL` قيمته رابط الخادم (بدون / في النهاية).
3. من تبويب Actions شغّل Build APK. بعد دقائق نزّل `app-apk` من نتائج التشغيل وثبّت الملف على الهاتف.

## 3) لوحة التحكم
اضغط 5 مرات على النص أسفل الشاشة فيظهر زر ⚙. أدخل الرمز السري وأسعارك واحفظ.

## 4) الربط مع نظام الاتحاد
أي نظام يستطيع إرسال طلب HTTP يحدّث الأسعار هكذا:
```
curl -X POST https://YOUR-WORKER/api/rates \
  -H "Authorization: Bearer ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"date":"2026-12-13","p":{"ut":{"b":42.1,"s":42.4},"us":{"b":120,"s":121},"ts":{"b":2.85,"s":2.9}}}'
```
`ut` دولار/تركي، `us` دولار/سوري (جديدة)، `ts` تركي/سوري. `b` شراء و`s` بيع.

## ملاحظات
- الحدود المجانية في Cloudflare KV: 1000 كتابة و100 ألف قراءة يومياً.
- ملف APK هنا للتثبيت المباشر. النشر في Google Play له رسم تسجيل لمرة واحدة.
