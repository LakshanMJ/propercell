package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.stockmovement.CreateStockMovementRequest;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StockMovementService {

    private final StockMovementRepository stockMovementRepository;
    private final StockRepository stockRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockBatchRepository stockBatchRepository;
    private final StockMovementBatchAllocationRepository allocationRepository;

    public StockMovementService(
            StockMovementRepository stockMovementRepository,
            StockRepository stockRepository,
            ProductRepository productRepository,
            WarehouseRepository warehouseRepository,
            StockBatchRepository stockBatchRepository,
            StockMovementBatchAllocationRepository allocationRepository
    ) {
        this.stockMovementRepository = stockMovementRepository;
        this.stockRepository = stockRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
        this.stockBatchRepository = stockBatchRepository;
        this.allocationRepository = allocationRepository;
    }

    public Page<StockMovement> getMovements(int page, int size, String sortBy, String direction) {

        if (page < 0) {
            throw new IllegalArgumentException("Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100");
        }

        List<String> allowedSortFields = List.of(
                "id", "quantity", "movementType", "createdAt"
        );

        if (!allowedSortFields.contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field");
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid sort direction");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        return stockMovementRepository.findAll(pageable);
    }

    public StockMovement getMovementById(Long id) {
        return stockMovementRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Stock movement not found"));
    }

    @Transactional
    public StockMovement createMovement(CreateStockMovementRequest request) {

        Product product = productRepository.findByIdForUpdate(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        Warehouse sourceWarehouse = null;
        Warehouse destinationWarehouse = null;

        Stock sourceStock = null;
        Stock destinationStock = null;

        switch (request.getMovementType()) {

            case IN -> {

                if (request.getSourceWarehouseId() != null) {
                    throw new IllegalArgumentException(
                            "IN movement must not have a source warehouse");
                }

                if (request.getDestinationWarehouseId() == null) {
                    throw new IllegalArgumentException(
                            "IN movement requires a destination warehouse");
                }

                if (request.getBuyingPrice() == null ||
                        request.getBuyingPrice().signum() <= 0) {
                    throw new IllegalArgumentException(
                            "IN movement requires a positive buying price");
                }

                if (request.getSellingPrice() == null ||
                        request.getSellingPrice().signum() <= 0) {
                    throw new IllegalArgumentException(
                            "IN movement requires a positive selling price");
                }

                destinationWarehouse = warehouseRepository.findById(
                        request.getDestinationWarehouseId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Destination warehouse not found"));

                destinationStock = getOrCreateStock(product, destinationWarehouse);
            }

            case OUT -> {

                if (request.getSourceWarehouseId() == null) {
                    throw new IllegalArgumentException(
                            "OUT movement requires a source warehouse");
                }

                if (request.getDestinationWarehouseId() != null) {
                    throw new IllegalArgumentException(
                            "OUT movement must not have a destination warehouse");
                }

                sourceWarehouse = warehouseRepository.findById(
                        request.getSourceWarehouseId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Source warehouse not found"));

                sourceStock = stockRepository.findByProductIdAndWarehouseIdForUpdate(
                        product.getId(), sourceWarehouse.getId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Stock record not found"));

                if (sourceStock.getQuantity() < request.getQuantity()) {
                    throw new IllegalArgumentException("Insufficient stock");
                }
            }

            case TRANSFER -> {

                if (request.getSourceWarehouseId() == null ||
                        request.getDestinationWarehouseId() == null) {
                    throw new IllegalArgumentException(
                            "TRANSFER requires both source and destination warehouses");
                }

                if (request.getSourceWarehouseId().equals(
                        request.getDestinationWarehouseId())) {
                    throw new IllegalArgumentException(
                            "Source and destination warehouses must be different");
                }

                sourceWarehouse = warehouseRepository.findById(
                        request.getSourceWarehouseId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Source warehouse not found"));

                destinationWarehouse = warehouseRepository.findById(
                        request.getDestinationWarehouseId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Destination warehouse not found"));

                sourceStock = stockRepository.findByProductIdAndWarehouseIdForUpdate(
                        product.getId(), sourceWarehouse.getId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Source stock record not found"));

                if (sourceStock.getQuantity() < request.getQuantity()) {
                    throw new IllegalArgumentException("Insufficient stock");
                }

                destinationStock = getOrCreateStock(product, destinationWarehouse);
            }
        }

        StockMovement movement = new StockMovement();

        movement.setProduct(product);
        movement.setSourceWarehouse(sourceWarehouse);
        movement.setDestinationWarehouse(destinationWarehouse);
        movement.setMovementType(request.getMovementType());
        movement.setQuantity(request.getQuantity());
        movement.setNote(request.getNote());
        movement.setCreatedAt(LocalDateTime.now());

        // Save first because batch allocations reference this movement.
        movement = stockMovementRepository.save(movement);

        switch (request.getMovementType()) {

            case IN -> {

                StockBatch batch = createBatch(
                        product,
                        destinationWarehouse,
                        request.getQuantity(),
                        request.getBuyingPrice(),
                        request.getSellingPrice(),
                        LocalDateTime.now(),
                        null
                );

                StockMovementBatchAllocation allocation =
                        new StockMovementBatchAllocation();

                allocation.setStockMovement(movement);
                allocation.setStockBatch(batch);
                allocation.setQuantity(request.getQuantity());
                allocation.setBuyingPrice(request.getBuyingPrice());
                allocation.setSellingPrice(request.getSellingPrice());

                allocationRepository.save(allocation);

                destinationStock.setQuantity(
                        destinationStock.getQuantity() + request.getQuantity()
                );

                stockRepository.save(destinationStock);
            }

            case OUT -> {

                consumeBatches(
                        movement,
                        product,
                        sourceWarehouse,
                        null,
                        request.getQuantity()
                );

                sourceStock.setQuantity(
                        sourceStock.getQuantity() - request.getQuantity()
                );

                stockRepository.save(sourceStock);
            }

            case TRANSFER -> {

                consumeBatches(
                        movement,
                        product,
                        sourceWarehouse,
                        destinationWarehouse,
                        request.getQuantity()
                );

                sourceStock.setQuantity(
                        sourceStock.getQuantity() - request.getQuantity()
                );

                destinationStock.setQuantity(
                        destinationStock.getQuantity() + request.getQuantity()
                );

                stockRepository.save(sourceStock);
                stockRepository.save(destinationStock);
            }
        }

        return movement;
    }

    private Stock getOrCreateStock(Product product, Warehouse warehouse) {

        return stockRepository.findByProductIdAndWarehouseIdForUpdate(
                product.getId(), warehouse.getId()
        ).orElseGet(() -> {
            Stock stock = new Stock();
            stock.setProduct(product);
            stock.setWarehouse(warehouse);
            stock.setQuantity(0);
            return stock;
        });
    }

    private StockBatch createBatch(
            Product product,
            Warehouse warehouse,
            Integer quantity,
            java.math.BigDecimal buyingPrice,
            java.math.BigDecimal sellingPrice,
            LocalDateTime receivedAt,
            StockBatch sourceBatch
    ) {
        StockBatch batch = new StockBatch();

        batch.setProduct(product);
        batch.setWarehouse(warehouse);
        batch.setOriginalQuantity(quantity);
        batch.setRemainingQuantity(quantity);
        batch.setBuyingPrice(buyingPrice);
        batch.setSellingPrice(sellingPrice);
        batch.setReceivedAt(receivedAt);
        batch.setSourceBatch(sourceBatch);

        return stockBatchRepository.save(batch);
    }

    private void consumeBatches(
            StockMovement movement,
            Product product,
            Warehouse sourceWarehouse,
            Warehouse destinationWarehouse,
            Integer quantity
    ) {
        List<StockBatch> batches =
                stockBatchRepository.findAvailableBatchesForUpdate(
                        product.getId(),
                        sourceWarehouse.getId()
                );

        int availableQuantity = batches.stream()
                .mapToInt(StockBatch::getRemainingQuantity)
                .sum();

        if (availableQuantity < quantity) {
            throw new IllegalArgumentException("Insufficient stock batches");
        }

        int remainingToConsume = quantity;

        for (StockBatch batch : batches) {

            if (remainingToConsume == 0) {
                break;
            }

            int consumedQuantity = Math.min(
                    batch.getRemainingQuantity(),
                    remainingToConsume
            );

            batch.setRemainingQuantity(
                    batch.getRemainingQuantity() - consumedQuantity
            );

            stockBatchRepository.save(batch);

            StockMovementBatchAllocation allocation =
                    new StockMovementBatchAllocation();

            allocation.setStockMovement(movement);
            allocation.setStockBatch(batch);
            allocation.setQuantity(consumedQuantity);
            allocation.setBuyingPrice(batch.getBuyingPrice());
            allocation.setSellingPrice(batch.getSellingPrice());

            allocationRepository.save(allocation);

            // For transfers, recreate the consumed quantity
            // at the destination while preserving its original cost and age.
            if (destinationWarehouse != null) {
                createBatch(
                        product,
                        destinationWarehouse,
                        consumedQuantity,
                        batch.getBuyingPrice(),
                        batch.getSellingPrice(),
                        batch.getReceivedAt(),
                        batch
                );
            }

            remainingToConsume -= consumedQuantity;
        }
    }
}