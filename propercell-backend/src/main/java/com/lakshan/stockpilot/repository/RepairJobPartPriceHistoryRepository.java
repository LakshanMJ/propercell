
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.RepairJobPartPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairJobPartPriceHistoryRepository
        extends JpaRepository<RepairJobPartPriceHistory, Long> {

    List<RepairJobPartPriceHistory>
    findByRepairJobPartIdOrderByChangedAtDesc(Long repairJobPartId);
}
