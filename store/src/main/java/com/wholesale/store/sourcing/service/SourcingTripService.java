package com.wholesale.store.sourcing.service;

import com.wholesale.store.sourcing.dto.CreateSourcingTripRequest;
import com.wholesale.store.sourcing.dto.SourcingTripResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface SourcingTripService {

    SourcingTripResponse create(CreateSourcingTripRequest request);

    SourcingTripResponse update(Integer id, CreateSourcingTripRequest request);

    SourcingTripResponse getById(Integer id);

    List<SourcingTripResponse> getAll();

    Page<SourcingTripResponse> getPaginated(int page, int size);

    void delete(Integer id);
}
