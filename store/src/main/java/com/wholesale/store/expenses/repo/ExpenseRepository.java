package com.wholesale.store.expenses.repo;

import com.wholesale.store.expenses.entity.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Integer> {

    List<Expense> findByDeletedFalseOrderByExpenseDateDesc();

    Page<Expense> findByDeletedFalseOrderByExpenseDateDesc(Pageable pageable);

    List<Expense> findByCategoryAndDeletedFalseOrderByExpenseDateDesc(String category);

    List<Expense> findByExpenseDateBetweenAndDeletedFalseOrderByExpenseDateDesc(LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.deleted = false AND e.expenseDate = :date")
    BigDecimal getTotalExpenseOnDate(LocalDate date);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.deleted = false AND e.expenseDate BETWEEN :start AND :end")
    BigDecimal getTotalExpensesBetween(LocalDate start, LocalDate end);
}
