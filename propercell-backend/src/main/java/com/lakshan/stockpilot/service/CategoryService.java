package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.category.CreateCategoryRequest;
import com.lakshan.stockpilot.dto.category.UpdateCategoryRequest;
import com.lakshan.stockpilot.entity.Category;
import com.lakshan.stockpilot.exception.DuplicateResourceException;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.CategoryRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id){
        return categoryRepository.findById(id)
                .orElseThrow(()-> new ResourceNotFoundException("Category not found"));
    }

    public Category createCategory(CreateCategoryRequest request){
        if(categoryRepository.existsByName(request.getName())){
            throw new DuplicateResourceException("Category name already exists");
        }
        Category category = new Category();
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        try{
            return categoryRepository.save(category);
        } catch (DataIntegrityViolationException e){
            throw new DuplicateResourceException("Category name already exists",e);
        }
    }

    public Category updateCategory(Long id, UpdateCategoryRequest request){
        Category category = categoryRepository.findById(id)
                .orElseThrow(()->new ResourceNotFoundException("Category not found"));

        if(categoryRepository.existsByNameAndIdNot(request.getName(),id)){
            throw new DuplicateResourceException("Category name already exists");
        }

        category.setName(request.getName());
        category.setDescription(request.getDescription());

        try{
            return categoryRepository.save(category);
        } catch (DataIntegrityViolationException e){
            throw new DuplicateResourceException("Category name already exists", e);
        }
    }

    public void deleteCategory (Long id){
        Category category = categoryRepository.findById(id)
                .orElseThrow(()->new ResourceNotFoundException("Category not found"));
        categoryRepository.delete(category);
    }
}