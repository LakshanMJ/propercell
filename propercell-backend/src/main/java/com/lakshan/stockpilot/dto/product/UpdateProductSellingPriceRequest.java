
package com.lakshan.stockpilot.dto.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class UpdateProductSellingPriceRequest {

    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.0", inclusive = false,
            message = "Selling price must be greater than zero")
    private BigDecimal sellingPrice;

    public BigDecimal getSellingPrice() {
        return sellingPrice;
    }

    public void setSellingPrice(BigDecimal sellingPrice) {
        this.sellingPrice = sellingPrice;
    }
}
