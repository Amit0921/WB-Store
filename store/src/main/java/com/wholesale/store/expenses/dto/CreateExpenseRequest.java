package com.wholesale.store.expenses.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateExpenseRequest {

    private LocalDate expenseDate;
    private String category;
    private String title;
    private BigDecimal amount;
    private String paymentMode;
    private String paidTo;
    private String voucherNo;
    private String notes;
}
