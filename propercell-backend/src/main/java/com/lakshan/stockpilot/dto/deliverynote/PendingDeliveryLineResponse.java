package com.lakshan.stockpilot.dto.deliverynote;

public record PendingDeliveryLineResponse(
        Long purchaseOrderAllocationId,
        Long productId,
        String productName,
        String productSku,
        Long warehouseId,
        String warehouseName,
        Integer allocatedQuantity,
        Long totalShippedQuantity,
        Long totalRejectedQuantity,
        Long pendingQuantity
) {
}