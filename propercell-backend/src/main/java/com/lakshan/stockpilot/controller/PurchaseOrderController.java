
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.purchaseorder.CreatePurchaseOrderRequest;
import com.lakshan.stockpilot.dto.purchaseorder.PurchaseOrderResponse;
import com.lakshan.stockpilot.service.PurchaseOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.lakshan.stockpilot.dto.purchaseorder.RejectPurchaseOrderRequest;
import com.lakshan.stockpilot.service.PurchaseOrderPdfService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import com.lakshan.stockpilot.entity.PurchaseOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.RequestParam;
import com.lakshan.stockpilot.dto.purchaseorder.PurchaseOrderEligibleRequisitionItemResponse;
import java.util.List;

@RestController
@RequestMapping(ApiRoutes.PURCHASE_ORDERS)
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;
    private final PurchaseOrderPdfService purchaseOrderPdfService;

    public PurchaseOrderController(
            PurchaseOrderService purchaseOrderService,
            PurchaseOrderPdfService purchaseOrderPdfService
    ) {
        this.purchaseOrderService = purchaseOrderService;
        this.purchaseOrderPdfService = purchaseOrderPdfService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseOrderResponse createPurchaseOrder(
            @Valid @RequestBody CreatePurchaseOrderRequest request) {

        return purchaseOrderService.createPurchaseOrder(request);
    }

    @PutMapping("/{id}/approve")
    public PurchaseOrderResponse approvePurchaseOrder(
            @PathVariable Long id
    ) {
        return purchaseOrderService.approvePurchaseOrder(id);
    }

    @PutMapping("/{id}/reject")
    public PurchaseOrderResponse rejectPurchaseOrder(
            @PathVariable Long id,
            @Valid @RequestBody RejectPurchaseOrderRequest request
    ) {
        return purchaseOrderService.rejectPurchaseOrder(id, request);
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPurchaseOrderPdf(
            @PathVariable Long id
    ) {
        byte[] pdf = purchaseOrderPdfService.getPurchaseOrderPdf(id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"PO-" + id + ".pdf\""
                )
                .body(pdf);
    }

    @GetMapping
    public Page<PurchaseOrderResponse> getPurchaseOrders(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) PurchaseOrderStatus status,
            Pageable pageable
    ) {
        return purchaseOrderService.getPurchaseOrders(
                search, status, pageable
        );
    }

    @GetMapping("/eligible-requisition-items")
    public List<PurchaseOrderEligibleRequisitionItemResponse>
    getEligibleRequisitionItems() {
        return purchaseOrderService.getEligibleRequisitionItems();
    }

    @GetMapping("/{id}")
    public PurchaseOrderResponse getPurchaseOrderById(
            @PathVariable Long id
    ) {
        return purchaseOrderService.getPurchaseOrderById(id);
    }
}
