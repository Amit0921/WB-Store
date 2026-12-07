package com.wholesale.store.staff.entity;

import com.wholesale.store.common.entity.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "staff_settlements")
@Getter
@Setter
public class StaffSettlement extends BaseAuditEntity {

    @Column(unique = true, length = 50)
    private String settlementCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id", nullable = false)
    private Staff staff;

    @Column(nullable = false, length = 20)
    private String monthPeriod;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal monthlySalary = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal totalAdvances = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal netPaidAmount = BigDecimal.ZERO;

    @Column(nullable = false)
    private LocalDate payoutDate;

    @Column(length = 30)
    private String paymentMode = "CASH";

    @Column(columnDefinition = "TEXT")
    private String notes;
}
