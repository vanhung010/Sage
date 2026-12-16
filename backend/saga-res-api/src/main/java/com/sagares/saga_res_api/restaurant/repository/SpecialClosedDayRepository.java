package com.sagares.saga_res_api.restaurant.repository;

import com.sagares.saga_res_api.restaurant.entity.SpecialClosedDay;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SpecialClosedDayRepository extends JpaRepository<SpecialClosedDay, Long> {

    Optional<SpecialClosedDay> findByClosedDate(LocalDate closedDate);

    boolean existsByClosedDate(LocalDate closedDate);

    Optional<SpecialClosedDay> findFirstByClosedDateGreaterThanEqualOrderByClosedDateAsc(LocalDate date);

    List<SpecialClosedDay> findAllByClosedDateGreaterThanEqualOrderByClosedDateAsc(LocalDate date);

    List<SpecialClosedDay> findAllByOrderByClosedDateAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from SpecialClosedDay d where d.id = :id")
    Optional<SpecialClosedDay> findByIdForUpdate(@Param("id") Long id);
}