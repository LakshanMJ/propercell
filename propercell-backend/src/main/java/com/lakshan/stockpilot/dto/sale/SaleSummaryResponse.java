
package com.lakshan.stockpilot.dto.sale;

import java.math.BigDecimal;

public record SaleSummaryResponse(
        BigDecimal todaySales,
        Long todayTransactions,
        BigDecimal monthSales,
        Long monthTransactions,
        BigDecimal outstanding,
        Long outstandingTransactions
) {}
