
package com.lakshan.stockpilot.dto.repair;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RepairJobPartBatchPreviewResponse {

    private Long batchId;
    private Integer availableQuantity;
    private Integer quantityToUse;
    private BigDecimal buyingPrice;
    private BigDecimal originalSellingPrice;
    private LocalDateTime receivedAt;

    public Long getBatchId() {
        return batchId;
    }

    public void setBatchId(Long batchId) {
        this.batchId = batchId;
    }

    public Integer getAvailableQuantity() {
        return availableQuantity;
    }

    public void setAvailableQuantity(Integer availableQuantity) {
        this.availableQuantity = availableQuantity;
    }

    public Integer getQuantityToUse() {
        return quantityToUse;
    }

    public void setQuantityToUse(Integer quantityToUse) {
        this.quantityToUse = quantityToUse;
    }

    public BigDecimal getBuyingPrice() {
        return buyingPrice;
    }

    public void setBuyingPrice(BigDecimal buyingPrice) {
        this.buyingPrice = buyingPrice;
    }

    public BigDecimal getOriginalSellingPrice() {
        return originalSellingPrice;
    }

    public void setOriginalSellingPrice(BigDecimal originalSellingPrice) {
        this.originalSellingPrice = originalSellingPrice;
    }

    public LocalDateTime getReceivedAt() {
        return receivedAt;
    }

    public void setReceivedAt(LocalDateTime receivedAt) {
        this.receivedAt = receivedAt;
    }
}
