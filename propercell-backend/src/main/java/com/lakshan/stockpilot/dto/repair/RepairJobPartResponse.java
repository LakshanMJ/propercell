
package com.lakshan.stockpilot.dto.repair;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class RepairJobPartResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String productSku;

    private Integer quantity;
    private BigDecimal unitSellingPrice;
    private BigDecimal lineTotal;

    private Long stockMovementId;
    private Long addedById;
    private String addedByName;
    private LocalDateTime addedAt;

    private List<RepairJobPartPriceHistoryResponse> priceHistory;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getProductSku() {
        return productSku;
    }

    public void setProductSku(String productSku) {
        this.productSku = productSku;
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

    public BigDecimal getLineTotal() {
        return lineTotal;
    }

    public void setLineTotal(BigDecimal lineTotal) {
        this.lineTotal = lineTotal;
    }

    public Long getStockMovementId() {
        return stockMovementId;
    }

    public void setStockMovementId(Long stockMovementId) {
        this.stockMovementId = stockMovementId;
    }

    public Long getAddedById() {
        return addedById;
    }

    public void setAddedById(Long addedById) {
        this.addedById = addedById;
    }

    public String getAddedByName() {
        return addedByName;
    }

    public void setAddedByName(String addedByName) {
        this.addedByName = addedByName;
    }

    public LocalDateTime getAddedAt() {
        return addedAt;
    }

    public void setAddedAt(LocalDateTime addedAt) {
        this.addedAt = addedAt;
    }

    public List<RepairJobPartPriceHistoryResponse> getPriceHistory() {
        return priceHistory;
    }

    public void setPriceHistory(List<RepairJobPartPriceHistoryResponse> priceHistory) {
        this.priceHistory = priceHistory;
    }
}
