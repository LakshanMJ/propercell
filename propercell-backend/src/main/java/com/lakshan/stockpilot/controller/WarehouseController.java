package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.warehouse.CreateWarehouseRequest;
import com.lakshan.stockpilot.dto.warehouse.UpdateWarehouseRequest;
import com.lakshan.stockpilot.entity.Warehouse;
import com.lakshan.stockpilot.service.WarehouseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.WAREHOUSES)
public class WarehouseController {

    private final WarehouseService warehouseService;

    public WarehouseController(WarehouseService warehouseService) {
        this.warehouseService = warehouseService;
    }

    @GetMapping
    public List<Warehouse> getWarehouses() {
        return warehouseService.getWarehouses();
    }

    @GetMapping("/{id}")
    public Warehouse getWarehouseById(@PathVariable Long id) {
        return warehouseService.getWarehouseById(id);
    }

    @PostMapping
    public ResponseEntity<Warehouse> createWarehouse(
            @Valid @RequestBody CreateWarehouseRequest request) {

        Warehouse warehouse = warehouseService.createWarehouse(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(warehouse);
    }

    @PutMapping("/{id}")
    public Warehouse updateWarehouse(
            @PathVariable Long id,
            @Valid @RequestBody UpdateWarehouseRequest request) {

        return warehouseService.updateWarehouse(id, request);
    }

    @PatchMapping("/{id}/deactivate")
    public Warehouse deactivateWarehouse(@PathVariable Long id) {
        return warehouseService.deactivateWarehouse(id);
    }

    @PatchMapping("/{id}/activate")
    public Warehouse activateWarehouse(@PathVariable Long id) {
        return warehouseService.activateWarehouse(id);
    }
}