package com.lakshan.stockpilot.dto.product;

import java.math.BigDecimal;

public class SellingPriceResponse {

    private Long productId;
    private String productName;
    private String sku;
    private BigDecimal currentSellingPrice;

    public SellingPriceResponse(
            Long productId,
            String productName,
            String sku,
            BigDecimal currentSellingPrice
    ) {
        this.productId = productId;
        this.productName = productName;
        this.sku = sku;
        this.currentSellingPrice = currentSellingPrice;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getSku() {
        return sku;
    }

    public BigDecimal getCurrentSellingPrice() {
        return currentSellingPrice;
    }
}