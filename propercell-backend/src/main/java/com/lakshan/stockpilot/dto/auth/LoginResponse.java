
package com.lakshan.stockpilot.dto.auth;

public class LoginResponse {

    private String token;
    private String tokenType;
    private Long userId;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String role;
    private Long warehouseId;

    public LoginResponse(
            String token,
            Long userId,
            String firstName,
            String lastName,
            String email,
            String role,
            Long warehouseId
    ) {
        this.token = token;
        this.tokenType = "Bearer";
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.fullName = (firstName + " " + lastName).trim();
        this.email = email;
        this.role = role;
        this.warehouseId = warehouseId;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }
}
