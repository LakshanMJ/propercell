
package com.lakshan.stockpilot.dto.deliverynote;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class CreateDeliveryNoteItemRequest {

    @NotNull(message = "Purchase order allocation is required")
    private Long purchaseOrderAllocationId;

    @NotNull(message = "Shipped quantity is required")
    @Positive(message = "Shipped quantity must be greater than zero")
    private Integer shippedQuantity;

    public Long getPurchaseOrderAllocationId() {
        return purchaseOrderAllocationId;
    }

    public void setPurchaseOrderAllocationId(Long purchaseOrderAllocationId) {
        this.purchaseOrderAllocationId = purchaseOrderAllocationId;
    }

    public Integer getShippedQuantity() {
        return shippedQuantity;
    }

    public void setShippedQuantity(Integer shippedQuantity) {
        this.shippedQuantity = shippedQuantity;
    }
}
