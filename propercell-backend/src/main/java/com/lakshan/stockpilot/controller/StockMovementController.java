package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.stockmovement.CreateStockMovementRequest;
import com.lakshan.stockpilot.entity.StockMovement;
import com.lakshan.stockpilot.service.StockMovementService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.STOCK_MOVEMENTS)
public class StockMovementController {

    private final StockMovementService stockMovementService;

    public StockMovementController(StockMovementService stockMovementService) {
        this.stockMovementService = stockMovementService;
    }

    @GetMapping
    public Page<StockMovement> getMovements(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction
    ) {
        return stockMovementService.getMovements(page, size, sortBy, direction);
    }

    @GetMapping("/{id}")
    public StockMovement getMovementById(@PathVariable Long id) {
        return stockMovementService.getMovementById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StockMovement createMovement(
            @Valid @RequestBody CreateStockMovementRequest request
    ) {
        return stockMovementService.createMovement(request);
    }
}