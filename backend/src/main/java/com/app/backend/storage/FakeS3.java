package com.app.backend.storage;

import com.app.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class FakeS3 {

    private final Map<String, StoredObject> objectStore = new ConcurrentHashMap<>();

    public void putObject(String bucketName, String objectKey, byte[] objectBytes, String contentType) {
        objectStore.put(bucketName + ":" + objectKey, new StoredObject(objectBytes, contentType));
    }

    public StoredObject getObject(String bucketName, String objectKey) {
        StoredObject storedObject = objectStore.get(bucketName + ":" + objectKey);
        if (storedObject == null) {
            throw new ResourceNotFoundException("profile image not found");
        }
        return storedObject;
    }

    public void deleteObject(String bucketName, String objectKey) {
        objectStore.remove(bucketName + ":" + objectKey);
    }
}
