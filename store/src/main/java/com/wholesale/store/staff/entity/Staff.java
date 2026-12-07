package com.wholesale.store.staff.entity;

import com.wholesale.store.common.entity.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "staff")
@Getter
@Setter
public class Staff extends BaseAuditEntity {

    @Column(unique = true, length = 50)
    private String staffCode;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 20)
    private String phone;

    @Column(nullable = false, length = 100)
    private String role = "Counter Salesman";

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal monthlySalary = BigDecimal.ZERO;

    @Column(nullable = false, length = 30)
    private String status = "WORKING"; // WORKING | LEFT

    @Column(nullable = false)
    private LocalDate joinedDate;

    private LocalDate leftDate;

    @Column(columnDefinition = "TEXT")
    private String address;
}
