# 🔧 Predictive Maintenance Backend

ระบบทำนายการเสียของเครื่องจักรจากข้อมูลอุณหภูมิ

---

## 🚀 วิธีรันโปรเจค

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Environment Variables

สร้างไฟล์ `.env`:

```env
PORT=3000
NODE_ENV=development
DATABASE_PATH=predictive-maintenance.db
TEMPERATURE_THRESHOLD=100
```

### 3. รัน Server

```bash
# Development (แนะนำ - มี hot-reload)
npm run start:dev

# Production
npm run build
npm run start:prod
```

Server จะรันที่ `http://localhost:3000`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sensor-data` | เพิ่มข้อมูลอุณหภูมิ |
| GET | `/api/sensor-data` | ดูข้อมูลทั้งหมด |
| GET | `/api/prediction` | **ดูผลการทำนาย (AI)** |
| DELETE | `/api/sensor-data` | ลบข้อมูลทั้งหมด |

### ตัวอย่างการใช้งาน

```bash
# เพิ่มข้อมูลอุณหภูมิ
curl -X POST http://localhost:3000/api/sensor-data \
  -H "Content-Type: application/json" \
  -d '{"temperature": 75.5}'

# ดูผลการทำนาย
curl http://localhost:3000/api/prediction
```

---

## 🤖 AI ช่วยตรงไหน?

### ส่วนที่ใช้ AI: **การคาดเดาเวลาที่เครื่องจักรจะเสีย**

ระบบใช้ **Linear Regression** ในการวิเคราะห์และทำนาย:

```
📊 ข้อมูลอุณหภูมิ 10 จุดล่าสุด
        ↓
🧮 คำนวณ Linear Regression (y = mx + c)
        ↓
🔮 ทำนายว่าอีกกี่ชั่วโมงจะถึง 100°C
```

### อัลกอริทึมที่ใช้

**Linear Regression** - สมการเส้นตรง `y = mx + c`

- **y** = อุณหภูมิ
- **x** = ลำดับเวลา (1, 2, 3, ...)
- **m** = Slope (ความชัน - อุณหภูมิเพิ่มเร็วแค่ไหน)
- **c** = Intercept (จุดเริ่มต้น)

### สูตรที่ใช้คำนวณ

```
Slope (m) = (n × Σxy - Σx × Σy) / (n × Σx² - (Σx)²)
Intercept (c) = (Σy - m × Σx) / n
```

### ไฟล์ที่เกี่ยวข้อง

```
src/common/utils/linear-regression.util.ts  ← ฟังก์ชันคำนวณ Linear Regression
src/modules/sensor/sensor.service.ts        ← Logic การทำนาย
```

### ตัวอย่างผลลัพธ์

```json
{
  "predictedFailureTime": "2025-12-03T18:30:00.000Z",
  "remainingTime": "6 hours, 30 minutes",
  "remainingHours": 6.5,
  "currentTemperature": 75.5,
  "threshold": 100,
  "slope": 3.5,
  "intercept": 45,
  "message": "Machine is predicted to fail in approximately 6 hours, 30 minutes"
}
```

### การทำนาย 3 สถานการณ์

| สถานการณ์ | Slope | ผลลัพธ์ |
|-----------|-------|---------|
| อุณหภูมิเพิ่มขึ้น | m > 0 | ⚠️ ทำนายเวลาที่จะเสีย |
| อุณหภูมิคงที่ | m = 0 | ✅ ปลอดภัย ไม่มีการเพิ่ม |
| อุณหภูมิลดลง | m < 0 | ✅ ปลอดภัย อุณหภูมิลดลง |

---

## 🛠️ เทคโนโลยี

- **Framework:** NestJS
- **Database:** SQLite + TypeORM
- **AI/ML:** Linear Regression (ไม่ใช้ library ภายนอก)
- **Language:** TypeScript

---

## 📁 โครงสร้างโปรเจค

```
src/
├── common/
│   ├── middleware/         # Logger middleware
│   ├── interfaces/         # TypeScript interfaces
│   └── utils/
│       └── linear-regression.util.ts  ← 🤖 AI Algorithm
├── config/                 # Configuration files
├── database/entities/      # Database models
└── modules/sensor/         # Sensor module (API + Logic)
```

---

## 📝 หมายเหตุ

- ใช้ข้อมูล **10 จุดล่าสุด** ในการทำนาย
- Threshold เริ่มต้น = **100°C**
- สามารถปรับค่าได้ในไฟล์ `.env`

---

**Made with ❤️ using NestJS + Linear Regression**

