
package com.lakshan.stockpilot.dto.deliverynote;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class DeliveryNoteResponse {

    private Long id;
    private String deliveryNoteNumber;
    private Long purchaseOrderId;
    private String poNumber;
    private Long warehouseId;
    private String warehouseName;
    private String supplierDeliveryNoteNumber;
    private LocalDate deliveryDate;
    private Long recordedById;
    private String recordedByName;
    private LocalDateTime createdAt;
    private String notes;
    private List<DeliveryNoteItemResponse> items;

    public DeliveryNoteResponse(
            Long id,
            String deliveryNoteNumber,
            Long purchaseOrderId,
            String poNumber,
            Long warehouseId,
            String warehouseName,
            String supplierDeliveryNoteNumber,
            LocalDate deliveryDate,
            Long recordedById,
            String recordedByName,
            LocalDateTime createdAt,
            String notes,
            List<DeliveryNoteItemResponse> items
    ) {
        this.id = id;
        this.deliveryNoteNumber = deliveryNoteNumber;
        this.purchaseOrderId = purchaseOrderId;
        this.poNumber = poNumber;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.supplierDeliveryNoteNumber = supplierDeliveryNoteNumber;
        this.deliveryDate = deliveryDate;
        this.recordedById = recordedById;
        this.recordedByName = recordedByName;
        this.createdAt = createdAt;
        this.notes = notes;
        this.items = items;
    }

    public Long getId() {
        return id;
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

    public String getSupplierDeliveryNoteNumber() {
        return supplierDeliveryNoteNumber;
    }

    public LocalDate getDeliveryDate() {
        return deliveryDate;
    }

    public Long getRecordedById() {
        return recordedById;
    }

    public String getRecordedByName() {
        return recordedByName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getNotes() {
        return notes;
    }

    public List<DeliveryNoteItemResponse> getItems() {
        return items;
    }
}
