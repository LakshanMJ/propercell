
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.Sale;
import com.lakshan.stockpilot.entity.PaymentMethod;
import com.lakshan.stockpilot.entity.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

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


    @Query("""
    SELECT
        COALESCE(SUM(
            CASE WHEN s.saleDate >= :todayStart
                 AND s.saleDate < :tomorrowStart
                 THEN s.grandTotal ELSE 0 END
        ), 0) AS todaySales,

        COUNT(
            CASE WHEN s.saleDate >= :todayStart
                 AND s.saleDate < :tomorrowStart
                 THEN s.id ELSE NULL END
        ) AS todayTransactions,

        COALESCE(SUM(
            CASE WHEN s.saleDate >= :monthStart
                 AND s.saleDate < :nextMonthStart
                 THEN s.grandTotal ELSE 0 END
        ), 0) AS monthSales,

        COUNT(
            CASE WHEN s.saleDate >= :monthStart
                 AND s.saleDate < :nextMonthStart
                 THEN s.id ELSE NULL END
        ) AS monthTransactions,

        COALESCE(SUM(
            CASE WHEN s.paymentStatus IN :outstandingStatuses
                 THEN s.grandTotal - s.amountPaid ELSE 0 END
        ), 0) AS outstanding,

        COUNT(
            CASE WHEN s.paymentStatus IN :outstandingStatuses
                 THEN s.id ELSE NULL END
        ) AS outstandingTransactions

    FROM Sale s
    WHERE (:warehouseId IS NULL OR s.warehouse.id = :warehouseId)
    """)
    SalesSummaryProjection getSalesSummary(
            @Param("todayStart") LocalDateTime todayStart,
            @Param("tomorrowStart") LocalDateTime tomorrowStart,
            @Param("monthStart") LocalDateTime monthStart,
            @Param("nextMonthStart") LocalDateTime nextMonthStart,
            @Param("warehouseId") Long warehouseId,
            @Param("outstandingStatuses") List<PaymentStatus> outstandingStatuses
    );
}
