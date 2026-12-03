
package com.lakshan.stockpilot.dto.purchaseorder;

import java.math.BigDecimal;
import java.util.List;

public class PurchaseOrderItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String productSku;
    private Integer orderedQuantity;
    private BigDecimal unitBuyingPrice;
    private BigDecimal totalAmount;
    private List<PurchaseOrderAllocationResponse> allocations;

    public PurchaseOrderItemResponse(
            Long id,
            Long productId,
            String productName,
            String productSku,
            Integer orderedQuantity,
            BigDecimal unitBuyingPrice,
            BigDecimal totalAmount,
            List<PurchaseOrderAllocationResponse> allocations
    ) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.productSku = productSku;
        this.orderedQuantity = orderedQuantity;
        this.unitBuyingPrice = unitBuyingPrice;
        this.totalAmount = totalAmount;
        this.allocations = allocations;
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

    public String getProductSku() {
        return productSku;
    }

    public Integer getOrderedQuantity() {
        return orderedQuantity;
    }

    public BigDecimal getUnitBuyingPrice() {
        return unitBuyingPrice;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public List<PurchaseOrderAllocationResponse> getAllocations() {
        return allocations;
    }
}
