package com.laplace.ode.repository;

import com.laplace.ode.model.Calculation;
import com.laplace.ode.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CalculationRepository extends JpaRepository<Calculation, Long> {
    List<Calculation> findByUserOrderByCreatedAtDesc(User user);
    List<Calculation> findByUserAndFavoriteTrueOrderByCreatedAtDesc(User user);
    List<Calculation> findByEquationContainingIgnoreCase(String query);
}
