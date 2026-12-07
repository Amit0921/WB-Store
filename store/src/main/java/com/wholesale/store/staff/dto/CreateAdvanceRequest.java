package com.wholesale.store.staff.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateAdvanceRequest {

    private Integer staffId;
    private LocalDate advanceDate;
    private BigDecimal amount;
    private String paymentMode;
    private String purpose;
    private String monthPeriod;
}
