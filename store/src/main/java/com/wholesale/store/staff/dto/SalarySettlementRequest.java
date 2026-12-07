package com.wholesale.store.staff.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class SalarySettlementRequest {

    private Integer staffId;
    private String monthPeriod;
    private LocalDate payoutDate;
    private String paymentMode;
    private String notes;
}
