package com.wholesale.store.expenses.controller;

import com.wholesale.store.common.response.ApiResponse;
import com.wholesale.store.expenses.dto.CreateExpenseRequest;
import com.wholesale.store.expenses.dto.ExpenseResponse;
import com.wholesale.store.expenses.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<ExpenseResponse> create(@RequestBody CreateExpenseRequest request) {
        return ApiResponse.<ExpenseResponse>builder()
                .success(true)
                .message("Shop expense recorded successfully")
                .data(expenseService.create(request))
                .build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<ExpenseResponse> update(
            @PathVariable Integer id,
            @RequestBody CreateExpenseRequest request
    ) {
        return ApiResponse.<ExpenseResponse>builder()
                .success(true)
                .message("Shop expense updated successfully")
                .data(expenseService.update(id, request))
                .build();
    }

    @GetMapping
    public ApiResponse<List<ExpenseResponse>> getAll() {
        return ApiResponse.<List<ExpenseResponse>>builder()
                .success(true)
                .message("Expenses fetched successfully")
                .data(expenseService.getAll())
                .build();
    }

    @GetMapping("/page")
    public ApiResponse<Page<ExpenseResponse>> getPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponse.<Page<ExpenseResponse>>builder()
                .success(true)
                .message("Paginated expenses fetched successfully")
                .data(expenseService.getPaginated(page, size))
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<ExpenseResponse> getById(@PathVariable Integer id) {
        return ApiResponse.<ExpenseResponse>builder()
                .success(true)
                .message("Expense details fetched")
                .data(expenseService.getById(id))
                .build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        expenseService.delete(id);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Expense record deleted successfully")
                .build();
    }
}
