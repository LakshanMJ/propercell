
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.sale.CreateSaleRequest;
import com.lakshan.stockpilot.dto.sale.SaleResponse;
import com.lakshan.stockpilot.dto.sale.SaleInventoryProductResponse;
import com.lakshan.stockpilot.dto.sale.SaleSummaryResponse;
import com.lakshan.stockpilot.entity.PaymentMethod;
import com.lakshan.stockpilot.entity.PaymentStatus;
import com.lakshan.stockpilot.service.SaleService;
import com.lakshan.stockpilot.service.InvoicePdfService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.SALES)
public class SaleController {

    private final SaleService saleService;
    private final InvoicePdfService invoicePdfService;

    public SaleController(
            SaleService saleService,
            InvoicePdfService invoicePdfService
    ) {
        this.saleService = saleService;
        this.invoicePdfService = invoicePdfService;
    }

    // Create sale
    @PostMapping
    public ResponseEntity<SaleResponse> createSale(
            @Valid @RequestBody CreateSaleRequest request) {

        SaleResponse sale = saleService.createSale(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(sale);
    }

    // Get paginated sales history
    @GetMapping
    public ResponseEntity<Page<SaleResponse>> getSales(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long warehouseId,
            @RequestParam(required = false) PaymentMethod paymentMethod,
            @RequestParam(required = false) PaymentStatus paymentStatus
    ) {

        Page<SaleResponse> sales = saleService.getSales(
                page,
                size,
                sortBy,
                direction,
                search,
                warehouseId,
                paymentMethod,
                paymentStatus
        );

        return ResponseEntity.ok(sales);
    }

    // Get available inventory for new sale
    @GetMapping("/inventory")
    public ResponseEntity<List<SaleInventoryProductResponse>> getSaleInventory(
            @RequestParam Long warehouseId) {

        List<SaleInventoryProductResponse> inventory =
                saleService.getSaleInventory(warehouseId);

        return ResponseEntity.ok(inventory);
    }

    // Get individual sale details
    @GetMapping("/{id}")
    public ResponseEntity<SaleResponse> getSaleById(
            @PathVariable Long id) {

        SaleResponse sale = saleService.getSaleById(id);

        return ResponseEntity.ok(sale);
    }

    // Generate and preview/download invoice PDF
    @GetMapping(
            value = "/{id}/invoice",
            produces = MediaType.APPLICATION_PDF_VALUE
    )
    public ResponseEntity<byte[]> downloadInvoice(
            @PathVariable Long id) {

        byte[] pdf = invoicePdfService.generateInvoice(id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"invoice-" + id + ".pdf\""
                )
                .body(pdf);
    }

    @GetMapping("/summary")
    public ResponseEntity<SaleSummaryResponse> getSalesSummary() {
        return ResponseEntity.ok(saleService.getSalesSummary());
    }
}
