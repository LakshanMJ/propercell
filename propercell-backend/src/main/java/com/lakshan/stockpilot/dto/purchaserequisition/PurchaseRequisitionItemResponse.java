
package com.lakshan.stockpilot.dto.purchaserequisition;

public class PurchaseRequisitionItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private Integer requestedQuantity;

    public PurchaseRequisitionItemResponse(
            Long id,
            Long productId,
            String productName,
            Integer requestedQuantity) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.requestedQuantity = requestedQuantity;
    }

    public Long getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Integer getRequestedQuantity() {
        return requestedQuantity;
    }
}
