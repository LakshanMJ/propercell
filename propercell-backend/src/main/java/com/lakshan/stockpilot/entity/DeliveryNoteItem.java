
package com.lakshan.stockpilot.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "delivery_note_items",
        indexes = {
                @Index(name = "idx_dn_item_delivery_note", columnList = "delivery_note_id"),
                @Index(name = "idx_dn_item_allocation", columnList = "purchase_order_allocation_id")
        }
)
public class DeliveryNoteItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "delivery_note_id", nullable = false)
    private DeliveryNote deliveryNote;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_order_allocation_id", nullable = false)
    private PurchaseOrderAllocation purchaseOrderAllocation;

    @Column(name = "shipped_quantity", nullable = false)
    private Integer shippedQuantity;

    public DeliveryNoteItem() {
    }

    public Long getId() {
        return id;
    }

    public DeliveryNote getDeliveryNote() {
        return deliveryNote;
    }

    public void setDeliveryNote(DeliveryNote deliveryNote) {
        this.deliveryNote = deliveryNote;
    }

    public PurchaseOrderAllocation getPurchaseOrderAllocation() {
        return purchaseOrderAllocation;
    }

    public void setPurchaseOrderAllocation(PurchaseOrderAllocation purchaseOrderAllocation) {
        this.purchaseOrderAllocation = purchaseOrderAllocation;
    }

    public Integer getShippedQuantity() {
        return shippedQuantity;
    }

    public void setShippedQuantity(Integer shippedQuantity) {
        this.shippedQuantity = shippedQuantity;
    }
}
