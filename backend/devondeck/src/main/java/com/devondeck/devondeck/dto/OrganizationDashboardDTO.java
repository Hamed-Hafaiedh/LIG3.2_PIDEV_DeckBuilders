package com.devondeck.devondeck.dto;

import java.util.List;

public record OrganizationDashboardDTO(
        long activeOffers,
        long newApplications,
        long developerFollowers,
        List<ActivityDTO> recentActivity) {

    public record ActivityDTO(
            String id,
            String type,
            String titre,
            String date) {
    }
}
