package com.wholesale.store.sourcing.repo;

import com.wholesale.store.sourcing.entity.SourcingTrip;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface SourcingTripRepository extends JpaRepository<SourcingTrip, Integer> {

    List<SourcingTrip> findByDeletedFalseOrderByTripDateDesc();

    Page<SourcingTrip> findByDeletedFalseOrderByTripDateDesc(Pageable pageable);

    List<SourcingTrip> findByCityIgnoreCaseAndDeletedFalseOrderByTripDateDesc(String city);

    List<SourcingTrip> findByTripDateBetweenAndDeletedFalseOrderByTripDateDesc(LocalDate start, LocalDate end);

    @Query("SELECT COUNT(t) FROM SourcingTrip t WHERE t.deleted = false")
    Long countActiveTrips();
}
