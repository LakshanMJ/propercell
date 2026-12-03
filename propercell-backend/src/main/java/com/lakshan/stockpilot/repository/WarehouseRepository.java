package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WarehouseRepository extends JpaRepository<Warehouse, Long> {

    boolean existsByName(String name);

    boolean existsByNameAndIdNot(String name, Long id);
}