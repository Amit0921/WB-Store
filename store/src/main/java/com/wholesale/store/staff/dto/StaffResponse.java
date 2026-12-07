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
public class StaffResponse {

    private Integer id;
    private String staffCode;
    private String name;
    private String phone;
    private String role;
    private BigDecimal monthlySalary;
    private String status;
    private LocalDate joinedDate;
    private LocalDate leftDate;
    private String address;
    private LocalDateTime createdAt;
}
