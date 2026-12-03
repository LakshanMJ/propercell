
package com.lakshan.stockpilot.dto.supplier;

public class SupplierResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String address;
    private String contactPerson;
    private boolean active;

    public SupplierResponse() {
    }

    public SupplierResponse(
            Long id,
            String name,
            String email,
            String phone,
            String address,
            String contactPerson,
            boolean active
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.contactPerson = contactPerson;
        this.active = active;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getAddress() {
        return address;
    }

    public String getContactPerson() {
        return contactPerson;
    }

    public boolean isActive() {
        return active;
    }
}
