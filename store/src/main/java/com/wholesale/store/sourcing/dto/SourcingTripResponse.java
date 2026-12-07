package com.wholesale.store.sourcing.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class SourcingTripResponse {

    private Integer id;
    private String tripCode;
    private LocalDate tripDate;
    private String city;
    private String supplierName;
    private String supplierGstin;
    private String billType;
    private String billNumber;
    private BigDecimal goodsAmount;
    private BigDecimal gstRate;
    private BigDecimal gstAmount;
    private BigDecimal totalBillAmount;
    private BigDecimal transportFreight;
    private BigDecimal coolieHamali;
    private BigDecimal travelFuel;
    private BigDecimal hotelStay;
    private BigDecimal foodAllowance;
    private BigDecimal otherExpenses;
    private BigDecimal totalExpenses;
    private BigDecimal totalLandedCost;
    private String paymentMode;
    private String paymentStatus;
    private String notes;
    private LocalDateTime createdAt;
}
