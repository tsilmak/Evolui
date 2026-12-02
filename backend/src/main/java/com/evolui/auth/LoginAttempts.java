package com.evolui.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

@Component
class LoginAttempts {

	private static final int MAX_FAILURES = 5;
	private static final Duration BLOCK = Duration.ofMinutes(15);

	private record Failures(int count, Instant last) {

		boolean expired(Instant now) {
			return last.plus(BLOCK).isBefore(now);
		}

	}

	private final Map<String, Failures> failures = new ConcurrentHashMap<>();

	boolean isBlocked(String login) {
		var entry = failures.get(key(login));
		return entry != null && entry.count() >= MAX_FAILURES && !entry.expired(Instant.now());
	}

	synchronized void recordFailure(String login) {
		var now = Instant.now();
		failures.values().removeIf(entry -> entry.expired(now));

		var previous = failures.get(key(login));
		var count = previous == null ? 1 : previous.count() + 1;
		failures.put(key(login), new Failures(count, now));
	}

	void clear(String login) {
		failures.remove(key(login));
	}

	private static String key(String login) {
		return login.trim().toLowerCase(Locale.ROOT);
	}

}
