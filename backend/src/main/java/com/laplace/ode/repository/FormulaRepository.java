package com.laplace.ode.repository;

import com.laplace.ode.model.Formula;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FormulaRepository extends JpaRepository<Formula, Long> {
    List<Formula> findByCategory(String category);
    List<Formula> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String desc);
}
