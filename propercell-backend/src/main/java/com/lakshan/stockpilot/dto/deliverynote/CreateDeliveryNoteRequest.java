
package com.lakshan.stockpilot.dto.deliverynote;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public class CreateDeliveryNoteRequest {

    @NotNull(message = "Purchase order is required")
    private Long purchaseOrderId;

    private String supplierDeliveryNoteNumber;

    @NotNull(message = "Delivery date is required")
    private LocalDate deliveryDate;

    private String notes;

    @NotEmpty(message = "At least one delivery item is required")
    @Valid
    private List<CreateDeliveryNoteItemRequest> items;

    public Long getPurchaseOrderId() {
        return purchaseOrderId;
    }

    public void setPurchaseOrderId(Long purchaseOrderId) {
        this.purchaseOrderId = purchaseOrderId;
    }

    public String getSupplierDeliveryNoteNumber() {
        return supplierDeliveryNoteNumber;
    }

    public void setSupplierDeliveryNoteNumber(String supplierDeliveryNoteNumber) {
        this.supplierDeliveryNoteNumber = supplierDeliveryNoteNumber;
    }

    public LocalDate getDeliveryDate() {
        return deliveryDate;
    }

    public void setDeliveryDate(LocalDate deliveryDate) {
        this.deliveryDate = deliveryDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<CreateDeliveryNoteItemRequest> getItems() {
        return items;
    }

    public void setItems(List<CreateDeliveryNoteItemRequest> items) {
        this.items = items;
    }
}
