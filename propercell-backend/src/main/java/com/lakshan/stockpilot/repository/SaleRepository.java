
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.Sale;
import com.lakshan.stockpilot.entity.PaymentMethod;
import com.lakshan.stockpilot.entity.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    Optional<Sale> findByInvoiceNumber(String invoiceNumber);

    boolean existsByInvoiceNumber(String invoiceNumber);

    Optional<Sale> findByIdAndWarehouse_Id(Long id, Long warehouseId);

    @Query("""
            SELECT s FROM Sale s
            WHERE
                (:search IS NULL OR :search = ''
                    OR LOWER(s.invoiceNumber) LIKE LOWER(CONCAT('%', :search, '%'))
                    OR LOWER(s.customerName) LIKE LOWER(CONCAT('%', :search, '%'))
                    OR s.customerPhone LIKE CONCAT('%', :search, '%'))
                AND (:warehouseId IS NULL OR s.warehouse.id = :warehouseId)
                AND (:paymentMethod IS NULL OR s.paymentMethod = :paymentMethod)
                AND (:paymentStatus IS NULL OR s.paymentStatus = :paymentStatus)
            """)
    Page<Sale> searchSales(
            @Param("search") String search,
            @Param("warehouseId") Long warehouseId,
            @Param("paymentMethod") PaymentMethod paymentMethod,
            @Param("paymentStatus") PaymentStatus paymentStatus,
            Pageable pageable
    );
}
