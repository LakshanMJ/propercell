
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.supplier.CreateSupplierRequest;
import com.lakshan.stockpilot.dto.supplier.UpdateSupplierRequest;
import com.lakshan.stockpilot.dto.supplier.SupplierResponse;
import com.lakshan.stockpilot.service.SupplierService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(ApiRoutes.SUPPLIERS)
public class SupplierController {

    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @GetMapping
    public Page<SupplierResponse> getSuppliers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active
    ) {
        return supplierService.getSuppliers(
                page, size, sortBy, direction, search, active
        );
    }

    @GetMapping("/{id}")
    public SupplierResponse getSupplierById(@PathVariable Long id) {
        return supplierService.getSupplierById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SupplierResponse createSupplier(
            @Valid @RequestBody CreateSupplierRequest request
    ) {
        return supplierService.createSupplier(request);
    }

    @PutMapping("/{id}")
    public SupplierResponse updateSupplier(
            @PathVariable Long id,
            @Valid @RequestBody UpdateSupplierRequest request
    ) {
        return supplierService.updateSupplier(id, request);
    }

    @PatchMapping("/{id}/deactivate")
    public SupplierResponse deactivateSupplier(@PathVariable Long id) {
        return supplierService.deactivateSupplier(id);
    }

    @PatchMapping("/{id}/activate")
    public SupplierResponse activateSupplier(@PathVariable Long id) {
        return supplierService.activateSupplier(id);
    }
}
