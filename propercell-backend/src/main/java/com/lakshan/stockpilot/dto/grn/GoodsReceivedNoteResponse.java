
package com.lakshan.stockpilot.dto.grn;

import java.time.LocalDateTime;
import java.util.List;

public class GoodsReceivedNoteResponse {

    private Long id;
    private String grnNumber;
    private Long deliveryNoteId;
    private String deliveryNoteNumber;
    private Long purchaseOrderId;
    private String poNumber;
    private Long warehouseId;
    private String warehouseName;
    private Long receivedById;
    private String receivedByName;
    private LocalDateTime receivedAt;
    private String notes;
    private List<GoodsReceivedNoteItemResponse> items;

    public GoodsReceivedNoteResponse(
            Long id,
            String grnNumber,
            Long deliveryNoteId,
            String deliveryNoteNumber,
            Long purchaseOrderId,
            String poNumber,
            Long warehouseId,
            String warehouseName,
            Long receivedById,
            String receivedByName,
            LocalDateTime receivedAt,
            String notes,
            List<GoodsReceivedNoteItemResponse> items
    ) {
        this.id = id;
        this.grnNumber = grnNumber;
        this.deliveryNoteId = deliveryNoteId;
        this.deliveryNoteNumber = deliveryNoteNumber;
        this.purchaseOrderId = purchaseOrderId;
        this.poNumber = poNumber;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.receivedById = receivedById;
        this.receivedByName = receivedByName;
        this.receivedAt = receivedAt;
        this.notes = notes;
        this.items = items;
    }

    public Long getId() {
        return id;
    }

    public String getGrnNumber() {
        return grnNumber;
    }

    public Long getDeliveryNoteId() {
        return deliveryNoteId;
    }

    public String getDeliveryNoteNumber() {
        return deliveryNoteNumber;
    }

    public Long getPurchaseOrderId() {
        return purchaseOrderId;
    }

    public String getPoNumber() {
        return poNumber;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public String getWarehouseName() {
        return warehouseName;
    }

    public Long getReceivedById() {
        return receivedById;
    }

    public String getReceivedByName() {
        return receivedByName;
    }

    public LocalDateTime getReceivedAt() {
        return receivedAt;
    }

    public String getNotes() {
        return notes;
    }

    public List<GoodsReceivedNoteItemResponse> getItems() {
        return items;
    }
}
