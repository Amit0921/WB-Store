package com.wholesale.store.expenses.service.impl;

import com.wholesale.store.common.exception.ResourceNotFoundException;
import com.wholesale.store.expenses.dto.CreateExpenseRequest;
import com.wholesale.store.expenses.dto.ExpenseResponse;
import com.wholesale.store.expenses.entity.Expense;
import com.wholesale.store.expenses.repo.ExpenseRepository;
import com.wholesale.store.expenses.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;

    @Override
    @Transactional
    public ExpenseResponse create(CreateExpenseRequest request) {
        Expense expense = new Expense();
        populateFields(expense, request);

        long count = expenseRepository.count() + 1;
        expense.setExpenseCode(String.format("EXP-%d-%03d", LocalDate.now().getYear(), count));

        Expense saved = expenseRepository.save(expense);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public ExpenseResponse update(Integer id, CreateExpenseRequest request) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));

        populateFields(expense, request);
        Expense saved = expenseRepository.save(expense);
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseResponse getById(Integer id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
        return mapToResponse(expense);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getAll() {
        return expenseRepository.findByDeletedFalseOrderByExpenseDateDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ExpenseResponse> getPaginated(int page, int size) {
        return expenseRepository.findByDeletedFalseOrderByExpenseDateDesc(PageRequest.of(page, size))
                .map(this::mapToResponse);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
        expense.setDeleted(true);
        expenseRepository.save(expense);
    }

    private void populateFields(Expense expense, CreateExpenseRequest request) {
        expense.setExpenseDate(request.getExpenseDate() != null ? request.getExpenseDate() : LocalDate.now());
        expense.setCategory(request.getCategory() != null ? request.getCategory() : "MISCELLANEOUS");
        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount() != null ? request.getAmount() : BigDecimal.ZERO);
        expense.setPaymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "CASH");
        expense.setPaidTo(request.getPaidTo());
        expense.setVoucherNo(request.getVoucherNo());
        expense.setNotes(request.getNotes());
    }

    private ExpenseResponse mapToResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .expenseCode(expense.getExpenseCode())
                .expenseDate(expense.getExpenseDate())
                .category(expense.getCategory())
                .title(expense.getTitle())
                .amount(expense.getAmount())
                .paymentMode(expense.getPaymentMode())
                .paidTo(expense.getPaidTo())
                .voucherNo(expense.getVoucherNo())
                .notes(expense.getNotes())
                .createdAt(expense.getCreatedAt())
                .build();
    }
}
