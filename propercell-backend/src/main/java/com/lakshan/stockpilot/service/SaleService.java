
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.sale.CreateSaleRequest;
import com.lakshan.stockpilot.dto.saleitem.CreateSaleItemRequest;
import com.lakshan.stockpilot.dto.sale.SaleResponse;
import com.lakshan.stockpilot.dto.saleitem.SaleItemResponse;
import com.lakshan.stockpilot.dto.stockmovement.CreateStockMovementRequest;
import com.lakshan.stockpilot.dto.sale.SaleInventoryProductResponse;
import com.lakshan.stockpilot.dto.sale.SaleSummaryResponse;

import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class SaleService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final SaleItemBatchAllocationRepository saleItemBatchAllocationRepository;
    private final StockMovementBatchAllocationRepository stockMovementBatchAllocationRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final UserRepository userRepository;
    private final StockMovementService stockMovementService;
    private final StockBatchRepository stockBatchRepository;

    private final RepairJobRepository repairJobRepository;
    private final RepairJobPartRepository repairJobPartRepository;

    public SaleService(
            SaleRepository saleRepository,
            SaleItemRepository saleItemRepository,
            SaleItemBatchAllocationRepository saleItemBatchAllocationRepository,
            StockMovementBatchAllocationRepository stockMovementBatchAllocationRepository,
            ProductRepository productRepository,
            WarehouseRepository warehouseRepository,
            UserRepository userRepository,
            StockMovementService stockMovementService,
            StockBatchRepository stockBatchRepository,
            RepairJobRepository repairJobRepository,
            RepairJobPartRepository repairJobPartRepository
    ) {
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.saleItemBatchAllocationRepository = saleItemBatchAllocationRepository;
        this.stockMovementBatchAllocationRepository = stockMovementBatchAllocationRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
        this.userRepository = userRepository;
        this.stockMovementService = stockMovementService;
        this.stockBatchRepository = stockBatchRepository;
        this.repairJobRepository = repairJobRepository;
        this.repairJobPartRepository = repairJobPartRepository;
    }

    // =========================================================
    // CREATE SALE
    // =========================================================

    @Transactional
    public SaleResponse createSale(CreateSaleRequest request) {

        User user = getAuthenticatedUser();

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (user.getRole() == null || !user.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }

        String roleName = user.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"BRANCH_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to create sales");
        }

        // Repair invoice uses its own dedicated processing path.
        if (request.getRepairJobId() != null) {
            return createRepairInvoice(request, user, roleName);
        }

        // =====================================================
        // NORMAL PRODUCT SALE
        // =====================================================

        Warehouse warehouse = warehouseRepository.findById(
                request.getWarehouseId()
        ).orElseThrow(() ->
                new ResourceNotFoundException("Warehouse not found"));

        if (!warehouse.isActive()) {
            throw new IllegalArgumentException("Warehouse is inactive");
        }

        if ("BRANCH_MANAGER".equals(roleName)) {

            if (user.getWarehouse() == null ||
                    !user.getWarehouse().getId().equals(warehouse.getId())) {
                throw new IllegalArgumentException(
                        "You can only create sales for your assigned warehouse");
            }
        }

        LocalDateTime saleDate = validateSaleDate(request.getSaleDate());

        BigDecimal discount = request.getDiscount() != null
                ? request.getDiscount()
                : BigDecimal.ZERO;

        if (discount.signum() < 0) {
            throw new IllegalArgumentException(
                    "Discount cannot be negative");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "At least one product is required");
        }

        Set<Long> productIds = new HashSet<>();

        for (CreateSaleItemRequest item : request.getItems()) {

            if (item.getProductId() == null) {
                throw new IllegalArgumentException(
                        "Product ID is required");
            }

            if (!productIds.add(item.getProductId())) {
                throw new IllegalArgumentException(
                        "A product can only appear once in a sale");
            }
        }

        Sale sale = createSaleHeader(
                request,
                user,
                warehouse,
                saleDate,
                discount
        );

        sale = saleRepository.save(sale);

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CreateSaleItemRequest itemRequest : request.getItems()) {

            Product product = productRepository.findByIdForUpdate(
                    itemRequest.getProductId()
            ).orElseThrow(() ->
                    new ResourceNotFoundException("Product not found"));

            if (!product.isActive()) {
                throw new IllegalArgumentException(
                        "Product is inactive: " + product.getName());
            }

            if (itemRequest.getQuantity() == null ||
                    itemRequest.getQuantity() <= 0) {
                throw new IllegalArgumentException(
                        "Product quantity must be positive");
            }

            BigDecimal manualPrice = itemRequest.getUnitSellingPrice();

            if (manualPrice != null && manualPrice.signum() <= 0) {
                throw new IllegalArgumentException(
                        "Selling price must be greater than zero");
            }

            // Existing FIFO stock deduction for normal sales.
            CreateStockMovementRequest movementRequest =
                    new CreateStockMovementRequest();

            movementRequest.setProductId(product.getId());
            movementRequest.setSourceWarehouseId(warehouse.getId());
            movementRequest.setMovementType(MovementType.OUT);
            movementRequest.setQuantity(itemRequest.getQuantity());
            movementRequest.setNote("Sale invoice: " + sale.getInvoiceNumber());

            StockMovement movement =
                    stockMovementService.createMovement(movementRequest);

            List<StockMovementBatchAllocation> batchAllocations =
                    stockMovementBatchAllocationRepository
                            .findByStockMovement_Id(movement.getId());

            if (batchAllocations.isEmpty()) {
                throw new IllegalStateException(
                        "FIFO allocations were not created for product: "
                                + product.getName());
            }

            int allocatedQuantity = batchAllocations.stream()
                    .mapToInt(StockMovementBatchAllocation::getQuantity)
                    .sum();

            if (allocatedQuantity != itemRequest.getQuantity()) {
                throw new IllegalStateException(
                        "FIFO allocation quantity does not match sale quantity");
            }

            if (manualPrice != null) {

                SaleItem saleItem = createSaleItem(
                        sale,
                        product,
                        itemRequest.getQuantity(),
                        manualPrice,
                        null,
                        true
                );

                BigDecimal lineTotal = manualPrice.multiply(
                        BigDecimal.valueOf(itemRequest.getQuantity())
                );

                saleItem.setLineTotal(lineTotal);
                saleItem = saleItemRepository.save(saleItem);

                subtotal = subtotal.add(lineTotal);

                for (StockMovementBatchAllocation allocation : batchAllocations) {
                    createSaleBatchAllocation(
                            saleItem,
                            allocation,
                            manualPrice
                    );
                }

            } else {

                for (StockMovementBatchAllocation allocation : batchAllocations) {

                    BigDecimal originalSellingPrice =
                            getOriginalSellingPrice(allocation);

                    int quantity = allocation.getQuantity();

                    BigDecimal lineTotal = originalSellingPrice.multiply(
                            BigDecimal.valueOf(quantity)
                    );

                    SaleItem saleItem = createSaleItem(
                            sale,
                            product,
                            quantity,
                            originalSellingPrice,
                            originalSellingPrice,
                            false
                    );

                    saleItem.setLineTotal(lineTotal);
                    saleItem = saleItemRepository.save(saleItem);

                    createSaleBatchAllocation(
                            saleItem,
                            allocation,
                            originalSellingPrice
                    );

                    subtotal = subtotal.add(lineTotal);
                }
            }
        }

        return completeSale(
                sale,
                request,
                subtotal,
                discount
        );
    }

    // =========================================================
    // CREATE REPAIR INVOICE
    // =========================================================

    private SaleResponse createRepairInvoice(
            CreateSaleRequest request,
            User user,
            String roleName
    ) {

        // Lock the repair job to prevent concurrent invoicing.
        RepairJob repairJob = repairJobRepository
                .findByIdForUpdate(request.getRepairJobId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Repair job not found"));

        if (repairJob.getStatus() != RepairJobStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    "Only completed repair jobs can be invoiced");
        }

        if (repairJob.getSale() != null) {
            throw new IllegalArgumentException(
                    "This repair job has already been invoiced");
        }

        Warehouse warehouse = repairJob.getWarehouse();

        if (warehouse == null || !warehouse.isActive()) {
            throw new IllegalArgumentException(
                    "Repair job warehouse is unavailable or inactive");
        }

        // Do not trust the warehouse supplied by the frontend.
        if (request.getWarehouseId() == null ||
                !request.getWarehouseId().equals(warehouse.getId())) {
            throw new IllegalArgumentException(
                    "Invoice warehouse does not match the repair job warehouse");
        }

        if ("BRANCH_MANAGER".equals(roleName)) {

            if (user.getWarehouse() == null ||
                    !user.getWarehouse().getId().equals(warehouse.getId())) {
                throw new IllegalArgumentException(
                        "You can only invoice repair jobs from your assigned warehouse");
            }
        }

        LocalDateTime saleDate = validateSaleDate(request.getSaleDate());

        BigDecimal discount = request.getDiscount() != null
                ? request.getDiscount()
                : BigDecimal.ZERO;

        if (discount.signum() < 0) {
            throw new IllegalArgumentException(
                    "Discount cannot be negative");
        }

        // Customer information comes from the repair job.
        Sale sale = new Sale();

        String invoiceNumber = generateInvoiceNumber();

        sale.setInvoiceNumber(invoiceNumber);
        sale.setCustomerName(repairJob.getCustomerName());
        sale.setCustomerPhone(repairJob.getCustomerContact());
        sale.setCustomerEmail(null);
        sale.setWarehouse(warehouse);
        sale.setCreatedBy(user);
        sale.setSaleDate(saleDate);
        sale.setDiscount(discount);
        sale.setPaymentMethod(request.getPaymentMethod());
        sale.setAmountPaid(BigDecimal.ZERO);
        sale.setSubtotal(BigDecimal.ZERO);
        sale.setGrandTotal(BigDecimal.ZERO);
        sale.setPaymentStatus(PaymentStatus.UNPAID);
        sale.setCreatedAt(LocalDateTime.now());

        String repairNote = "Repair job: " + repairJob.getJobNumber();

        sale.setNotes(
                request.getNotes() == null || request.getNotes().isBlank()
                        ? repairNote
                        : request.getNotes() + " | " + repairNote
        );

        sale = saleRepository.save(sale);

        BigDecimal subtotal = BigDecimal.ZERO;

        // Retrieve parts recorded against this repair job.
        List<RepairJobPart> repairParts =
                repairJobPartRepository
                        .findByRepairJobIdOrderByAddedAtAsc(repairJob.getId());

        for (RepairJobPart repairPart : repairParts) {

            Product product = repairPart.getProduct();

            if (product == null) {
                throw new IllegalStateException(
                        "A repair part has no associated product");
            }

            if (repairPart.getQuantity() == null ||
                    repairPart.getQuantity() <= 0) {
                throw new IllegalStateException(
                        "Invalid repair part quantity");
            }

            BigDecimal sellingPrice = repairPart.getUnitSellingPrice();

            if (sellingPrice == null || sellingPrice.signum() <= 0) {
                throw new IllegalStateException(
                        "Invalid selling price for repair part: "
                                + product.getName());
            }

            if (repairPart.getStockMovement() == null) {
                throw new IllegalStateException(
                        "Stock movement is missing for repair part: "
                                + product.getName());
            }

            // Retrieve the original FIFO allocations.
            // Do NOT create another stock movement here.
            List<StockMovementBatchAllocation> batchAllocations =
                    stockMovementBatchAllocationRepository
                            .findByStockMovement_Id(
                                    repairPart.getStockMovement().getId()
                            );

            if (batchAllocations.isEmpty()) {
                throw new IllegalStateException(
                        "FIFO allocations are missing for repair part: "
                                + product.getName());
            }

            int allocatedQuantity = batchAllocations.stream()
                    .mapToInt(StockMovementBatchAllocation::getQuantity)
                    .sum();

            if (allocatedQuantity != repairPart.getQuantity()) {
                throw new IllegalStateException(
                        "Repair part FIFO allocation quantity does not match "
                                + "the recorded repair quantity: "
                                + product.getName());
            }

            // One invoice line per repair part.
            SaleItem saleItem = createSaleItem(
                    sale,
                    product,
                    repairPart.getQuantity(),
                    sellingPrice,
                    null,
                    false
            );

            BigDecimal lineTotal = sellingPrice.multiply(
                    BigDecimal.valueOf(repairPart.getQuantity())
            );

            saleItem.setLineTotal(lineTotal);
            saleItem = saleItemRepository.save(saleItem);

            subtotal = subtotal.add(lineTotal);

            // Copy each original FIFO allocation to the invoice.
            for (StockMovementBatchAllocation allocation : batchAllocations) {

                createSaleBatchAllocation(
                        saleItem,
                        allocation,
                        sellingPrice
                );
            }
        }

        // Add labour as a service line.
        BigDecimal labourCharge = repairJob.getLabourCharge() != null
                ? repairJob.getLabourCharge()
                : BigDecimal.ZERO;

        if (labourCharge.signum() < 0) {
            throw new IllegalStateException(
                    "Repair labour charge cannot be negative");
        }

        SaleItem labourItem = new SaleItem();

        labourItem.setSale(sale);
        labourItem.setProduct(null);
        labourItem.setProductName("Repair labour");
        labourItem.setLineType(SaleItemType.SERVICE);
        labourItem.setQuantity(1);
        labourItem.setUnitSellingPrice(labourCharge);
        labourItem.setSuggestedUnitSellingPrice(null);
        labourItem.setPriceOverridden(false);
        labourItem.setLineTotal(labourCharge);

        saleItemRepository.save(labourItem);

        subtotal = subtotal.add(labourCharge);

        // Complete totals and payment status.
        SaleResponse response = completeSale(
                sale,
                request,
                subtotal,
                discount
        );

        // Link the repair job to its invoice.
        repairJob.setSale(sale);
        repairJobRepository.save(repairJob);

        return response;
    }

    // =========================================================
    // COMPLETE SALE TOTALS
    // =========================================================

    private SaleResponse completeSale(
            Sale sale,
            CreateSaleRequest request,
            BigDecimal subtotal,
            BigDecimal discount
    ) {

        if (discount.compareTo(subtotal) > 0) {
            throw new IllegalArgumentException(
                    "Discount cannot exceed subtotal");
        }

        BigDecimal grandTotal = subtotal.subtract(discount);

        BigDecimal amountPaid = request.getAmountPaid() != null
                ? request.getAmountPaid()
                : BigDecimal.ZERO;

        if (amountPaid.signum() < 0) {
            throw new IllegalArgumentException(
                    "Amount paid cannot be negative");
        }

        if (amountPaid.compareTo(grandTotal) > 0) {
            throw new IllegalArgumentException(
                    "Amount paid cannot exceed grand total");
        }

        PaymentStatus paymentStatus;

        if (amountPaid.compareTo(grandTotal) >= 0) {
            paymentStatus = PaymentStatus.PAID;
        } else if (amountPaid.signum() > 0) {
            paymentStatus = PaymentStatus.PARTIALLY_PAID;
        } else {
            paymentStatus = PaymentStatus.UNPAID;
        }

        sale.setSubtotal(subtotal);
        sale.setDiscount(discount);
        sale.setGrandTotal(grandTotal);
        sale.setAmountPaid(amountPaid);
        sale.setPaymentStatus(paymentStatus);

        Sale savedSale = saleRepository.save(sale);

        return mapToSaleResponse(savedSale);
    }

    // =========================================================
    // GET SALES HISTORY
    // =========================================================

    @Transactional(readOnly = true)
    public Page<SaleResponse> getSales(
            int page,
            int size,
            String sortBy,
            String direction,
            String search,
            Long warehouseId,
            PaymentMethod paymentMethod,
            PaymentStatus paymentStatus
    ) {

        User user = getAuthenticatedUser();
        String roleName = getAuthorizedSalesRole(user);

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100");
        }

        List<String> allowedSortFields = List.of(
                "id",
                "invoiceNumber",
                "saleDate",
                "grandTotal",
                "createdAt"
        );

        if (!allowedSortFields.contains(sortBy)) {
            throw new IllegalArgumentException(
                    "Invalid sort field: " + sortBy);
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException(
                    "Invalid sort direction: " + direction);
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        if ("BRANCH_MANAGER".equals(roleName)) {

            if (user.getWarehouse() == null ||
                    user.getWarehouse().getId() == null) {
                throw new IllegalArgumentException(
                        "No warehouse is assigned to this branch manager");
            }

            warehouseId = user.getWarehouse().getId();
        }

        Page<Sale> salesPage = saleRepository.searchSales(
                search,
                warehouseId,
                paymentMethod,
                paymentStatus,
                pageable
        );

        return salesPage.map(this::mapToSaleResponse);
    }

    // =========================================================
    // GET SALE BY ID
    // =========================================================

    @Transactional(readOnly = true)
    public SaleResponse getSaleById(Long id) {

        User user = getAuthenticatedUser();
        String roleName = getAuthorizedSalesRole(user);

        Sale sale;

        if ("ADMIN".equals(roleName)) {

            sale = saleRepository.findById(id)
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Sale not found"));

        } else {

            if (user.getWarehouse() == null ||
                    user.getWarehouse().getId() == null) {
                throw new IllegalArgumentException(
                        "No warehouse is assigned to this branch manager");
            }

            sale = saleRepository.findByIdAndWarehouse_Id(
                    id,
                    user.getWarehouse().getId()
            ).orElseThrow(() ->
                    new ResourceNotFoundException("Sale not found"));
        }

        return mapToSaleResponse(sale);
    }

    // =========================================================
    // GET INVENTORY FOR NEW SALE
    // =========================================================

    @Transactional(readOnly = true)
    public List<SaleInventoryProductResponse> getSaleInventory(Long warehouseId) {

        User user = getAuthenticatedUser();
        String roleName = getAuthorizedSalesRole(user);

        Warehouse warehouse = warehouseRepository.findById(warehouseId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Warehouse not found"));

        if (!warehouse.isActive()) {
            throw new IllegalArgumentException("Warehouse is inactive");
        }

        if ("BRANCH_MANAGER".equals(roleName)) {

            if (user.getWarehouse() == null ||
                    user.getWarehouse().getId() == null ||
                    !user.getWarehouse().getId().equals(warehouseId)) {

                throw new IllegalArgumentException(
                        "You can only access inventory in your assigned warehouse");
            }
        }

        List<StockBatch> batches =
                stockBatchRepository.findAvailableBatchesByWarehouseId(warehouseId);

        Map<Long, List<StockBatch>> groupedBatches = new LinkedHashMap<>();

        for (StockBatch batch : batches) {

            Long productId = batch.getProduct().getId();

            groupedBatches
                    .computeIfAbsent(productId, key -> new ArrayList<>())
                    .add(batch);
        }

        List<SaleInventoryProductResponse> response = new ArrayList<>();

        for (List<StockBatch> productBatches : groupedBatches.values()) {

            StockBatch firstBatch = productBatches.get(0);
            Product product = firstBatch.getProduct();

            int totalAvailableQuantity = 0;

            List<SaleInventoryProductResponse.Batch> batchResponses =
                    new ArrayList<>();

            for (StockBatch batch : productBatches) {

                totalAvailableQuantity += batch.getRemainingQuantity();

                batchResponses.add(
                        new SaleInventoryProductResponse.Batch(
                                batch.getId(),
                                batch.getRemainingQuantity(),
                                batch.getSellingPrice(),
                                batch.getReceivedAt()
                        )
                );
            }

            response.add(
                    new SaleInventoryProductResponse(
                            product.getId(),
                            product.getName(),
                            product.getSku(),
                            product.getUnit(),
                            totalAvailableQuantity,
                            batchResponses
                    )
            );
        }

        return response;
    }

    // =========================================================
    // SALES SUMMARY
    // =========================================================

    @Transactional(readOnly = true)
    public SaleSummaryResponse getSalesSummary() {

        User user = getAuthenticatedUser();
        String roleName = getAuthorizedSalesRole(user);

        Long warehouseId = null;

        if ("BRANCH_MANAGER".equals(roleName)) {

            if (user.getWarehouse() == null ||
                    user.getWarehouse().getId() == null) {
                throw new IllegalArgumentException(
                        "No warehouse is assigned to this branch manager");
            }

            warehouseId = user.getWarehouse().getId();
        }

        ZoneId zoneId = ZoneId.of("Asia/Colombo");
        LocalDate today = LocalDate.now(zoneId);

        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime tomorrowStart = today.plusDays(1).atStartOfDay();

        LocalDate month = today.withDayOfMonth(1);

        LocalDateTime monthStart = month.atStartOfDay();
        LocalDateTime nextMonthStart = month.plusMonths(1).atStartOfDay();

        SalesSummaryProjection summary = saleRepository.getSalesSummary(
                todayStart,
                tomorrowStart,
                monthStart,
                nextMonthStart,
                warehouseId,
                List.of(PaymentStatus.UNPAID, PaymentStatus.PARTIALLY_PAID)
        );

        return new SaleSummaryResponse(
                summary.getTodaySales(),
                summary.getTodayTransactions(),
                summary.getMonthSales(),
                summary.getMonthTransactions(),
                summary.getOutstanding(),
                summary.getOutstandingTransactions()
        );
    }

    // =========================================================
    // HELPER METHODS
    // =========================================================

    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalArgumentException("Authentication required");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private String getAuthorizedSalesRole(User user) {

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (user.getRole() == null || !user.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }

        String roleName = user.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"BRANCH_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to access sales");
        }

        return roleName;
    }

    private LocalDateTime validateSaleDate(LocalDateTime saleDate) {

        LocalDateTime validatedDate = saleDate != null
                ? saleDate
                : LocalDateTime.now();

        if (validatedDate.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Sale date cannot be in the future");
        }

        return validatedDate;
    }

    private Sale createSaleHeader(
            CreateSaleRequest request,
            User user,
            Warehouse warehouse,
            LocalDateTime saleDate,
            BigDecimal discount
    ) {

        Sale sale = new Sale();

        sale.setInvoiceNumber(generateInvoiceNumber());
        sale.setCustomerName(request.getCustomerName());
        sale.setCustomerPhone(request.getCustomerPhone());
        sale.setCustomerEmail(request.getCustomerEmail());
        sale.setWarehouse(warehouse);
        sale.setCreatedBy(user);
        sale.setSaleDate(saleDate);
        sale.setDiscount(discount);
        sale.setPaymentMethod(request.getPaymentMethod());
        sale.setAmountPaid(BigDecimal.ZERO);
        sale.setNotes(request.getNotes());
        sale.setSubtotal(BigDecimal.ZERO);
        sale.setGrandTotal(BigDecimal.ZERO);
        sale.setPaymentStatus(PaymentStatus.UNPAID);
        sale.setCreatedAt(LocalDateTime.now());

        return sale;
    }

    private SaleItem createSaleItem(
            Sale sale,
            Product product,
            Integer quantity,
            BigDecimal sellingPrice,
            BigDecimal suggestedPrice,
            boolean priceOverridden
    ) {

        SaleItem saleItem = new SaleItem();

        saleItem.setSale(sale);
        saleItem.setProduct(product);
        saleItem.setProductName(product.getName());
        saleItem.setLineType(SaleItemType.PRODUCT);
        saleItem.setQuantity(quantity);
        saleItem.setUnitSellingPrice(sellingPrice);
        saleItem.setSuggestedUnitSellingPrice(suggestedPrice);
        saleItem.setPriceOverridden(priceOverridden);

        return saleItem;
    }

    private BigDecimal getOriginalSellingPrice(
            StockMovementBatchAllocation movementAllocation
    ) {

        BigDecimal originalSellingPrice =
                movementAllocation.getSellingPrice();

        if (originalSellingPrice == null &&
                movementAllocation.getStockBatch() != null) {

            originalSellingPrice =
                    movementAllocation.getStockBatch().getSellingPrice();
        }

        if (originalSellingPrice == null ||
                originalSellingPrice.signum() <= 0) {
            throw new IllegalStateException(
                    "Invalid original selling price in FIFO batch");
        }

        return originalSellingPrice;
    }

    private void createSaleBatchAllocation(
            SaleItem saleItem,
            StockMovementBatchAllocation movementAllocation,
            BigDecimal actualSellingPrice
    ) {

        SaleItemBatchAllocation allocation =
                new SaleItemBatchAllocation();

        allocation.setSaleItem(saleItem);
        allocation.setStockBatch(movementAllocation.getStockBatch());
        allocation.setQuantity(movementAllocation.getQuantity());
        allocation.setBuyingPrice(movementAllocation.getBuyingPrice());

        allocation.setOriginalSellingPrice(
                getOriginalSellingPrice(movementAllocation));

        allocation.setActualSellingPrice(actualSellingPrice);

        saleItemBatchAllocationRepository.save(allocation);
    }

    private String generateInvoiceNumber() {

        return "INV-" + UUID.randomUUID()
                .toString()
                .substring(0, 8)
                .toUpperCase();
    }

    private SaleResponse mapToSaleResponse(Sale sale) {

        List<SaleItemResponse> itemResponses = saleItemRepository
                .findBySaleId(sale.getId())
                .stream()
                .map(item -> new SaleItemResponse(
                        item.getId(),
                        item.getProduct() != null
                                ? item.getProduct().getId()
                                : null,
                        item.getProductName(),
                        item.getLineType(),
                        item.getQuantity(),
                        item.getUnitSellingPrice(),
                        item.getSuggestedUnitSellingPrice(),
                        item.getLineTotal(),
                        item.isPriceOverridden()
                ))
                .toList();

        return new SaleResponse(
                sale.getId(),
                sale.getInvoiceNumber(),
                sale.getCustomerName(),
                sale.getCustomerPhone(),
                sale.getCustomerEmail(),
                sale.getWarehouse().getId(),
                sale.getWarehouse().getName(),
                sale.getCreatedBy().getId(),
                sale.getCreatedBy().getFirstName() + " "
                        + sale.getCreatedBy().getLastName(),
                sale.getSaleDate(),
                sale.getCreatedAt(),
                sale.getSubtotal(),
                sale.getDiscount(),
                sale.getGrandTotal(),
                sale.getPaymentMethod(),
                sale.getPaymentStatus(),
                sale.getAmountPaid(),
                sale.getBalance(),
                sale.getNotes(),
                itemResponses
        );
    }
}
