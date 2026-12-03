
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.grn.*;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class GoodsReceivedNoteService {

    private final GoodsReceivedNoteRepository goodsReceivedNoteRepository;
    private final GoodsReceivedNoteItemRepository goodsReceivedNoteItemRepository;
    private final DeliveryNoteRepository deliveryNoteRepository;
    private final DeliveryNoteItemRepository deliveryNoteItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderItemRepository purchaseOrderItemRepository;
    private final PurchaseOrderAllocationRepository purchaseOrderAllocationRepository;
    private final ProductRepository productRepository;
    private final StockRepository stockRepository;
    private final StockBatchRepository stockBatchRepository;
    private final StockMovementRepository stockMovementRepository;
    private final StockMovementBatchAllocationRepository stockMovementBatchAllocationRepository;
    private final CurrentUserService currentUserService;

    public GoodsReceivedNoteService(
            GoodsReceivedNoteRepository goodsReceivedNoteRepository,
            GoodsReceivedNoteItemRepository goodsReceivedNoteItemRepository,
            DeliveryNoteRepository deliveryNoteRepository,
            DeliveryNoteItemRepository deliveryNoteItemRepository,
            PurchaseOrderRepository purchaseOrderRepository,
            PurchaseOrderItemRepository purchaseOrderItemRepository,
            PurchaseOrderAllocationRepository purchaseOrderAllocationRepository,
            ProductRepository productRepository,
            StockRepository stockRepository,
            StockBatchRepository stockBatchRepository,
            StockMovementRepository stockMovementRepository,
            StockMovementBatchAllocationRepository stockMovementBatchAllocationRepository,
            CurrentUserService currentUserService
    ) {
        this.goodsReceivedNoteRepository = goodsReceivedNoteRepository;
        this.goodsReceivedNoteItemRepository = goodsReceivedNoteItemRepository;
        this.deliveryNoteRepository = deliveryNoteRepository;
        this.deliveryNoteItemRepository = deliveryNoteItemRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.purchaseOrderItemRepository = purchaseOrderItemRepository;
        this.purchaseOrderAllocationRepository = purchaseOrderAllocationRepository;
        this.productRepository = productRepository;
        this.stockRepository = stockRepository;
        this.stockBatchRepository = stockBatchRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.stockMovementBatchAllocationRepository = stockMovementBatchAllocationRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public GoodsReceivedNoteResponse createGoodsReceivedNote(
            CreateGoodsReceivedNoteRequest request
    ) {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);
        validateReceivingRole(currentUser);

        if (request == null
                || request.getDeliveryNoteId() == null
                || request.getItems() == null
                || request.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "Delivery note and at least one receiving item are required"
            );
        }

        DeliveryNote initialDeliveryNote = deliveryNoteRepository
                .findById(request.getDeliveryNoteId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Delivery note not found")
                );

        // Lock the PO so concurrent receiving operations for the same PO
        // cannot over-receive its allocations.
        PurchaseOrder purchaseOrder = purchaseOrderRepository
                .findByIdForUpdate(
                        initialDeliveryNote.getPurchaseOrder().getId()
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        DeliveryNote deliveryNote = deliveryNoteRepository
                .findById(request.getDeliveryNoteId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Delivery note not found")
                );

        if (!deliveryNote.getPurchaseOrder().getId().equals(purchaseOrder.getId())) {
            throw new IllegalArgumentException(
                    "Delivery note does not belong to the selected purchase order"
            );
        }

        if (purchaseOrder.getStatus() != PurchaseOrderStatus.APPROVED
                && purchaseOrder.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED) {
            throw new IllegalArgumentException(
                    "Goods can only be received against an approved or partially received purchase order"
            );
        }

        validateWarehouseAccess(currentUser, deliveryNote.getWarehouse());

        if (goodsReceivedNoteRepository
                .findByDeliveryNoteId(deliveryNote.getId()).isPresent()) {
            throw new IllegalArgumentException(
                    "A goods received note already exists for this delivery note"
            );
        }

        List<DeliveryNoteItem> deliveryItems =
                deliveryNoteItemRepository.findByDeliveryNoteId(
                        deliveryNote.getId()
                );

        if (deliveryItems.isEmpty()) {
            throw new IllegalArgumentException(
                    "This delivery note has no items"
            );
        }

        Map<Long, DeliveryNoteItem> deliveryItemsById = new HashMap<>();

        for (DeliveryNoteItem item : deliveryItems) {
            deliveryItemsById.put(item.getId(), item);
        }

        Set<Long> submittedItemIds = new HashSet<>();

        for (CreateGoodsReceivedNoteItemRequest itemRequest : request.getItems()) {

            if (itemRequest == null
                    || itemRequest.getDeliveryNoteItemId() == null
                    || itemRequest.getReceivedQuantity() == null
                    || itemRequest.getAcceptedQuantity() == null) {
                throw new IllegalArgumentException(
                        "Every receiving item must have valid quantities and a delivery note item"
                );
            }

            Long deliveryNoteItemId = itemRequest.getDeliveryNoteItemId();

            if (!submittedItemIds.add(deliveryNoteItemId)) {
                throw new IllegalArgumentException(
                        "A delivery note item cannot appear more than once"
                );
            }

            DeliveryNoteItem deliveryItem =
                    deliveryItemsById.get(deliveryNoteItemId);

            if (deliveryItem == null) {
                throw new IllegalArgumentException(
                        "Receiving item does not belong to this delivery note"
                );
            }

            int received = itemRequest.getReceivedQuantity();
            int accepted = itemRequest.getAcceptedQuantity();

            if (received < 0 || accepted < 0) {
                throw new IllegalArgumentException(
                        "Received and accepted quantities cannot be negative"
                );
            }

            if (received > deliveryItem.getShippedQuantity()) {
                throw new IllegalArgumentException(
                        "Received quantity cannot exceed the shipped quantity"
                );
            }

            if (accepted > received) {
                throw new IllegalArgumentException(
                        "Accepted quantity cannot exceed the received quantity"
                );
            }

            if ((received < deliveryItem.getShippedQuantity()
                    || accepted < received)
                    && (itemRequest.getRejectionReason() == null
                    || itemRequest.getRejectionReason().isBlank())) {
                throw new IllegalArgumentException(
                        "A discrepancy reason is required for shortages or rejected quantities"
                );
            }

            PurchaseOrderAllocation allocation =
                    deliveryItem.getPurchaseOrderAllocation();

            Long previouslyAccepted =
                    goodsReceivedNoteItemRepository
                            .getTotalAcceptedQuantityByAllocationId(
                                    allocation.getId()
                            );

            if (previouslyAccepted == null) {
                previouslyAccepted = 0L;
            }

            long remaining =
                    allocation.getAllocatedQuantity() - previouslyAccepted;

            if (accepted > remaining) {
                throw new IllegalArgumentException(
                        "Accepted quantity exceeds the remaining allocated quantity for allocation ID: "
                                + allocation.getId()
                );
            }
        }

        // Every shipped line must be accounted for in the GRN.
        if (submittedItemIds.size() != deliveryItems.size()) {
            throw new IllegalArgumentException(
                    "The GRN must include every item from the delivery note"
            );
        }

        GoodsReceivedNote grn = new GoodsReceivedNote();
        grn.setDeliveryNote(deliveryNote);
        grn.setReceivedBy(currentUser);
        grn.setReceivedAt(LocalDateTime.now());
        grn.setNotes(request.getNotes());
        grn.setGrnNumber("TEMP-" + UUID.randomUUID());
        GoodsReceivedNote savedGrn = goodsReceivedNoteRepository.save(grn);

        int currentYear = Year.now(
                ZoneId.of("Asia/Colombo")
        ).getValue();

        savedGrn.setGrnNumber(
                String.format(
                        "GRN-%d-%05d",
                        currentYear,
                        savedGrn.getId()
                )
        );

        goodsReceivedNoteRepository.save(savedGrn);

        for (CreateGoodsReceivedNoteItemRequest itemRequest : request.getItems()) {

            DeliveryNoteItem deliveryItem =
                    deliveryItemsById.get(itemRequest.getDeliveryNoteItemId());

            PurchaseOrderAllocation allocation =
                    deliveryItem.getPurchaseOrderAllocation();

            PurchaseOrderItem poItem =
                    allocation.getPurchaseOrderItem();

            Product product = productRepository
                    .findByIdForUpdate(poItem.getProduct().getId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Product not found")
                    );

            GoodsReceivedNoteItem grnItem = new GoodsReceivedNoteItem();

            grnItem.setGoodsReceivedNote(savedGrn);
            grnItem.setDeliveryNoteItem(deliveryItem);
            grnItem.setReceivedQuantity(itemRequest.getReceivedQuantity());
            grnItem.setAcceptedQuantity(itemRequest.getAcceptedQuantity());
            grnItem.setRejectionReason(itemRequest.getRejectionReason());
            grnItem.setNotes(itemRequest.getNotes());

            if (itemRequest.getAcceptedQuantity() > 0) {

                int acceptedQuantity = itemRequest.getAcceptedQuantity();

                Stock stock = stockRepository
                        .findByProductIdAndWarehouseIdForUpdate(
                                product.getId(),
                                deliveryNote.getWarehouse().getId()
                        )
                        .orElseGet(() -> {
                            Stock newStock = new Stock();
                            newStock.setProduct(product);
                            newStock.setWarehouse(deliveryNote.getWarehouse());
                            newStock.setQuantity(0);
                            return newStock;
                        });

                stock.setQuantity(
                        stock.getQuantity() + acceptedQuantity
                );

                stockRepository.save(stock);

                StockMovement movement = new StockMovement();
                movement.setProduct(product);
                movement.setSourceWarehouse(null);
                movement.setDestinationWarehouse(deliveryNote.getWarehouse());
                movement.setMovementType(MovementType.IN);
                movement.setQuantity(acceptedQuantity);
                movement.setNote(
                        "Goods received through " + savedGrn.getGrnNumber()
                );
                movement.setCreatedAt(LocalDateTime.now());

                StockMovement savedMovement =
                        stockMovementRepository.save(movement);

                StockBatch batch = new StockBatch();
                batch.setProduct(product);
                batch.setWarehouse(deliveryNote.getWarehouse());
                batch.setOriginalQuantity(acceptedQuantity);
                batch.setRemainingQuantity(acceptedQuantity);
                batch.setBuyingPrice(poItem.getUnitBuyingPrice());
                batch.setSellingPrice(product.getCurrentSellingPrice());
                batch.setReceivedAt(savedGrn.getReceivedAt());
                batch.setSourceBatch(null);

                StockBatch savedBatch =
                        stockBatchRepository.save(batch);

                StockMovementBatchAllocation batchAllocation =
                        new StockMovementBatchAllocation();

                batchAllocation.setStockMovement(savedMovement);
                batchAllocation.setStockBatch(savedBatch);
                batchAllocation.setQuantity(acceptedQuantity);
                batchAllocation.setBuyingPrice(poItem.getUnitBuyingPrice());
                batchAllocation.setSellingPrice(product.getCurrentSellingPrice());

                stockMovementBatchAllocationRepository.save(batchAllocation);

                grnItem.setStockMovement(savedMovement);
            }

            goodsReceivedNoteItemRepository.save(grnItem);
        }

        updatePurchaseOrderReceivingStatus(purchaseOrder);

        return mapToResponse(savedGrn);
    }

    private void updatePurchaseOrderReceivingStatus(
            PurchaseOrder purchaseOrder
    ) {

        List<PurchaseOrderAllocation> allocations =
                purchaseOrderAllocationRepository
                        .findByPurchaseOrderItemPurchaseOrderId(
                                purchaseOrder.getId()
                        );

        long totalAllocated = allocations.stream()
                .mapToLong(PurchaseOrderAllocation::getAllocatedQuantity)
                .sum();

        Long totalAccepted =
                goodsReceivedNoteItemRepository
                        .getTotalAcceptedQuantityByPurchaseOrderId(
                                purchaseOrder.getId()
                        );

        if (totalAccepted == null || totalAccepted == 0) {
            purchaseOrder.setStatus(PurchaseOrderStatus.APPROVED);
        } else if (totalAccepted >= totalAllocated) {
            purchaseOrder.setStatus(PurchaseOrderStatus.FULLY_RECEIVED);
        } else {
            purchaseOrder.setStatus(PurchaseOrderStatus.PARTIALLY_RECEIVED);
        }

        purchaseOrderRepository.save(purchaseOrder);
    }

    public List<GoodsReceivedNoteResponse> getGoodsReceivedNotes() {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        List<GoodsReceivedNote> notes;

        if ("ADMIN".equals(roleName)
                || "PURCHASING_MANAGER".equals(roleName)
                || "PURCHASING_OFFICER".equals(roleName)) {

            notes = goodsReceivedNoteRepository
                    .findAllByOrderByReceivedAtDesc();

        } else if ("BRANCH_MANAGER".equals(roleName)
                || "WAREHOUSE_STAFF".equals(roleName)) {

            if (currentUser.getWarehouse() == null) {
                throw new IllegalArgumentException(
                        "Your account is not assigned to a warehouse"
                );
            }

            notes = goodsReceivedNoteRepository
                    .findByDeliveryNoteWarehouseIdOrderByReceivedAtDesc(
                            currentUser.getWarehouse().getId()
                    );

        } else {
            throw new IllegalArgumentException(
                    "You do not have permission to view goods received notes"
            );
        }

        return notes.stream()
                .map(this::mapToResponse)
                .toList();
    }

    public GoodsReceivedNoteResponse getGoodsReceivedNoteById(Long id) {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        GoodsReceivedNote grn = goodsReceivedNoteRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Goods received note not found"
                        )
                );

        String roleName = currentUser.getRole().getName();

        if ("ADMIN".equals(roleName)
                || "PURCHASING_MANAGER".equals(roleName)
                || "PURCHASING_OFFICER".equals(roleName)) {

            return mapToResponse(grn);
        }

        if ("BRANCH_MANAGER".equals(roleName)
                || "WAREHOUSE_STAFF".equals(roleName)) {

            validateWarehouseAccess(
                    currentUser,
                    grn.getDeliveryNote().getWarehouse()
            );

            return mapToResponse(grn);
        }

        throw new IllegalArgumentException(
                "You do not have permission to view this goods received note"
        );
    }

    private void validateReceivingRole(User user) {

        String roleName = user.getRole().getName();

        if (!"ADMIN".equals(roleName)
                && !"BRANCH_MANAGER".equals(roleName)
                && !"WAREHOUSE_STAFF".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to receive goods"
            );
        }
    }

    private void validateWarehouseAccess(
            User user,
            Warehouse warehouse
    ) {

        if ("ADMIN".equals(user.getRole().getName())) {
            return;
        }

        if (user.getWarehouse() == null) {
            throw new IllegalArgumentException(
                    "Your account is not assigned to a warehouse"
            );
        }

        if (!user.getWarehouse().getId().equals(warehouse.getId())) {
            throw new IllegalArgumentException(
                    "You do not have permission to receive goods for this warehouse"
            );
        }
    }

    private void validateActiveUser(User user) {

        if (user == null || !user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (user.getRole() == null || !user.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }
    }

    private GoodsReceivedNoteResponse mapToResponse(
            GoodsReceivedNote grn
    ) {

        List<GoodsReceivedNoteItemResponse> items =
                goodsReceivedNoteItemRepository
                        .findByGoodsReceivedNoteId(grn.getId())
                        .stream()
                        .map(item -> {
                            DeliveryNoteItem deliveryItem =
                                    item.getDeliveryNoteItem();

                            PurchaseOrderAllocation allocation =
                                    deliveryItem.getPurchaseOrderAllocation();

                            Product product = allocation
                                    .getPurchaseOrderItem().getProduct();

                            return new GoodsReceivedNoteItemResponse(
                                    item.getId(),
                                    deliveryItem.getId(),
                                    allocation.getId(),
                                    product.getId(),
                                    product.getName(),
                                    product.getSku(),
                                    deliveryItem.getShippedQuantity(),
                                    item.getReceivedQuantity(),
                                    item.getAcceptedQuantity(),
                                    item.getReceivedQuantity()
                                            - item.getAcceptedQuantity(),
                                    item.getRejectionReason(),
                                    item.getNotes(),
                                    item.getStockMovement() != null
                                            ? item.getStockMovement().getId()
                                            : null
                            );
                        })
                        .toList();

        DeliveryNote deliveryNote = grn.getDeliveryNote();
        User receivedBy = grn.getReceivedBy();

        return new GoodsReceivedNoteResponse(
                grn.getId(),
                grn.getGrnNumber(),
                deliveryNote.getId(),
                deliveryNote.getDeliveryNoteNumber(),
                deliveryNote.getPurchaseOrder().getId(),
                deliveryNote.getPurchaseOrder().getPoNumber(),
                deliveryNote.getWarehouse().getId(),
                deliveryNote.getWarehouse().getName(),
                receivedBy.getId(),
                receivedBy.getFirstName() + " " + receivedBy.getLastName(),
                grn.getReceivedAt(),
                grn.getNotes(),
                items
        );
    }
}
