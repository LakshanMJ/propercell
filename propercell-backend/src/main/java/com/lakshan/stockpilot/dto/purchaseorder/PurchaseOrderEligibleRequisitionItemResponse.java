package com.lakshan.stockpilot.dto.purchaseorder;

public class PurchaseOrderEligibleRequisitionItemResponse {

    private Long purchaseRequisitionId;
    private String purchaseRequisitionStatus;

    private Long purchaseRequisitionItemId;

    private Long warehouseId;
    private String warehouseName;

    private Long productId;
    private String productName;
    private String productSku;

    private Integer requestedQuantity;
    private Long orderedQuantity;
    private Long remainingQuantity;

    public PurchaseOrderEligibleRequisitionItemResponse(
            Long purchaseRequisitionId,
            String purchaseRequisitionStatus,
            Long purchaseRequisitionItemId,
            Long warehouseId,
            String warehouseName,
            Long productId,
            String productName,
            String productSku,
            Integer requestedQuantity,
            Long orderedQuantity,
            Long remainingQuantity
    ) {
        this.purchaseRequisitionId = purchaseRequisitionId;
        this.purchaseRequisitionStatus = purchaseRequisitionStatus;
        this.purchaseRequisitionItemId = purchaseRequisitionItemId;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.productId = productId;
        this.productName = productName;
        this.productSku = productSku;
        this.requestedQuantity = requestedQuantity;
        this.orderedQuantity = orderedQuantity;
        this.remainingQuantity = remainingQuantity;
    }

    public Long getPurchaseRequisitionId() {
        return purchaseRequisitionId;
    }

    public String getPurchaseRequisitionStatus() {
        return purchaseRequisitionStatus;
    }

    public Long getPurchaseRequisitionItemId() {
        return purchaseRequisitionItemId;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public String getWarehouseName() {
        return warehouseName;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getProductSku() {
        return productSku;
    }

    public Integer getRequestedQuantity() {
        return requestedQuantity;
    }

    public Long getOrderedQuantity() {
        return orderedQuantity;
    }

    public Long getRemainingQuantity() {
        return remainingQuantity;
    }
}