
package com.lakshan.stockpilot.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "repair_job_part_price_history",
        indexes = {
                @Index(
                        name = "idx_repair_part_price_history_part",
                        columnList = "repair_job_part_id"
                )
        }
)
public class RepairJobPartPriceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "repair_job_part_id", nullable = false)
    private RepairJobPart repairJobPart;

    @Column(name = "previous_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal previousPrice;

    @Column(name = "new_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal newPrice;

    @ManyToOne
    @JoinColumn(name = "changed_by_id", nullable = false)
    private User changedBy;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private LocalDateTime changedAt;

    @PrePersist
    protected void onCreate() {
        changedAt = LocalDateTime.now();
    }

    public RepairJobPartPriceHistory() {
    }

    public Long getId() {
        return id;
    }

    public RepairJobPart getRepairJobPart() {
        return repairJobPart;
    }

    public void setRepairJobPart(RepairJobPart repairJobPart) {
        this.repairJobPart = repairJobPart;
    }

    public BigDecimal getPreviousPrice() {
        return previousPrice;
    }

    public void setPreviousPrice(BigDecimal previousPrice) {
        this.previousPrice = previousPrice;
    }

    public BigDecimal getNewPrice() {
        return newPrice;
    }

    public void setNewPrice(BigDecimal newPrice) {
        this.newPrice = newPrice;
    }

    public User getChangedBy() {
        return changedBy;
    }

    public void setChangedBy(User changedBy) {
        this.changedBy = changedBy;
    }

    public LocalDateTime getChangedAt() {
        return changedAt;
    }
}
