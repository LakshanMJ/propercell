package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.role.CreateRoleRequest;
import com.lakshan.stockpilot.dto.role.UpdateRoleRequest;
import com.lakshan.stockpilot.dto.role.RoleResponse;
import com.lakshan.stockpilot.service.RoleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.ROLES)
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    public List<RoleResponse> getRoles() {
        return roleService.getRoles();
    }

    @GetMapping("/{id}")
    public RoleResponse getRoleById(@PathVariable Long id) {
        return roleService.getRoleById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoleResponse createRole(@Valid @RequestBody CreateRoleRequest request) {
        return roleService.createRole(request);
    }

    @PutMapping("/{id}")
    public RoleResponse updateRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRoleRequest request) {
        return roleService.updateRole(id, request);
    }

    @PatchMapping("/{id}/activate")
    public RoleResponse activateRole(@PathVariable Long id) {
        return roleService.activateRole(id);
    }

    @PatchMapping("/{id}/deactivate")
    public RoleResponse deactivateRole(@PathVariable Long id) {
        return roleService.deactivateRole(id);
    }
}