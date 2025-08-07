# نظام المحادثات - Chat System Implementation

## ما تم إنجازه

### الباك إند (Backend)

#### 1. MessageController.cs
- **الموقع**: `crpton-landing-api/crptonAPI/Controllers/MessageController.cs`
- **الوظائف**:
  - `GetChatMessages(patientId, doctorId)` - جلب رسائل محادثة معينة
  - `GetUserChats(userId)` - جلب جميع محادثات المستخدم
  - `SendMessage(messageDto)` - إرسال رسالة جديدة
  - `UpdateMessageStatus(messageId, status)` - تحديث حالة الرسالة
  - `MarkAsRead(patientId, doctorId)` - تحديد الرسائل كمقروءة
  - `DeleteMessage(messageId)` - حذف رسالة
  - `GetUnreadCount(userId)` - عدد الرسائل غير المقروءة

#### 2. MessageDto.cs
- **الموقع**: `crpton-landing-api/crptonAPI/Dtos/MessageDto.cs`
- **الأنواع**:
  - `MessageDto` - لنقل بيانات الرسالة
  - `CreateMessageDto` - لإنشاء رسالة جديدة
  - `UpdateMessageStatusDto` - لتحديث حالة الرسالة
  - `ChatContactDto` - لبيانات جهات الاتصال

### الفرونت إند (Frontend)

#### 1. API Service
- **الموقع**: `src/services/api.ts`
- **الوظائف المضافة**:
  - `getUserChats(userId)` - جلب محادثات المستخدم
  - `getChatMessages(patientId, doctorId)` - جلب رسائل محادثة
  - `sendMessage(messageData)` - إرسال رسالة
  - `markAsRead(patientId, doctorId)` - تحديد كمقروء
  - `updateMessageStatus(messageId, status)` - تحديث الحالة
  - `deleteMessage(messageId)` - حذف رسالة
  - `getUnreadCount(userId)` - عدد الرسائل غير المقروءة

#### 2. Message Store
- **الموقع**: `src/store/messageStore.ts`
- **الميزات**:
  - إدارة حالة الرسائل والمحادثات
  - تحميل المحادثات والرسائل
  - إرسال رسائل جديدة
  - تحديث حالات الرسائل
  - معالجة الأخطاء

#### 3. ChatScreen Updates
- **الموقع**: `src/components/Chat/ChatScreen.tsx`
- **التحسينات**:
  - استخدام API حقيقي بدلاً من البيانات الوهمية
  - معالجة الأخطاء والتحميل
  - دعم التنقل من صفحات أخرى
  - تحسين واجهة المستخدم

#### 4. DoctorsList Updates
- **الموقع**: `src/components/Doctors/DoctorsList.tsx`
- **الإضافات**:
  - زر "محادثة" في كل بطاقة طبيب
  - الانتقال المباشر إلى صفحة المحادثة

#### 5. DoctorProfile Updates
- **الموقع**: `src/components/Doctors/DoctorProfile.tsx`
- **التحسينات**:
  - تحديث زر "Message" للانتقال المباشر إلى المحادثة
  - دعم تسجيل الدخول المطلوب

## الميزات المنجزة

### ✅ مكتمل
1. **نظام الرسائل الكامل** - إرسال واستقبال الرسائل
2. **قائمة المحادثات** - عرض جميع محادثات المستخدم
3. **حالات الرسائل** - sent, delivered, read
4. **الانتقال من صفحات أخرى** - من قائمة الأطباء والملف الشخصي
5. **معالجة الأخطاء** - رسائل خطأ واضحة
6. **حالات التحميل** - مؤشرات تحميل
7. **تحديث الرسائل** - تحديث فوري للرسائل الجديدة

### 🔄 قيد التطوير
1. **Real-time messaging** - باستخدام SignalR أو WebSocket
2. **إشعارات فورية** - عند استلام رسائل جديدة
3. **مشاركة الملفات** - إرسال صور ومستندات
4. **البحث في المحادثات** - البحث في الرسائل
5. **حذف المحادثات** - حذف محادثة كاملة

## كيفية الاستخدام

### للمرضى
1. **بدء محادثة جديدة**:
   - اذهب إلى قائمة الأطباء
   - اضغط على زر "محادثة" بجانب أي طبيب
   - أو اذهب إلى ملف الطبيب واضغط "Message"

2. **عرض المحادثات**:
   - اذهب إلى صفحة "Messages"
   - ستجد جميع محادثاتك مع الأطباء

3. **إرسال رسالة**:
   - اختر محادثة من القائمة
   - اكتب رسالتك واضغط "Send"

### للأطباء
1. **عرض محادثات المرضى**:
   - اذهب إلى صفحة "Messages"
   - ستجد جميع محادثاتك مع المرضى

2. **الرد على الرسائل**:
   - اختر محادثة من القائمة
   - اكتب ردك واضغط "Send"

## API Endpoints

### الرسائل
- `GET /api/Message/GetChatMessages/{patientId}/{doctorId}` - جلب رسائل محادثة
- `GET /api/Message/GetUserChats/{userId}` - جلب محادثات المستخدم
- `POST /api/Message/SendMessage` - إرسال رسالة جديدة
- `PUT /api/Message/UpdateMessageStatus` - تحديث حالة الرسالة
- `PUT /api/Message/MarkAsRead/{patientId}/{doctorId}` - تحديد كمقروء
- `DELETE /api/Message/DeleteMessage/{messageId}` - حذف رسالة
- `GET /api/Message/GetUnreadCount/{userId}` - عدد الرسائل غير المقروءة

## قاعدة البيانات

### جدول Messages
```sql
CREATE TABLE chats (
    id UUID PRIMARY KEY,
    patientId UUID NOT NULL,
    doctorId UUID NOT NULL,
    text TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status INTEGER DEFAULT 1, -- 1=sent, 2=delivered, 3=read
    type INTEGER DEFAULT 1, -- 1=text, 2=image, 3=file
    fileUrl TEXT,
    fileName TEXT,
    FOREIGN KEY (patientId) REFERENCES users(id),
    FOREIGN KEY (doctorId) REFERENCES users(id)
);
```

## الخطوات التالية

1. **إضافة Real-time messaging**:
   - تثبيت SignalR
   - إعداد Hub للمحادثات
   - تحديث الفرونت إند للاتصال المباشر

2. **إضافة الإشعارات**:
   - إعداد Push Notifications
   - إشعارات فورية للرسائل الجديدة

3. **تحسين الأمان**:
   - التحقق من صلاحيات المستخدم
   - تشفير الرسائل الحساسة

4. **إضافة الميزات المتقدمة**:
   - مشاركة الملفات
   - البحث في المحادثات
   - حذف المحادثات
   - أرشفة المحادثات

## ملاحظات تقنية

- يتم استخدام Zustand لإدارة الحالة
- يتم استخدام Material-UI للواجهة
- يتم استخدام React Router للتنقل
- يتم استخدام Fetch API للاتصال بالخادم
- يتم استخدام UUID للمعرفات 