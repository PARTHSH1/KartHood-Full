package com.karthood.service;

import com.google.api.core.ApiFuture;
import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.QuerySnapshot;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

@Service
public class PropertyService {

    private static final String COLLECTION_PATH = "properties";

    private final Firestore firestore;

    public PropertyService(Firestore firestore) {
        this.firestore = firestore;
    }

    public Map<String, Object> createProperty(Map<String, Object> request, String ownerEmail)
            throws ExecutionException, InterruptedException {
        Map<String, Object> property = normalizeProperty(request);
        property.put("ownerEmail", ownerEmail);
        property.put("createdAt", Timestamp.now());
        property.put("updatedAt", Timestamp.now());

        ApiFuture<DocumentReference> future = firestore.collection(COLLECTION_PATH).add(property);
        DocumentReference documentReference = future.get();

        property.put("id", documentReference.getId());
        firestore.collection(COLLECTION_PATH).document(documentReference.getId()).set(property).get();
        return property;
    }

    public List<Map<String, Object>> getAllProperties() throws ExecutionException, InterruptedException {
        ApiFuture<QuerySnapshot> future = firestore.collection(COLLECTION_PATH).get();
        List<QueryDocumentSnapshot> documents = future.get().getDocuments();
        List<Map<String, Object>> properties = new ArrayList<>();

        for (DocumentSnapshot document : documents) {
            properties.add(withDocumentId(document));
        }

        properties.sort((left, right) -> Long.compare(
                getCreatedAtMillis(right.get("createdAt")),
                getCreatedAtMillis(left.get("createdAt"))
        ));

        return properties;
    }

    public Map<String, Object> getPropertyById(String id) throws ExecutionException, InterruptedException {
        if (isInvalidPropertyId(id)) {
            return null;
        }

        String normalizedId = id.trim();
        DocumentSnapshot document = firestore.collection(COLLECTION_PATH).document(normalizedId).get().get();
        if (!document.exists()) {
            QuerySnapshot querySnapshot = firestore.collection(COLLECTION_PATH)
                    .whereEqualTo("id", normalizedId)
                    .limit(1)
                    .get()
                    .get();

            if (querySnapshot.isEmpty()) {
                return null;
            }

            document = querySnapshot.getDocuments().get(0);
        }
        return withDocumentId(document);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> normalizeProperty(Map<String, Object> request) {
        Map<String, Object> property = new HashMap<>();
        Map<String, Object> basicInfo = asMap(request.get("basicInfo"));
        Map<String, Object> pricingInfo = asMap(request.get("pricingInfo"));
        Map<String, Object> features = asMap(request.get("features"));

        property.putAll(request);

        copyIfPresent(property, basicInfo, "title");
        copyIfPresent(property, basicInfo, "propertyType");
        copyIfPresent(property, basicInfo, "bhkConfiguration");
        copyIfPresent(property, basicInfo, "builtUpArea");
        copyIfPresent(property, basicInfo, "carpetArea");
        copyIfPresent(property, basicInfo, "tower");
        copyIfPresent(property, basicInfo, "floorNumber");
        copyIfPresent(property, basicInfo, "flatNumber");
        copyIfPresent(property, basicInfo, "facing");
        copyIfPresent(property, basicInfo, "parkingType");

        copyIfPresent(property, pricingInfo, "salePrice");
        copyIfPresent(property, pricingInfo, "monthlyMaintenance");
        copyIfPresent(property, pricingInfo, "registrationCharges");
        copyIfPresent(property, pricingInfo, "availabilityStatus");
        copyIfPresent(property, pricingInfo, "possessionDate");

        copyIfPresent(property, features, "interiorFeatures");
        copyIfPresent(property, features, "buildingAmenities");
        copyIfPresent(property, features, "connectivity");

        property.putIfAbsent("status", request.getOrDefault("status", "PUBLISHED"));
        property.putIfAbsent("viewCount", 0);
        property.putIfAbsent("images", request.getOrDefault("images", List.of()));
        property.putIfAbsent("description", request.getOrDefault("description", ""));

        return property;
    }

    private Map<String, Object> withDocumentId(DocumentSnapshot document) {
        Map<String, Object> data = new HashMap<>(document.getData() == null ? Map.of() : document.getData());
        data.put("id", document.getId());
        return data;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> asMap(Object value) {
        if (value instanceof Map<?, ?>) {
            return (Map<String, Object>) value;
        }
        return Map.of();
    }

    private void copyIfPresent(Map<String, Object> target, Map<String, Object> source, String key) {
        if (source.containsKey(key)) {
            target.put(key, source.get(key));
        }
    }

    private long getCreatedAtMillis(Object value) {
        if (value instanceof Timestamp timestamp) {
            return timestamp.toDate().getTime();
        }
        return 0;
    }

    private boolean isInvalidPropertyId(String id) {
        if (id == null) {
            return true;
        }
        String normalizedId = id.trim();
        return normalizedId.isEmpty()
                || "undefined".equalsIgnoreCase(normalizedId)
                || "null".equalsIgnoreCase(normalizedId);
    }
}
