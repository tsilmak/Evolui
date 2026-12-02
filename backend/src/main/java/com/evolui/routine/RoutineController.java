package com.evolui.routine;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evolui.security.CurrentUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/routines")
public class RoutineController {

	private final RoutineService routines;

	RoutineController(RoutineService routines) {
		this.routines = routines;
	}

	@GetMapping
	List<RoutineResponse> list(@CurrentUser UUID userId) {
		return routines.list(userId);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	RoutineResponse create(@CurrentUser UUID userId, @Valid @RequestBody RoutineRequest request) {
		return routines.create(userId, request);
	}

	@PutMapping("/{id}")
	RoutineResponse update(@CurrentUser UUID userId, @PathVariable UUID id, @Valid @RequestBody RoutineRequest request) {
		return routines.update(userId, id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@CurrentUser UUID userId, @PathVariable UUID id) {
		routines.delete(userId, id);
	}

	@PostMapping("/{id}/duplicate")
	@ResponseStatus(HttpStatus.CREATED)
	RoutineResponse duplicate(@CurrentUser UUID userId, @PathVariable UUID id) {
		return routines.duplicate(userId, id);
	}

}
