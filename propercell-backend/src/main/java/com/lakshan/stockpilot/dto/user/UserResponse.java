package com.lakshan.stockpilot.dto.user;

public class UserResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private Long roleId;
    private String roleName;
    private Long warehouseId;
    private String warehouseName;
    private String profileImage;
    private boolean active;

    public UserResponse() {
    }

    public UserResponse(
            Long id,
            String firstName,
            String lastName,
            String email,
            Long roleId,
            String roleName,
            Long warehouseId,
            String warehouseName,
            String profileImage,
            boolean active) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.roleId = roleId;
        this.roleName = roleName;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.profileImage = profileImage;
        this.active = active;
    }

    public Long getId() {
        return id;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getEmail() {
        return email;
    }

    public Long getRoleId() {
        return roleId;
    }

    public String getRoleName() {
        return roleName;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public String getWarehouseName() {
        return warehouseName;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public boolean isActive() {return active;}
}