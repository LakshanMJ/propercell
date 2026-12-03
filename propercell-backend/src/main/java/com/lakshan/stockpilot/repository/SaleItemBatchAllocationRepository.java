
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.SaleItemBatchAllocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SaleItemBatchAllocationRepository
        extends JpaRepository<SaleItemBatchAllocation, Long> {

    List<SaleItemBatchAllocation> findBySaleItemId(Long saleItemId);
}
