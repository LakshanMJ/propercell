package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {

    boolean existsBySourceWarehouse_IdOrDestinationWarehouse_Id(
            Long sourceWarehouseId,
            Long destinationWarehouseId
    );
}