# 寵物友善地圖前端開發規格與執行指南 (For 小星)

本文件整合今日討論之四大項頁面設計規格、視覺風格定案、預設示意圖片，以及前端開發執行步驟。請參照本指南與 `stores-v3.json` 進行畫面切版與功能串接。

---

## 一、 今日討論內容與設計規格

### 1. 主頁面佈局與動態聯動篩選邏輯
* **版面配置**：
  * 電腦/平板端（Width >= 1024px）：採一體化雙/三欄配置。左側固定 380px 寬度之篩選面板，中間為店家列表，右側為詳細資訊頁。中間與右側欄位設定獨立滾動軸 (`height: 100vh; overflow-y: auto;`)，確保右側詳細頁往下捲動時，中間列表頁不會連帶滑動。
  * 手機端（Width < 1024px）：提供頂部「地圖視圖 / 清單視圖」切換頁籤，配合底部滑動抽屜式面板（Bottom Sheet）。
* **動態條件過濾 (Dynamic Disabling)**：
  * 當類別切換為「公園綠地」時，將「餐廳細分類別膠囊」及不適用公園之條款（開放室內區、提供寵物餐、可上椅子、有時間限制、提供 Wi-Fi/插座）自動設為停用狀態（disabled，透明度 40%）並取消勾選。
  * 當切換回「餐廳/咖啡」或「全選」時，恢復所有標籤之可勾選狀態。

### 2. 「我的收藏 (Favorites)」專區與雙向切換邏輯 (新功能)
* **頂部按鈕**：Header / 導覽列放置 `[ ❤️ 我的收藏 (N) ]` 按鈕，括號內顯示目前已收藏店家總數。
* **點擊切換**：點擊 `[ ❤️ 我的收藏 ]` 時，清單僅渲染已被收藏之店家；再次點擊或切換回「全部」時恢復地圖/全部列表。
* **愛心雙向切換 (Toggle Favorite)**：
  * **點擊愛心（未收藏 ➔ 已收藏）**：愛心變紅實心，該店家 ID 加入 `localStorage`，收藏筆數 `+1`。
  * **再次點擊愛心（已收藏 ➔ 取消收藏）**：愛心變回空心，該店家 ID 從 `localStorage` 移除，收藏筆數 `-1`。
  * **即時連動**：若使用者目前正處於「我的收藏」專區頁面，取消收藏時該店家會**立即從列表中消失**。

### 3. 毛孩避坑相容器 (Pet Fit & Compatibility Checker)
* **頂部下拉選單欄 (Dropdown Bar)**：搜尋列下方提供 `[ 🐶 體型 ▾ ] [ 🛒 配備 ▾ ] [ 🐱 貓咪社交 ▾ ] [ 🍖 偏好 ▾ ]` 可選欄位。
* **可填可不填原則**：不填不影響主要列表結果筆數；填寫後當點開店家時，詳細頁頂部跳出對應的相容警示標籤（🟢 100% 完美相容 ｜ ⚠️ 避坑提醒 ｜ 🔴 衝突警告）。

### 4. 店家詳細頁面 (Place Detail View)
* **包含區塊**：
  * 頂部 16:9 門面街景圖、名稱與 0.0~5.0 星級友善度分級。
  * 聯絡與規章資訊格：電話 (`phone`)、營業時間 (`opening_hours`)、用餐時間限制 (`time_limit_desc`)、地址 (`address`)。
  * 12 項寵物條款網格標籤。
  * 精簡地圖視窗 (220px~300px 高度)。
  * 行動按鈕：Google 導航超連結、一鍵分享 (`navigator.share`)、`[ 🚨 發現資訊有誤？回報異動 ]` Mock 彈窗與 Toast 提示、愛心收藏切換。
  * 社群評價區與新留言輸入表單。

### 5. 手機端 RWD 與跨裝置引導 Modal
* **手機端 Bottom Sheet**：75px 收合列 ＋ 85% 螢幕高度展開篩選抽屜。
* **跨裝置 3 步驟 Onboarding Modal**：
  * Step 1：多條件篩選與公園自動排除。
  * Step 2：毛孩避坑相容器介紹。
  * Step 3：門面街景、電話限時與評價回報。

### 6. 視覺風格與 Icon 定案（方案 C：活力都會風）
* **主色系**：活力薄荷綠 (`#2EC4B6`) ｜ **輔助色**：檸檬金黃 (`#FF9F1C`)
* **Icon 庫**：建議採用 Lucide Icons 或 Google Material Symbols 向量圖示庫。

---

## 二、 預設結果圖示與介面預覽

小星可直接對照專案目錄下的預覽圖檔進行切版與樣式對齊：

1. **`ui_style_option_fresh.png`**：方案 C 活力都會風視覺整體色彩預覽圖
2. **`option_c_icon_set.png`**：方案 C 專屬 Icon 標籤與按鈕圖示集
3. **`pet_map_desktop_corrected_ui.png`**：桌面端一體化版面與獨立滾動軸成果圖
4. **`pet_map_mobile_drawers_ui.png`**：手機端 85% 篩選抽屜與詳細頁面滑出成果圖

---

## 三、 小星開發執行步驟指南

### Step 1: 資料庫載入與 Favorites 狀態管理
```javascript
// LocalStorage 持久化收藏狀態
let favorites = JSON.parse(localStorage.getItem('pet_map_favorites') || '[]');

function toggleFavorite(storeId) {
  if (favorites.includes(storeId)) {
    favorites = favorites.filter(id => id !== storeId);
  } else {
    favorites.push(storeId);
  }
  localStorage.setItem('pet_map_favorites', JSON.stringify(favorites));
  updateFavoritesUI();
}
```

### Step 2: 實現「我的收藏」篩選視圖
```javascript
function getFilteredStores() {
  let result = stores;
  
  // 若切換至「我的收藏」分頁
  if (currentTab === 'favorites') {
    result = result.filter(store => favorites.includes(store.id));
  }
  
  // 搭配條件篩選...
  return result;
}
```

### Step 3: 回報異動 Mock 彈窗與 Toast 提示
當使用者點擊「回報異動」時，跳出 Modal 讓使用者勾選問題，送出後觸發以下 Toast 提示：
```javascript
function handleReportSubmit() {
  closeModal();
  showToast('🟢 感謝您的熱心回報！資料將於小編審核後更新。');
}
```
