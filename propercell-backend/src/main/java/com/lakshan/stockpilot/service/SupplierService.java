
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.supplier.CreateSupplierRequest;
import com.lakshan.stockpilot.dto.supplier.UpdateSupplierRequest;
import com.lakshan.stockpilot.dto.supplier.SupplierResponse;
import com.lakshan.stockpilot.entity.Supplier;
import com.lakshan.stockpilot.exception.DuplicateResourceException;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.SupplierRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    @Transactional(readOnly = true)
    public Page<SupplierResponse> getSuppliers(
            int page,
            int size,
            String sortBy,
            String direction,
            String search,
            Boolean active
    ) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        List<String> allowedSortFields = List.of(
                "id", "name", "email", "active"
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

        String normalizedSearch =
                search == null || search.isBlank() ? "" : search.trim();

        Page<Supplier> suppliers = supplierRepository.searchSuppliers(
                normalizedSearch,
                active,
                pageable
        );

        return suppliers.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public SupplierResponse getSupplierById(Long id) {
        Supplier supplier = findSupplier(id);
        return mapToResponse(supplier);
    }

    public SupplierResponse createSupplier(CreateSupplierRequest request) {

        String email = normalizeEmail(request.getEmail());

        if (supplierRepository.existsByEmail(email)) {
            throw new DuplicateResourceException(
                    "Supplier email already exists"
            );
        }

        Supplier supplier = new Supplier();

        supplier.setName(request.getName().trim());
        supplier.setEmail(email);
        supplier.setPhone(normalizeOptional(request.getPhone()));
        supplier.setAddress(normalizeOptional(request.getAddress()));
        supplier.setContactPerson(
                normalizeOptional(request.getContactPerson())
        );
        supplier.setActive(true);

        try {
            return mapToResponse(supplierRepository.save(supplier));
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException(
                    "Supplier email already exists", e
            );
        }
    }

    public SupplierResponse updateSupplier(
            Long id,
            UpdateSupplierRequest request
    ) {

        Supplier supplier = findSupplier(id);
        String email = normalizeEmail(request.getEmail());

        if (supplierRepository.existsByEmailAndIdNot(email, id)) {
            throw new DuplicateResourceException(
                    "Supplier email already exists"
            );
        }

        supplier.setName(request.getName().trim());
        supplier.setEmail(email);
        supplier.setPhone(normalizeOptional(request.getPhone()));
        supplier.setAddress(normalizeOptional(request.getAddress()));
        supplier.setContactPerson(
                normalizeOptional(request.getContactPerson())
        );

        try {
            return mapToResponse(supplierRepository.save(supplier));
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException(
                    "Supplier email already exists", e
            );
        }
    }

    public SupplierResponse deactivateSupplier(Long id) {
        Supplier supplier = findSupplier(id);
        supplier.setActive(false);

        return mapToResponse(supplierRepository.save(supplier));
    }

    public SupplierResponse activateSupplier(Long id) {
        Supplier supplier = findSupplier(id);
        supplier.setActive(true);

        return mapToResponse(supplierRepository.save(supplier));
    }

    private Supplier findSupplier(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Supplier not found")
                );
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    private SupplierResponse mapToResponse(Supplier supplier) {
        return new SupplierResponse(
                supplier.getId(),
                supplier.getName(),
                supplier.getEmail(),
                supplier.getPhone(),
                supplier.getAddress(),
                supplier.getContactPerson(),
                supplier.isActive()
        );
    }
}
