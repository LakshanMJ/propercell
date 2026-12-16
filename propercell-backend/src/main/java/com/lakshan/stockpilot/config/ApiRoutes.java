package com.lakshan.stockpilot.config;

public final class ApiRoutes {

    private ApiRoutes() {}

    public static final String API = "/api";

    public static final String AUTH = API + "/auth";
    public static final String LOGIN = AUTH + "/login";
    public static final String USERS = API + "/users";
    public static final String ROLES = API + "/roles";
    public static final String PRODUCTS = API + "/products";
    public static final String CATEGORIES = API + "/categories";
    public static final String WAREHOUSES = API + "/warehouses";
    public static final String STOCK = API + "/stock";
    public static final String STOCK_MOVEMENTS = API + "/stock-movements";
    public static final String SALES = API + "/sales";
    public static final String SUPPLIERS = API + "/suppliers";
    public static final String PURCHASE_REQUISITIONS = API + "/purchase-requisitions";
    public static final String PURCHASE_ORDERS = API + "/purchase-orders";
    public static final String DELIVERY_NOTES = API + "/delivery-notes";
    public static final String GOODS_RECEIVED_NOTES = API + "/goods-received-notes";
    public static final String SALES_SUMMARY = API + "/sales/summary";
    public static final String REPAIR_JOBS = API + "/repair-jobs";
}