package com.evolui.upload;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import com.evolui.error.BadRequestException;

@Component
public class UploadFiles {

	private static final Logger log = LoggerFactory.getLogger(UploadFiles.class);
	private static final String URL_PREFIX = "/uploads/";
	private static final int MAX_UNUSED_PER_USER = 20;
	private static final Set<String> IMAGE_TYPES = Set.of("jpg", "jpeg", "png", "webp", "gif", "heic");

	private static final String UNUSED = """
		not exists (select 1 from post_images i where i.url = u.url)
		and not exists (select 1 from users a where a.avatar_url = u.url)
		""";

	private final Path dir;
	private final JdbcClient jdbc;

	UploadFiles(UploadProperties properties, JdbcClient jdbc) throws IOException {
		this.dir = Files.createDirectories(properties.dir().toAbsolutePath().normalize());
		this.jdbc = jdbc;
	}

	@Transactional
	public String save(UUID userId, MultipartFile file) throws IOException {
		var extension = imageExtension(file);
		if (extension == null) {
			throw new BadRequestException("Só são aceites imagens JPEG, PNG, WebP, GIF ou HEIC");
		}
		if (countUnused(userId) >= MAX_UNUSED_PER_USER) {
			throw new BadRequestException("Tens demasiadas fotos por publicar. Tenta novamente daqui a uma hora.");
		}

		var fileName = UUID.randomUUID() + "." + extension;
		var url = URL_PREFIX + fileName;
		jdbc.sql("insert into uploads (url, user_id) values (:url, :userId)")
			.param("url", url)
			.param("userId", userId)
			.update();
		file.transferTo(dir.resolve(fileName));
		return url;
	}

	public void checkOwnedBy(UUID userId, Collection<String> urls) {
		var distinctUrls = new HashSet<>(urls);
		if (distinctUrls.isEmpty()) {
			return;
		}

		var owned = jdbc.sql("select count(*) from uploads where user_id = :userId and url in (:urls)")
			.param("userId", userId)
			.param("urls", distinctUrls)
			.query(Long.class)
			.single();
		if (owned != distinctUrls.size()) {
			throw new BadRequestException("Só podes usar fotos que tu enviaste");
		}
	}

	public List<String> urlsOf(UUID userId) {
		return jdbc.sql("select url from uploads where user_id = :userId")
			.param("userId", userId)
			.query(String.class)
			.list();
	}

	public void deleteIfUnused(Collection<String> urls) {
		var unused = urls.stream().filter(url -> !isUsed(url)).toList();
		if (unused.isEmpty()) {
			return;
		}

		jdbc.sql("delete from uploads where url in (:urls)").param("urls", unused).update();
		unused.forEach(this::deleteFile);
	}

	@Scheduled(cron = "0 0 * * * *")
	@Transactional
	public void deleteAbandoned() {
		var urls = jdbc.sql("select u.url from uploads u where u.created_at < now() - interval '1 hour' and " + UNUSED)
			.query(String.class)
			.list();
		deleteIfUnused(urls);
	}

	private long countUnused(UUID userId) {
		return jdbc.sql("select count(*) from uploads u where u.user_id = :userId and " + UNUSED)
			.param("userId", userId)
			.query(Long.class)
			.single();
	}

	private boolean isUsed(String url) {
		return jdbc.sql("""
			select exists (select 1 from post_images where url = :url)
			    or exists (select 1 from users where avatar_url = :url)
			""")
			.param("url", url)
			.query(Boolean.class)
			.single();
	}

	private void deleteFile(String url) {
		if (!url.startsWith(URL_PREFIX)) {
			return;
		}
		var file = dir.resolve(url.substring(URL_PREFIX.length())).normalize();
		if (!dir.equals(file.getParent())) {
			return;
		}
		try {
			Files.deleteIfExists(file);
		}
		catch (IOException ex) {
			log.warn("Não foi possível apagar {}", file, ex);
		}
	}

	private static String imageExtension(MultipartFile file) {
		var extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
		if (extension == null && file.getContentType() != null && file.getContentType().startsWith("image/")) {
			extension = file.getContentType().substring("image/".length());
		}
		if (extension == null || !IMAGE_TYPES.contains(extension.toLowerCase(Locale.ROOT))) {
			return null;
		}
		return extension.toLowerCase(Locale.ROOT).replace("jpeg", "jpg");
	}

}
