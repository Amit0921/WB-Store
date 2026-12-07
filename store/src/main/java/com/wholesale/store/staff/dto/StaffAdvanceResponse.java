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
public class StaffAdvanceResponse {

    private Integer id;
    private String advanceCode;
    private Integer staffId;
    private String staffName;
    private LocalDate advanceDate;
    private BigDecimal amount;
    private String paymentMode;
    private String purpose;
    private String monthPeriod;
    private LocalDateTime createdAt;
}
