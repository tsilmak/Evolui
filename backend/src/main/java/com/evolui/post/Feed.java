package com.evolui.post;

import java.util.Locale;

import com.evolui.error.BadRequestException;

public enum Feed {

	AMIGOS, GINASIO;

	public static Feed parse(String value) {
		try {
			return valueOf(value.trim().toUpperCase(Locale.ROOT));
		}
		catch (IllegalArgumentException ex) {
			throw new BadRequestException("Feed inválido: usa 'amigos' ou 'ginasio'");
		}
	}

}
