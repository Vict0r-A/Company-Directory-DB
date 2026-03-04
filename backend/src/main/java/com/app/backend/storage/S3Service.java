package com.app.backend.storage;

import com.app.backend.exception.ResourceNotFoundException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

@Service
public class S3Service {

    private final boolean useMockS3;
    private final FakeS3 fakeS3;
    private final S3Client s3Client;

    public S3Service(@Value("${app.aws.s3.mock:true}") boolean useMockS3,
                     FakeS3 fakeS3,
                     ObjectProvider<S3Client> s3ClientProvider) {
        this.useMockS3 = useMockS3;
        this.fakeS3 = fakeS3;
        this.s3Client = s3ClientProvider.getIfAvailable();
    }

    public void putObject(String bucketName, String objectKey, byte[] objectBytes, String contentType) {
        if (useMockS3) {
            fakeS3.putObject(bucketName, objectKey, objectBytes, contentType);
            return;
        }

        if (s3Client == null) {
            throw new IllegalStateException("S3 client is not configured while mock mode is disabled");
        }

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(objectKey)
                .contentType(contentType)
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromBytes(objectBytes));
    }

    public StoredObject getObject(String bucketName, String objectKey) {
        if (useMockS3) {
            return fakeS3.getObject(bucketName, objectKey);
        }

        if (s3Client == null) {
            throw new IllegalStateException("S3 client is not configured while mock mode is disabled");
        }

        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(objectKey)
                    .build();

            ResponseBytes<GetObjectResponse> responseBytes = s3Client.getObjectAsBytes(getObjectRequest);
            return new StoredObject(responseBytes.asByteArray(), responseBytes.response().contentType());
        } catch (NoSuchKeyException exception) {
            throw new ResourceNotFoundException("profile image not found");
        } catch (S3Exception exception) {
            if (exception.statusCode() == 404) {
                throw new ResourceNotFoundException("profile image not found");
            }
            throw exception;
        }
    }

    public void deleteObject(String bucketName, String objectKey) {
        if (useMockS3) {
            fakeS3.deleteObject(bucketName, objectKey);
            return;
        }

        if (s3Client == null) {
            throw new IllegalStateException("S3 client is not configured while mock mode is disabled");
        }

        DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
                .bucket(bucketName)
                .key(objectKey)
                .build();

        s3Client.deleteObject(deleteObjectRequest);
    }
}
