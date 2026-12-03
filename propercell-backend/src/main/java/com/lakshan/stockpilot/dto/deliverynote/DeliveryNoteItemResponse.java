
package com.lakshan.stockpilot.dto.deliverynote;

public class DeliveryNoteItemResponse {

    private Long id;
    private Long purchaseOrderAllocationId;
    private Long productId;
    private String productName;
    private String productSku;
    private Integer shippedQuantity;

    public DeliveryNoteItemResponse(
            Long id,
            Long purchaseOrderAllocationId,
            Long productId,
            String productName,
            String productSku,
            Integer shippedQuantity
    ) {
        this.id = id;
        this.purchaseOrderAllocationId = purchaseOrderAllocationId;
        this.productId = productId;
        this.productName = productName;
        this.productSku = productSku;
        this.shippedQuantity = shippedQuantity;
    }

    public Long getId() {
        return id;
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
}
