package com.evolui.post;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "posts")
public class Post {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(nullable = false)
	private UUID authorId;

	@Column(nullable = false)
	private String title;

	private String caption;

	@Column(nullable = false)
	private boolean sharedWithGym;

	private UUID workoutId;

	@CreationTimestamp
	@Column(nullable = false, updatable = false)
	private Instant createdAt;

	@ElementCollection
	@CollectionTable(name = "post_images", joinColumns = @JoinColumn(name = "post_id"))
	@OrderColumn(name = "position")
	private List<PostImage> images = new ArrayList<>();

	protected Post() {
	}

	public Post(UUID authorId, String title, String caption, boolean sharedWithGym, UUID workoutId,
		List<PostImage> images) {
		this.authorId = authorId;
		this.title = title;
		this.caption = caption;
		this.sharedWithGym = sharedWithGym;
		this.workoutId = workoutId;
		this.images.addAll(images);
	}

	public UUID getId() {
		return id;
	}

	public UUID getAuthorId() {
		return authorId;
	}

	public List<PostImage> getImages() {
		return images;
	}

}
