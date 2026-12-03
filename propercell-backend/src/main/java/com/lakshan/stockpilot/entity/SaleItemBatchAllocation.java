
package com.lakshan.stockpilot.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(
        name = "sale_item_batch_allocations",
        indexes = {
                @Index(
                        name = "idx_sale_item_allocation_item",
                        columnList = "sale_item_id"
                ),
                @Index(
                        name = "idx_sale_item_allocation_batch",
                        columnList = "stock_batch_id"
                )
        }
)
public class SaleItemBatchAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "sale_item_id", nullable = false)
    private SaleItem saleItem;

    @ManyToOne
    @JoinColumn(name = "stock_batch_id", nullable = false)
    private StockBatch stockBatch;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "unit_cost", nullable = false, precision = 19, scale = 4)
    private BigDecimal buyingPrice;

    @Column(name = "original_selling_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal originalSellingPrice;

    @Column(name = "actual_selling_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal actualSellingPrice;

    public SaleItemBatchAllocation() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public SaleItem getSaleItem() {
        return saleItem;
    }

    public void setSaleItem(SaleItem saleItem) {
        this.saleItem = saleItem;
    }

    public StockBatch getStockBatch() {
        return stockBatch;
    }

    public void setStockBatch(StockBatch stockBatch) {
        this.stockBatch = stockBatch;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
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

    public BigDecimal getActualSellingPrice() {
        return actualSellingPrice;
    }

    public void setActualSellingPrice(BigDecimal actualSellingPrice) {
        this.actualSellingPrice = actualSellingPrice;
    }
}
