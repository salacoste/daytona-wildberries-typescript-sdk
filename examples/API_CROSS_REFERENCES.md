# API Cross-References for Examples

Each section lists calls in the example and links to their public declarations in the [SDK source](../src/index.ts). The source links work even when generated API documentation lags behind the SDK. The promotion section also identifies operations shown only as instructions or commented code.

## Getting Started

### 1. quickstart.ts

**Official API**

- https://dev.wildberries.ru/openapi/

**SDK methods**

- [GeneralModule#ping](../src/modules/general/index.ts#L72)
- [GeneralModule#sellerInfo](../src/modules/general/index.ts#L193)
- [GeneralModule#news](../src/modules/general/index.ts#L108)

**Related examples**

[general.ts](./general.ts), [products-categories.ts](./products-categories.ts), [products-crud.ts](./products-crud.ts)

### 2. general.ts

**Official API**

- https://dev.wildberries.ru/openapi/api-information

**SDK methods**

- [GeneralModule#ping](../src/modules/general/index.ts#L72)
- [GeneralModule#news](../src/modules/general/index.ts#L108)
- [GeneralModule#sellerInfo](../src/modules/general/index.ts#L193)

**Related examples**

[quickstart.ts](./quickstart.ts)

## Products Module

### 3. products-categories.ts

**Official API**

- https://dev.wildberries.ru/openapi/item-management#tag/categoriesSubcategoriesAndCharacteristics

**SDK methods**

- [ProductsModule#getParentAll](../src/modules/products/index.ts#L110)
- [ProductsModule#getObjectAll](../src/modules/products/index.ts#L145)
- [ProductsModule#getObjectCharc](../src/modules/products/index.ts#L191)

**Related examples**

[products-crud.ts](./products-crud.ts), [complete-product-workflow.ts](./complete-product-workflow.ts), [quickstart.ts](./quickstart.ts)

### 4. products-crud.ts

**Official API**

- https://dev.wildberries.ru/openapi/item-management#tag/listings

**SDK methods**

- [ProductsModule#getCardsList](../src/modules/products/index.ts#L743)
- [ProductsModule#createCardsUpload](../src/modules/products/index.ts#L1261)
- [ProductsModule#createCardsUpdate](../src/modules/products/index.ts#L870)
- [ProductsModule#createDeleteTrash](../src/modules/products/index.ts#L935)

**Related examples**

[products-categories.ts](./products-categories.ts), [products-media-pricing.ts](./products-media-pricing.ts), [complete-product-workflow.ts](./complete-product-workflow.ts)

---

### 5. products-media-pricing.ts

**Official API**

- https://dev.wildberries.ru/openapi/item-management#tag/mediaFiles - Media Upload API
- https://dev.wildberries.ru/openapi/item-management#tag/pricesAndDiscounts - Pricing API

**SDK methods**

- [ProductsModule#getCardsList](../src/modules/products/index.ts#L743)
- [ProductsModule#getMediaUploadStatus](../src/modules/products/index.ts#L1483)
- [ProductsModule#getHistoryTasks](../src/modules/products/index.ts#L1655)
- [ProductsModule#getGoodsTask](../src/modules/products/index.ts#L1685)
- [ProductsModule#getGoodsFilter](../src/modules/products/index.ts#L1782)
- [ProductsModule#createGoodsFilter](../src/modules/products/index.ts#L1815)
- [ProductsModule#createMediaSave](../src/modules/products/index.ts#L1423)
- [ProductsModule#createUploadTask](../src/modules/products/index.ts#L1515)

**Related examples**

- [products-crud.ts](./products-crud.ts) - Create product first
- [complete-product-workflow.ts](./complete-product-workflow.ts) - Full workflow including media/pricing

---

### 6. products-warehouse-stock.ts

**Official API**

- https://dev.wildberries.ru/openapi/item-management#tag/sellerWarehouses - Warehouse API
- https://dev.wildberries.ru/openapi/item-management#tag/sellerWarehousesInventory - Stock API

**SDK methods**

- [ProductsModule#offices](../src/modules/products/index.ts#L2005)
- [ProductsModule#createWarehouse](../src/modules/products/index.ts#L2060)
- [ProductsModule#warehouses](../src/modules/products/index.ts#L2030)
- [ProductsModule#updateStock](../src/modules/products/index.ts#L1949)
- [ProductsModule#getStocks](../src/modules/products/index.ts#L1917)
- [ProductsModule#updateWarehouse](../src/modules/products/index.ts#L2091)
- [ProductsModule#deleteStock](../src/modules/products/index.ts#L1978)

**Related examples**

- [products-crud.ts](./products-crud.ts) - Create products before managing stock
- [complete-product-workflow.ts](./complete-product-workflow.ts) - Full workflow with stock setup

---

### 7. complete-product-workflow.ts

**Official API**

- https://dev.wildberries.ru/openapi/work-with-products - Complete Products API

**SDK methods**

- [ProductsModule#getParentAll](../src/modules/products/index.ts#L110)
- [ProductsModule#getObjectAll](../src/modules/products/index.ts#L145)
- [ProductsModule#getObjectCharc](../src/modules/products/index.ts#L191)
- [ProductsModule#createCardsUpload](../src/modules/products/index.ts#L1261)
- [ProductsModule#getCardsList](../src/modules/products/index.ts#L743)
- [ProductsModule#createUploadTask](../src/modules/products/index.ts#L1515)
- [ProductsModule#warehouses](../src/modules/products/index.ts#L2030)
- [ProductsModule#updateStock](../src/modules/products/index.ts#L1949)

**Related examples**

- [products-categories.ts](./products-categories.ts) - Step 1: Category navigation
- [products-crud.ts](./products-crud.ts) - Step 2: Product creation
- [products-media-pricing.ts](./products-media-pricing.ts) - Steps 3-4: Media and pricing
- [products-warehouse-stock.ts](./products-warehouse-stock.ts) - Step 5: Stock management

---

## Orders Module

### 8. orders-fbs-processing.ts

**Official API**

- https://dev.wildberries.ru/openapi/orders-fbs#tag/fbsAssemblyOrders - FBS Orders API

**SDK methods**

- [OrdersFbsModule#getOrdersNew](../src/modules/orders-fbs/index.ts#L236)
- [OrdersFbsModule#orders](../src/modules/orders-fbs/index.ts#L267)
- [OrdersFbsModule#getOrderStatuses](../src/modules/orders-fbs/index.ts#L1073)

**Related examples**

- [orders-fbs-fulfillment.ts](./orders-fbs-fulfillment.ts) - Complete FBS fulfillment workflow

---

### 9. orders-fbs-fulfillment.ts

**Official API**

- https://dev.wildberries.ru/openapi/orders-fbs#tag/fbsSupplies - FBS Supplies API
- https://dev.wildberries.ru/openapi/orders-fbs#tag/fbsAssemblyOrders - Stickers API

**SDK methods**

- [OrdersFbsModule#getOrdersNew](../src/modules/orders-fbs/index.ts#L236)
- [OrdersFbsModule#createSupply](../src/modules/orders-fbs/index.ts#L732)
- [OrdersFbsModule#addOrdersToSupply](../src/modules/orders-fbs/index.ts#L1133)
- [OrdersFbsModule#deleteSupply](../src/modules/orders-fbs/index.ts#L784)
- [OrdersFbsModule#getOrderStatuses](../src/modules/orders-fbs/index.ts#L1073)
- [OrdersFbsModule#createOrdersSticker](../src/modules/orders-fbs/index.ts#L358)
- [OrdersFbsModule#updateSuppliesDeliver](../src/modules/orders-fbs/index.ts#L876)
- [OrdersFbsModule#getSuppliesBarcode](../src/modules/orders-fbs/index.ts#L905)
- [OrdersFbsModule#supplies](../src/modules/orders-fbs/index.ts#L681)

**Related examples**

- [orders-fbs-processing.ts](./orders-fbs-processing.ts) - Get orders before fulfillment
- [integration-product-order-finance.ts](./integration-product-order-finance.ts) - Full product-to-payout workflow

---

### 10. orders-fbw-fulfillment.ts

**Official API**

- https://dev.wildberries.ru/openapi/orders-fbw#tag/suppliesInformation - FBW Supplies API
- https://dev.wildberries.ru/openapi/rates#tag/supplyRates/operation/getV1AcceptanceCoefficients - Acceptance Coefficients API

**SDK methods**

- [OrdersFbwModule#warehouses](../src/modules/orders-fbw/index.ts#L86)
- [TariffsModule#getAcceptanceCoefficients](../src/modules/tariffs/index.ts#L151)
- [OrdersFbwModule#createAcceptanceOption](../src/modules/orders-fbw/index.ts#L61)
- [OrdersFbwModule#transitTariffs](../src/modules/orders-fbw/index.ts#L107)
- [OrdersFbwModule#listSupplies](../src/modules/orders-fbw/index.ts#L130)
- [OrdersFbwModule#getSupply](../src/modules/orders-fbw/index.ts#L161)
- [OrdersFbwModule#getSuppliesGood](../src/modules/orders-fbw/index.ts#L189)
- [OrdersFbwModule#getSuppliesPackage](../src/modules/orders-fbw/index.ts#L222)

**Related examples**

- [products-crud.ts](./products-crud.ts) - Create products before FBW supply

---

### 11. in-store-pickup-workflow.ts

**Official API**

- https://dev.wildberries.ru/openapi/in-store-pickup#tag/inStorePickupAssemblyOrders - Pickup Orders API

**SDK methods**

- [InStorePickupModule#getOrdersNew](../src/modules/in-store-pickup/index.ts#L58)
- [InStorePickupModule#confirmBulk](../src/modules/in-store-pickup/index.ts#L83)
- [InStorePickupModule#setSgtinBulk](../src/modules/in-store-pickup/index.ts#L431)
- [InStorePickupModule#setImeiBulk](../src/modules/in-store-pickup/index.ts#L487)
- [InStorePickupModule#prepareBulk](../src/modules/in-store-pickup/index.ts#L117)
- [InStorePickupModule#createClientIdentity](../src/modules/in-store-pickup/index.ts#L171)
- [InStorePickupModule#receiveBulk](../src/modules/in-store-pickup/index.ts#L199)
- [InStorePickupModule#createOrdersClient](../src/modules/in-store-pickup/index.ts#L147)
- [InStorePickupModule#checkMetaValidation](../src/modules/in-store-pickup/index.ts#L555)
- [InStorePickupModule#setUinBulk](../src/modules/in-store-pickup/index.ts#L459)
- [InStorePickupModule#setGtinBulk](../src/modules/in-store-pickup/index.ts#L515)
- [InStorePickupModule#deleteMetaBulk](../src/modules/in-store-pickup/index.ts#L397)
- [InStorePickupModule#getClickCollectOrders](../src/modules/in-store-pickup/index.ts#L295)
- [InStorePickupModule#getStatusesBulk](../src/modules/in-store-pickup/index.ts#L265)
- [InStorePickupModule#rejectBulk](../src/modules/in-store-pickup/index.ts#L233)
- [InStorePickupModule#cancelBulk](../src/modules/in-store-pickup/index.ts#L325)

**Related examples**

- [orders-fbs-processing.ts](./orders-fbs-processing.ts) - Compare FBS vs pickup workflows

---

## Finances Module

### 12. finances-balance-transactions.ts

**Official API**

- https://dev.wildberries.ru/openapi/documents-and-accounting#tag/balance - Balance API
- https://dev.wildberries.ru/openapi/documents-and-accounting - Transactions API

**SDK methods**

- [FinancesModule#getAccountBalance](../src/modules/finances/index.ts#L48)
- [FinancesModule#getSalesReportsDetailed](../src/modules/finances/index.ts#L254)
- [FinancesModule#getDocumentsCategories](../src/modules/finances/index.ts#L73)
- [FinancesModule#getDocumentsList](../src/modules/finances/index.ts#L103)

**Related examples**

- [finances-reports-payouts.ts](./finances-reports-payouts.ts) - Financial reporting
- [financial-reconciliation.ts](./financial-reconciliation.ts) - Transaction reconciliation

---

### 13. finances-reports-payouts.ts

**Official API**

- https://dev.wildberries.ru/openapi/documents-and-accounting#tag/financialReports - Reports API
- https://dev.wildberries.ru/openapi/documents-and-accounting - Payouts API

**SDK methods**

- [ReportsModule#getPaidStorageTaskStatus](../src/modules/reports/index.ts#L382)
- [ReportsModule#paidStorage](../src/modules/reports/index.ts#L362)
- [ReportsModule#downloadPaidStorageReport](../src/modules/reports/index.ts#L402)
- [FinancesModule#getDocumentsList](../src/modules/finances/index.ts#L103)
- [FinancesModule#getDocumentsDownload](../src/modules/finances/index.ts#L141)
- [FinancesModule#getSalesReportsList](../src/modules/finances/index.ts#L212)
- [FinancesModule#getSalesReportsDetailedByReportId](../src/modules/finances/index.ts#L298)
- [FinancesModule#getAcquiringReportsList](../src/modules/finances/index.ts#L344)

**Related examples**

- [finances-balance-transactions.ts](./finances-balance-transactions.ts) - Balance and transactions
- [financial-reconciliation.ts](./financial-reconciliation.ts) - Reconcile reports with transactions

---

### 14. financial-reconciliation.ts

**Official API**

- https://dev.wildberries.ru/openapi/documents-and-accounting - Finance API
- https://dev.wildberries.ru/openapi/reports - Statistics API (sales data)

**SDK methods**

- [FinancesModule#getSalesReportsDetailed](../src/modules/finances/index.ts#L254)
- [ReportsModule#getSupplierSales](../src/modules/reports/index.ts#L121)

**Related examples**

- [finances-balance-transactions.ts](./finances-balance-transactions.ts) - Transaction retrieval
- [finances-reports-payouts.ts](./finances-reports-payouts.ts) - Financial reports
- [business-dashboard.ts](./business-dashboard.ts) - Dashboard integration

---

## Analytics & Reports Module

### 15. analytics-dashboard.ts

**Official API**

- https://dev.wildberries.ru/openapi/analytics - Analytics API

**SDK methods**

- [AnalyticsModule#getNmReportDownloads](../src/modules/analytics/index.ts#L76)
- [AnalyticsModule#getSalesFunnelProducts](../src/modules/analytics/index.ts#L532)
- [AnalyticsModule#createTableGroup](../src/modules/analytics/index.ts#L247)
- [AnalyticsModule#getSalesFunnelProductsHistory](../src/modules/analytics/index.ts#L567)
- [AnalyticsModule#getSalesFunnelGroupedHistory](../src/modules/analytics/index.ts#L603)
- [AnalyticsModule#createNmReportDownload](../src/modules/analytics/index.ts#L114)
- [AnalyticsModule#getDownloadsFile](../src/modules/analytics/index.ts#L183)
- [AnalyticsModule#getWbWarehousesStock](../src/modules/analytics/index.ts#L669)

**Related examples**

- [reports-analytics.ts](./reports-analytics.ts) - Operational reports
- [business-dashboard.ts](./business-dashboard.ts) - Multi-module dashboard
- [export-to-bi.ts](./export-to-bi.ts) - BI export

---

### 16. reports-analytics.ts

**Official API**

- https://dev.wildberries.ru/openapi/reports - Statistics/Reports API

**SDK methods**

- [ReportsModule#acceptanceReport](../src/modules/reports/index.ts#L297)
- [ReportsModule#getAcceptanceReportTaskStatus](../src/modules/reports/index.ts#L320)
- [ReportsModule#downloadAcceptanceReport](../src/modules/reports/index.ts#L340)
- [ReportsModule#getSupplierStocks](../src/modules/reports/index.ts#L53)
- [ReportsModule#getSupplierOrders](../src/modules/reports/index.ts#L87)
- [ReportsModule#getSupplierSales](../src/modules/reports/index.ts#L121)
- [ReportsModule#createAnalyticsExciseReport](../src/modules/reports/index.ts#L147)
- [ReportsModule#warehouseRemains](../src/modules/reports/index.ts#L173)
- [ReportsModule#getWarehouseRemainsTaskStatus](../src/modules/reports/index.ts#L203)
- [ReportsModule#downloadWarehouseRemainsReport](../src/modules/reports/index.ts#L223)

**Related examples**

- [analytics-dashboard.ts](./analytics-dashboard.ts) - Analytics dashboard
- [financial-reconciliation.ts](./financial-reconciliation.ts) - Sales data for reconciliation

---

## Communications Module

### 17. customer-support.ts

**Official API**

- https://dev.wildberries.ru/openapi/customer-communication#tag/buyersChat - Chat API
- https://dev.wildberries.ru/openapi/customer-communication#tag/questions - Questions API
- https://dev.wildberries.ru/openapi/customer-communication#tag/feedbacks - Reviews API

**SDK methods**

- [CommunicationsModule#getSellerChats](../src/modules/communications/index.ts#L620)
- [CommunicationsModule#getSellerEvents](../src/modules/communications/index.ts#L651)
- [CommunicationsModule#createSellerMessage](../src/modules/communications/index.ts#L696)
- [CommunicationsModule#questions](../src/modules/communications/index.ts#L185)
- [CommunicationsModule#updateQuestion](../src/modules/communications/index.ts#L223)
- [CommunicationsModule#feedbacks](../src/modules/communications/index.ts#L347)
- [CommunicationsModule#createFeedbacksAnswer](../src/modules/communications/index.ts#L384)
- [CommunicationsModule#updateFeedbacksAnswer](../src/modules/communications/index.ts#L410)

**Related examples**

- [customer-engagement.ts](./customer-engagement.ts) - Reviews and Q&A prioritization
- [communications-customer-engagement.ts](./communications-customer-engagement.ts) - Complete communications workflow

---

### 18. customer-engagement.ts

**Official API**

- https://dev.wildberries.ru/openapi/customer-communication#tag/feedbacks - Reviews API
- https://dev.wildberries.ru/openapi/customer-communication#tag/questions - Questions API

**SDK methods**

- [CommunicationsModule#feedbacks](../src/modules/communications/index.ts#L347)
- [CommunicationsModule#questions](../src/modules/communications/index.ts#L185)

**Related examples**

- [customer-support.ts](./customer-support.ts) - Chat and Q&A management
- [communications-customer-engagement.ts](./communications-customer-engagement.ts) - Complete workflow

---

### 19. communications-customer-engagement.ts

**Official API**

- https://dev.wildberries.ru/openapi/customer-communication - Complete Communications API

**SDK methods**

- [CommunicationsModule#getSellerChats](../src/modules/communications/index.ts#L620)
- [CommunicationsModule#getSellerEvents](../src/modules/communications/index.ts#L651)
- [CommunicationsModule#questions](../src/modules/communications/index.ts#L185)
- [CommunicationsModule#feedbacks](../src/modules/communications/index.ts#L347)

**Related examples**

- [customer-support.ts](./customer-support.ts) - Individual channel management
- [customer-engagement.ts](./customer-engagement.ts) - Review/Q&A prioritization

---

## Other Modules

### 20. tariffs-pricing-calculator.ts

**Official API**

- https://dev.wildberries.ru/openapi/rates - Tariffs API

**SDK methods**

- [TariffsModule#getTariffsCommission](../src/modules/tariffs/index.ts#L44)
- [TariffsModule#getTariffsBox](../src/modules/tariffs/index.ts#L72)
- [TariffsModule#getTariffsReturn](../src/modules/tariffs/index.ts#L116)

**Related examples**

- [products-crud.ts](./products-crud.ts) - Product pricing
- [finances-balance-transactions.ts](./finances-balance-transactions.ts) - Fee verification

---

### 21. promotion-campaign-automation.ts

**Official API**

- https://dev.wildberries.ru/openapi/promotion - Promotion API

**SDK methods**

- [PromotionModule#getAdvBalance](../src/modules/promotion/index.ts#L237)
- [PromotionModule#getAdvertsV3](../src/modules/promotion/index.ts#L1329)

**Shown for reference only**

- [PromotionModule#createCampaign](../src/modules/promotion/index.ts#L1503)
- [PromotionModule#getAdvV4Fullstats](../src/modules/promotion/index.ts#L521)
- [PromotionModule#postV2Budget](../src/modules/promotion/index.ts#L280)
- [PromotionModule#createBudgetDeposit](../src/modules/promotion/index.ts#L307)
- [PromotionModule#startCampaign](../src/modules/promotion/index.ts#L1602)
- [PromotionModule#pauseCampaign](../src/modules/promotion/index.ts#L1634)
- [PromotionModule#getAdvStop](../src/modules/promotion/index.ts#L187)
- [PromotionModule#updateBids](../src/modules/promotion/index.ts#L1823)

**Related examples**

- [products-crud.ts](./products-crud.ts) - Products to promote
- [analytics-dashboard.ts](./analytics-dashboard.ts) - Campaign performance tracking

---

## Integration Examples

### 22. integration-product-order-finance.ts

**Official API**

- https://dev.wildberries.ru/openapi/ - Multi-module integration

**SDK methods**

- [ProductsModule#getParentAll](../src/modules/products/index.ts#L110)
- [OrdersFbsModule#getOrdersNew](../src/modules/orders-fbs/index.ts#L236)
- [OrdersFbsModule#orders](../src/modules/orders-fbs/index.ts#L267)
- [OrdersFbsModule#getOrderStatuses](../src/modules/orders-fbs/index.ts#L1073)
- [FinancesModule#getAccountBalance](../src/modules/finances/index.ts#L48)
- [FinancesModule#getSalesReportsDetailed](../src/modules/finances/index.ts#L254)
- [FinancesModule#getSalesReportsList](../src/modules/finances/index.ts#L212)

**Related examples**

- [complete-product-workflow.ts](./complete-product-workflow.ts) - Product setup (Part 1)
- [orders-fbs-fulfillment.ts](./orders-fbs-fulfillment.ts) - Order fulfillment (Part 2)
- [financial-reconciliation.ts](./financial-reconciliation.ts) - Financial tracking (Part 3)

---

### 23. business-dashboard.ts

**Official API**

- https://dev.wildberries.ru/openapi/ - Multi-module dashboard

**SDK methods**

- [FinancesModule#getAccountBalance](../src/modules/finances/index.ts#L48)
- [FinancesModule#getSalesReportsDetailed](../src/modules/finances/index.ts#L254)
- [AnalyticsModule#getSalesFunnelProducts](../src/modules/analytics/index.ts#L532)
- [CommunicationsModule#feedbacks](../src/modules/communications/index.ts#L347)

**Related examples**

- [analytics-dashboard.ts](./analytics-dashboard.ts) - Analytics component
- [finances-balance-transactions.ts](./finances-balance-transactions.ts) - Financial component
- [customer-engagement.ts](./customer-engagement.ts) - Customer sentiment component
- [export-to-bi.ts](./export-to-bi.ts) - Data export

---

### 24. export-to-bi.ts

**Official API**

- https://dev.wildberries.ru/openapi/ - Multi-module data export

**SDK methods**

- [FinancesModule#getSalesReportsDetailed](../src/modules/finances/index.ts#L254)
- [ReportsModule#getSupplierSales](../src/modules/reports/index.ts#L121)
- [CommunicationsModule#feedbacks](../src/modules/communications/index.ts#L347)
- [FinancesModule#getAccountBalance](../src/modules/finances/index.ts#L48)

**Related examples**

- [business-dashboard.ts](./business-dashboard.ts) - Real-time dashboard
- [analytics-dashboard.ts](./analytics-dashboard.ts) - Analytics integration
- [financial-reconciliation.ts](./financial-reconciliation.ts) - Financial data integration

---

## Orders DBS Module

### 25. orders-dbs-marking-details.ts

**SDK methods**

- [OrdersDbsModule#getMarkingDetails](../src/modules/orders-dbs/index.ts#L903) — typed DBS marking read in 7.1.0.
