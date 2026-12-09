
package com.lakshan.stockpilot.repository;

import java.math.BigDecimal;

public interface SalesSummaryProjection {

    BigDecimal getTodaySales();

    Long getTodayTransactions();

    BigDecimal getMonthSales();

    Long getMonthTransactions();

    BigDecimal getOutstanding();

    Long getOutstandingTransactions();
}
