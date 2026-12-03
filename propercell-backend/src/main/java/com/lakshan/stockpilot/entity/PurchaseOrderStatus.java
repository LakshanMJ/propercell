package com.lakshan.stockpilot.entity;

public enum PurchaseOrderStatus {
    PENDING_APPROVAL,
    APPROVED,
    REJECTED,
    ISSUED,
    PARTIALLY_RECEIVED,
    FULLY_RECEIVED,
    CANCELLED
}