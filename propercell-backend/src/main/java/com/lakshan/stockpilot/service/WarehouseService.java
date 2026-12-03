package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.warehouse.CreateWarehouseRequest;
import com.lakshan.stockpilot.dto.warehouse.UpdateWarehouseRequest;
import com.lakshan.stockpilot.entity.Warehouse;
import com.lakshan.stockpilot.exception.DuplicateResourceException;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.WarehouseRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import com.lakshan.stockpilot.repository.StockRepository;
import com.lakshan.stockpilot.repository.PurchaseRequisitionRepository;
import com.lakshan.stockpilot.repository.UserRepository;
import com.lakshan.stockpilot.entity.PurchaseRequisitionStatus;

import java.util.List;

@Service
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;
    private final StockRepository stockRepository;
    private final PurchaseRequisitionRepository purchaseRequisitionRepository;
    private final UserRepository userRepository;

    public WarehouseService(
            WarehouseRepository warehouseRepository,
            StockRepository stockRepository,
            PurchaseRequisitionRepository purchaseRequisitionRepository,
            UserRepository userRepository
            ) {
        this.warehouseRepository = warehouseRepository;
        this.stockRepository = stockRepository;
        this.purchaseRequisitionRepository = purchaseRequisitionRepository;
        this.userRepository = userRepository;
    }

    public List<Warehouse> getWarehouses() {
        return warehouseRepository.findAll();
    }

    public Warehouse getWarehouseById(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found"));
    }

    public Warehouse createWarehouse(CreateWarehouseRequest request) {

        if (warehouseRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Warehouse name already exists");
        }

        Warehouse warehouse = new Warehouse();
        warehouse.setName(request.getName());
        warehouse.setLocation(request.getLocation());
        warehouse.setDescription(request.getDescription());

        try {
            return warehouseRepository.save(warehouse);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("Warehouse name already exists", e);
        }
    }

    public Warehouse updateWarehouse(Long id, UpdateWarehouseRequest request) {

        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found"));

        if (warehouseRepository.existsByNameAndIdNot(request.getName(), id)) {
            throw new DuplicateResourceException("Warehouse name already exists");
        }

        warehouse.setName(request.getName());
        warehouse.setLocation(request.getLocation());
        warehouse.setDescription(request.getDescription());

        try {
            return warehouseRepository.save(warehouse);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("Warehouse name already exists", e);
        }
    }

    public Warehouse deactivateWarehouse(Long id) {

        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Warehouse not found"));

        if (stockRepository.existsByWarehouseIdAndQuantityGreaterThan(id, 0)) {
            throw new IllegalArgumentException(
                    "Cannot deactivate warehouse. It still contains stock."
            );
        }

        if (purchaseRequisitionRepository.existsByWarehouse_IdAndStatusIn(
                id,
                List.of(
                        PurchaseRequisitionStatus.PENDING,
                        PurchaseRequisitionStatus.APPROVED,
                        PurchaseRequisitionStatus.PARTIALLY_ORDERED
                )
        )) {
            throw new IllegalArgumentException(
                    "Cannot deactivate warehouse. It has outstanding purchase requisitions."
            );
        }

        long assignedUsers = userRepository.countByWarehouse_Id(id);

        if (assignedUsers > 0) {
            throw new IllegalArgumentException(
                    "Cannot deactivate warehouse. " +
                            assignedUsers + " users are still assigned to it."
            );
        }

        warehouse.setActive(false);

        return warehouseRepository.save(warehouse);
    }

    public Warehouse activateWarehouse(Long id) {

        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Warehouse not found"));

        warehouse.setActive(true);

        return warehouseRepository.save(warehouse);
    }
}