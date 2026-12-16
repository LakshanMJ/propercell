
package com.lakshan.stockpilot.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "sale_items")
public class SaleItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "sale_id", nullable = false)
    private Sale sale;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private String productName;

    @Enumerated(EnumType.STRING)
    @Column(name = "line_type", nullable = false)
    private SaleItemType lineType = SaleItemType.PRODUCT;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal unitSellingPrice;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal lineTotal;

    private boolean priceOverridden;

    @Column(precision = 19, scale = 4)
    private BigDecimal suggestedUnitSellingPrice;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Sale getSale() {
        return sale;
    }

    public void setSale(Sale sale) {
        this.sale = sale;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public SaleItemType getLineType() {
        return lineType;
    }

    public void setLineType(SaleItemType lineType) {
        this.lineType = lineType;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitSellingPrice() {
        return unitSellingPrice;
    }

    public void setUnitSellingPrice(BigDecimal unitSellingPrice) {
        this.unitSellingPrice = unitSellingPrice;
    }

    public BigDecimal getLineTotal() {
        return lineTotal;
    }

    public void setLineTotal(BigDecimal lineTotal) {
        this.lineTotal = lineTotal;
    }

    public boolean isPriceOverridden() {
        return priceOverridden;
    }

    public void setPriceOverridden(boolean priceOverridden) {
        this.priceOverridden = priceOverridden;
    }

    public BigDecimal getSuggestedUnitSellingPrice() {
        return suggestedUnitSellingPrice;
    }

    public void setSuggestedUnitSellingPrice(BigDecimal suggestedUnitSellingPrice) {
        this.suggestedUnitSellingPrice = suggestedUnitSellingPrice;
    }
}
