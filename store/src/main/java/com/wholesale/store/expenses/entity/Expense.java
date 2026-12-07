package com.wholesale.store.expenses.entity;

import com.wholesale.store.common.entity.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "expenses")
@Getter
@Setter
public class Expense extends BaseAuditEntity {

    @Column(unique = true, length = 50)
    private String expenseCode;

    @Column(nullable = false)
    private LocalDate expenseDate;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false)
    private String title;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal amount = BigDecimal.ZERO;

    @Column(length = 30)
    private String paymentMode = "CASH";

    @Column(length = 255)
    private String paidTo;

    @Column(length = 100)
    private String voucherNo;

    @Column(columnDefinition = "TEXT")
    private String notes;
}
