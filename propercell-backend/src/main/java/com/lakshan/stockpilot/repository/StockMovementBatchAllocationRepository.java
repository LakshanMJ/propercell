package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.StockMovementBatchAllocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockMovementBatchAllocationRepository
        extends JpaRepository<StockMovementBatchAllocation, Long> {

    List<StockMovementBatchAllocation> findByStockMovement_Id(Long stockMovementId);
}