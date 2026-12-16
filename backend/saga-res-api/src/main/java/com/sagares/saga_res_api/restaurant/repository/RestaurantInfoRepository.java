package com.sagares.saga_res_api.restaurant.repository;

import com.sagares.saga_res_api.restaurant.entity.RestaurantInfo;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface RestaurantInfoRepository extends JpaRepository<RestaurantInfo, Short> {
    // V1 chỉ tạo bảng. Hai quản trị viên có thể cùng lưu lần đầu.
    @Modifying
    @Query(value = "INSERT INTO restaurant_info (id) VALUES (1) ON CONFLICT (id) DO NOTHING",
            nativeQuery = true)
    int insertIfMissing();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from RestaurantInfo r where r.id = 1")
    Optional<RestaurantInfo> lockProfile();

}
