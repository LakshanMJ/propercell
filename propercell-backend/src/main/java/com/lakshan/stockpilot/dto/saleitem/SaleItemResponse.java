
package com.lakshan.stockpilot.dto.saleitem;

import java.math.BigDecimal;

public class SaleItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private Integer quantity;
    private BigDecimal unitSellingPrice;
    private BigDecimal suggestedUnitSellingPrice;
    private BigDecimal lineTotal;
    private boolean priceOverridden;

    public SaleItemResponse() {
    }

    public SaleItemResponse(
            Long id,
            Long productId,
            String productName,
            Integer quantity,
            BigDecimal unitSellingPrice,
            BigDecimal suggestedUnitSellingPrice,
            BigDecimal lineTotal,
            boolean priceOverridden
    ) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.unitSellingPrice = unitSellingPrice;
        this.suggestedUnitSellingPrice = suggestedUnitSellingPrice;
        this.lineTotal = lineTotal;
        this.priceOverridden = priceOverridden;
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

    public Integer getQuantity() {
        return quantity;
    }

    public BigDecimal getUnitSellingPrice() {
        return unitSellingPrice;
    }

    public BigDecimal getSuggestedUnitSellingPrice() {
        return suggestedUnitSellingPrice;
    }

    public BigDecimal getLineTotal() {
        return lineTotal;
    }

    public boolean isPriceOverridden() {
        return priceOverridden;
    }
}
