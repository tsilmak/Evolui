package com.evolui.user;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(nullable = false)
	private String username;

	@Column(nullable = false)
	private String email;

	@Column(nullable = false)
	private String passwordHash;

	@Column(nullable = false)
	private String displayName;

	private String avatarUrl;

	@Column(nullable = false)
	private boolean privateAccount;

	protected User() {
	}

	public User(String username, String email, String passwordHash, String displayName) {
		this.username = username;
		this.email = email;
		this.passwordHash = passwordHash;
		this.displayName = displayName;
	}

	public UUID getId() {
		return id;
	}

	public String getUsername() {
		return username;
	}

	public String getEmail() {
		return email;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public String getDisplayName() {
		return displayName;
	}

	public String getAvatarUrl() {
		return avatarUrl;
	}

	public void changePassword(String passwordHash) {
		this.passwordHash = passwordHash;
	}

	public boolean isPrivateAccount() {
		return privateAccount;
	}

	public void updateProfile(String displayName, String avatarUrl, boolean privateAccount) {
		this.displayName = displayName;
		this.avatarUrl = avatarUrl;
		this.privateAccount = privateAccount;
	}

}
