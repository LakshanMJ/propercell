
package com.lakshan.stockpilot.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "purchase_order_allocations",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_po_allocation_pr_item",
                        columnNames = {"purchase_order_item_id", "purchase_requisition_item_id"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_po_allocation_warehouse",
                        columnList = "warehouse_id"
                ),
                @Index(
                        name = "idx_po_allocation_pr",
                        columnList = "purchase_requisition_id"
                )
        }
)
public class PurchaseOrderAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "purchase_order_item_id", nullable = false)
    private PurchaseOrderItem purchaseOrderItem;

    @ManyToOne
    @JoinColumn(name = "purchase_requisition_id", nullable = false)
    private PurchaseRequisition purchaseRequisition;

    @ManyToOne
    @JoinColumn(name = "purchase_requisition_item_id", nullable = false)
    private PurchaseRequisitionItem purchaseRequisitionItem;

    @ManyToOne
    @JoinColumn(name = "warehouse_id", nullable = false)
    private Warehouse warehouse;

    @Column(nullable = false)
    private Integer allocatedQuantity;

    public PurchaseOrderAllocation() {
    }

    public Long getId() {
        return id;
    }

    public PurchaseOrderItem getPurchaseOrderItem() {
        return purchaseOrderItem;
    }

    public void setPurchaseOrderItem(PurchaseOrderItem purchaseOrderItem) {
        this.purchaseOrderItem = purchaseOrderItem;
    }

    public PurchaseRequisition getPurchaseRequisition() {
        return purchaseRequisition;
    }

    public void setPurchaseRequisition(PurchaseRequisition purchaseRequisition) {
        this.purchaseRequisition = purchaseRequisition;
    }

    public PurchaseRequisitionItem getPurchaseRequisitionItem() {
        return purchaseRequisitionItem;
    }

    public void setPurchaseRequisitionItem(PurchaseRequisitionItem purchaseRequisitionItem) {
        this.purchaseRequisitionItem = purchaseRequisitionItem;
    }

    public Warehouse getWarehouse() {
        return warehouse;
    }

    public void setWarehouse(Warehouse warehouse) {
        this.warehouse = warehouse;
    }

    public Integer getAllocatedQuantity() {
        return allocatedQuantity;
    }

    public void setAllocatedQuantity(Integer allocatedQuantity) {
        this.allocatedQuantity = allocatedQuantity;
    }
}
