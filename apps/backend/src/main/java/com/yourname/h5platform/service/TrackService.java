package com.yourname.h5platform.service;

import com.yourname.h5platform.dto.TrackReportRequest;
import com.yourname.h5platform.entity.TrackEvent;
import com.yourname.h5platform.mapper.TrackEventMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class TrackService {
    private static final Logger LOGGER = LoggerFactory.getLogger(TrackService.class);

    private final TrackEventMapper trackEventMapper;

    public TrackService(ObjectProvider<TrackEventMapper> trackEventMapper) {
        this.trackEventMapper = trackEventMapper.getIfAvailable();
    }

    @Async("trackEventExecutor")
    public void report(String anonymousId, String clientIp, TrackReportRequest request) {
        if (trackEventMapper == null) {
            LOGGER.info("track_event persistence skipped because mapper is unavailable.");
            return;
        }

        try {
            TrackEvent event = new TrackEvent();
            event.setEventId(request.getEventId());
            event.setPageId(request.getPageId());
            event.setAnonymousId(anonymousId);
            event.setClientIp(clientIp);
            event.setClientTimestamp(request.getClientTimestamp());
            event.setProperties(request.getProperties());
            trackEventMapper.insert(event);
        } catch (RuntimeException exception) {
            LOGGER.warn("Failed to persist track_event; tracking request was already accepted.", exception);
        }
    }
}
