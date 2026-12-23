package com.evolui;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import com.jayway.jsonpath.JsonPath;

@SpringBootTest(properties = { "app.demo.enabled=false", "app.uploads.dir=target/test-uploads" })
@AutoConfigureMockMvc
@Transactional
class ApiTests {

	private static final String PASSWORD = "password123";
	private static final byte[] JPEG = { (byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 1, 2, 3, 4 };

	@Autowired
	MockMvc mvc;

	@Autowired
	EntityManager entities;

	@Test
	void loginWithRightPasswordWorksAndWrongPasswordFails() throws Exception {
		var username = register();

		mvc.perform(login(username, PASSWORD)).andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").exists());
		mvc.perform(login(username, "errada123")).andExpect(status().isUnauthorized());
	}

	@Test
	void loginIsBlockedAfterFiveFailedAttempts() throws Exception {
		var username = register();

		for (int i = 0; i < 5; i++) {
			mvc.perform(login(username, "errada123")).andExpect(status().isUnauthorized());
		}
		mvc.perform(login(username, PASSWORD)).andExpect(status().isTooManyRequests());
	}

	@Test
	void requestsWithoutTokenAreRejected() throws Exception {
		mvc.perform(get("/routines")).andExpect(status().isUnauthorized());
		mvc.perform(get("/exercises")).andExpect(status().isOk());
	}

	@Test
	void userCannotHaveMoreThanTenRoutines() throws Exception {
		var token = token(register());
		var routine = """
			{ "name": "Rotina", "exercises": [] }
			""";

		for (int i = 0; i < 10; i++) {
			mvc.perform(json(post("/routines"), token, routine)).andExpect(status().isCreated());
		}
		mvc.perform(json(post("/routines"), token, routine))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.detail").value("Só podes ter até 10 rotinas"));
	}

	@Test
	void uploadRejectsFilesThatAreNotImages() throws Exception {
		var token = token(register());
		var html = new MockMultipartFile("file", "pagina.html", "text/html", "<html><script></script></html>".getBytes());

		mvc.perform(multipart("/uploads").file(html).header("Authorization", "Bearer " + token))
			.andExpect(status().isBadRequest());
	}

	@Test
	void avatarMustBeAnImageUploadedByTheSameUser() throws Exception {
		var token = token(register());
		var other = token(register());
		var ownUrl = uploadImage(token);
		var otherUrl = uploadImage(other);

		mvc.perform(json(put("/users/me"), token, avatarBody("https://example.com/foto.png")))
			.andExpect(status().isBadRequest());
		mvc.perform(json(put("/users/me"), token, avatarBody(otherUrl))).andExpect(status().isBadRequest());
		mvc.perform(json(put("/users/me"), token, avatarBody(ownUrl))).andExpect(status().isOk());
	}

	@Test
	void postImagesMustBeUploadedByTheAuthor() throws Exception {
		var token = token(register());
		var otherUrl = uploadImage(token(register()));

		mvc.perform(json(post("/workouts"), token, workoutBody(false, otherUrl)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.detail").value("Só podes usar fotos que tu enviaste"));
		mvc.perform(json(post("/workouts"), token, workoutBody(false, uploadImage(token))))
			.andExpect(status().isCreated());
	}

	@Test
	void photosAreDeletedWithTheirPostAvatarOrAccount() throws Exception {
		var token = token(register());
		var postPhoto = uploadImage(token);
		var oldAvatar = uploadImage(token);
		var avatar = uploadImage(token);
		mvc.perform(json(post("/workouts"), token, workoutBody(false, postPhoto))).andExpect(status().isCreated());
		mvc.perform(json(put("/users/me"), token, avatarBody(oldAvatar))).andExpect(status().isOk());

		mvc.perform(json(put("/users/me"), token, avatarBody(avatar))).andExpect(status().isOk());
		mvc.perform(get(oldAvatar)).andExpect(status().isNotFound());
		mvc.perform(get(postPhoto)).andExpect(status().isOk());

		mvc.perform(delete("/posts/" + firstPostId(token)).header("Authorization", "Bearer " + token))
			.andExpect(status().isNoContent());
		mvc.perform(get(postPhoto)).andExpect(status().isNotFound());
		mvc.perform(get(avatar)).andExpect(status().isOk());

		mvc.perform(json(delete("/users/me"), token, """
			{ "password": "%s" }
			""".formatted(PASSWORD))).andExpect(status().isNoContent());
		mvc.perform(get(avatar)).andExpect(status().isNotFound());
	}

	@Test
	void unusedUploadsAreLimited() throws Exception {
		var token = token(register());

		for (int i = 0; i < 20; i++) {
			uploadImage(token);
		}
		mvc.perform(multipart("/uploads").file(jpegFile()).header("Authorization", "Bearer " + token))
			.andExpect(status().isBadRequest());
	}

	@Test
	void friendsOnlyPostsNeedMutualFollow() throws Exception {
		var authorName = register();
		var author = token(authorName);
		var follower = token(register());
		var authorId = userId(author);
		var followerId = userId(follower);

		mvc.perform(json(post("/workouts"), author, workoutBody(false, null))).andExpect(status().isCreated());
		var postId = firstPostId(author);
		String workoutId = JsonPath.read(mvc.perform(get("/posts/" + postId).header("Authorization", "Bearer " + author))
			.andReturn().getResponse().getContentAsString(), "$.workout.id");

		mvc.perform(post("/users/" + authorId + "/follow").header("Authorization", "Bearer " + follower));
		mvc.perform(get("/posts/" + postId).header("Authorization", "Bearer " + follower)).andExpect(status().isNotFound());
		mvc.perform(get("/workouts/" + workoutId).header("Authorization", "Bearer " + follower)).andExpect(status().isNotFound());
		mvc.perform(get("/posts/" + postId + "/comments").header("Authorization", "Bearer " + follower))
			.andExpect(status().isNotFound());
		mvc.perform(get("/users/" + authorId + "/posts").header("Authorization", "Bearer " + follower))
			.andExpect(jsonPath("$.length()").value(0));
		mvc.perform(get("/posts?feed=amigos").header("Authorization", "Bearer " + follower))
			.andExpect(jsonPath("$.length()").value(0));

		mvc.perform(post("/users/" + followerId + "/follow").header("Authorization", "Bearer " + author));
		mvc.perform(get("/posts/" + postId).header("Authorization", "Bearer " + follower)).andExpect(status().isOk());
		mvc.perform(get("/workouts/" + workoutId).header("Authorization", "Bearer " + follower)).andExpect(status().isOk());
		mvc.perform(get("/posts?feed=amigos").header("Authorization", "Bearer " + follower))
			.andExpect(jsonPath("$.length()").value(1));
		mvc.perform(get("/posts?feed=ginasio").header("Authorization", "Bearer " + follower))
			.andExpect(jsonPath("$[?(@.id == '" + postId + "')]").isEmpty());
	}

	@Test
	void workoutKnowsItsPostUntilThePostIsDeleted() throws Exception {
		var token = token(register());
		var workout = mvc.perform(json(post("/workouts"), token, workoutBody(false, null)))
			.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
		String workoutId = JsonPath.read(workout, "$.id");
		String postId = JsonPath.read(workout, "$.postId");

		entities.clear();
		mvc.perform(get("/workouts/" + workoutId).header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$.postId").value(postId));

		mvc.perform(delete("/posts/" + postId).header("Authorization", "Bearer " + token)).andExpect(status().isNoContent());
		entities.clear();
		mvc.perform(get("/workouts/" + workoutId).header("Authorization", "Bearer " + token))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.postId").isEmpty());
	}

	@Test
	void listsContinueFromTheOffset() throws Exception {
		var token = token(register());
		var me = userId(token);
		var workoutIds = new ArrayList<String>();
		for (int day = 1; day <= 3; day++) {
			var body = workoutBody(false, null).replace("2026-01-01", "2026-01-0" + day);
			var workout = mvc.perform(json(post("/workouts"), token, body)).andReturn().getResponse().getContentAsString();
			workoutIds.add(JsonPath.read(workout, "$.id"));
			mvc.perform(post("/users/" + userId(token(register())) + "/follow").header("Authorization", "Bearer " + token));
		}

		for (var list : List.of("/workouts?", "/posts?feed=amigos&", "/users/" + me + "/posts?")) {
			mvc.perform(get(list + "offset=1&size=1").header("Authorization", "Bearer " + token))
				.andExpect(jsonPath("$.length()").value(1))
				.andExpect(content().string(containsString(workoutIds.get(1))));
		}
		mvc.perform(get("/users/" + me + "/following?offset=1").header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$.length()").value(2));
	}

	@Test
	void deleteAccountNeedsThePassword() throws Exception {
		var username = register();
		var token = token(username);

		mvc.perform(json(delete("/users/me"), token, """
			{ "password": "errada123" }
			""")).andExpect(status().isBadRequest());
		mvc.perform(json(delete("/users/me"), token, """
			{ "password": "%s" }
			""".formatted(PASSWORD))).andExpect(status().isNoContent());
		mvc.perform(login(username, PASSWORD)).andExpect(status().isUnauthorized());
	}

	@Test
	void userCannotDeleteSomeoneElsesPost() throws Exception {
		var author = token(register());
		var other = token(register());
		var postId = createPost(author);

		mvc.perform(delete("/posts/" + postId).header("Authorization", "Bearer " + other)).andExpect(status().isForbidden());
		mvc.perform(delete("/posts/" + postId).header("Authorization", "Bearer " + author)).andExpect(status().isNoContent());
	}

	@Test
	void postAuthorCanDeleteCommentsOnTheirPost() throws Exception {
		var author = token(register());
		var commenter = token(register());
		var other = token(register());
		var postId = createPost(author);

		var created = mvc.perform(json(post("/posts/" + postId + "/comments"), commenter, """
			{ "text": "Bom treino!" }
			""")).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
		String commentUrl = "/posts/" + postId + "/comments/" + JsonPath.read(created, "$.id");

		mvc.perform(delete(commentUrl).header("Authorization", "Bearer " + other)).andExpect(status().isForbidden());
		mvc.perform(delete(commentUrl).header("Authorization", "Bearer " + author)).andExpect(status().isNoContent());
	}

	@Test
	void changePasswordNeedsTheCurrentOneAndEndsOtherSessions() throws Exception {
		var username = register();
		var session = mvc.perform(login(username, PASSWORD)).andReturn().getResponse().getContentAsString();
		String token = JsonPath.read(session, "$.accessToken");
		String oldRefreshToken = JsonPath.read(session, "$.refreshToken");

		mvc.perform(json(put("/auth/password"), token, """
			{ "currentPassword": "errada123", "newPassword": "novapass123" }
			""")).andExpect(status().isBadRequest());
		mvc.perform(json(put("/auth/password"), token, """
			{ "currentPassword": "%s", "newPassword": "novapass123" }
			""".formatted(PASSWORD))).andExpect(status().isOk()).andExpect(jsonPath("$.refreshToken").exists());

		mvc.perform(login(username, PASSWORD)).andExpect(status().isUnauthorized());
		mvc.perform(login(username, "novapass123")).andExpect(status().isOk());
		mvc.perform(json(post("/auth/refresh"), null, """
			{ "refreshToken": "%s" }
			""".formatted(oldRefreshToken))).andExpect(status().isUnauthorized());
	}

	@Test
	void privateAccountNeedsAnAcceptedRequest() throws Exception {
		var owner = token(register());
		var viewer = token(register());
		var ownerId = userId(owner);
		var viewerId = userId(viewer);

		mvc.perform(json(put("/users/me"), owner, """
			{ "displayName": "Privada", "privateAccount": true }
			""")).andExpect(status().isOk()).andExpect(jsonPath("$.privateAccount").value(true));
		mvc.perform(json(post("/workouts"), owner, workoutBody(true, null))).andExpect(status().isCreated());

		mvc.perform(get("/users/" + ownerId + "/posts").header("Authorization", "Bearer " + viewer))
			.andExpect(jsonPath("$.length()").value(0));
		mvc.perform(get("/users/" + ownerId + "/followers").header("Authorization", "Bearer " + viewer))
			.andExpect(status().isForbidden());

		mvc.perform(post("/users/" + ownerId + "/follow").header("Authorization", "Bearer " + viewer))
			.andExpect(jsonPath("$.following").value(false))
			.andExpect(jsonPath("$.requested").value(true));

		mvc.perform(get("/users/me/follow-requests").header("Authorization", "Bearer " + owner))
			.andExpect(jsonPath("$.length()").value(1))
			.andExpect(jsonPath("$[0].id").value(viewerId));
		mvc.perform(post("/users/me/follow-requests/" + viewerId).header("Authorization", "Bearer " + owner))
			.andExpect(status().isNoContent());

		mvc.perform(get("/users/" + ownerId + "/posts").header("Authorization", "Bearer " + viewer))
			.andExpect(jsonPath("$.length()").value(1));

		mvc.perform(delete("/users/" + ownerId + "/follow").header("Authorization", "Bearer " + viewer))
			.andExpect(jsonPath("$.following").value(false))
			.andExpect(jsonPath("$.requested").value(false));
	}

	@Test
	void becomingPublicAcceptsPendingRequests() throws Exception {
		var owner = token(register());
		var viewer = token(register());
		var ownerId = userId(owner);

		mvc.perform(json(put("/users/me"), owner, """
			{ "displayName": "Privada", "privateAccount": true }
			""")).andExpect(status().isOk());
		mvc.perform(post("/users/" + ownerId + "/follow").header("Authorization", "Bearer " + viewer));
		mvc.perform(json(put("/users/me"), owner, """
			{ "displayName": "Publica", "privateAccount": false }
			""")).andExpect(status().isOk());

		mvc.perform(get("/users/" + ownerId).header("Authorization", "Bearer " + viewer))
			.andExpect(jsonPath("$.following").value(true))
			.andExpect(jsonPath("$.requested").value(false));
	}

	@Test
	void workoutSavesRestTimesToItsRoutine() throws Exception {
		var token = token(register());
		var routine = createRoutineWithRepeatedExercise(token);
		String routineId = JsonPath.read(routine, "$.id");
		String secondId = JsonPath.read(routine, "$.exercises[1].id");

		mvc.perform(json(post("/workouts"), token, """
			{
			  "routineId": "%s",
			  "name": "Pernas",
			  "startedAt": "2026-01-02T10:00:00Z",
			  "finishedAt": "2026-01-02T11:00:00Z",
			  "exercises": [
			    { "routineExerciseId": "%s", "exerciseId": "agachamento", "restSeconds": 45, "sets": [{ "kg": 60, "reps": 8 }] },
			    { "routineExerciseId": "1767348000000-1", "exerciseId": "agachamento", "restSeconds": 30, "sets": [{ "kg": 60, "reps": 8 }] }
			  ]
			}
			""".formatted(routineId, secondId))).andExpect(status().isCreated());

		mvc.perform(get("/routines").header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$[0].exercises[0].restSeconds").value(180))
			.andExpect(jsonPath("$[0].exercises[1].restSeconds").value(45));
	}

	@Test
	void repeatedExerciseShowsItsOwnPreviousSets() throws Exception {
		var token = token(register());
		createRoutineWithRepeatedExercise(token);

		mvc.perform(json(post("/workouts"), token, """
			{
			  "name": "Pernas",
			  "startedAt": "2026-01-02T10:00:00Z",
			  "finishedAt": "2026-01-02T11:00:00Z",
			  "exercises": [
			    { "exerciseId": "agachamento", "restSeconds": 180, "sets": [{ "kg": 100, "reps": 5 }] },
			    { "exerciseId": "agachamento", "restSeconds": 60, "sets": [{ "kg": 70, "reps": 12 }] }
			  ]
			}
			""")).andExpect(status().isCreated());
		mvc.perform(get("/routines").header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$[0].exercises[0].sets[0].previous.kg").value(100))
			.andExpect(jsonPath("$[0].exercises[1].sets[0].previous.kg").value(70));

		mvc.perform(json(post("/workouts"), token, workoutBody(false, null))).andExpect(status().isCreated());
		mvc.perform(get("/routines").header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$[0].exercises[0].sets[0].previous.kg").value(100));
	}

	@Test
	void workoutIsSavedEvenIfItsRoutineWasDeleted() throws Exception {
		var token = token(register());

		mvc.perform(json(post("/workouts"), token, """
			{
			  "routineId": "%s",
			  "name": "Pernas",
			  "startedAt": "2026-01-02T10:00:00Z",
			  "finishedAt": "2026-01-02T11:00:00Z",
			  "exercises": [{ "exerciseId": "agachamento", "restSeconds": 90, "sets": [{ "kg": 60, "reps": 8 }] }]
			}
			""".formatted(UUID.randomUUID())))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.routineId").isEmpty());
	}

	@Test
	void repeatedRequestDoesNotDuplicateTheWorkout() throws Exception {
		var token = token(register());

		for (int i = 0; i < 2; i++) {
			mvc.perform(json(post("/workouts"), token, workoutBody(false, null))).andExpect(status().isCreated());
		}

		mvc.perform(get("/workouts").header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$.length()").value(1));
		mvc.perform(get("/posts?feed=amigos").header("Authorization", "Bearer " + token))
			.andExpect(jsonPath("$.length()").value(1));
	}

	@Test
	void workoutExerciseNeedsAtLeastOneSet() throws Exception {
		var token = token(register());
		mvc.perform(json(post("/workouts"), token, """
			{
			  "name": "Treino",
			  "startedAt": "2026-01-02T10:00:00Z",
			  "finishedAt": "2026-01-02T11:00:00Z",
			  "exercises": [{ "exerciseId": "agachamento", "restSeconds": 90, "sets": [] }]
			}
			""")).andExpect(status().isBadRequest());
	}

	private String createRoutineWithRepeatedExercise(String token) throws Exception {
		return mvc.perform(json(post("/routines"), token, """
			{
			  "name": "Pernas",
			  "exercises": [
			    { "exerciseId": "agachamento", "restSeconds": 180, "sets": [{ "kg": 60, "reps": 8 }] },
			    { "exerciseId": "agachamento", "restSeconds": 60, "sets": [{ "kg": 60, "reps": 8 }] }
			  ]
			}
			""")).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
	}

	private String createPost(String token) throws Exception {
		mvc.perform(json(post("/workouts"), token, workoutBody(true, null))).andExpect(status().isCreated());
		return firstPostId(token);
	}

	private String firstPostId(String token) throws Exception {
		var feed = mvc.perform(get("/posts?feed=amigos").header("Authorization", "Bearer " + token))
			.andReturn().getResponse().getContentAsString();
		return JsonPath.read(feed, "$[0].id");
	}

	private String userId(String token) throws Exception {
		var me = mvc.perform(get("/users/me").header("Authorization", "Bearer " + token))
			.andReturn().getResponse().getContentAsString();
		return JsonPath.read(me, "$.id");
	}

	private String uploadImage(String token) throws Exception {
		var response = mvc.perform(multipart("/uploads").file(jpegFile()).header("Authorization", "Bearer " + token))
			.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
		return JsonPath.read(response, "$.url");
	}

	private static MockMultipartFile jpegFile() {
		return new MockMultipartFile("file", "foto.jpg", "image/jpeg", JPEG);
	}

	private static String avatarBody(String avatarUrl) {
		return """
			{ "displayName": "Teste", "avatarUrl": "%s", "privateAccount": false }
			""".formatted(avatarUrl);
	}

	private static String workoutBody(boolean sharedWithGym, String imageUrl) {
		var images = imageUrl == null ? "[]" : "[{ \"uri\": \"%s\", \"alt\": \"\" }]".formatted(imageUrl);
		return """
			{
			  "name": "Treino",
			  "startedAt": "2026-01-01T10:00:00Z",
			  "finishedAt": "2026-01-01T11:00:00Z",
			  "exercises": [{ "exerciseId": "agachamento", "restSeconds": 90, "sets": [{ "kg": 60, "reps": 8 }] }],
			  "post": { "title": "Pernas", "sharedWithGym": %s, "images": %s }
			}
			""".formatted(sharedWithGym, images);
	}

	private String register() throws Exception {
		var username = "teste_" + UUID.randomUUID().toString().substring(0, 8);
		mvc.perform(json(post("/auth/register"), null, """
			{ "username": "%s", "email": "%s@teste.pt", "password": "%s", "displayName": "Teste" }
			""".formatted(username, username, PASSWORD))).andExpect(status().isCreated());
		return username;
	}

	private String token(String username) throws Exception {
		var response = mvc.perform(login(username, PASSWORD)).andReturn().getResponse().getContentAsString();
		return JsonPath.read(response, "$.accessToken");
	}

	private static MockHttpServletRequestBuilder login(String username, String password) {
		return json(post("/auth/login"), null, """
			{ "login": "%s", "password": "%s" }
			""".formatted(username, password));
	}

	private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String token, String body) {
		if (token != null) {
			request.header("Authorization", "Bearer " + token);
		}
		return request.contentType(MediaType.APPLICATION_JSON).content(body);
	}

}
