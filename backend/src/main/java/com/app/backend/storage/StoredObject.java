package com.app.backend.storage;

public record StoredObject(byte[] bytes, String contentType) {
}
