package com.lakshan.stockpilot.dto.sale;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SaleInventoryProductResponse(
        Long productId,
        String productName,
        String sku,
        String unit,
        Integer totalAvailableQuantity,
        List<Batch> batches
) {
    public record Batch(
            Long batchId,
            Integer remainingQuantity,
            BigDecimal originalSellingPrice,
            LocalDateTime receivedAt
    ) {
    }
}