package com.wholesale.store.expenses.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class ExpenseResponse {

    private Integer id;
    private String expenseCode;
    private LocalDate expenseDate;
    private String category;
    private String title;
    private BigDecimal amount;
    private String paymentMode;
    private String paidTo;
    private String voucherNo;
    private String notes;
    private LocalDateTime createdAt;
}
