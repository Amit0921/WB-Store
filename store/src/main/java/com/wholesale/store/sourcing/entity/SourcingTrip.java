package com.wholesale.store.sourcing.entity;

import com.wholesale.store.common.entity.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "sourcing_trips")
@Getter
@Setter
public class SourcingTrip extends BaseAuditEntity {

    @Column(unique = true, length = 50)
    private String tripCode;

    @Column(nullable = false)
    private LocalDate tripDate;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false)
    private String supplierName;

    @Column(length = 50)
    private String supplierGstin;

    @Column(nullable = false, length = 30)
    private String billType = "GST"; // GST | NON_GST

    @Column(length = 100)
    private String billNumber;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal goodsAmount = BigDecimal.ZERO;

    @Column(precision = 5, scale = 2)
    private BigDecimal gstRate = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal gstAmount = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal totalBillAmount = BigDecimal.ZERO;

    // Logistics & Trip Expenses
    @Column(precision = 12, scale = 2)
    private BigDecimal transportFreight = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal coolieHamali = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal travelFuel = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal hotelStay = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal foodAllowance = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal otherExpenses = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal totalExpenses = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal totalLandedCost = BigDecimal.ZERO;

    @Column(length = 30)
    private String paymentMode = "BANK_TRANSFER";

    @Column(length = 30)
    private String paymentStatus = "PAID";

    @Column(columnDefinition = "TEXT")
    private String notes;
}
