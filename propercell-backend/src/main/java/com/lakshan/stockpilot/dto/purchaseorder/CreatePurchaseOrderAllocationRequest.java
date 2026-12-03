
package com.lakshan.stockpilot.dto.purchaseorder;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class CreatePurchaseOrderAllocationRequest {

    @NotNull(message = "Purchase requisition item is required")
    private Long purchaseRequisitionItemId;

    @NotNull(message = "Allocated quantity is required")
    @Positive(message = "Allocated quantity must be greater than zero")
    private Integer allocatedQuantity;

    public Long getPurchaseRequisitionItemId() {
        return purchaseRequisitionItemId;
    }

    public void setPurchaseRequisitionItemId(Long purchaseRequisitionItemId) {
        this.purchaseRequisitionItemId = purchaseRequisitionItemId;
    }

    public Integer getAllocatedQuantity() {
        return allocatedQuantity;
    }

    public void setAllocatedQuantity(Integer allocatedQuantity) {
        this.allocatedQuantity = allocatedQuantity;
    }
}
