package com.devondeck.devondeck.config;

/**
 * Exception levée lorsque le profil ou le compte développeur demandé est introuvable.
 */
public class ProfilNotFoundException extends RuntimeException {

    public ProfilNotFoundException(String message) {
        super(message);
    }
}
