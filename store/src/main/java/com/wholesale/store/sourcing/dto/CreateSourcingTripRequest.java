package com.wholesale.store.sourcing.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateSourcingTripRequest {

    private LocalDate tripDate;
    private String city;
    private String supplierName;
    private String supplierGstin;
    private String billType; // GST | NON_GST
    private String billNumber;
    private BigDecimal goodsAmount;
    private BigDecimal gstRate;
    private BigDecimal transportFreight;
    private BigDecimal coolieHamali;
    private BigDecimal travelFuel;
    private BigDecimal hotelStay;
    private BigDecimal foodAllowance;
    private BigDecimal otherExpenses;
    private String paymentMode;
    private String paymentStatus;
    private String notes;
}
