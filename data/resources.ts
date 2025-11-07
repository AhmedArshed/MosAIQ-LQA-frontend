import type { Resource } from "@/types/resources";

export const termBasesMock: Resource[] = [
    {
        id: 11,
        name: "Medical Terminology",
        uploadedBy: "John Doe",
        uploadDate: "2025-10-15",
        status: "Active",
        languages: ["English", "Spanish"],
    },
    {
        id: 12,
        name: "Legal Terms",
        uploadedBy: "Jane Smith",
        uploadDate: "2025-10-12",
        status: "Active",
        languages: ["English"],
    },
    {
        id: 13,
        name: "Technical Glossary",
        uploadedBy: "Mike Johnson",
        uploadDate: "2025-10-08",
        status: "Archived",
        languages: ["English", "German"],
    },
];

export const styleGuidesMock: Resource[] = [
    {
        id: 1,
        name: "Brand Style Guide 2025",
        uploadedBy: "Sarah Connor",
        uploadDate: "2025-10-20",
        status: "Active",
        languages: ["English"],
    },
    {
        id: 2,
        name: "Technical Writing Style",
        uploadedBy: "Alex Chen",
        uploadDate: "2025-10-10",
        status: "Active",
        languages: ["English", "French"],
    },
];

// Note: These are local mock fixtures used for UI demos. Replace with API data
// by importing the types and swapping the initializers to fetched responses.
