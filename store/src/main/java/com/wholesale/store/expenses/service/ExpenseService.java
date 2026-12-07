package com.wholesale.store.expenses.service;

import com.wholesale.store.expenses.dto.CreateExpenseRequest;
import com.wholesale.store.expenses.dto.ExpenseResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface ExpenseService {

    ExpenseResponse create(CreateExpenseRequest request);

    ExpenseResponse update(Integer id, CreateExpenseRequest request);

    ExpenseResponse getById(Integer id);

    List<ExpenseResponse> getAll();

    Page<ExpenseResponse> getPaginated(int page, int size);

    void delete(Integer id);
}
