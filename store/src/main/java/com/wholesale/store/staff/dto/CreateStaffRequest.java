package com.wholesale.store.staff.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateStaffRequest {

    private String name;
    private String phone;
    private String role;
    private BigDecimal monthlySalary;
    private String status;
    private LocalDate joinedDate;
    private LocalDate leftDate;
    private String address;
}
