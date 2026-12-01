# NOTBIT

โครงโปรเจกต์สำหรับตลาดกลางไอเทมเกมบน Sepolia ตามขอบเขตสาธิต 5 วัน รุ่นนี้จะใช้ MetaMask และ Escrow สำหรับออเดอร์แบบผู้ซื้อหนึ่งรายกับผู้ขายหนึ่งราย

อ่าน [คู่มือเตรียมโปรเจกต์สำหรับทีม](docs/setup-checklist.md) เพื่อดูจำนวนบัญชีที่ต้องใช้ แหล่งที่มาของแต่ละค่า และสิ่งที่ต้องเตรียมสำหรับเครื่องใหม่

## คู่มือใช้งานพร้อมภาพหน้าจอ

ตัวอย่างนี้ติดตามการซื้อ **Prime Chassis Blueprint** หนึ่งชิ้น ตั้งแต่พบประกาศจนถึงผู้ขายได้รับเงิน ส่วน **Void Relic Blueprint** เป็นอีกออเดอร์ที่ใช้แสดงการเปิดข้อพิพาท ภาพถ่ายจากเว็บ NOTBIT ที่รันในเครื่องด้วย Supabase, Hardhat และกระเป๋าทดสอบอัตโนมัติ ภาพการลงนามแสดงขั้นตอนฝั่งเว็บก่อนส่งคำขอไปยังกระเป๋า บนเว็บสาธิตออนไลน์ให้ใช้ Sepolia ETH

| ต้องการทำอะไร | เปิดหน้า |
| --- | --- |
| เลือกเกม ค้นหา และดูสินค้า | [ตลาดและหน้าสินค้า](#guide-market) |
| เข้าสู่ระบบ สลับบัญชี หรือถอนยอดค้างรับ | [Wallet](#guide-wallet) |
| สร้าง แก้ไข พัก หรือเปิดประกาศอีกครั้ง | [Sell](#guide-sell) |
| คุยกับคู่ค้า แนบรูป ทำข้อเสนอ และฝากเงิน | [ห้องซื้อขาย](#guide-trade) |
| ยืนยันส่ง ยืนยันรับ หรือติดตามคำสั่งซื้อ | [หลักฐานและสถานะออเดอร์](#guide-orders) |
| แจ้งปัญหาหรือส่งหลักฐานเพิ่ม | [ข้อพิพาท](#guide-dispute) |
| ตรวจหลักฐาน ตัดสินออเดอร์ และดูประวัติเจ้าหน้าที่ | [Staff console](#guide-staff) |
| ตรวจสิทธิ์ผู้ดูแล หยุดหรือเปิดรับเงินฝาก | [Super Admin](#guide-super) |
| ดูว่า API, Storage และ indexer ทำงานในขั้นตอนไหน | [การทำงานเบื้องหลัง](#guide-services) |

<a id="guide-market"></a>

### ตลาดและหน้าสินค้า

เปิดหน้าแรก `/` เลือกเกมจาก **Game Spotlight** แล้วกด **Browse game items** เพื่อไปยัง **Item Store** พิมพ์ชื่อไอเทมหรือเลือกหมวดเพื่อกรองเฉพาะเกมนั้น กด **Clear filters** เพื่อกลับไปดูรายการทั้งหมดในเกม คลิกการ์ดสินค้าเพื่อดูรูป ราคา จำนวน เซิร์ฟเวอร์ และวิธีส่งมอบ ผู้ซื้อเริ่มตกลงกับผู้ขายจาก **Chat with seller**

![หน้าแรกของ NOTBIT แสดงเกมที่เลือกและทางเข้า Item Store](docs/screenshots/marketplace.webp)

<details>
<summary>ดูภาพการค้นหา หน้าสินค้า และมุมมองมือถือ</summary>

**ค้นหาในเกมที่เลือก** ตัวอย่างเลือก Warframe หมวด Prime parts และค้นชื่อพิมพ์เขียว จำนวนผลลัพธ์เปลี่ยนตามตัวกรอง

![ผลการค้นหา Prime Chassis Blueprint ในตลาด Warframe](docs/screenshots/marketplace-search.webp)

**รายละเอียดประกาศ** ตรวจราคาและจุดนัดส่งก่อนเปิดแชต ข้อมูลชุดนี้เป็นรายละเอียดที่ผู้ขายประกาศ ข้อตกลงที่จะใช้ฝากเงินอยู่ในข้อเสนอที่ลงนามภายหลัง

![หน้ารายละเอียด Prime Chassis Blueprint พร้อมปุ่มเริ่มแชต](docs/screenshots/listing-detail.webp)

**มือถือและธีม** ปุ่มรูปดวงจันทร์หรือประกายดาวในแถบนำทางสลับ Dark และ Sci-Fi เว็บจำธีมสำหรับการเปิดครั้งต่อไป

<img src="docs/screenshots/mobile-theme.webp" width="320" alt="หน้าเลือกเกมบนมือถือหลังสลับธีม">

</details>

<a id="guide-wallet"></a>

### Wallet และยอดค้างรับ

<details>
<summary>ดูวิธีลงชื่อเข้าใช้ ตรวจบัญชี ออกจากระบบ และถอนเงินที่ค้างจ่าย</summary>

1. เปิด **Wallet → Sign in with MetaMask** เลือกบัญชี ตรวจโดเมนและเครือข่าย แล้วลงนามข้อความยืนยันตัวตน การลงนามเข้าใช้ไม่มีค่า gas
2. **Connected wallet** แสดงที่อยู่และบทบาท บัญชีซื้อขายมีทางเข้า **Purchases**, **Sales orders** และ **Messages** ส่วนบัญชีผู้ดูแลมี **Staff console** เมื่อเปลี่ยนบัญชีในส่วนขยาย ให้กด **Sign out** แล้วลงชื่อเข้าด้วยบัญชีใหม่
3. ถ้าสัญญาส่ง ETH ให้ผู้รับไม่ได้ ยอดจะอยู่ใน **Queued payments** เจ้าของกระเป๋ากด **Withdraw queued payment** ตรวจยอดและผู้รับ แล้วกด **Confirm withdrawal in MetaMask** เจ้าของจ่ายค่า gas สำหรับการถอน เมื่อยืนยันแล้วให้ตรวจยอดคงเหลืออีกครั้ง

![หน้า Wallet ก่อนลงชื่อเข้าใช้ มีปุ่ม Sign in with MetaMask](docs/screenshots/wallet-sign-in.webp)

![หน้า Wallet หลังเข้าสู่ระบบ แสดงบทบาท ที่อยู่ และทางเข้ารายการซื้อขาย](docs/screenshots/wallet-account.webp)

![ยอดค้างรับและขั้นตอนยืนยันการถอนกลับกระเป๋าเจ้าของ](docs/screenshots/queued-payment.webp)

</details>

<a id="guide-sell"></a>

### ประกาศขายและจัดการสินค้า

<details>
<summary>ดูภาพแบบฟอร์มลงขาย รายการของฉัน และการแก้ไขสถานะ</summary>

**สร้างประกาศ** เปิด **Sell → Create listing** เลือกเกม ใส่ชื่อ คำอธิบาย ราคาเป็น ETH จำนวน เซิร์ฟเวอร์ และวิธีส่งมอบ เพิ่มหมวดหมู่และรูปหลักได้หนึ่งรูป (JPEG, PNG หรือ WebP สูงสุด 10 MB) ตรวจรูปตัวอย่างแล้วกด **Publish listing**

![ฟอร์มสร้างประกาศพร้อมรายละเอียดราคาและการส่งมอบ](docs/screenshots/listing-form.webp)

**ตรวจหลังเผยแพร่** หน้า **My listings** แสดงประกาศของบัญชีที่ลงชื่อเข้าใช้ เลือก All, Active, Paused หรือ Sold เพื่อกรองสถานะ กด **View in marketplace** เพื่อตรวจสิ่งที่ผู้ซื้อเห็น

![รายการของผู้ขายหลังเผยแพร่สินค้า](docs/screenshots/my-listings.webp)

**แก้ไขหรือพักขาย** เปิดประกาศของตัวเอง เปลี่ยนรายละเอียดหรือรูปแล้วกด **Save changes** ใช้ **Pause listing** เพื่อนำออกจากรายการเปิดขาย หรือ **Resume listing** เพื่อกลับมาเปิดขาย ประกาศที่ขายแล้วเปิดดูรายละเอียดได้

![หน้าแก้ไขประกาศที่พักไว้และปุ่ม Resume listing](docs/screenshots/listing-edit.webp)

</details>

<a id="guide-trade"></a>

### ห้องซื้อขาย ข้อเสนอ และเงินฝาก

<details>
<summary>ดูภาพกล่องข้อความ แชต การลงนามข้อเสนอ และการฝากเงิน</summary>

**Messages และ Chat** ผู้ซื้อเริ่มจาก **Chat with seller** ทั้งสองฝ่ายกลับเข้าห้องเดิมได้จาก **Messages** แต่ละห้องอ้างถึงประกาศและคู่ค้าคู่นั้น ในแท็บ **Chat** พิมพ์ข้อความหรือเลือก **Attach image** แล้วกด **Send message** แนบ JPEG, PNG หรือ WebP ได้หนึ่งรูปต่อข้อความ สูงสุด 3 MB เลื่อนดูข้อความก่อนหน้าได้เมื่อมีประวัติเพิ่ม

![กล่อง Messages แสดงห้องซื้อขายของบัญชี](docs/screenshots/inbox.webp)

![แท็บ Chat แสดงข้อความ รูปแนบ และช่องส่งข้อความถึงคู่ค้า](docs/screenshots/chat.webp)

**ผู้ขายทำข้อเสนอ** ใน **Deal summary** กรอกข้อตกลง รวมถึงชื่อตัวละครผู้ซื้อและผู้ขายกับเวลานัด กด **Review offer** เพื่อตรวจอีกครั้ง แล้วกด **Sign and send offer** ข้อเสนอเก็บรายละเอียดฉบับที่ลงนามและมีอายุ 30 นาที

![ผู้ขายเตรียมข้อเสนอและระบุเวลานัดในห้องซื้อขาย](docs/screenshots/offer-create.webp)

![ผู้ขายตรวจข้อเสนอก่อนลงลายเซ็นส่งให้ผู้ซื้อ](docs/screenshots/offer-review.webp)

**ผู้ซื้อฝากเงิน** เปิด **Deal summary** อ่านข้อตกลง ราคา และเวลาที่เหลือ กด **Deposit** ตามจำนวนที่แสดง แล้วยืนยันธุรกรรมในกระเป๋า รออย่างน้อย 3 confirmations และรอ indexer ซิงก์ออเดอร์ก่อนส่งสินค้า ถ้ามี transaction hash แล้ว ให้ติดตามรายการเดิมเมื่อเปิดหน้ากลับมา

![ผู้ซื้อเห็นข้อเสนอที่ลงนามแล้วและปุ่มฝาก 0.001 ETH](docs/screenshots/deposit.webp)

</details>

<a id="guide-orders"></a>

### ส่งสินค้า ยืนยันรับ และติดตามออเดอร์

<details>
<summary>ดูภาพหลักฐานทั้งสองฝ่าย ผลการจ่ายเงิน และรายการซื้อขายย้อนหลัง</summary>

| สถานะ | ผู้ดำเนินการ | ขั้นตอนถัดไป |
| --- | --- | --- |
| `FUNDED` | ผู้ขาย | ส่งมอบไอเทมในเกม แล้วเปิด **Evidence → Evidence images → Upload evidence → Confirm delivery** ภายใน 24 ชั่วโมงหลังฝาก |
| `DELIVERED` | ผู้ซื้อ | ตรวจไอเทมในเกม แนบและอัปโหลดภาพรับสินค้า เลือกช่องยืนยันว่าได้รับแล้ว กด **Confirm receipt** ภายใน 48 ชั่วโมงหลังยืนยันส่ง |
| `RELEASED` | ทั้งสองฝ่าย | ตรวจ **Completed** และหลักฐานที่บันทึกไว้ การจ่ายตามข้อตกลงแบ่ง 95% ให้ผู้ขายและ 5% ให้แพลตฟอร์ม |
| `IN_REVIEW` / `REFUNDED` | คู่ค้าและผู้ดูแล | ระหว่างตรวจ เงินอยู่ใน escrow หากตัดสินคืน ผู้ซื้อได้รับเงินฝากเต็มจำนวน |

**หลักฐานการส่งและการรับ** เลือกภาพ JPEG, PNG หรือ WebP ได้ครั้งละไม่เกิน 6 รูป รูปละไม่เกิน 10 MB หลังอัปโหลด ระบบออกใบรับหลักฐานสำหรับขั้นตอนนั้น การกดปุ่มยืนยันส่งหรือยืนยันรับจะขอธุรกรรมอีกครั้งในกระเป๋า

![หลักฐานผู้ขายพร้อมปุ่ม Confirm delivery](docs/screenshots/delivery.webp)

![ผู้ซื้อยืนยันว่าได้รับไอเทมก่อนกด Confirm receipt](docs/screenshots/receipt.webp)

![ออเดอร์แสดง Completed หลังปล่อยเงินและยังเปิดดูหลักฐานได้](docs/screenshots/completed.webp)

**ติดตามภายหลัง** ผู้ซื้อเปิด **Purchases** (`/buy`) ผู้ขายเปิด **Sales orders** (`/sell/orders`) ใช้ **Refresh orders** ตรวจสถานะล่าสุด หรือ **Open deal** กลับไปยังดีลที่เลือก รายการแสดงครั้งละ 10 ข้อเสนอและเปลี่ยนหน้าได้เมื่อมีรายการเพิ่ม

![Purchases แสดงออเดอร์ฝั่งผู้ซื้อและปุ่ม Open deal](docs/screenshots/purchases.webp)

![Sales orders แสดงออเดอร์ฝั่งผู้ขายและผลของดีล](docs/screenshots/sales-orders.webp)

</details>

<a id="guide-dispute"></a>

### เปิดข้อพิพาทและเพิ่มหลักฐาน

<details>
<summary>ดูภาพแจ้งปัญหาและส่งเอกสารให้ผู้ดูแล</summary>

ในออเดอร์ที่ยังเปิดให้ดำเนินการ คู่ค้ากด **Evidence → Open dispute** อธิบายข้อที่ตกลงกันและสิ่งที่เกิดขึ้น แล้วกด **Confirm dispute** และอนุมัติในกระเป๋า เมื่อยืนยันบนเชนและซิงก์แล้ว สถานะเปลี่ยนเป็น `IN_REVIEW` ทั้งสองฝ่ายเพิ่มภาพจาก **Add dispute evidence** ได้ เงินยังอยู่ใน escrow จนมีคำตัดสิน

![ฟอร์มข้อพิพาทที่ผู้ซื้อระบุว่าสิ่งของที่ได้รับไม่ตรงกับข้อตกลง](docs/screenshots/dispute-open.webp)

![ออเดอร์ที่อยู่ระหว่างตรวจสอบ พร้อมส่วนเพิ่มและเปิดดูหลักฐาน](docs/screenshots/dispute-evidence.webp)

</details>

<a id="guide-staff"></a>

### Staff console สำหรับ Admin และ Super Admin

<details>
<summary>ดูภาพคิวงาน การตรวจออเดอร์ การตัดสิน และประวัติผู้ดูแล</summary>

**เลือกคิว** เปิด `/admin` แล้วค้นด้วยชื่อไอเทม เกม หรือรหัสออเดอร์ในแท็บปัจจุบัน **In review** คือดีลที่รอตัดสิน **Overdue** คือดีลเลยกำหนดส่งหรือรับที่รอเข้า review ผู้ดูแลเปิดออเดอร์แล้วใช้ **Move to review** ได้ ส่วน **Resolved** แสดงคำตัดสินล่าสุด 10 รายการ

![ค้นออเดอร์ Void Relic Blueprint ในคิว In review](docs/screenshots/review-queue.webp)

![คิว Overdue สำหรับออเดอร์ที่เลยกำหนด](docs/screenshots/review-overdue.webp)

**อ่านออเดอร์ก่อนตัดสิน** เปิดรายการแล้วตรวจสี่แท็บดังนี้

| แท็บ | สิ่งที่ตรวจ |
| --- | --- |
| **Evidence** | ดูฝ่ายที่ส่งและประเภทหลักฐาน กด **Open image** เพื่อขอลิงก์ภาพส่วนตัวอายุ 60 วินาที และ **Verify hash** เพื่อเทียบไฟล์กับค่า hash ที่บันทึกไว้ |
| **Agreement** | เทียบไอเทม จำนวน ตัวละคร เซิร์ฟเวอร์ และเงื่อนไขส่งมอบกับข้อเสนอที่ลงนาม |
| **Conversation** | อ่านการนัดหมาย ข้อความระบบ และรูปแนบในห้องที่เกี่ยวข้อง เปิดข้อความก่อนหน้าได้ |
| **Timeline** | ตรวจลำดับเหตุการณ์บนเชนและประวัติงานของเจ้าหน้าที่แยกจากข้อความของคู่ค้า |

![เปิดหลักฐานและตรวจผลการเปรียบเทียบ hash ของไฟล์](docs/screenshots/review-evidence.webp)

![แท็บ Agreement แสดงรายละเอียดที่ตกลงกัน](docs/screenshots/review-agreement.webp)

![แท็บ Conversation แสดงข้อความระหว่างคู่ค้า](docs/screenshots/review-conversation.webp)

![แท็บ Timeline แสดงเหตุการณ์ของออเดอร์](docs/screenshots/review-timeline.webp)

**ตัดสินออเดอร์** ใน **Make a decision** เลือกผล เขียนเหตุผล แล้วกด **Review decision** หน้าต่างยืนยันแสดงผู้รับ ยอด และค่าธรรมเนียม ใช้ **Back to editing** เพื่อแก้ไข หรือ **Confirm in MetaMask** เพื่อส่งธุรกรรม บนมือถือมี **Go to order actions** เพื่อข้ามไปยังแผงตัดสิน

![ตัวเลือก Refund buyer คืนเงินเต็มจำนวนและค่าธรรมเนียมเป็นศูนย์](docs/screenshots/decision-refund.webp)

![ตัวเลือก Pay seller per the deal แสดงยอดที่แบ่งให้ผู้ขายและแพลตฟอร์มก่อนส่ง](docs/screenshots/decision-release.webp)

ภาพสองภาพข้างต้นแสดงทางเลือกก่อนลงนาม ตัวอย่าง Void Relic จบด้วยการคืนเงิน ดูผลหลังยืนยันที่ **Resolved** และเปิด **Staff history** (`/admin/history`) เพื่อค้นตามกิจกรรม กระเป๋า หรือรหัสออเดอร์ กรอง **Activity type** และกด **View order** เพื่อย้อนกลับไปดูรายการต้นทาง

![ออเดอร์ตัวอย่างปรากฏในคิว Resolved หลังคืนเงิน](docs/screenshots/review-resolved.webp)

![Staff history พร้อมช่องค้นหา ตัวกรอง และกิจกรรมที่บันทึกไว้](docs/screenshots/staff-history.webp)

</details>

<a id="guide-super"></a>

### Super Admin และการควบคุมเงินฝาก

<details>
<summary>ดูภาพสถานะ escrow กระเป๋าเจ้าหน้าที่ และการพักหรือเปิดเงินฝาก</summary>

เปิด `/admin/super` ด้วยบัญชี Super Admin ตรวจ **New deposits** สำหรับสถานะรับฝาก **Staff wallets** สำหรับเทียบบทบาทในฐานข้อมูลกับ contract และ **Queued payouts** สำหรับยอดที่รอเจ้าของกระเป๋าถอน

![หน้า Super Admin แสดงสถานะรับฝาก บทบาทเจ้าหน้าที่ และยอดค้างจ่าย](docs/screenshots/super-admin.webp)

กด **Pause new deposits…** ตรวจผลกระทบ แล้วยืนยัน **Pause deposits** เมื่อต้องการกลับมาเปิด ให้กด **Resume new deposits… → Resume deposits** การพักมีผลกับการฝากครั้งใหม่ ออเดอร์เดิมยังส่งมอบ ตัดสิน และถอนยอดค้างรับได้

![กล่องยืนยันพักการรับเงินฝากใหม่](docs/screenshots/pause-deposits.webp)

![กล่องยืนยันเปิดรับเงินฝากอีกครั้ง](docs/screenshots/resume-deposits.webp)

</details>

<a id="guide-services"></a>

### การทำงานเบื้องหลังที่สัมพันธ์กับหน้าจอ

เส้นทางในตารางอยู่ใต้ `/api/v1` ส่วน `[id]` หมายถึงรหัสรายการที่เปิดอยู่

| ฟังก์ชัน | API | ผลที่เห็นบนเว็บ |
| --- | --- | --- |
| ยืนยันตัวตนและยอดค้างรับ | `GET /me`, `GET /payout` | Wallet แสดงบัญชี บทบาท และยอดที่กระเป๋านั้นถอนได้ |
| จัดการประกาศ | `GET/POST /listings`, `GET/PATCH /listings/[id]` | ตลาดอ่านประกาศ ส่วนเจ้าของสร้าง แก้รายละเอียด และเปลี่ยนสถานะ |
| เปิดห้องและรับส่งข้อความ | `POST /conversations`, `GET/POST /conversations/[id]/messages`, `GET /conversations/[id]/messages/[messageId]/image` | เปิดห้องเดิมหรือสร้างห้อง อ่านข้อความก่อนหน้า ส่งข้อความ และเปิดรูปตามสิทธิ์ |
| ส่งข้อเสนอและตรวจเงินฝาก | `GET/POST /conversations/[id]/offers`, `GET/POST /orders/[id]` | อ่านหรือบันทึกข้อเสนอ บันทึก hash ธุรกรรมฝาก และตรวจ confirmations |
| อัปโหลดรูปและเก็บหลักฐาน | `POST /uploads`, `GET/POST /orders/[id]/evidence`, `GET /orders/[id]/evidence/[evidenceId]` | ออกสิทธิ์อัปโหลดชั่วคราว ตรวจรูปและ hash แล้วให้ผู้มีสิทธิ์เปิดไฟล์หลักฐาน |
| ข้อพิพาทและคำตัดสิน | `POST /orders/[id]/dispute`, `POST /admin/orders/[id]/decision` | บันทึกเหตุผลและเตรียมข้อมูลให้กระเป๋าของคู่ค้าหรือเจ้าหน้าที่ลงนาม |
| ติดตามงานเจ้าหน้าที่ | `GET /admin/orders/[id]/chat`, `GET /admin/orders/[id]/chat/[messageId]/image`, `POST /admin/activity`, `GET /admin/transactions` | เปิดแชตในบริบทออเดอร์ บันทึกธุรกรรมที่ส่ง และตรวจผลซ้ำหลังรีโหลด |
| ซิงก์เหตุการณ์จากเชน | `GET/POST /internal/indexer` สำหรับ scheduler | อ่านบล็อกที่ยืนยันแล้ว ปรับสถานะออเดอร์และข้อความระบบ เก็บ checkpoint เพื่อทำต่อหลังหยุด และส่งออเดอร์เกินกำหนดเข้าตรวจ |


## เริ่มในเครื่อง

ใช้ Node.js **22.13 ขึ้นไป** และแนะนำ npm **11.3 ขึ้นไป** เพื่อให้ npm ติดตั้ง native dependencies จาก lockfile ได้ครบ

```powershell
npm ci
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) เพื่อลองหน้าแรกและหน้าบัญชีได้ทันที หน้าแรกใช้ข้อมูลตัวอย่าง 6 เกม รวมถึงหมวดไอเทมและรายการสินค้าตัวอย่างในโค้ด ส่วนการเข้าสู่ระบบด้วย MetaMask ใช้การตั้งค่า Supabase ด้านล่าง

| โฟลเดอร์ | หน้าที่ |
| --- | --- |
| `src/app` | Next.js App Router, หน้าบัญชี Wallet และ API |
| `packages/shared` | สถานะ, schemas, ABI, EIP-712, ฟังก์ชัน hash และ fixture |
| `contracts` | Hardhat 3, Escrow สำหรับซื้อขาย ข้อพิพาท ยอดค้างรับ สิทธิ์ผู้ดูแล และชุดทดสอบ |
| `supabase` | Migration, สิทธิ์ฐานข้อมูล, storage buckets และ seed รายชื่อเกมทั้ง 6 เกม |

## เปิดการเข้าใช้ด้วย MetaMask

1. เปิด Docker แล้วรัน `npx supabase start` จากโฟลเดอร์นี้ ใช้ URL และ publishable key จาก `npx supabase status`. ถ้าใช้ฐานข้อมูล local ที่เริ่มไว้ก่อนแล้ว ให้รัน `npx supabase migration up --local` เพื่อใช้ migration ที่ค้าง
2. คัดลอก `.env.example` เป็น `.env.local` แล้วกรอก `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. เปิด [http://localhost:3000/account](http://localhost:3000/account) แล้วเลือก MetaMask ระบบจะขอเปลี่ยนไป Sepolia และให้ลงนามเพื่อยืนยันบัญชี การลงนามเข้าสู่ระบบไม่ใช้ Gas หน้าบัญชีจะเปลี่ยนจาก `127.0.0.1` เป็น `localhost` เพราะ Supabase Auth ต้องการชื่อโฮสต์ในข้อความที่ลงนาม
4. ตรวจผลที่ `GET /api/v1/me` จากเบราว์เซอร์เดียวกัน ระบบใช้ Supabase Auth ตรวจ session และอ่านบทบาทจากฐานข้อมูล

สำหรับ Supabase ที่โฮสต์เองบนบริการ ให้เปิด Ethereum Web3 provider และใส่ origin ของเว็บใน Redirect URLs ใช้ migration และ seed กับฐานข้อมูลสำหรับสาธิตตาม [เอกสาร Supabase Web3 Auth](https://supabase.com/docs/guides/auth/auth-web3).

ก่อนติดตั้งระบบสาธิต ให้ผู้ติดตั้งบันทึก Wallet ของ Admin และ Super Admin แบบตัวพิมพ์เล็กลงใน `public.staff_wallets` โดยใช้สิทธิ์เจ้าของฐานข้อมูล Wallet ชุดเดียวกันจะใช้ตั้งค่าบทบาทใน Escrow เมื่อติดตั้ง Contract. ใช้ Wallet บัญชีซื้อขายแยกจาก Wallet ผู้ดูแล

## ทดลองตลาดและประกาศขาย

หลังเปิด Supabase ในเครื่องตามขั้นตอนด้านบน ให้รัน `npx supabase migration up --local` หากฐานข้อมูลมี migration ค้าง แล้วเข้าสู่ระบบด้วย Wallet บัญชีซื้อขาย เลือก [Sell](http://localhost:3000/sell) จากแถบนำทางเพื่อสร้างประกาศหรือจัดการ **My listings** หน้าแรกแสดงประกาศที่เปิดขายและลิงก์ไปยังหน้ารายละเอียด หากยังไม่ได้ตั้งค่า Supabase หน้าแรกจะแสดงประกาศตัวอย่างให้เปิดดูได้

ฟอร์มประกาศรองรับรูปหลักหนึ่งรูปแบบ JPEG, PNG หรือ WebP สูงสุด 10 MB. เลือกรูปใน **Listing image** เพื่อตรวจตัวอย่างก่อนบันทึก รูปแสดงในตลาดและหน้ารายละเอียด และเปลี่ยนได้จาก **My listings**. ต้องเปิด Supabase Storage และตั้ง `SUPABASE_SECRET_KEY` ฝั่งเซิร์ฟเวอร์ ระบบตรวจการถอดรหัสรูปจริงก่อนอัปโหลดเข้า bucket สาธารณะ `listing-images`. การเปลี่ยนรูปสร้าง path ใหม่และเก็บไฟล์เก่าไว้ รูปเก่าจึงยังเปิดได้จาก URL เดิม

ทดลองแชทด้วย Wallet บัญชีซื้อขายสองบัญชี ให้ผู้ซื้อเปิดประกาศที่เปิดขายแล้วกด **Chat with seller** จากนั้นให้ผู้ขายเปิด **Sell → Messages** และตอบในห้องเดียวกัน ผู้ซื้อกลับเข้าห้องเดิมได้จาก **Wallet → Messages**. ใช้ migration ล่าสุดและเปิด Supabase Realtime เพื่อรับข้อความใหม่โดยไม่ต้องรีเฟรช

ในแท็บ **Chat** ใช้ **Attach image** เพื่อแนบ JPEG, PNG หรือ WebP หนึ่งรูปต่อข้อความ ขนาดไม่เกิน 3 MB รูปเปิดได้เฉพาะผู้ซื้อและผู้ขายในห้อง และต้องใช้ migration `20261119000000_chat_images.sql` กับ `SUPABASE_SECRET_KEY` ฝั่งเซิร์ฟเวอร์ ส่วนแท็บ **Deal summary** แสดงเวลาที่เหลือของข้อเสนอ การส่ง และการยืนยันรับตามสถานะดีล

ผู้ซื้อดูข้อเสนอและออเดอร์ของตนเองได้จาก **Wallet → Purchases** ส่วนผู้ขายเปิด **Sell → Sales orders**. รายการแสดงข้อตกลงฉบับที่ลงนามและตรวจสถานะจาก Contract เปิด **Open deal** เพื่อกลับไปยังข้อเสนอที่เลือกได้ รวมถึงรายการเก่าที่อยู่หน้าถัดไป

ในห้องซื้อขาย ผู้ขายเปิด **Deal summary → Create offer** กรอกราคา บัญชีตัวละคร และเวลานัดหมาย แล้วเลือก **Review offer → Sign and send offer**. ผู้ซื้ออ่านข้อตกลงและเลือก **Deposit** เพื่อฝากเงินตามข้อเสนอ ระบบแสดงฝากสำเร็จหลังตรวจสถานะบนเชนย้อนหลังอย่างน้อย 3 confirmations และตรวจต่อได้เมื่อกลับมาเปิดหน้าเดิม ข้อเสนอมีอายุ 30 นาที และข้อมูลที่ลงนามเก็บแยกจากประกาศ

การบันทึกข้อเสนอใช้ `SUPABASE_SECRET_KEY` ฝั่งเซิร์ฟเวอร์ ตั้ง `NEXT_PUBLIC_ESCROW_ADDRESS` ตาม [ข้อมูลส่งต่อ Sepolia](docs/handoff.md#escrow-ที่ติดตั้งบน-sepolia) และใช้ `SEPOLIA_RPC_URL` หากต้องการ RPC ฝั่งเซิร์ฟเวอร์ของโครงการ สำหรับ Hardhat ใช้ `ESCROW_CHAIN_ID=31337`, `ESCROW_RPC_URL=http://127.0.0.1:8545` และที่อยู่ Contract จากการ deploy ในเครื่อง แล้วรีสตาร์ตเว็บ การเข้าสู่ระบบ Supabase ยังคงใช้ลายเซ็น Sepolia ส่วนการลงนามข้อเสนอและฝากเงินใช้เครือข่ายของ Escrow ที่ตั้งไว้

หลังฝากสำเร็จและ indexer บันทึกออเดอร์แล้ว ให้เปิดแท็บ **Evidence** ผู้ขายแนบภาพและเลือก **Upload evidence → Confirm delivery** เมื่อสถานะเป็น `DELIVERED` ผู้ซื้อแนบภาพรับสินค้า อัปโหลด และยืนยันข้อความปล่อยเงินก่อนกด **Confirm receipt** ใช้ Supabase Storage และตั้ง `EVIDENCE_SIGNER_PRIVATE_KEY` ให้ตรงกับผู้ลงนามที่กำหนดตอน deploy Contract [รูปแบบ API](docs/handoff.md#developer-3)

ระหว่างที่ออเดอร์เป็น `FUNDED` หรือ `DELIVERED` ผู้ซื้อหรือผู้ขายเปิดแท็บ **Evidence** แล้วเลือก **Open dispute** กรอกเหตุผลและกด **Confirm dispute** จากนั้นอนุมัติธุรกรรมใน MetaMask เมื่อครบ 3 confirmations สถานะจะเป็น `IN_REVIEW` และเงินจะอยู่ใน Escrow ระหว่างรอผู้ดูแลตัดสิน หากยกเลิกใน MetaMask ให้ส่งเหตุผลเดิมอีกครั้งได้ เมื่อออเดอร์อยู่ระหว่างตรวจสอบ ทั้งสองฝ่ายส่งรูปให้ผู้ดูแลได้ที่ **Add dispute evidence**

ตั้ง RPC และ `ESCROW_START_BLOCK` เป็นบล็อกที่ deploy Contract สำหรับการทดสอบในเครื่อง ให้เรียก `POST /api/v1/internal/indexer` หลังธุรกรรมครบ 3 confirmations ด้วยหัวข้อ `Authorization: Bearer <INDEXER_SECRET>` ใช้ secret อย่างน้อย 32 ตัวอักษร

## ทดสอบ

```powershell
npm run typecheck
npm test
npm run contracts:test
npx playwright install chromium
npm run test:e2e
npm run build
```

หากใช้ Microsoft Edge ที่ติดตั้งแล้ว ให้ตั้ง `$env:PLAYWRIGHT_CHANNEL = 'msedge'` แล้วรันชุด E2E ได้เลย กำหนด `PLAYWRIGHT_BROWSERS_PATH` เป็นโฟลเดอร์ในโปรเจกต์ก่อนติดตั้ง Chromium หากต้องการเก็บไฟล์ทั้งหมดไว้ที่นี่

หากต้องการทดสอบกับ production build ให้ build ด้วยค่า Supabase ว่าง แล้วตั้ง `PLAYWRIGHT_USE_BUILD=1` ก่อนรัน E2E

ชุดทดสอบฐานข้อมูลรัน migration บน PostgreSQL ผ่าน PGlite โดยจำลองตารางและ roles ของ Supabase ส่วนการทดสอบ MetaMask กับ Supabase Auth ต้องใช้บริการที่เปิดอยู่และ MetaMask จริง

## ทดลอง Escrow ในเครื่อง

เปิด PowerShell ที่โฟลเดอร์โปรเจกต์แล้วรัน `npm run contracts:node` ค้างไว้ จากนั้นเปิดอีกหน้าต่างแล้วรัน `npm run contracts:deploy:local`. คำสั่งจะแสดงที่อยู่ Contract, บล็อกที่ติดตั้ง และ Wallet ทดสอบสำหรับผู้ซื้อ ผู้ขาย แพลตฟอร์ม ผู้ลงนามหลักฐาน Admin และ Super Admin ใช้ RPC `http://127.0.0.1:8545` และ chain ID `31337`.

เมื่อเริ่ม node ใหม่ให้ติดตั้งอีกครั้งและใช้ที่อยู่จากผลลัพธ์ล่าสุด

## ติดตั้ง Escrow บน Sepolia

สำหรับทดสอบกับ Contract ที่ติดตั้งแล้ว ให้ใช้ที่อยู่และบล็อกเริ่มต้นจาก [ข้อมูลส่งต่อ Sepolia](docs/handoff.md#escrow-ที่ติดตั้งบน-sepolia) ตั้ง `NEXT_PUBLIC_ESCROW_ADDRESS` ให้ตรงกับที่อยู่นั้น ขั้นตอนด้านล่างใช้สำหรับติดตั้ง Contract ใหม่

ตั้งค่าจาก `.env.example` ใน `.env.local` หรือ environment ของเทอร์มินัลที่ใช้ติดตั้ง

| ค่า | สิ่งที่ต้องเตรียม |
| --- | --- |
| `SEPOLIA_RPC_URL` | HTTPS RPC ของโปรเจกต์ เช่น Alchemy Sepolia |
| `SEPOLIA_DEPLOYER_PRIVATE_KEY` | คีย์ของ Wallet สำหรับติดตั้งโดยเฉพาะ มี Sepolia ETH สำหรับ gas และเก็บคีย์ในเครื่อง |
| `SEPOLIA_TREASURY_ADDRESS` | ที่อยู่รับค่าบริการ 5% |
| `SEPOLIA_EVIDENCE_SIGNER_ADDRESS` | ที่อยู่ของ Wallet ที่ระบบหลังบ้านใช้เซ็นใบรับหลักฐาน |
| `SEPOLIA_ADMIN_ADDRESS`, `SEPOLIA_SUPER_ADMIN_ADDRESS` | ที่อยู่ของผู้ดูแลสองบัญชีแยกกัน ใช้ Wallet ที่มี Sepolia ETH เพื่อส่งธุรกรรมตามสิทธิ์ |

```powershell
npm run contracts:test
npm run contracts:deploy:sepolia
```

คำสั่งตรวจ chain ID และยอด ETH ก่อนติดตั้ง พิมพ์ transaction hash ทันทีหลังส่ง จากนั้นรอ 3 confirmations และตรวจ bytecode กับที่อยู่ผู้ดูแลบนเชน ถ้าได้ hash แล้วแต่ยังไม่ได้ผลยืนยัน ให้ตรวจธุรกรรมเดิมก่อนรันซ้ำ

เมื่อยืนยันสำเร็จ ให้ตั้ง `NEXT_PUBLIC_ESCROW_ADDRESS` จากผลลัพธ์ ใช้ `blockNumber` เป็นบล็อกเริ่มอ่านเหตุการณ์ และใช้ที่อยู่ Admin กับ Super Admin คู่เดียวกันใน `public.staff_wallets`. ทั้งสองบทบาทตั้งตอน deploy และคงที่ตลอดอายุ Contract รุ่นนี้

## เตรียมเผยแพร่เว็บสาธิตบน Vercel

1. รวมหน้าและ API ซื้อขาย ระบบหลักฐาน หน้าผู้ดูแล และงานอ่านเหตุการณ์ตาม [ข้อตกลงส่งต่อ](docs/handoff.md)
2. ตั้ง Supabase สำหรับเว็บออนไลน์ ใช้ migration และข้อมูลสาธิต เปิด Ethereum Web3 Auth แล้วเพิ่ม origin ของเว็บสาธิตใน Redirect URLs ลงทะเบียน Wallet ผู้ดูแลให้ตรงกับ Contract ตามข้างต้น [คู่มือ Supabase Web3 Auth](https://supabase.com/docs/guides/auth/auth-web3)
3. ตั้ง `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` และ `NEXT_PUBLIC_ESCROW_ADDRESS` ใน environment ของ Vercel สำหรับเว็บสาธิต เก็บ `SUPABASE_SECRET_KEY`, `SEPOLIA_RPC_URL` และ `EVIDENCE_SIGNER_PRIVATE_KEY` ไว้ใน environment ฝั่งเซิร์ฟเวอร์ที่ใช้ค่านั้น เก็บ `SEPOLIA_DEPLOYER_PRIVATE_KEY` ในเครื่องติดตั้ง Contract
4. ทดสอบบน URL ของ preview ด้วย MetaMask ให้ครบทั้งซื้อขายและคืนเงินก่อนส่งลิงก์เว็บสาธิต [คู่มือเผยแพร่และตรวจ preview บน Vercel](https://vercel.com/docs/deployments)

อ่าน [ข้อตกลงส่งต่องาน](docs/handoff.md) ก่อนเริ่มงานตลาด หลักฐาน หรือการอ่านเหตุการณ์จากเชน

## ตรวจการเชื่อมฐานข้อมูลของ Developer 3

หลังรวมและแก้งานลำดับ 1–6 ดู [ผลดำเนินการ/วิธีเปิด Cron และ direct Storage uploads](docs/priority-1-6.md) ใช้ `npm run env:check` ตรวจ chain, deployment, สิทธิ์ และ signer โดยไม่แสดง secrets

งานลำดับ 7–15 เพิ่มการรอซิงก์ออเดอร์, Admin chat/history recovery, Queued payments ในหน้า Wallet และ atomic evidence quota ดู [ผลดำเนินการและ migrations ที่ต้องใช้](docs/priority-7-15.md)

ตั้ง Supabase URL, publishable key และ `SUPABASE_SECRET_KEY` ให้ตรงกับฐานข้อมูลเดียวกันตาม `.env.example` แล้วรัน:

```powershell
npm run db:check
npm run db:check:storage
```

คำสั่งแรกตรวจตาราง views คิว Admin และการตั้งค่า private bucket ส่วนคำสั่งที่สองเพิ่มการอัปโหลด/ดาวน์โหลดไฟล์ตรวจสอบหนึ่งไฟล์ ตรวจ hash และการปฏิเสธ public access แล้วลบไฟล์ตรวจสอบเมื่อเสร็จ การผ่านฐานข้อมูลยังต้องตั้ง signer และ Cron แยก ดู [ลำดับปิดงาน Dev 3](docs/dev3-checklist.md).

## หลังดึง branch ที่มี migration ใหม่

การดึงโค้ดไม่ได้อัปเดตฐานข้อมูลให้อัตโนมัติ สำหรับ Supabase ในเครื่องที่เปิดอยู่ ให้ตรวจและใช้ migration ที่ค้างโดยไม่ล้างข้อมูล:

```powershell
npx supabase migration list --local
npx supabase migration up --local
```

หน้า `/admin` ต้องใช้ view `staff_order_overview` จาก `20261117090000_evidence_disputes_indexer.sql`. ถ้าพบ `PGRST205` หรือข้อความว่าไม่พบ view นี้ ให้ตรวจว่าใช้ migration กับฐานข้อมูลที่ตรงกับ `NEXT_PUBLIC_SUPABASE_URL` แล้ว หากใช้ Supabase บนบริการ ให้ตรวจโปรเจกต์ที่ link ไว้และใช้ `npx supabase db push --dry-run` ก่อน `npx supabase db push`.

## Acceptance ลำดับ 16–23

ผลทดสอบ session/ซื้อขาย/ข้อพิพาท/กำหนดเวลา/payout/failures/recovery พร้อมหลักฐานธุรกรรม Sepolia และวิธีรันชุดทดสอบแยกอยู่ใน [docs/priority-16-23.md](docs/priority-16-23.md)
