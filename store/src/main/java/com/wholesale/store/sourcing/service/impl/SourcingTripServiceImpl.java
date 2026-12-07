package com.wholesale.store.sourcing.service.impl;

import com.wholesale.store.common.exception.ResourceNotFoundException;
import com.wholesale.store.sourcing.dto.CreateSourcingTripRequest;
import com.wholesale.store.sourcing.dto.SourcingTripResponse;
import com.wholesale.store.sourcing.entity.SourcingTrip;
import com.wholesale.store.sourcing.repo.SourcingTripRepository;
import com.wholesale.store.sourcing.service.SourcingTripService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SourcingTripServiceImpl implements SourcingTripService {

    private final SourcingTripRepository sourcingTripRepository;

    @Override
    @Transactional
    public SourcingTripResponse create(CreateSourcingTripRequest request) {
        SourcingTrip trip = new SourcingTrip();
        populateTripFields(trip, request);

        long count = sourcingTripRepository.count() + 1;
        trip.setTripCode(String.format("TRIP-%d-%03d", LocalDate.now().getYear(), count));

        SourcingTrip saved = sourcingTripRepository.save(trip);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public SourcingTripResponse update(Integer id, CreateSourcingTripRequest request) {
        SourcingTrip trip = sourcingTripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sourcing trip not found with id: " + id));

        populateTripFields(trip, request);
        SourcingTrip saved = sourcingTripRepository.save(trip);
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public SourcingTripResponse getById(Integer id) {
        SourcingTrip trip = sourcingTripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sourcing trip not found with id: " + id));
        return mapToResponse(trip);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SourcingTripResponse> getAll() {
        return sourcingTripRepository.findByDeletedFalseOrderByTripDateDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SourcingTripResponse> getPaginated(int page, int size) {
        return sourcingTripRepository.findByDeletedFalseOrderByTripDateDesc(PageRequest.of(page, size))
                .map(this::mapToResponse);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        SourcingTrip trip = sourcingTripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sourcing trip not found with id: " + id));
        trip.setDeleted(true);
        sourcingTripRepository.save(trip);
    }

    private void populateTripFields(SourcingTrip trip, CreateSourcingTripRequest request) {
        trip.setTripDate(request.getTripDate() != null ? request.getTripDate() : LocalDate.now());
        trip.setCity(request.getCity());
        trip.setSupplierName(request.getSupplierName());
        trip.setSupplierGstin(request.getSupplierGstin());
        trip.setBillType(request.getBillType() != null ? request.getBillType() : "GST");
        trip.setBillNumber(request.getBillNumber());

        BigDecimal goods = request.getGoodsAmount() != null ? request.getGoodsAmount() : BigDecimal.ZERO;
        BigDecimal gstRate = request.getGstRate() != null && "GST".equalsIgnoreCase(trip.getBillType())
                ? request.getGstRate()
                : BigDecimal.ZERO;
        BigDecimal gstAmount = goods.multiply(gstRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal totalBill = goods.add(gstAmount);

        BigDecimal freight = request.getTransportFreight() != null ? request.getTransportFreight() : BigDecimal.ZERO;
        BigDecimal coolie = request.getCoolieHamali() != null ? request.getCoolieHamali() : BigDecimal.ZERO;
        BigDecimal travel = request.getTravelFuel() != null ? request.getTravelFuel() : BigDecimal.ZERO;
        BigDecimal hotel = request.getHotelStay() != null ? request.getHotelStay() : BigDecimal.ZERO;
        BigDecimal food = request.getFoodAllowance() != null ? request.getFoodAllowance() : BigDecimal.ZERO;
        BigDecimal other = request.getOtherExpenses() != null ? request.getOtherExpenses() : BigDecimal.ZERO;

        BigDecimal totalExpenses = freight.add(coolie).add(travel).add(hotel).add(food).add(other);
        BigDecimal totalLanded = totalBill.add(totalExpenses);

        trip.setGoodsAmount(goods);
        trip.setGstRate(gstRate);
        trip.setGstAmount(gstAmount);
        trip.setTotalBillAmount(totalBill);

        trip.setTransportFreight(freight);
        trip.setCoolieHamali(coolie);
        trip.setTravelFuel(travel);
        trip.setHotelStay(hotel);
        trip.setFoodAllowance(food);
        trip.setOtherExpenses(other);
        trip.setTotalExpenses(totalExpenses);
        trip.setTotalLandedCost(totalLanded);

        trip.setPaymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "BANK_TRANSFER");
        trip.setPaymentStatus(request.getPaymentStatus() != null ? request.getPaymentStatus() : "PAID");
        trip.setNotes(request.getNotes());
    }

    private SourcingTripResponse mapToResponse(SourcingTrip trip) {
        return SourcingTripResponse.builder()
                .id(trip.getId())
                .tripCode(trip.getTripCode())
                .tripDate(trip.getTripDate())
                .city(trip.getCity())
                .supplierName(trip.getSupplierName())
                .supplierGstin(trip.getSupplierGstin())
                .billType(trip.getBillType())
                .billNumber(trip.getBillNumber())
                .goodsAmount(trip.getGoodsAmount())
                .gstRate(trip.getGstRate())
                .gstAmount(trip.getGstAmount())
                .totalBillAmount(trip.getTotalBillAmount())
                .transportFreight(trip.getTransportFreight())
                .coolieHamali(trip.getCoolieHamali())
                .travelFuel(trip.getTravelFuel())
                .hotelStay(trip.getHotelStay())
                .foodAllowance(trip.getFoodAllowance())
                .otherExpenses(trip.getOtherExpenses())
                .totalExpenses(trip.getTotalExpenses())
                .totalLandedCost(trip.getTotalLandedCost())
                .paymentMode(trip.getPaymentMode())
                .paymentStatus(trip.getPaymentStatus())
                .notes(trip.getNotes())
                .createdAt(trip.getCreatedAt())
                .build();
    }
}
