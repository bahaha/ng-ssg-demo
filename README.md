# NgSsr - Angular SSG 與增量式靜態再生範例（Incremental Static Regeneration Demo）

本專案示範一種適用於 **Angular 應用程式**、資料更新頻率較低的 **進階靜態網站生成（SSG, Static Site Generation）策略**。  
它採用「混合式架構」——結合靜態預先渲染與前端資料即時更新，達成 **SEO 最佳化、性能提升與資料準確性** 之間的平衡。

## 概念說明

此示範專案實作一套實用的 SSG 策略，適用於同時需要 **SEO 最佳化** 與 **資料即時性** 的應用場景。  
整體方法依賴下列三項核心機制：

1. **完整建置流程（Full Build Pipeline）** – 用於初次部署的完整靜態網站生成  
2. **增量式補丁建置（Incremental Patch Builds）** – 僅針對變更內容進行選擇性預渲染，避免全站重建  
3. **前端資料活化（Client-Side Hydration）** – 初次渲染後自動抓取最新資料，確保呈現內容準確  

### 流程示意

```mermaid
sequenceDiagram
    participant CI as CI/CD Pipeline
    participant Build as Build Process
    participant CDN as CDN/Static Hosting
    participant User as User Browser
    participant API as Data Source API

    Note over CI,CDN: 初次部署
    CI->>Build: 觸發完整建置
    Build->>API: 取得所有路由資料
    Build->>Build: 預先渲染靜態頁面
    Build->>CDN: 部署所有靜態資產

    Note over CI,CDN: 增量更新
    CI->>Build: 觸發補丁建置（指定路由）
    Build->>API: 僅取得更新的路由資料
    Build->>Build: 預先渲染受影響頁面
    Build->>CDN: 只上傳更新後的資產

    Note over User,API: 使用者請求階段
    User->>CDN: 請求 /pokemon-by-id/123/
    CDN->>User: 回傳預渲染 HTML（快速且 SEO 友善）
    User->>User: 啟動 Angular Hydration
    User->>API: afterNextRender() - 抓取最新資料
    API->>User: 回傳新資料
    User->>User: 更新 UI 顯示最新內容
```

### 策略優點

- **SEO 友好** — 搜尋引擎直接獲得已完整渲染的 HTML  
- **載入快速** — 預渲染頁面可直接從 CDN 快取中即時回應  
- **資料即時** — 前端額外抓取確保使用者看到最新內容  
- **成本效益高** — 增量建置降低 CI/CD 時間與部署成本  
- **可無限擴充** — 完全靜態資產可於 CDN 無限水平擴充  

## 示範操作

### 可用指令

```bash
# 模擬完整 CI/CD 流程（包含完整建置與增量建置）
npm run demo:pipeline

# 本機服務模擬 CDN 資料夾內容
npm run demo:serve
```

### 示範步驟

#### 第 1 步：執行建置流程模擬

```bash
npm run demo:pipeline
```

此指令模擬一個完整的部署生命週期：

1. **完整建置** – 為所有路由產生靜態頁面  
2. **補丁建置** – 針對特定路由進行增量更新  
3. 生成結果儲存在 `demo/cdn/` 資料夾中  

#### 第 2 步：啟動靜態網站服務

```bash
npm run demo:serve
```

此指令會在本機啟動一個 HTTP 伺服器（port 55688）以服務 `demo/cdn/` 內容。

#### 第 3 步：測試成果

前往  
[http://localhost:55688/pokemon-by-id/123/](http://localhost:55688/pokemon-by-id/123/)

**預期行為：**

1. **瞬間載入** — 頁面立即顯示預渲染的 Pokémon 資料  
2. **SEO 友好** — 檢視原始碼可見完整 HTML  
3. **資料更新** — Angular hydration 後，`afterNextRender()` 自動抓取最新 API 資料  
4. **無縫切換** — UI 以無閃爍的方式更新最新內容  

#### 第 4 步：觀察網路請求流程

開啟瀏覽器 DevTools → Network 面板，可觀察：

- 初始 HTML 自「CDN」回傳（預先渲染）  
- JS Bundle 載入並啟動 Angular  
- XHR/Fetch 向 Pokémon API 抓取最新資料  
- 畫面更新為即時資料內容  

## 常見疑慮與考量

### Q：使用者一開始可能看到舊資料，這不會造成困惑或不信任感嗎？

**A：** 可透過以下方式處理：

- **快速更新視窗** — 初次渲染與資料更新間隔通常低於 500ms  
- **視覺提示** — 在更新階段加入 loading indicator 或淡化提示  
- **適用場景選擇** — 建議用於半靜態內容（產品目錄、文件、文章等）  
- **更新頻率控制** — 可依內容變更情況設定手動或排程觸發 patch build  

若專案屬於即時資料，應採用 SSR 或 CSR。

### Q：為什麼選 SSG 而非 SSR？兩者差異在哪？

**A：** 因內容更新不頻繁，靜態生成較具優勢。

| 面向 | SSG（靜態網站生成） | SSR（伺服器端渲染） |
|------|--------------------|--------------------|
| **渲染時機** | 建置階段（預先） | 請求階段（即時） |
| **伺服器需求** | 無（純靜態檔案） | 需長駐 Node.js 伺服器 |
| **效能** | 即時載入（CDN） | 依請求渲染稍慢 |
| **可擴充性** | 無限（全球 CDN） | 受限於伺服器負載 |
| **成本** | 低（CDN + 儲存空間） | 高（伺服器運行成本） |
| **資料新鮮度** | 更新前略舊 | 隨請求即時更新 |
| **更新速度** | 需重新建置 + 部署 | 可即時更新 |
| **SEO** | 優秀 | 優秀 |
| **適用內容** | 更新不頻繁 | 更新頻繁 |
| **基礎設施** | 簡單（CDN 即可） | 複雜（需 Node.js Hosting） |

**選用 SSG 的理由：**

- 更新頻率低，無需 24/7 Node.js  
- 成本低廉，僅 CDN 儲存與頻寬支出  
- 效能卓越，CDN Edge 節點即時提供內容  
- 架構簡單，無伺服器維運負擔  
- 高可靠性，少錯誤點  
- 透過 `afterNextRender()` 補強資料新鮮度  

### Q：Patch Build 應該多久執行一次？

**A：** 依內容更新模式決定：

- **即時觸發（On-Demand）** — CMS 更新即觸發 Build  
- **定期排程（Scheduled）** — 每小時／每日執行  
- **混合策略（Hybrid）** — 批量更新排程 + 緊急更新即時觸發  

### Q：若頁面不在預渲染清單中該怎麼辦？

- **完整預建** — 路由有限時可全部生成  
- **404 處理** — 設定自訂 404 頁面  
- **選擇性預建** — 針對熱門頁面生成  
- **SSR 備援** — 不存在頁面交由 Node 即時渲染  
- **前端導向路由** — Angular 客端處理錯誤頁面  

### Q：這方式對 CDN 成本有何影響？

- **頻寬降低** — 資料於 Edge 緩存  
- **上傳最小化** — 補丁僅傳更新檔案  
- **API 成本** — 可增加客端快取策略  
- **快取清除** — 僅清理變更路由的 CDN 緩存  

### Q：與 Next.js 的 Incremental Static Regeneration（ISR）差別？

- **目標一致** — 靜態生成 + 即時更新  
- **實作不同** — Angular 採補丁建置 + 前端更新  
- **控制更細** — 明確決定更新時機與頁面  
- **取捨關係** — 需人工流程但更彈性  
- **同屬 SSG 流派** — 均以靜態生成為基礎  

### Q：能否用於需登入的內容？

- **公開內容** — 完全適用  
- **登入頁面** — 不建議預渲染  
- **混合架構** — 公開頁面用 SSG，私有頁面用 SSR/CSR  
- **個人化** — 可採靜態基底 + 前端個人化渲染  

## 延伸資源

- [Angular SSG / Prerender 官方文件](https://angular.dev/guide/prerendering)  
- [Angular SSR 官方文件](https://angular.dev/guide/ssr)  
- [Angular CLI 工具與指令參考](https://angular.dev/tools/cli)  
- [Pokémon API 文件](https://pokeapi.co/docs/v2)  

### 專案結構說明

```
ng-ssr/
├── src/app/
│   ├── pokemon-list.component.ts      # 列表頁
│   ├── pokemon-detail.component.ts    # 詳細頁
│   ├── pokemon-by-id.component.ts     # 依 ID 路由頁面
│   └── pokemon.service.ts             # 含 afterNextRender 的資料服務
├── scripts/                           # 建置自動化腳本
├── demo/
│   └── cdn/                          # 模擬的 CDN 輸出資料夾
├── DYNAMIC-PRERENDER.md              # 動態預渲染說明
└── INCREMENTAL-DEPLOY.md             # 增量式部署策略
```
