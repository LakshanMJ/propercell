
package com.lakshan.stockpilot.dto.purchaseorder;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotEmpty;
import java.math.BigDecimal;
import java.util.List;

public class CreatePurchaseOrderItemRequest {

    @NotNull(message = "Product is required")
    private Long productId;

    @NotNull(message = "Buying price is required")
    @DecimalMin(value = "0.0001", message = "Buying price must be greater than zero")
    private BigDecimal unitBuyingPrice;

    @NotEmpty(message = "At least one PR allocation is required")
    @Valid
    private List<CreatePurchaseOrderAllocationRequest> allocations;

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public BigDecimal getUnitBuyingPrice() {
        return unitBuyingPrice;
    }

    public void setUnitBuyingPrice(BigDecimal unitBuyingPrice) {
        this.unitBuyingPrice = unitBuyingPrice;
    }

    public List<CreatePurchaseOrderAllocationRequest> getAllocations() {
        return allocations;
    }

    public void setAllocations(List<CreatePurchaseOrderAllocationRequest> allocations) {
        this.allocations = allocations;
    }
}
