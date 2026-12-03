
package com.lakshan.stockpilot.dto.grn;

public class GoodsReceivedNoteItemResponse {

    private Long id;
    private Long deliveryNoteItemId;
    private Long purchaseOrderAllocationId;
    private Long productId;
    private String productName;
    private String productSku;
    private Integer shippedQuantity;
    private Integer receivedQuantity;
    private Integer acceptedQuantity;
    private Integer rejectedQuantity;
    private String rejectionReason;
    private String notes;
    private Long stockMovementId;

    public GoodsReceivedNoteItemResponse(
            Long id,
            Long deliveryNoteItemId,
            Long purchaseOrderAllocationId,
            Long productId,
            String productName,
            String productSku,
            Integer shippedQuantity,
            Integer receivedQuantity,
            Integer acceptedQuantity,
            Integer rejectedQuantity,
            String rejectionReason,
            String notes,
            Long stockMovementId
    ) {
        this.id = id;
        this.deliveryNoteItemId = deliveryNoteItemId;
        this.purchaseOrderAllocationId = purchaseOrderAllocationId;
        this.productId = productId;
        this.productName = productName;
        this.productSku = productSku;
        this.shippedQuantity = shippedQuantity;
        this.receivedQuantity = receivedQuantity;
        this.acceptedQuantity = acceptedQuantity;
        this.rejectedQuantity = rejectedQuantity;
        this.rejectionReason = rejectionReason;
        this.notes = notes;
        this.stockMovementId = stockMovementId;
    }

    public Long getId() {
        return id;
    }

    public Long getDeliveryNoteItemId() {
        return deliveryNoteItemId;
    }

    public Long getPurchaseOrderAllocationId() {
        return purchaseOrderAllocationId;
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

    public Integer getShippedQuantity() {
        return shippedQuantity;
    }

    public Integer getReceivedQuantity() {
        return receivedQuantity;
    }

    public Integer getAcceptedQuantity() {
        return acceptedQuantity;
    }

    public Integer getRejectedQuantity() {
        return rejectedQuantity;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public String getNotes() {
        return notes;
    }

    public Long getStockMovementId() {
        return stockMovementId;
    }
}
