package com.evolui.demo;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.evolui.post.PostRequests;
import com.evolui.post.PostService;
import com.evolui.routine.RoutineRepository;
import com.evolui.routine.RoutineRequest;
import com.evolui.routine.RoutineService;
import com.evolui.user.User;
import com.evolui.user.UserRepository;
import com.evolui.workout.WorkoutRequest;
import com.evolui.workout.WorkoutResponse;
import com.evolui.workout.WorkoutService;

@Component
@ConditionalOnBooleanProperty("app.demo.enabled")
class DemoDataSeeder implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
	private static final ZoneId LISBON = ZoneId.of("Europe/Lisbon");
	private static final int HISTORY_DAYS = 12 * 7;

	private static final RoutineRequest FULL_BODY_A = new RoutineRequest("Corpo Inteiro A", List.of(
		exercise("agachamento", 60, 8),
		exercise("supino", 55, 5),
		exercise("peso-morto", 80, 5),
		exercise("remada", 50, 8),
		exercise("press-ombros", 30, 8),
		exercise("avancos", 20, 10),
		exercise("flexoes", 0, 15),
		exercise("prancha", 0, 1)));

	private static final RoutineRequest FULL_BODY_B = new RoutineRequest("Corpo Inteiro B", List.of(
		exercise("agachamento", 60, 8),
		exercise("supino", 55, 5),
		exercise("peso-morto", 80, 5),
		exercise("remada", 50, 8),
		exercise("press-ombros", 30, 8),
		exercise("flexoes", 0, 15),
		exercise("prancha", 0, 1)));

	private static final RoutineRequest ARMS = new RoutineRequest("Braços", List.of(
		exercise("curl-barra", 25, 10),
		exercise("curl-martelo", 12, 12),
		exercise("extensao-triceps", 20, 12),
		exercise("fundos", 0, 10)));

	private static final RoutineRequest LEGS = new RoutineRequest("Pernas", List.of(
		exercise("agachamento", 50, 10),
		exercise("leg-press", 100, 12),
		exercise("curl-femoral", 30, 12),
		exercise("hip-thrust", 60, 10),
		exercise("gemeos", 40, 15)));

	private static final RoutineRequest BACK = new RoutineRequest("Costas", List.of(
		exercise("puxada", 45, 10),
		exercise("remada-sentada", 40, 12),
		exercise("elevacoes", 0, 8),
		exercise("face-pull", 15, 15)));

	private static final RoutineRequest CHEST = new RoutineRequest("Peito e Ombros", List.of(
		exercise("supino-inclinado", 40, 8),
		exercise("aberturas", 14, 12),
		exercise("press-ombros", 25, 10),
		exercise("elevacoes-laterais", 8, 15)));

	private final DemoProperties demo;
	private final UserRepository users;
	private final PasswordEncoder passwordEncoder;
	private final RoutineRepository routineRepository;
	private final RoutineService routines;
	private final WorkoutService workouts;
	private final PostService posts;
	private final JdbcClient jdbc;

	DemoDataSeeder(DemoProperties demo, UserRepository users, PasswordEncoder passwordEncoder,
		RoutineRepository routineRepository, RoutineService routines, WorkoutService workouts, PostService posts,
		JdbcClient jdbc) {
		this.demo = demo;
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.routineRepository = routineRepository;
		this.routines = routines;
		this.workouts = workouts;
		this.posts = posts;
		this.jdbc = jdbc;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		var me = user(demo.username(), demo.email(), demo.displayName());

		if (routineRepository.findByUserIdOrderByPosition(me.getId()).isEmpty()) {
			List.of(FULL_BODY_A, FULL_BODY_B, ARMS).forEach(routine -> routines.create(me.getId(), routine));
		}
		if (!users.existsByUsernameIgnoreCase("joana.silva")) {
			seedActivity(me);
		}

		log.info("Utilizador demo: {} / {}", demo.username(), demo.password());
	}

	private void seedActivity(User me) {
		var joana = user("joana.silva", "joana@evolui.pt", "Joana Silva");
		var rui = user("rui.costa", "rui@evolui.pt", "Rui Costa");
		var marta = user("marta.pereira", "marta@evolui.pt", "Marta Pereira");
		var pedro = user("pedro.santos", "pedro@evolui.pt", "Pedro Santos");

		follow(me, joana, rui, marta);
		follow(joana, me, marta);
		follow(rui, me, joana);
		follow(marta, me, joana);
		follow(pedro, me);

		history(me, List.of(FULL_BODY_A, FULL_BODY_B, ARMS), HISTORY_DAYS, 8);
		history(joana, List.of(LEGS, BACK, CHEST), 30, 6);
		history(rui, List.of(CHEST, FULL_BODY_A, BACK), 25, 4);
		history(marta, List.of(LEGS, ARMS), 20, 3);

		var squat = post(me, FULL_BODY_A, 6, 19, "Recorde no agachamento 🎉", true);
		like(squat, joana, rui, marta, pedro);
		comment(squat, joana, "Grande treino! 💪", 30);
		comment(squat, rui, "Esse agachamento está a subir bem", 75);
		comment(squat, me, "Obrigado! Para a semana há mais", 120);

		var arms = post(me, ARMS, 4, 18, "Dia de braços", false);
		like(arms, joana);
		comment(arms, marta, "Braços de aço 😄", 45);

		var latest = post(me, FULL_BODY_B, 1, 10, "Mais um treino feito", true);
		like(latest, rui, marta);
		comment(latest, joana, "Bora treinar juntos na próxima?", 20);
		comment(latest, me, "Combinado!", 40);

		var legDay = post(joana, LEGS, 5, 8, "Leg day 🔥", true);
		like(legDay, me, marta);
		comment(legDay, me, "Que volume!", 60);

		like(post(joana, BACK, 2, 19, "Costas e bíceps", false), me);

		var bench = post(rui, CHEST, 3, 20, "O supino está a subir", true);
		like(bench, me, joana);
		comment(bench, marta, "Boa Rui!", 25);

		like(post(rui, FULL_BODY_A, 1, 18, "Semana completa", false), me);

		var morning = post(marta, LEGS, 2, 7, "Treino às 7 da manhã ☀️", true);
		like(morning, me);
		comment(morning, me, "Às 7 da manhã é dedicação 👏", 90);

		var newcomer = post(pedro, BACK, 3, 12, "Primeiro treino no ginásio, bora!", true);
		like(newcomer, joana);
		comment(newcomer, me, "Bem-vindo ao ginásio!", 30);
	}

	private User user(String username, String email, String displayName) {
		return users.findByEmailIgnoreCaseOrUsernameIgnoreCase(email, username)
			.orElseGet(() -> users.saveAndFlush(new User(username, email, passwordEncoder.encode(demo.password()), displayName)));
	}

	private void follow(User follower, User... followees) {
		for (var followee : followees) {
			users.follow(follower.getId(), followee.getId());
		}
	}

	private void history(User user, List<RoutineRequest> plan, int fromDaysAgo, int toDaysAgo) {
		var daysAgo = fromDaysAgo;
		var count = 0;
		while (daysAgo >= toDaysAgo) {
			var routine = plan.get(count % plan.size());
			workout(user, routine, daysAgo, 19);
			count++;

			var restDays = count % 2 == 1 ? 3 : 2;
			daysAgo -= restDays;
		}
	}

	private WorkoutResponse workout(User user, RoutineRequest routine, int daysAgo, int hour) {
		var progress = 1 + (HISTORY_DAYS - daysAgo) / 7 * 0.02;
		var finishedAt = LocalDate.now(LISBON).minusDays(daysAgo).atTime(hour, 0).atZone(LISBON).toInstant();
		var startedAt = finishedAt.minus(Duration.ofMinutes(45 + daysAgo % 4 * 5));

		var exercises = new ArrayList<WorkoutRequest.ExerciseItem>();
		for (var exercise : routine.exercises()) {
			var sets = new ArrayList<WorkoutRequest.SetItem>();
			for (var set : exercise.sets()) {
				sets.add(new WorkoutRequest.SetItem(heavier(set.kg(), progress), set.reps()));
			}
			exercises.add(new WorkoutRequest.ExerciseItem(null, exercise.exerciseId(), exercise.restSeconds(), sets));
		}

		return workouts.create(user.getId(),
			new WorkoutRequest(null, routine.name(), startedAt, finishedAt, exercises, null));
	}

	private UUID post(User user, RoutineRequest routine, int daysAgo, int hour, String title, boolean sharedWithGym) {
		var workout = workout(user, routine, daysAgo, hour);
		var post = posts.shareWorkout(user.getId(), workout.id(),
			new PostRequests.WorkoutShare(title, null, sharedWithGym, List.of()));
		jdbc.sql("update posts set created_at = :at where id = :id")
			.param("at", Timestamp.from(workout.finishedAt()))
			.param("id", post.id())
			.update();
		return post.id();
	}

	private void like(UUID postId, User... likers) {
		for (var liker : likers) {
			posts.like(liker.getId(), postId);
		}
	}

	private void comment(UUID postId, User author, String text, int minutesAfterPost) {
		var comment = posts.comment(author.getId(), postId, new PostRequests.NewComment(text));
		jdbc.sql("""
			update comments set created_at = (select created_at from posts where id = :postId) + make_interval(mins => :minutes)
			where id = :id
			""")
			.param("postId", postId)
			.param("minutes", minutesAfterPost)
			.param("id", comment.id())
			.update();
	}

	private static BigDecimal heavier(BigDecimal kg, double progress) {
		return BigDecimal.valueOf(Math.round(kg.doubleValue() * progress / 2.5) * 2.5);
	}

	private static RoutineRequest.ExerciseItem exercise(String id, int kg, int reps) {
		var set = new RoutineRequest.SetItem(BigDecimal.valueOf(kg), reps);
		return new RoutineRequest.ExerciseItem(id, 90, List.of(set, set, set));
	}

}
