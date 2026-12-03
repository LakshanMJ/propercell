
package com.lakshan.stockpilot.dto.grn;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Positive;

public class CreateGoodsReceivedNoteItemRequest {

    @NotNull(message = "Delivery note item is required")
    private Long deliveryNoteItemId;

    @NotNull(message = "Received quantity is required")
    @PositiveOrZero(message = "Received quantity cannot be negative")
    private Integer receivedQuantity;

    @NotNull(message = "Accepted quantity is required")
    @PositiveOrZero(message = "Accepted quantity cannot be negative")
    private Integer acceptedQuantity;

    private String rejectionReason;

    private String notes;

    public Long getDeliveryNoteItemId() {
        return deliveryNoteItemId;
    }

    public void setDeliveryNoteItemId(Long deliveryNoteItemId) {
        this.deliveryNoteItemId = deliveryNoteItemId;
    }

    public Integer getReceivedQuantity() {
        return receivedQuantity;
    }

    public void setReceivedQuantity(Integer receivedQuantity) {
        this.receivedQuantity = receivedQuantity;
    }

    public Integer getAcceptedQuantity() {
        return acceptedQuantity;
    }

    public void setAcceptedQuantity(Integer acceptedQuantity) {
        this.acceptedQuantity = acceptedQuantity;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
