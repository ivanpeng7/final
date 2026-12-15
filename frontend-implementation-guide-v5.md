# 毛孩不踩雷 Paw Go ! —— 寵物友善地圖前端開發規格與執行指南 (v6 全整合版 - For 小星)

本文件完整整合專案討論至今之四大核心頁面規格、獨立滾動與動態過濾邏輯、「毛孩避坑相容器」獨家功能、收藏與異動回報機制、視覺風格定案、預覽圖檔清單，以及 5 大前端互動套件 CDN 懶人包與 JS 範例程式碼。請參照本指南與 `stores-v3.json` 進行畫面切版與功能串接。


> **專案官方名稱**：**毛孩不踩雷 Paw Go !**  
> **核心定位**：台北精準寵物友善規章 ✕ 獨家毛孩避坑相容器

---

## 一、 核心頁面設計與功能規格

### 1. 主頁面佈局與獨立滾動 + 動態聯動篩選邏輯
* **版面配置**：
  * **電腦/平板端（Width >= 1024px）**：採整體無縫、一體連貫之雙欄/三欄配置。左側固定 380px 寬度之篩選面板，中間為店家列表，右側為詳細資訊頁。
  * **獨立滾動軸 (Independent Scrollbars)**：中間店家列表與右側詳細資訊頁需分別設定獨立的垂直滾動容器 (`height: 100vh; overflow-y: auto;`)。當使用者在右側詳細頁面向下滾動查看評價時，中間的店家清單與左側篩選面板維持固定，不會被連帶拉動往下滑動。
  * **手機端（Width < 1024px）**：提供頂部「地圖視圖 / 清單視圖」切換頁籤，配合底部滑動抽屜式面板（Bottom Sheet）。
* **動態條件過濾 (Dynamic Disabling)**：
  * 當類別切換為「公園綠地」時，將「餐廳細分類別膠囊」及不適用公園之 5 項條款（開放室內區、提供寵物餐、可上椅子、有時間限制、提供 Wi-Fi/插座）自動設為停用狀態（`disabled`，透明度 40%）並取消勾選。
  * 當切換回「餐廳/咖啡」或「全選」時，恢復所有標籤之可勾選狀態。

---

### 2. 【獨家亮點功能】毛孩避坑相容器 (Pet Fit & Compatibility Checker)
* **設計理念**：解決飼主「帶毛孩到了現場才發現去不了或環境不適合」的最大痛點，提供個人化動態比對警示。
* **UI 介面形式（下拉式選單 Dropdown List）**：
  在搜尋列旁提供輕量收合式的「🐾 填寫我的毛孩 Profile」選單列（4 個下拉式選單）：
  1. **體型尺寸**：`小型犬 (<10kg)` / `中型犬 (10-20kg)` / `大型犬 (20kg+)`
  2. **出門配備**：`僅用牽繩 (無推車/提籠)` / `有備推車/提籠`
  3. **個性與社交**：`對貓敏感/討厭貓` / `社會化極佳 (親貓親狗)` / `容易緊張吠叫`
  4. **用餐偏好**：`必須吃寵物排餐` / `需提供乾淨水碗`
* **UX 與資料邏輯（可填可不填，不影響主要列表篩選）**：
  * **預設狀態 (未填寫)**：地圖與列表正常顯示所有符合一般搜尋條件的店家，完全不刪減筆數。
  * **填寫狀態 (動態比對與警示)**：不會少掉任何店家，但當使用者點開某店家詳細頁面時，頂部會自動跳出專屬的「相容度警示卡片」：
    * 🟢 **100% 完美相容** (例：大型犬 + 僅牽繩 ➔ 曜日 Party Cafe："大狗狗友善！牽繩可落地，且提供免費寵物水碗與排餐。")
    * ⚠️ **避坑提醒** (例：大型犬 ➔ Toast Chat："店內有 5 隻店貓巡桌；且假日客滿限時 2 小時，大型犬空間較為擁擠。")
    * 🔴 **衝突警告** (例：柴犬 + 對貓敏感 ➔ 極簡咖啡 Minimal Cafe："本店為老字號貓咪咖啡廳，店貓較多，不建議對貓敏感的狗狗前往。")

---

### 3. 「我的收藏 (Favorites)」專區與雙向切換邏輯
* **頂部按鈕**：Header / 導覽列放置 `[ ❤️ 我的收藏 (N) ]` 按鈕，括號內顯示目前已收藏店家總數（例如：`❤️ 我的收藏 (3)`）。
* **點擊分頁切換**：點擊 `[ ❤️ 我的收藏 ]` 時，清單僅渲染已被收藏之店家；再次點擊或切換回「全部」時恢復原本清單。
* **愛心雙向切換 (Toggle Favorite)**：
  * **點擊愛心（未收藏 ➔ 已收藏）**：愛心變紅實心，該店家 ID 加入 `localStorage`，收藏筆數 `+1`。
  * **再次點擊愛心（已收藏 ➔ 取消收藏）**：愛心變回空心，該店家 ID 從 `localStorage` 移除，收藏筆數 `-1`。
  * **即時剔除連動**：若使用者目前正處於「我的收藏」專區分頁中，取消收藏時該店家會**立即從列表中消失**。

---

### 4. 店家詳細頁面 (Place Detail View)
* **包含區塊**：
  * 頂部相容度卡片：依據「毛孩避坑相容器」動態顯示 🟢 / ⚠️ / 🔴 比對提示。
  * 頂部 Banner：16:9 門面街景圖。
  * 標題與分級：店家名稱、0.0 ~ 5.0 星級寵物友善度分級 (`friendly_rating_stars`)、細分類別。
  * 聯絡與規章資訊格：聯絡電話 (`phone`)、營業時間 (`opening_hours`)、用餐時間限制說明 (`time_limit_desc`)、地址 (`address`)。
  * 12 項寵物條款網格：依據 `tags` 狀態渲染綠色（開放/提供）、黃色（提醒/限制）與紅色（無/禁止）標籤。
  * 精簡地圖視窗 (Compact Map Window)：地圖高度維持在 220px 至 300px，呈現周邊地標與定位 Pin。
  * 行動按鈕組：
    1. **開啟 Google 地圖導航**：連結至 `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    2. **一鍵分享**：呼叫 `navigator.share`，降級方案為複製網址至剪貼簿。
    3. **回報異動**：點擊 `[ 🚨 發現資訊有誤？回報異動 ]` 觸發前端 Mock 異動勾選彈窗（勾選規範變更/電話營業時間有誤/歇業搬遷等），送出後觸發 Toast 提示（`🟢 感謝您的熱心回報！資料將於小編審核後更新。`）。
    4. **愛心收藏**：雙向切換 `is_favorite` 狀態並同步至 `localStorage`。
  * 社群評價區：渲染 `reviews` 陣列（含留言日期 `date`、暱稱、毛孩體型與評語），並提供前端新留言輸入表單。

---

### 5. 手機端 RWD 與跨裝置引導 Modal
* **手機端 Bottom Sheet**：
  * 收合狀態（Height: 75px）：顯示已套用條件數與結果筆數。
  * 展開狀態（Height: 85%）：呈現完整三大篩選區塊與底部固定操作列。
* **跨裝置首次進入引導 Modal (Onboarding Modal)**：
  * 適用於桌面端與移動端。
  * 採 3 步驟卡片切換：
    * **Step 1**：多條件精密篩選（12 項條款 ＋ 切換公園自動排除邏輯）。
    * **Step 2**：【獨家亮點】毛孩避坑相容器 🐾（介紹可自由選擇填寫毛孩體型與特性下拉選單，系統自動比對店家規章並跳出相容警示）。
    * **Step 3**：真實門面與評價回報（16:9 街景圖、電話直撥、限時規章與現場留言回報）。

---

### 6. 視覺風格與 Icon 定案（方案 C：活力都會風）
* **主色系**：活力薄荷綠 (`#2EC4B6`)
* **輔助色**：檸檬金黃 (`#FF9F1C`)
* **背景色**：淡薄荷綠 / 灰白 (`#E8F8F5` / `#F8F9FA`)
* **元件圓角**：卡片 12px，膠囊標籤 20px
* **Icon 庫建議**：採用 Lucide Icons 或 Google Material Symbols 向量圖示庫。
* *備註*：專案目錄下之 UI 示意圖僅供色彩氛圍與排版概念參考，實際切版與細節請以本文件規格為主。

---

## 二、 預設結果圖示與介面預覽

小星可直接對照專案目錄下的預覽圖檔進行切版與樣式對齊：

1. **`ui_style_option_fresh.png`**：方案 C 活力都會風視覺整體色彩預覽圖
2. **`option_c_icon_set.png`**：方案 C 專屬 Icon 標籤與按鈕圖示集
3. **`pet_map_desktop_corrected_ui.png`**：桌面端一體化版面與獨立滾動軸成果圖
4. **`pet_map_mobile_drawers_ui.png`**：手機端 85% 篩選抽屜與詳細頁面滑出成果圖

---

## 三、 小星開發執行步驟與 JS 範例程式碼指南

### Step 1: 資料庫載入與 State 狀態管理
* 請引用 `stores-v3.json` 作為初始資料集。
* 建議建立以下 state：
  * `stores`: 原始與篩選後之地點陣列。
  * `filters`: 包含 `category`（主分類）、`selectedTags`（勾選標籤陣列）、`cuisineType`（細分類別）。
  * `petProfile`: 包含 `size` (體型)、`gear` (配備)、`temperament` (社交特性)、`foodPref` (飲食偏好)。
  * `favorites`: 從 `localStorage.getItem('pet_map_favorites')` 載入之 ID 陣列。
  * `currentTab`: `'all'`（全部地點）或 `'favorites'`（我的收藏）。

---

### Step 2: 實現「毛孩避坑相容器」比對函數
```javascript
function getCompatibilityAlert(store, petProfile) {
  if (!petProfile || !petProfile.size) return null;

  const alerts = [];

  // 1. 體型尺寸比對
  if (petProfile.size === 'large' && !store.tags.large_dog_friendly) {
    alerts.push({ type: 'danger', message: '本店空間較有限，僅限 10kg 以下中小型犬入座。' });
  }

  // 2. 裝備比對
  if (petProfile.gear === 'leash_only' && store.tags.need_stroller_or_bag && !store.tags.is_ground_friendly) {
    alerts.push({ type: 'danger', message: '本店要求寵物需全程置於推車或提籠內，無法落地上椅。' });
  }

  // 3. 貓咪社交比對
  if (petProfile.temperament === 'cat_sensitive' && store.tags.has_resident_pet) {
    alerts.push({ type: 'warning', message: '店內有駐店店貓巡桌，對貓咪敏感之狗狗請多加留意。' });
  }

  // 4. 餐飲偏好加分
  if (petProfile.foodPref === 'need_menu' && store.tags.has_pet_menu) {
    alerts.push({ type: 'success', message: '極度推薦！本店提供專屬現做無鹽寵物鮮食餐點 🍖' });
  }

  return alerts;
}
```

---

### Step 3: 實現動態條件過濾邏輯（公園自動停用）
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
    // 自動禁用不適用於公園之標籤
    setDisabledTags(disabledTagsForPark);
    setSelectedTags(prev => prev.filter(tag => !disabledTagsForPark.includes(tag)));
  } else {
    setDisabledTags([]);
  }
}
```

---

### Step 4: 實現「我的收藏」與愛心雙向切換邏輯
```javascript
// LocalStorage 持久化收藏狀態
let favorites = JSON.parse(localStorage.getItem('pet_map_favorites') || '[]');

function toggleFavorite(storeId) {
  if (favorites.includes(storeId)) {
    favorites = favorites.filter(id => id !== storeId);
  } else {
    favorites.push(storeId);
    // 觸發按愛心慶祝粒子
    if (window.confetti) {
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#2EC4B6', '#FF9F1C', '#E71D36']
      });
    }
  }
  localStorage.setItem('pet_map_favorites', JSON.stringify(favorites));
  updateFavoritesUI();
}

function getFilteredStores() {
  let result = stores;
  
  // 若切換至「我的收藏」分頁
  if (currentTab === 'favorites') {
    result = result.filter(store => favorites.includes(store.id));
  }
  
  return result;
}
```

---

### Step 5: 實現導航與分享功能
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

---

### Step 6: 回報異動 Mock 彈窗與 Toast 提示
```javascript
function handleReportSubmit() {
  closeModal();
  showToast('🟢 感謝您的熱心回報！資料將於小編審核後更新。');
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.innerText = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
```

---

### Step 7: 評價新增與 LocalStorage 持久化
```javascript
function handleAddComment(storeId, newReview) {
  const reviewObj = {
    date: new Date().toISOString().split('T')[0],
    author: newReview.author || '熱心飼主',
    pet_type: newReview.petType || '寵物飼主',
    rating: Number(newReview.rating),
    comment: newReview.comment
  };
  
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
