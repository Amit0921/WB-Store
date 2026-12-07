package com.wholesale.store.staff.entity;

import com.wholesale.store.common.entity.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "staff_advances")
@Getter
@Setter
public class StaffAdvance extends BaseAuditEntity {

    @Column(unique = true, length = 50)
    private String advanceCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id", nullable = false)
    private Staff staff;

    @Column(nullable = false)
    private LocalDate advanceDate;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal amount = BigDecimal.ZERO;

    @Column(length = 30)
    private String paymentMode = "CASH";

    @Column(length = 255)
    private String purpose;

    @Column(nullable = false, length = 20)
    private String monthPeriod; // e.g. "2026-11"
}
