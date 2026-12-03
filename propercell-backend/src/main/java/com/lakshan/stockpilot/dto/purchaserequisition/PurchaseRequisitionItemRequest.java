package com.lakshan.stockpilot.dto.purchaserequisition;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class PurchaseRequisitionItemRequest {

    @NotNull
    private Long productId;

    @NotNull
    @Positive
    private Integer requestedQuantity;

    public PurchaseRequisitionItemRequest() {
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public Integer getRequestedQuantity() {
        return requestedQuantity;
    }

    public void setRequestedQuantity(Integer requestedQuantity) {
        this.requestedQuantity = requestedQuantity;
    }
}