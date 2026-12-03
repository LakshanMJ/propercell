
package com.lakshan.stockpilot.dto.saleitem;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class CreateSaleItemRequest {

    @NotNull
    private Long productId;

    @NotNull
    @Positive
    private Integer quantity;

    // Null = use original FIFO batch selling prices.
    // Supplied = manually override and consolidate into one invoice line.
    @DecimalMin(value = "0.0001")
    private BigDecimal unitSellingPrice;

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitSellingPrice() {
        return unitSellingPrice;
    }

    public void setUnitSellingPrice(BigDecimal unitSellingPrice) {
        this.unitSellingPrice = unitSellingPrice;
    }
}
