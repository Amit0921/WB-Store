package com.wholesale.store.staff.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class SalarySettlementResponse {

    private Integer id;
    private String settlementCode;
    private Integer staffId;
    private String staffName;
    private String monthPeriod;
    private BigDecimal monthlySalary;
    private BigDecimal totalAdvances;
    private BigDecimal netPaidAmount;
    private LocalDate payoutDate;
    private String paymentMode;
    private String notes;
    private LocalDateTime createdAt;
}
