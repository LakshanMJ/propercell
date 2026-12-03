package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.role.CreateRoleRequest;
import com.lakshan.stockpilot.dto.role.UpdateRoleRequest;
import com.lakshan.stockpilot.entity.Role;
import com.lakshan.stockpilot.exception.DuplicateResourceException;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.RoleRepository;
import com.lakshan.stockpilot.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import com.lakshan.stockpilot.dto.role.RoleResponse;

import java.util.List;

@Service
public class RoleService {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;

    public RoleService(
            RoleRepository roleRepository,
            UserRepository userRepository
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
    }

    public RoleResponse createRole(CreateRoleRequest request) {

        String name = request.getName().trim().toUpperCase();

        if (roleRepository.existsByName(name)) {
            throw new DuplicateResourceException("Role already exists");
        }

        Role role = new Role();
        role.setName(name);
        role.setDescription(request.getDescription());

        try {
            Role savedRole = roleRepository.save(role);
            return mapToResponse(savedRole);
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateResourceException("Role already exists", ex);
        }
    }

    public List<RoleResponse> getRoles() {
        return roleRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public RoleResponse getRoleById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Role not found"));

        return mapToResponse(role);
    }

    public RoleResponse updateRole(Long id, UpdateRoleRequest request) {

        Role role = roleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Role not found"));

        String name = request.getName().trim().toUpperCase();

        if (roleRepository.existsByName(name)
                && !role.getName().equals(name)) {
            throw new DuplicateResourceException("Role already exists");
        }

        role.setName(name);
        role.setDescription(request.getDescription());

        try {
            return mapToResponse(roleRepository.save(role));
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateResourceException("Role already exists", ex);
        }
    }

    public RoleResponse deactivateRole(Long id) {

        Role role = roleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Role not found"));

        if (role.getName().equals("ADMIN")) {
            throw new IllegalArgumentException(
                    "The ADMIN role cannot be deactivated"
            );
        }

        long assignedUsers = userRepository.countByRole_Id(id);

        if (assignedUsers > 0) {
            throw new IllegalArgumentException(
                    "Cannot deactivate this role. " +
                            assignedUsers + " users are still assigned to it."
            );
        }

        role.setActive(false);

        return mapToResponse(roleRepository.save(role));
    }

    public RoleResponse activateRole(Long id) {

        Role role = roleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Role not found"));

        role.setActive(true);

        return mapToResponse(roleRepository.save(role));
    }

    private RoleResponse mapToResponse(Role role) {
        return new RoleResponse(
                role.getId(),
                role.getName(),
                role.getDescription(),
                role.isActive()
        );
    }
}