# دليل استكشاف الأخطاء - صفحة المفضلة

## المشكلة الحالية
خطأ HTTP 500 عند محاولة تحميل الأطباء أو الوصول لصفحة المفضلة.

## خطوات التشخيص

### 1. فحص الخادم (Backend)

#### أ. تشغيل الخادم
```bash
cd crpton-landing-api/crptonAPI
dotnet run
```

#### ب. فحص السجلات
راقب console الخادم للبحث عن أخطاء مثل:
- خطأ في قاعدة البيانات
- خطأ في العلاقات (Relationships)
- خطأ في المصادقة (Authentication)

#### ج. اختبار API مباشرة
استخدم ملف `test-favorites-api.html` لاختبار API:
1. افتح الملف في المتصفح
2. تأكد من وجود token في localStorage
3. اختبر كل endpoint على حدة

### 2. فحص قاعدة البيانات

#### أ. التحقق من وجود جدول Favorites
```sql
SELECT * FROM favorites LIMIT 5;
```

#### ب. التحقق من العلاقات
```sql
-- فحص العلاقة بين Favorites و Users
SELECT f.*, u.name as doctor_name 
FROM favorites f 
JOIN users u ON f.doctorId = u.id 
LIMIT 5;
```

#### ج. التحقق من البيانات
```sql
-- فحص المستخدمين الأطباء
SELECT * FROM users WHERE "roleUser" = 1 LIMIT 5;
```

### 3. فحص الواجهة الأمامية (Frontend)

#### أ. فحص Console المتصفح
افتح Developer Tools (F12) وانتقل إلى Console لرؤية الأخطاء.

#### ب. فحص Network Tab
راقب طلبات API في Network tab لرؤية:
- حالة الطلب (Status)
- البيانات المرسلة والمستلمة
- رسائل الخطأ

#### ج. فحص localStorage
```javascript
// في console المتصفح
console.log('Token:', localStorage.getItem('token'));
console.log('User:', localStorage.getItem('user'));
```

## الحلول المحتملة

### 1. مشكلة المصادقة
**الأعراض**: خطأ 401 Unauthorized
**الحل**:
- تأكد من تسجيل الدخول
- تحقق من صحة التوكن
- أعد تسجيل الدخول

### 2. مشكلة قاعدة البيانات
**الأعراض**: خطأ 500 مع رسالة قاعدة البيانات
**الحل**:
```bash
# إنشاء migration جديد
dotnet ef migrations add FixFavoriteRelations

# تطبيق التحديثات
dotnet ef database update
```

### 3. مشكلة العلاقات
**الأعراض**: خطأ في Include أو Join
**الحل**:
- تحقق من صحة العلاقات في CrptonLandingContext
- تأكد من وجود البيانات المرتبطة

### 4. مشكلة البيانات الفارغة
**الأعراض**: خطأ عند محاولة الوصول لحقل null
**الحل**:
- أضف قيم افتراضية في الـ controller
- تحقق من وجود البيانات المطلوبة

## اختبار شامل

### 1. اختبار API مباشرة
```bash
# اختبار جلب المفضلة
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:5273/api/Favorite/GetUserFavorites

# اختبار إضافة للمفضلة
curl -X POST \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"doctorId":"DOCTOR_ID"}' \
     http://localhost:5273/api/Favorite/AddToFavorites
```

### 2. اختبار الواجهة الأمامية
1. افتح التطبيق
2. سجل دخول
3. انتقل لصفحة الأطباء
4. جرب إضافة طبيب للمفضلة
5. انتقل لصفحة المفضلة

### 3. اختبار قاعدة البيانات
```sql
-- إضافة بيانات اختبار
INSERT INTO favorites (id, "patientId", "doctorId", "createdAt")
VALUES (gen_random_uuid(), 'PATIENT_ID', 'DOCTOR_ID', NOW());

-- فحص البيانات
SELECT * FROM favorites;
```

## رسائل الخطأ الشائعة

### 1. "User not authenticated"
**السبب**: عدم وجود token أو token غير صالح
**الحل**: أعد تسجيل الدخول

### 2. "Doctor not found"
**السبب**: معرف الطبيب غير موجود في قاعدة البيانات
**الحل**: تحقق من وجود الأطباء في قاعدة البيانات

### 3. "Internal server error"
**السبب**: خطأ في الخادم
**الحل**: راجع سجلات الخادم للحصول على التفاصيل

### 4. "HTTP error! status: 500"
**السبب**: خطأ عام في الخادم
**الحل**: 
- تحقق من تشغيل الخادم
- راجع سجلات الخادم
- تحقق من قاعدة البيانات

## إصلاحات سريعة

### 1. إعادة تشغيل الخادم
```bash
# إيقاف الخادم (Ctrl+C)
# إعادة تشغيل
dotnet run
```

### 2. مسح cache المتصفح
- اضغط Ctrl+Shift+R
- أو امسح cache المتصفح يدوياً

### 3. إعادة تسجيل الدخول
- امسح localStorage
- أعد تسجيل الدخول

### 4. فحص قاعدة البيانات
```bash
# إعادة إنشاء قاعدة البيانات (تحذير: سيحذف البيانات)
dotnet ef database drop
dotnet ef database update
```

## معلومات إضافية

### روابط مفيدة
- ملف الاختبار: `test-favorites-api.html`
- ملف التوثيق: `FAVORITES_INTEGRATION.md`
- ملف الاستكشاف: `TROUBLESHOOTING_FAVORITES.md`

### جهات الاتصال
إذا استمرت المشكلة، يرجى:
1. جمع سجلات الخطأ
2. التقاط لقطة شاشة للخطأ
3. وصف الخطوات التي أدت للخطأ 