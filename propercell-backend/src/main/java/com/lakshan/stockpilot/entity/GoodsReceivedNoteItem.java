
package com.lakshan.stockpilot.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "goods_received_note_items",
        indexes = {
                @Index(name = "idx_grn_item_grn", columnList = "grn_id"),
                @Index(name = "idx_grn_item_dn_item", columnList = "delivery_note_item_id")
        }
)
public class GoodsReceivedNoteItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grn_id", nullable = false)
    private GoodsReceivedNote goodsReceivedNote;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "delivery_note_item_id", nullable = false, unique = true)
    private DeliveryNoteItem deliveryNoteItem;

    // Quantity physically found at the warehouse.
    @Column(name = "received_quantity", nullable = false)
    private Integer receivedQuantity;

    // Quantity accepted as usable stock.
    @Column(name = "accepted_quantity", nullable = false)
    private Integer acceptedQuantity;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(length = 500)
    private String notes;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stock_movement_id", unique = true)
    private StockMovement stockMovement;

    public GoodsReceivedNoteItem() {
    }

    public Long getId() {
        return id;
    }

    public GoodsReceivedNote getGoodsReceivedNote() {
        return goodsReceivedNote;
    }

    public void setGoodsReceivedNote(GoodsReceivedNote goodsReceivedNote) {
        this.goodsReceivedNote = goodsReceivedNote;
    }

    public DeliveryNoteItem getDeliveryNoteItem() {
        return deliveryNoteItem;
    }

    public void setDeliveryNoteItem(DeliveryNoteItem deliveryNoteItem) {
        this.deliveryNoteItem = deliveryNoteItem;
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

    public StockMovement getStockMovement() {
        return stockMovement;
    }

    public void setStockMovement(StockMovement stockMovement) {
        this.stockMovement = stockMovement;
    }
}
