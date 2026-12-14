# 寵物友善地圖前端開發規格與執行指南 (For 小星)

本文件整合今日討論之四大項頁面設計規格、視覺風格定案、預設示意圖片，以及前端開發執行步驟。請參照本指南與 `stores-v3.json` 進行畫面切版與功能串接。

---

## 一、 今日四項討論內容與設計規格

### 1. 主頁面佈局與動態聯動篩選邏輯
* **版面配置**：
  * 電腦/平板端（Width >= 1024px）：採雙欄配置。左側固定 380px 寬度之篩選面板，右側為主內容區（店家卡片列表與視圖）。
  * 手機端（Width < 1024px）：提供頂部「地圖視圖 / 清單視圖」切換頁籤，配合底部滑動抽屜式面板（Bottom Sheet）。
* **動態條件過濾 (Dynamic Disabling)**：
  * 當類別切換為「公園綠地」時，將「餐廳細分類別膠囊」及不適用公園之條款（開放室內區、提供寵物餐、可上椅子、有時間限制、提供 Wi-Fi/插座）自動設為停用狀態（disabled，透明度 40%）並取消勾選。
  * 當切換回「餐廳/咖啡」或「全選」時，恢復所有標籤之可勾選狀態。

### 2. 店家詳細頁面 (Place Detail View)
* **佈局與滾動**：採用垂直滾動模式 (`overflow-y: auto`)，確保各區塊間距舒適。
* **包含區塊**：
  * 頂部 Banner：16:9 門面街景圖。
  * 標題與分級：店家名稱、0.0 ~ 5.0 星級寵物友善度分級 (`friendly_rating_stars`)、細分類別。
  * 聯絡與規章資訊格：聯絡電話 (`phone`)、營業時間 (`opening_hours`)、用餐時間限制說明 (`time_limit_desc`)、地址 (`address`)。
  * 12 項寵物條款網格：依據 `tags` 狀態渲染綠色（開放/提供）、黃色（提醒/限制）與紅色（無/禁止）標籤。
  * 精簡地圖視窗 (Compact Map Window)：地圖高度維持在 220px 至 300px，呈現周邊地標與定位 Pin。
  * 行動按鈕組：
    1. 開啟 Google 地圖導航：連結至 `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    2. 一鍵分享：呼叫 `navigator.share`，降級方案為複製網址至剪貼簿。
    3. 回報異動：觸發前端 Mock 異動勾選彈窗，送出後顯示提示訊息。
    4. 愛心收藏：切換 `is_favorite` 狀態並同步至 `localStorage`。
  * 社群評價區：渲染 `reviews` 陣列（含留言日期 `date`、暱稱、毛孩體型與評語），並提供前端新留言輸入表單。

### 3. 手機端 RWD 與跨裝置引導 Modal
* **手機端 Bottom Sheet**：
  * 收合狀態（Height: 75px）：顯示已套用條件數與結果筆數。
  * 展開狀態（Height: 85%）：呈現完整三大篩選區塊與底部固定操作列。
* **跨裝置首次進入引導 Modal (Onboarding Modal)**：
  * 適用於桌面端與移動端。
  * 採 3 步驟卡片切換：
    * Step 1：多條件篩選與公園自動排除邏輯介紹。
    * Step 2：街景圖、電話直撥與實體規章/限時說明。
    * Step 3：真實飼主評價參考與即時留言/異動回報。

### 4. 視覺風格與 Icon 定案（方案 C：活力都會風）
* **主色系**：活力薄荷綠 (`#2EC4B6`)
* **輔助色**：檸檬金黃 (`#FF9F1C`)
* **背景色**：淡薄荷綠 / 灰白 (`#E8F8F5` / `#F8F9FA`)
* **元件圓角**：卡片 12px，膠囊標籤 20px
* **Icon 庫建議**：採用 Lucide Icons 或 Google Material Symbols 向量圖示庫。

---

## 二、 預設結果圖示與介面預覽

### 1. 方案 C 視覺風格示意圖
![方案C視覺風格示意圖](ui_style_option_fresh.png)

### 2. 方案 C 專屬 Icon 標籤圖示集
![方案C Icon標籤圖示集](option_c_icon_set.png)

---

## 三、 小星開發執行步驟指南

### Step 1: 資料庫載入與狀態管理
* 請引用 `stores-v3.json` 作為初始資料集。
* 建議建立以下 state：
  * `stores`: 原始與篩選後之地點陣列。
  * `filters`: 包含 `category`（主分類）、`selectedTags`（勾選標籤陣列）、`cuisineType`（細分類別）。
  * `favorites`: 從 `localStorage.getItem('favorites')` 載入之 ID 陣列。

### Step 2: 實現動態條件過濾邏輯
範例邏輯如下：

```javascript
const disabledTagsForPark = [
  'indoor_allowed',
  'has_pet_menu',
  'seat_allowed',
  'time_limit',
  'has_wifi_power'
];

function handleCategoryChange(newCategory) {
  if (newCategory === 'park') {
    // 停用餐廳分類選擇
    // 清除並停用公園不適用之標籤
    setDisabledTags(disabledTagsForPark);
    setSelectedTags(prev => prev.filter(tag => !disabledTagsForPark.includes(tag)));
  } else {
    setDisabledTags([]);
  }
}
```

### Step 3: 實現導航與分享功能
範例邏輯如下：

```javascript
// Google 地圖導航
function openGoogleMaps(lat, lng) {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  window.open(url, '_blank');
}

// 一鍵分享
async function shareStore(store) {
  if (navigator.share) {
    try {
      await navigator.share({
        title: store.name,
        text: `查看寵物友善地點：${store.name}`,
        url: window.location.href,
      });
    } catch (err) {
      console.log('Share canceled');
    }
  } else {
    await navigator.clipboard.writeText(window.location.href);
    alert('已複製地點連結至剪貼簿！');
  }
}
```

### Step 4: 評價新增與 LocalStorage 持久化
在詳細頁面提交留言時，將新留言直接 `unshift` 至該店家的 `reviews` 陣列中，以利現場 Demo 展示：

```javascript
function handleAddComment(storeId, newReview) {
  const reviewObj = {
    date: new Date().toISOString().split('T')[0],
    author: newReview.author || '熱心飼主',
    pet_type: newReview.petType || '寵物飼主',
    rating: Number(newReview.rating),
    comment: newReview.comment
  };
  
  // 更新前端 State
  setStoreDetail(prev => ({
    ...prev,
    reviews: [reviewObj, ...prev.reviews]
  }));
}
```


---

## 四、 5 大前端互動套件與動態效果 CDN 懶人包 (For 生動互動體驗)

為提升網站互動體驗與展示亮點，請於 HTML `<head>` 引入以下免費 CDN 套件，並於對應互動事件中呼叫：

### 1. 🎊 Canvas-Confetti（按愛心/完美相容時的慶祝粒子）
* **CDN 引入網址**（貼在 HTML `<head>`）：
  ```html
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js"></script>
  ```
* **JS 觸發代碼**（點擊愛心或比對出 100% 完美相容時呼叫）：
  ```javascript
  confetti({
    particleCount: 40,
    spread: 60,
    origin: { y: 0.8 },
    colors: ['#2EC4B6', '#FF9F1C', '#E71D36']
  });
  ```

### 2. 🐶 Lottie / dotLottie（搖尾巴毛孩動態向量插畫）
* **CDN 引入網址**（貼在 HTML `<head>`）：
  ```html
  <script src="https://unpkg.com/@dotlottie/player-component@latest/dist/dotlottie-player.mjs" type="module"></script>
  ```
* **HTML 標籤**（可放置於引導 Modal、Loading 畫面或搜尋無結果時）：
  ```html
  <dotlottie-player 
    src="https://assets2.lottiefiles.com/packages/lf20_syqnfe7c.json" 
    background="transparent" 
    speed="1" 
    style="width: 160px; height: 160px; margin: 0 auto;" 
    loop 
    autoplay>
  </dotlottie-player>
  ```

### 3. 🗺️ Leaflet flyTo + CSS Pulsing Pin（地圖平滑飛行與脈衝呼吸燈）
* **JS 平滑飛行**（點擊店家卡片時地圖順暢飛至該座標）：
  ```javascript
  map.flyTo([lat, lng], 16, { animate: true, duration: 1.2 });
  ```
* **CSS 脈衝發光動態**（套用至當前選中的地標 Pin）：
  ```css
  @keyframes pulse-pin {
    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(46, 196, 182, 0.7); }
    70% { transform: scale(1.15); box-shadow: 0 0 0 12px rgba(46, 196, 182, 0); }
    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(46, 196, 182, 0.7); }
  }
  .active-marker { animation: pulse-pin 1.5s infinite; border-radius: 50%; }
  ```

### 4. 🔢 CountUp.js（搜尋筆數數字滾動）
* **CDN 引入網址**（貼在 HTML `<head>`）：
  ```html
  <script src="https://cdn.jsdelivr.net/npm/countup.js@2.8.0/dist/countUp.umd.js"></script>
  ```
* **JS 滾動語法**（將 id="result-count" 的數字動態滾動至指定筆數）：
  ```javascript
  const countUp = new countUp.CountUp('result-count', 18, { duration: 1 });
  if (!countUp.error) countUp.start();
  ```

### 5. 🃏 Swiper.js（手機端橫向卡片滑動輪播）
* **CDN 引入網址**（貼在 HTML `<head>`）：
  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />
  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
  ```
* **JS 初始化語法**：
  ```javascript
  const swiper = new Swiper('.swiper-container', {
    slidesPerView: 'auto',
    spaceBetween: 12,
    freeMode: true
  });
  ```
