package com.laplace.ode.repository;

import com.laplace.ode.model.QuizResult;
import com.laplace.ode.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {
    List<QuizResult> findByUserOrderByCompletedAtDesc(User user);

    @Query("SELECT q FROM QuizResult q ORDER BY q.score DESC, q.timeSpentSeconds ASC")
    List<QuizResult> findTopLeaderboard();
}
