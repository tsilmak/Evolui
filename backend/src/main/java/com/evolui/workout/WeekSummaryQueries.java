package com.evolui.workout;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class WeekSummaryQueries {

	private static final ZoneId LISBON = ZoneId.of("Europe/Lisbon");

	private final JdbcClient jdbc;

	WeekSummaryQueries(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public List<WeekSummary> lastWeeks(UUID userId, int weeks) {
		var thisWeek = LocalDate.now(LISBON).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
		var firstWeek = thisWeek.minusWeeks(weeks - 1);

		var weeksWithWorkouts = new HashMap<LocalDate, WeekSummary>();
		jdbc.sql("""
			select date_trunc('week', w.finished_at at time zone 'Europe/Lisbon')::date as week_start,
			       count(*) as workouts,
			       sum(extract(epoch from w.finished_at - w.started_at)) as duration_seconds,
			       sum((select coalesce(sum(s.kg * s.reps), 0)
			            from session_sets s
			            join session_exercises e on e.id = s.session_exercise_id
			            where e.session_id = w.id)) as volume
			from workout_sessions w
			where w.user_id = :userId
			  and (w.finished_at at time zone 'Europe/Lisbon')::date >= :firstWeek
			group by week_start
			""")
			.param("userId", userId)
			.param("firstWeek", firstWeek)
			.query(rs -> {
				var weekStart = rs.getObject("week_start", LocalDate.class);
				weeksWithWorkouts.put(weekStart, new WeekSummary(weekStart, rs.getLong("workouts"),
					rs.getLong("duration_seconds"), rs.getDouble("volume")));
			});

		var summaries = new ArrayList<WeekSummary>();
		for (var week = firstWeek; !week.isAfter(thisWeek); week = week.plusWeeks(1)) {
			var summary = weeksWithWorkouts.get(week);
			summaries.add(summary != null ? summary : new WeekSummary(week, 0, 0, 0));
		}
		return summaries;
	}

}
