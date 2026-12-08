
/*
=========================================================
 RENTCHECK — SHARED DATA LAYER
=========================================================

TEMPORARY FRONTEND IMPLEMENTATION

- Data is currently stored in browser localStorage.
- This is NOT the permanent database.
- Backend API integration will replace the storage
  operations in this file when the team provides it.
- Page scripts should use window.RentCheckData.
- Original sample records are preserved.
- Records from different pages remain identifiable
  through their source fields.

IMPORTANT:
Do not treat the sample data as a verified live database.
=========================================================
*/

(function () {
    "use strict";


    // =====================================================
    // 1. STORAGE KEYS
    // =====================================================

   const STORAGE_KEYS = {
    properties: "rentcheckProperties",
    tenants: "rentcheckTenants",
    caretakers: "rentcheckCaretakers",
    payments: "rentcheckPayments",
    rentObligations: "rentcheckRentObligations",
    maintenance: "rentcheckMaintenance",
    notices: "rentcheckNotices"
};


    // =====================================================
    // 2. DEFAULT PROPERTY RECORDS
    // =====================================================

    const defaultProperties = [
        {
            id: "admiralty-towers",
            name: "Admiralty Towers",
            location: "Lekki Phase 1, Lagos",
            totalUnits: 10,
            occupiedUnits: 9,
            vacantUnits: ["Flat B4"],
            annualRentRoll: 25000000
        },
        {
            id: "maitama-luxury-courts",
            name: "Maitama Luxury Courts",
            location: "Maitama, Abuja",
            totalUnits: 6,
            occupiedUnits: 6,
            vacantUnits: [],
            annualRentRoll: 27000000
        },
        {
            id: "victoria-crest",
            name: "Victoria Crest",
            location: "Victoria Island, Lagos",
            totalUnits: 8,
            occupiedUnits: 7,
            vacantUnits: ["Suite 12"],
            annualRentRoll: 22400000
        },
        {
            id: "wuse-ii-terraces",
            name: "Wuse II Terraces",
            location: "Wuse II, Abuja",
            totalUnits: 6,
            occupiedUnits: 6,
            vacantUnits: [],
            annualRentRoll: 16800000
        },
        {
            id: "lekki-palm-court",
            name: "Lekki Palm Court",
            location: "Lekki Phase 2, Lagos",
            totalUnits: 4,
            occupiedUnits: 4,
            vacantUnits: [],
            annualRentRoll: 9000000
        },
        {
            id: "ikeja-gra-executive-villas",
            name: "Ikeja GRA Executive Villas",
            location: "Ikeja GRA, Lagos",
            totalUnits: 8,
            occupiedUnits: 6,
            vacantUnits: ["Unit 3A", "Unit 4B"],
            annualRentRoll: 14400000
        }
    ];


   
    // =====================================================
    // 3. DEFAULT TENANT RECORDS
    // =====================================================

    const defaultTenants = [
        {
            id: "tenant-tunde-bakare",
            name: "Tunde Bakare",
            propertyId: "victoria-crest",
            unit: "Flat 3A",
            annualRent: 3200000,
            ninVerified: true,
            status: "Paid"
        },
        {
            id: "tenant-zainab-musa",
            name: "Zainab Musa",
            propertyId: "wuse-ii-terraces",
            unit: "Unit 5",
            annualRent: 2800000,
            ninVerified: true,
            status: "Pending"
        },
        {
            id: "tenant-emeka-nwachukwu",
            name: "Emeka Nwachukwu",
            propertyId: "lekki-palm-court",
            unit: "Flat B1",
            annualRent: 2250000,
            ninVerified: true,
            status: "Overdue"
        },
        {
            id: "tenant-chinedu-okafor",
            name: "Chinedu Okafor",
            propertyId: "admiralty-towers",
            unit: "Flat A2",
            annualRent: 2500000,
            ninVerified: true,
            status: "Paid"
        },
        {
            id: "tenant-funmilayo-adeyinka",
            name: "Funmilayo Adeyinka",
            propertyId: "ikeja-gra-executive-villas",
            unit: "Flat 3B",
            annualRent: 2100000,
            ninVerified: true,
            status: "Overdue"
        },
        {
            id: "tenant-amina-abdullahi",
            name: "Amina Abdullahi",
            propertyId: "maitama-luxury-courts",
            unit: "Duplex 4",
            annualRent: 4500000,
            ninVerified: true,
            status: "Paid"
        },
        {
            id: "tenant-ibrahim-danjuma",
            name: "Ibrahim Danjuma",
            propertyId: "garki-grove",
            unit: "Duplex 5",
            annualRent: 3100000,
            ninVerified: false,
            status: "Paid"
        },
        {
            id: "tenant-chioma-umeh",
            name: "Chioma Umeh",
            propertyId: "admiralty-towers",
            unit: "Flat 2A",
            annualRent: 2600000,
            ninVerified: false,
            status: "Overdue"
        }
    ];


    // =====================================================
    // 4. ADDITIONAL DASHBOARD TENANT REFERENCES
    // =====================================================

    const additionalTenantReferences = [
        {
            id: "dashboard-reference-olumide-balogun",
            name: "Olumide Balogun",
            sourcePropertyName: "Ikeja GRA Court",
            unit: "Apt 1A",
            annualRent: 1950000
        },
        {
            id: "dashboard-reference-ngozi-eze-nwosu",
            name: "Ngozi Eze-Nwosu",
            sourcePropertyName: "Victoria Crest",
            unit: "Flat 3C",
            annualRent: 3200000
        }
    ];



    // =====================================================
    // 5. DEFAULT CARETAKER RECORDS
    // =====================================================

    const defaultCaretakers = [
        {
            id: "caretaker-tunde-bakare",
            name: "Tunde Bakare",
            email: "tunde.bakare@adeyemiestates.ng",
            phone: "",
            propertyIds: [
                "admiralty-towers",
                "victoria-crest"
            ],
            status: "Active",
            role: "Caretaker",
            permissions: {
                maintenance: true,
                cashPayments: false
            },
            agreedRent: null,
            source: "caretaker-page",
            needsReview: true
        },
        {
            id: "caretaker-halima-danjuma",
            name: "Halima Danjuma",
            email: "halima.danjuma@adeyemiestates.ng",
            phone: "",
            propertyIds: [
                "maitama-luxury-courts"
            ],
            status: "Pending",
            role: "Caretaker",
            permissions: {
                maintenance: true,
                cashPayments: false
            },
            agreedRent: null,
            source: "caretaker-page",
            needsReview: true
        }
    ];


    // =====================================================
    // 6. DEFAULT PAYMENT RECORDS
    // =====================================================

const defaultPayments = [
    {
        id: "payment-rc-2026-089",
        receiptId: "RC-2026-089",
        tenantId: "tenant-tunde-bakare",
        tenantName: "Tunde Bakare",
        propertyId: "victoria-crest",
        propertyName: "Victoria Crest",
        unit: "Flat 3A",
        amount: 3200000,
        date: "2026-11-18",
        method: "GTBank NIP Transfer",
        status: "Paid",
        source: "payment-page",
        recordType: "payment"
    },
    {
        id: "payment-rc-2026-090",
        receiptId: "RC-2026-090",
        tenantId: "tenant-zainab-musa",
        tenantName: "Zainab Musa",
        propertyId: "wuse-ii-terraces",
        propertyName: "Wuse II Terraces",
        unit: "Unit 5",
        amount: 2800000,
        date: "2026-11-18",
        method: "GTBank NIP Transfer",
        status: "Paid",
        source: "payment-page",
        recordType: "payment"
    },
    {
        id: "payment-rc-2026-084",
        receiptId: "RC-2026-084",
        tenantId: "tenant-emeka-nwachukwu",
        tenantName: "Emeka Nwachukwu",
        propertyId: "lekki-palm-court",
        propertyName: "Lekki Palm Court",
        unit: "Flat B1",
        amount: 2250000,
        date: null,
        method: null,
        status: "Overdue",
        source: "payment-page",
        recordType: "rent-obligation"
    },
    {
        id: "payment-rc-2026-081",
        receiptId: "RC-2026-081",
        tenantId: "tenant-funmilayo-adeyinka",
        tenantName: "Funmilayo Adeyinka",
        propertyId: "ikeja-gra-executive-villas",
        propertyName: "Ikeja GRA Executive Villas",
        unit: "Flat 3B",
        amount: 2100000,
        date: null,
        method: null,
        status: "Overdue",
        source: "payment-page",
        recordType: "rent-obligation"
    }
];


    // =====================================================
    // 7. DEFAULT MAINTENANCE RECORDS
    // =====================================================

    const defaultMaintenanceTickets = [

        // MAINTENANCE PAGE RECORDS

        {
            id: "maintenance-page-borehole-pump",
            title: "Borehole Submersible Pump Replacement",
            description: "",
            reportedBy: "Funmilayo Adeyinka",
            propertyId: null,
            propertyName: null,
            unit: null,
            estimatedCost: 85000,
            artisan: "Segun Adewale",
            specialty: "Plumber",
            status: "Open",
            priority: "Urgent",
            dateReported: null,
            scheduledDate: null,
            source: "maintenance-page",
            needsReview: true
        },
        {
            id: "maintenance-page-generator-service",
            title: "30kVA Perkins Generator Servicing",
            description: "Preventive servicing",
            reportedBy: "Preventive Servicing",
            propertyId: null,
            propertyName: null,
            unit: null,
            estimatedCost: 62500,
            artisan: "Engr. Ibrahim Musa",
            specialty: null,
            status: "In Progress",
            priority: null,
            dateReported: null,
            scheduledDate: null,
            source: "maintenance-page",
            needsReview: true
        },
        {
            id: "maintenance-page-inverter-diagnostics",
            title: "Inverter Battery Bank Diagnostics",
            description: "",
            reportedBy: "Amina Abdullahi",
            propertyId: null,
            propertyName: null,
            unit: null,
            estimatedCost: 45000,
            artisan: "SunVolt Energy NG",
            specialty: null,
            status: "Scheduled",
            priority: null,
            dateReported: null,
            scheduledDate: null,
            source: "maintenance-page",
            needsReview: true
        },

        // DASHBOARD MAINTENANCE RECORDS

        {
            id: "dashboard-maintenance-borehole-open",
            title: "Borehole Pump Failure",
            description: "",
            reportedBy: null,
            propertyId: "admiralty-towers",
            propertyName: "Admiralty Towers",
            unit: "Block A",
            estimatedCost: null,
            artisan: "AquaFix Engineering",
            specialty: null,
            status: "Open",
            priority: "Urgent",
            dateReported: null,
            scheduledDate: null,
            source: "dashboard",
            needsReview: true
        },
        {
            id: "dashboard-maintenance-inverter",
            title: "Inverter & Solar Battery Fault",
            description: "",
            reportedBy: null,
            propertyId: null,
            propertyName: "Maitama Heights",
            unit: "Suite 1B",
            estimatedCost: null,
            artisan: "SunVolt Energy NG",
            specialty: null,
            status: "In Progress",
            priority: null,
            dateReported: null,
            scheduledDate: null,
            source: "dashboard",
            needsReview: true
        },
        {
            id: "dashboard-maintenance-ac",
            title: "Master Bedroom AC Compressor Leak",
            description: "",
            reportedBy: null,
            propertyId: null,
            propertyName: "Lekki Gardens Ph. 2",
            unit: "Unit A1",
            estimatedCost: null,
            artisan: "CoolBreeze HVAC",
            specialty: null,
            status: "In Progress",
            priority: null,
            dateReported: null,
            scheduledDate: null,
            source: "dashboard",
            needsReview: true
        },
        {
            id: "dashboard-maintenance-borehole-scheduled",
            title: "Borehole Pump Failure",
            description: "",
            reportedBy: null,
            propertyId: "admiralty-towers",
            propertyName: "Admiralty Towers",
            unit: "Block A",
            estimatedCost: null,
            artisan: "SecureTech NG",
            specialty: null,
            status: "Scheduled",
            priority: null,
            dateReported: null,
            scheduledDate: null,
            source: "dashboard",
            needsReview: true
        }
    ];


    // =====================================================
    // 8. DEFAULT NOTICE RECORDS
    // =====================================================

    const defaultNotices = [
        {
            id: "notice-placeholder-001",
            title: null,
            subject: null,
            content: null,
            recipientType: null,
            recipientId: null,
            recipientName: null,
            propertyId: null,
            noticeType: null,
            dateCreated: null,
            dateSent: null,
            status: "Needs Details",
            source: "notice-page",
            needsReview: true,
            note: "Original notice details were not available."
        },
        {
            id: "notice-placeholder-002",
            title: null,
            subject: null,
            content: null,
            recipientType: null,
            recipientId: null,
            recipientName: null,
            propertyId: null,
            noticeType: null,
            dateCreated: null,
            dateSent: null,
            status: "Needs Details",
            source: "notice-page",
            needsReview: true,
            note: "Original notice details were not available."
        }
    ];


    // =====================================================
    // 9. GENERAL STORAGE HELPERS
    // =====================================================

    function cloneData(data) {
        return JSON.parse(JSON.stringify(data));
    }


    function isStorageAvailable() {
        try {
            const testKey = "__rentcheck_test__";

            localStorage.setItem(testKey, "test");
            localStorage.removeItem(testKey);

            return true;
        } catch (error) {
            console.error(
                "RentCheck: Browser storage is unavailable.",
                error
            );

            return false;
        }
    }


    function readStorage(key) {
        if (!isStorageAvailable()) {
            return {
                found: false,
                valid: false,
                value: null
            };
        }

        try {
            const savedData = localStorage.getItem(key);

            if (savedData === null) {
                return {
                    found: false,
                    valid: true,
                    value: null
                };
            }

            return {
                found: true,
                valid: true,
                value: JSON.parse(savedData)
            };

        } catch (error) {
            console.error(
                `RentCheck: Could not read ${key}.`,
                error
            );

            return {
                found: true,
                valid: false,
                value: null
            };
        }
    }


    function writeStorage(key, data) {
        if (!isStorageAvailable()) {
            return false;
        }

        try {
            localStorage.setItem(
                key,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {
            console.error(
                `RentCheck: Could not save ${key}.`,
                error
            );

            return false;
        }
    }


    function hasUniqueIds(records) {
        if (!Array.isArray(records)) {
            return false;
        }

        const ids = records.map(record => record && record.id);

        return (
            ids.every(id =>
                typeof id === "string" && id.trim() !== ""
            ) &&
            new Set(ids).size === ids.length
        );
    }

// =====================================================
// DEFAULT RENT OBLIGATIONS
// =====================================================

// Starts empty. Obligations will be created from confirmed
// tenant tenancy information.


const defaultRentObligations = [
    {
        id: "rent-obligation-tunde-2026",
        tenantId: "tenant-tunde-bakare",
        tenantName: "Tunde Bakare",
        propertyId: "victoria-crest",
        propertyName: "Victoria Crest",
        unit: "Flat 3A",
        rentPeriod: "2026-11",
        amountDue: 3200000,
        amountPaid: 3200000,
        balance: 0,
        dueDate: null,
        status: "Paid",
        statusSource: "tenant-sample-record",
        source: "tenant-record"
    },
    {
        id: "rent-obligation-zainab-2026",
        tenantId: "tenant-zainab-musa",
        tenantName: "Zainab Musa",
        propertyId: "wuse-ii-terraces",
        propertyName: "Wuse II Terraces",
        unit: "Unit 5",
        rentPeriod: "2026-11",
        amountDue: 2800000,
        amountPaid: 2800000,
        balance: 0,
        dueDate: null,
        status: "Paid",
        statusSource: "tenant-sample-record",
        source: "tenant-record"
    },
    {
        id: "rent-obligation-emeka-2026",
        tenantId: "tenant-emeka-nwachukwu",
        tenantName: "Emeka Nwachukwu",
        propertyId: "lekki-palm-court",
        propertyName: "Lekki Palm Court",
        unit: "Flat B1",
        rentPeriod: "2026-11",
        amountDue: 2250000,
        amountPaid: 0,
        balance: 2250000,
        dueDate: null,
        status: "Overdue",
        statusSource: "tenant-sample-record",
        source: "tenant-record"
    },
    {
        id: "rent-obligation-funmilayo-2026",
        tenantId: "tenant-funmilayo-adeyinka",
        tenantName: "Funmilayo Adeyinka",
        propertyId: "ikeja-gra-executive-villas",
        propertyName: "Ikeja GRA Executive Villas",
        unit: "Flat 3B",
        rentPeriod: "2026-11",
        amountDue: 2100000,
        amountPaid: 0,
        balance: 2100000,
        dueDate: null,
        status: "Overdue",
        statusSource: "tenant-sample-record",
        source: "tenant-record"
    }
];


    // =====================================================
    // 10. SECTION CONFIGURATION
    // =====================================================

   const SECTION_DEFAULTS = {
    properties: defaultProperties,
    tenants: defaultTenants,
    caretakers: defaultCaretakers,
    payments: defaultPayments,
    rentObligations: defaultRentObligations,
    maintenance: defaultMaintenanceTickets,
    notices: defaultNotices
};

    const liveStore = {
        properties: [],
        tenants: [],
        caretakers: [],
        payments: [],
        rentObligations: [],
        maintenance: [],
        notices: [],
        notifications: [],
        unreadNotifications: 0,
        dashboardSummary: null,
        dashboardAnalytics: null,
        synced: false,
        lastSyncedAt: null
    };

    function isBackendMode() {
        return Boolean(window.RentCheckAPI && window.RentCheckAPI.getToken());
    }

    function getData(section) {
        const key = STORAGE_KEYS[section];
        const defaults = SECTION_DEFAULTS[section];

        if (!key || !defaults) {
            console.error(
                `RentCheck: Unknown data section "${section}".`
            );

            return [];
        }

        if (isBackendMode()) {
            return cloneData(liveStore[section] || []);
        }

        const result = readStorage(key);

        if (!result.found) {
            return cloneData(defaults);
        }

        if (!result.valid || !Array.isArray(result.value)) {
            console.error(
                `RentCheck: Invalid saved records for ${section}.`
            );

            // Do not overwrite the original saved data.
            return cloneData(defaults);
        }

        return cloneData(result.value);
    }


    // =====================================================
    // 11. GENERAL RECORD VALIDATION
    // =====================================================

    function validateGeneralRecords(records) {
        return (
            Array.isArray(records) &&
            (records.length === 0 || hasUniqueIds(records))
        );
    }


    function validateProperties(properties) {
        if (!Array.isArray(properties)) {
            return false;
        }

        if (!hasUniqueIds(properties) && properties.length > 0) {
            return false;
        }

        return properties.every(property =>
            property &&
            typeof property.name === "string" &&
            property.name.trim() !== "" &&
            typeof property.location === "string" &&
            Number.isInteger(property.totalUnits) &&
            Number.isInteger(property.occupiedUnits) &&
            property.totalUnits >= 0 &&
            property.occupiedUnits >= 0 &&
            property.occupiedUnits <= property.totalUnits &&
            Array.isArray(property.vacantUnits) &&
            Number.isFinite(property.annualRentRoll) &&
            property.annualRentRoll >= 0
        );
    }


    function validateTenants(tenants) {
        if (!validateGeneralRecords(tenants)) {
            return false;
        }

        return tenants.every(tenant =>
            tenant &&
            typeof tenant.name === "string" &&
            tenant.name.trim() !== "" &&
            Number.isFinite(tenant.annualRent) &&
            tenant.annualRent >= 0 &&
            ["Paid", "Pending", "Overdue"].includes(tenant.status)
        );
    }


    function validateCaretakers(caretakers) {
        if (!validateGeneralRecords(caretakers)) {
            return false;
        }

        return caretakers.every(caretaker =>
            caretaker &&
            typeof caretaker.name === "string" &&
            caretaker.name.trim() !== "" &&
            Array.isArray(caretaker.propertyIds) &&
            ["Active", "Pending", "Inactive"].includes(caretaker.status)
        );
    }


    function validatePayments(payments) {
        if (!validateGeneralRecords(payments)) {
            return false;
        }

        return payments.every(payment =>
            payment &&
            typeof payment.tenantName === "string" &&
            payment.tenantName.trim() !== "" &&
            Number.isFinite(payment.amount) &&
            payment.amount >= 0 &&
            ["Paid", "Pending", "Overdue"].includes(payment.status)
        );
    }

// =====================================================
// VALIDATE RENT OBLIGATIONS
// =====================================================

function validateRentObligations(records) {
    if (!Array.isArray(records)) {
        return false;
    }

    const validStatuses = [
        "Needs Details",
        "Pending",
        "Overdue",
        "Paid"
    ];

    const ids = records.map(record => record.id);

    // Every obligation must have a unique ID.
    if (
        ids.some(id => !id) ||
        new Set(ids).size !== ids.length
    ) {
        return false;
    }

    return records.every(record => {
        return (
            typeof record.tenantId === "string" &&
            record.tenantId.trim() !== "" &&

            typeof record.propertyId === "string" &&
            record.propertyId.trim() !== "" &&

            typeof record.rentPeriod === "string" &&
            record.rentPeriod.trim() !== "" &&

            Number.isFinite(record.amountDue) &&
            record.amountDue >= 0 &&

            Number.isFinite(record.amountPaid) &&
            record.amountPaid >= 0 &&
            record.amountPaid <= record.amountDue &&

            validStatuses.includes(record.status) &&

            (
                record.dueDate === null ||
                (
                    typeof record.dueDate === "string" &&
                    !Number.isNaN(Date.parse(record.dueDate))
                )
            )
        );
    });
}

    function validateMaintenance(tickets) {
        if (!validateGeneralRecords(tickets)) {
            return false;
        }

        return tickets.every(ticket =>
            ticket &&
            typeof ticket.title === "string" &&
            ticket.title.trim() !== "" &&
            [
                "Open",
                "In Progress",
                "Scheduled",
                "Completed",
                "Cancelled"
            ].includes(ticket.status) &&
            (
                ticket.estimatedCost === null ||
                (
                    Number.isFinite(ticket.estimatedCost) &&
                    ticket.estimatedCost >= 0
                )
            )
        );
    }


    function validateNotices(notices) {
        if (!validateGeneralRecords(notices)) {
            return false;
        }

        return notices.every(notice =>
            notice &&
            typeof notice.status === "string"
        );
    }


    const VALIDATORS = {
        properties: validateProperties,
        tenants: validateTenants,
        caretakers: validateCaretakers,
        payments: validatePayments,
        rentObligations: validateRentObligations,
        maintenance: validateMaintenance,
        notices: validateNotices
    };

    // =====================================================
    // 12. SAVE OPERATIONS
    // =====================================================

    function saveData(section, records) {
        const key = STORAGE_KEYS[section];
        const validator = VALIDATORS[section];

        if (!key || !validator) {
            console.error(
                `RentCheck: Unknown data section "${section}".`
            );

            return false;
        }

        if (!validator(records)) {
            console.error(
                `RentCheck: Invalid ${section} records.`
            );

            return false;
        }

        if (isBackendMode()) {
            liveStore[section] = cloneData(records);
            return true;
        }

        return writeStorage(key, records);
    }


    // =====================================================
    // 13. PROPERTY OPERATIONS
    // =====================================================

    function getProperties() {
        const properties = getData("properties");

        if (!validateProperties(properties)) {
            console.error(
                "RentCheck: Property records failed validation."
            );

            return cloneData(defaultProperties);
        }

        return properties;
    }


    function saveProperties(properties) {
        const saved = saveData("properties", properties);
        if (saved) window.dispatchEvent(new CustomEvent("rentcheck:properties-updated"));
        return saved;
    }


    function getPropertyById(propertyId) {
        return getRecordById("properties", propertyId);
    }


    function getPropertyByName(propertyName) {
        if (!propertyName) {
            return null;
        }

        const property = getProperties().find(item =>
            item.name.toLowerCase() ===
            propertyName.trim().toLowerCase()
        );

        return property ? cloneData(property) : null;
    }


    function getPropertiesByLocation(location) {
        if (!location) {
            return [];
        }

        return getProperties().filter(property =>
            property.location.toLowerCase().includes(
                location.trim().toLowerCase()
            )
        );
    }


    function getPropertySummary() {
        const properties = getProperties();

        const totalProperties = properties.length;

        const totalUnits = properties.reduce(
            (sum, property) => sum + property.totalUnits,
            0
        );

        const occupiedUnits = properties.reduce(
            (sum, property) => sum + property.occupiedUnits,
            0
        );

        const vacantUnits = totalUnits - occupiedUnits;

        const annualRentRoll = properties.reduce(
            (sum, property) => sum + property.annualRentRoll,
            0
        );

        return {
            totalProperties,
            totalUnits,
            occupiedUnits,
            vacantUnits,
            annualRentRoll,
            occupancyRate: totalUnits
                ? Number(
                    ((occupiedUnits / totalUnits) * 100).toFixed(2)
                )
                : 0
        };
    }


    // =====================================================
    // 14. TENANT OPERATIONS
    // =====================================================

   
    // =====================================================
    // TENANT OPERATIONS
    // =====================================================

    function normalizeTenant(tenant) {
        return {
            ...tenant,

            tenancyStartDate: tenant.tenancyStartDate || null,
            tenancyEndDate: tenant.tenancyEndDate || null,

            rentFrequency: tenant.rentFrequency || "Annual",

            annualRent: Number(tenant.annualRent) || 0,

            serviceCharge: Number(tenant.serviceCharge) || 0,
            cautionDeposit: Number(tenant.cautionDeposit) || 0
        };
    }


    function getTenants() {
        const tenants = getData("tenants");

        const validTenants = validateTenants(tenants)
            ? tenants
            : cloneData(defaultTenants);

        return validTenants.map(normalizeTenant);
    }


    function saveTenants(tenants) {
        if (!Array.isArray(tenants)) {
            return false;
        }

        const saved = saveData(
            "tenants",
            tenants.map(normalizeTenant)
        );
        if (saved) window.dispatchEvent(new CustomEvent("rentcheck:tenants-updated"));
        return saved;
    }


    function getTenantById(tenantId) {
        const tenant = getRecordById("tenants", tenantId);

        return tenant ? normalizeTenant(tenant) : null;
    }


    function getTenantByName(name) {
        if (!name) return null;

        const tenant = getTenants().find(item =>
            item.name.toLowerCase() === name.trim().toLowerCase()
        );

        return tenant ? cloneData(tenant) : null;
    }


    function getTenantsByProperty(propertyId) {
        return getTenants().filter(
            tenant => tenant.propertyId === propertyId
        );
    }


    function getAdditionalTenantReferences() {
        return cloneData(additionalTenantReferences);
    }


    // =====================================================
    // 15. CARETAKER OPERATIONS
    // =====================================================

    function getCaretakers() {
        const caretakers = getData("caretakers");

        return validateCaretakers(caretakers)
            ? caretakers
            : cloneData(defaultCaretakers);
    }


    function saveCaretakers(caretakers) {
        const saved = saveData("caretakers", caretakers);
        if (saved) window.dispatchEvent(new CustomEvent("rentcheck:caretakers-updated"));
        return saved;
    }


    function getCaretakerById(caretakerId) {
        return getRecordById("caretakers", caretakerId);
    }


    function getCaretakersByProperty(propertyId) {
        return getCaretakers().filter(caretaker =>
            caretaker.propertyIds.includes(propertyId)
        );
    }


    // =====================================================
    // 16. PAYMENT OPERATIONS
    // =====================================================

    function getPayments() {
        const payments = getData("payments");

        return validatePayments(payments)
            ? payments
            : cloneData(defaultPayments);
    }


    function savePayments(payments) {
        const saved = saveData("payments", payments);
        if (saved) window.dispatchEvent(new CustomEvent("rentcheck:payments-updated"));
        return saved;
    }


    function getPaymentById(paymentId) {
        return getRecordById("payments", paymentId);
    }


    function getPaymentByReceiptId(receiptId) {
        if (!receiptId) return null;

        const payment = getPayments().find(
            item => item.receiptId === receiptId
        );

        return payment ? cloneData(payment) : null;
    }


    function getPaymentsByTenant(tenantId) {
        return getPayments().filter(
            payment => payment.tenantId === tenantId
        );
    }


    function getPaymentsByStatus(status) {
        return getPayments().filter(
            payment => payment.status === status
        );
    }


    function getPaymentsBySource(source) {
        return getPayments().filter(
            payment => payment.source === source
        );
    }


    function summarizePayments(payments) {
    // Only genuine payment transactions count as payments received.
    const transactions = payments.filter(
        item => item.recordType !== "rent-obligation"
    );

    return {
        count: transactions.length,

        paidCount: transactions.filter(
            item => item.status === "Paid"
        ).length,

        pendingCount: transactions.filter(
            item => item.status === "Pending"
        ).length,

        overdueCount: transactions.filter(
            item => item.status === "Overdue"
        ).length,

        paidAmount: transactions
            .filter(item => item.status === "Paid")
            .reduce((sum, item) => sum + item.amount, 0),

        pendingAmount: transactions
            .filter(item => item.status === "Pending")
            .reduce((sum, item) => sum + item.amount, 0),

        overdueAmount: transactions
            .filter(item => item.status === "Overdue")
            .reduce((sum, item) => sum + item.amount, 0)
    };
}


function getPaymentSummary(source) {
    const payments = getPayments();

    const selectedPayments = source
        ? payments.filter(item => item.source === source)
        : payments;

    return {
        ...summarizePayments(selectedPayments),

        bySource: {
            paymentPage: summarizePayments(
                payments.filter(
                    item => item.source === "payment-page"
                )
            ),

            dashboard: summarizePayments(
                payments.filter(
                    item => item.source === "dashboard"
                )
            )
        },

        isFilteredBySource: Boolean(source),
        source: source || "all-sample-records"
    };
}

    // =====================================================
    // RENT OBLIGATION OPERATIONS
    // =====================================================

    
   function calculateRentObligationStatus(obligation) {
    if (
        !obligation ||
        !Number.isFinite(Number(obligation.amountDue)) ||
        !Number.isFinite(Number(obligation.amountPaid))
    ) {
        return "Needs Details";
    }

    const balance = Math.max(
        0,
        Number(obligation.amountDue) - Number(obligation.amountPaid)
    );

    if (balance === 0) {
        return "Paid";
    }

    // Preserve an explicitly supplied sample status when
    // no verified due date is available.
    if (!obligation.dueDate) {
        if (
            obligation.statusSource === "tenant-sample-record" &&
            ["Pending", "Overdue"].includes(obligation.status)
        ) {
            return obligation.status;
        }

        return "Needs Details";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(obligation.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today ? "Overdue" : "Pending";
}
    
    function getRentObligations() {
        return getData("rentObligations");
    }


  
function saveRentObligations(records) {
    if (!Array.isArray(records)) {
        return false;
    }

        const updatedRecords = records.map(obligation => {
        const balance = Math.max(
            0,
            obligation.amountDue - obligation.amountPaid
                );

                return {
                    ...obligation,
                    balance,
                    status: calculateRentObligationStatus(obligation)
                };
            });

            const saved = saveData("rentObligations", updatedRecords);
            if (saved) window.dispatchEvent(new CustomEvent("rentcheck:rent-obligations-updated"));
            return saved;
        }



function addRentObligation(obligation) {
    if (
        !obligation ||
        !obligation.id ||
        !obligation.tenantId ||
        !obligation.propertyId ||
        !obligation.rentPeriod ||
        !Number.isFinite(obligation.amountDue) ||
        obligation.amountDue < 0
    ) {
        return false;
    }

    const obligations = getRentObligations();

    // Prevent duplicate obligations for the same tenant
    // and rental period.
    const alreadyExists = obligations.some(item =>
        item.tenantId === obligation.tenantId &&
        item.rentPeriod === obligation.rentPeriod
    );

    if (alreadyExists) {
        return false;
    }

    const newObligation = {
        ...obligation,
        amountPaid: 0,
        dueDate: obligation.dueDate || null
    };

    obligations.push(newObligation);

    return saveRentObligations(obligations);
}



function applyPaymentToRentObligation(obligationId, paymentAmount) {
        if (
            !obligationId ||
            !Number.isFinite(paymentAmount) ||
            paymentAmount <= 0
        ) {
            return false;
        }

        const obligations = getRentObligations();

        const obligation = obligations.find(
            item => item.id === obligationId
        );

        if (!obligation) {
            return false;
        }

        const balance = obligation.amountDue - obligation.amountPaid;

        if (paymentAmount > balance) {
            return false;
        }

        obligation.amountPaid += paymentAmount;

        const saved = saveRentObligations(obligations);

        return saved;
    }


    function getTenantRentBalance(tenantId) {
        if (!tenantId) {
            return 0;
        }

        const obligations = getRentObligationsByTenant(tenantId);

        return obligations.reduce((total, obligation) => {
            const balance = Math.max(
                0,
                obligation.amountDue - obligation.amountPaid
            );

            return total + balance;
        }, 0);
    }




function getRentObligationSummary() {
    const obligations = getRentObligations();

    return obligations.reduce((summary, obligation) => {
        const amountDue = Number(obligation.amountDue) || 0;
        const amountPaid = Number(obligation.amountPaid) || 0;
        const balance = Math.max(0, amountDue - amountPaid);

        summary.totalDue += amountDue;
        summary.totalPaid += amountPaid;
        summary.totalOutstanding += balance;

        if (obligation.status === "Paid") {
            summary.paidCount++;
        } else if (obligation.status === "Overdue") {
            summary.overdueCount++;
        } else if (obligation.status === "Pending") {
            summary.pendingCount++;
        } else {
            summary.needsDetailsCount++;
        }

        return summary;
    }, {
        totalDue: 0,
        totalPaid: 0,
        totalOutstanding: 0,
        paidCount: 0,
        overdueCount: 0,
        pendingCount: 0,
        needsDetailsCount: 0
    });
}

    function getRentObligationById(id) {
        return getRentObligations().find(
            obligation => obligation.id === id
        ) || null;
    }


    function getRentObligationsByTenant(tenantId) {
        return getRentObligations().filter(
            obligation => obligation.tenantId === tenantId
        );
    }


    function getRentObligationsByProperty(propertyId) {
        return getRentObligations().filter(
            obligation => obligation.propertyId === propertyId
        );
    }


    function getRentObligationsByStatus(status) {
        return getRentObligations().filter(
            obligation => obligation.status === status
        );
    }



    // =====================================================
    // 17. MAINTENANCE OPERATIONS
    // =====================================================

    function getMaintenanceTickets() {
        const tickets = getData("maintenance");

        return validateMaintenance(tickets)
            ? tickets
            : cloneData(defaultMaintenanceTickets);
    }


    function saveMaintenanceTickets(tickets) {
        const saved = saveData("maintenance", tickets);
        if (saved) window.dispatchEvent(new CustomEvent("rentcheck:maintenance-updated"));
        return saved;
    }


    function getMaintenanceTicketById(ticketId) {
        return getRecordById("maintenance", ticketId);
    }


    function getMaintenanceTicketsByStatus(status) {
        return getMaintenanceTickets().filter(
            ticket => ticket.status === status
        );
    }


    function getMaintenanceTicketsByProperty(propertyId) {
        return getMaintenanceTickets().filter(
            ticket => ticket.propertyId === propertyId
        );
    }


    function summarizeMaintenance(tickets) {
        return {
            count: tickets.length,

            openCount: tickets.filter(
                item => item.status === "Open"
            ).length,

            inProgressCount: tickets.filter(
                item => item.status === "In Progress"
            ).length,

            scheduledCount: tickets.filter(
                item => item.status === "Scheduled"
            ).length,

            completedCount: tickets.filter(
                item => item.status === "Completed"
            ).length,

            cancelledCount: tickets.filter(
                item => item.status === "Cancelled"
            ).length,

            urgentCount: tickets.filter(
                item => item.priority === "Urgent"
            ).length,

            estimatedCost: tickets.reduce(
                (sum, item) =>
                    sum + (item.estimatedCost || 0),
                0
            )
        };
    }


    function getMaintenanceSummary(source) {
        const tickets = getMaintenanceTickets();

        const selectedTickets = source
            ? tickets.filter(item => item.source === source)
            : tickets;

        return {
            ...summarizeMaintenance(selectedTickets),

            bySource: {
                maintenancePage: summarizeMaintenance(
                    tickets.filter(
                        item => item.source === "maintenance-page"
                    )
                ),

                dashboard: summarizeMaintenance(
                    tickets.filter(
                        item => item.source === "dashboard"
                    )
                )
            },

            isFilteredBySource: Boolean(source),
            source: source || "all-sample-records"
        };
    }


    // =====================================================
    // 18. NOTICE OPERATIONS
    // =====================================================

    function getNotices() {
        const notices = getData("notices");

        return validateNotices(notices)
            ? notices
            : cloneData(defaultNotices);
    }


    function saveNotices(notices) {
        const saved = saveData("notices", notices);
        if (saved) window.dispatchEvent(new CustomEvent("rentcheck:notices-updated"));
        return saved;
    }


    function getNoticeById(noticeId) {
        return getRecordById("notices", noticeId);
    }


    function getNoticesByStatus(status) {
        return getNotices().filter(
            notice => notice.status === status
        );
    }


    function getNoticeSummary() {
        const notices = getNotices();

        return {
            total: notices.length,

            needsDetails: notices.filter(
                notice => notice.status === "Needs Details"
            ).length
        };
    }


    // =====================================================
    // 19. GENERAL RECORD LOOKUP
    // =====================================================

    function getRecordById(section, recordId) {
        if (!recordId) {
            return null;
        }

        const record = getData(section).find(
            item => item.id === recordId
        );

        return record ? cloneData(record) : null;
    }


    // =====================================================
    // 20. DASHBOARD SUMMARY
    // =====================================================

   function getDashboardSummary() {
    return {
        properties: getPropertySummary(),

        tenants: {
            sampleRecordCount: getTenants().length,
            additionalReferencesCount:
                additionalTenantReferences.length,
            isCompletePortfolioCount: false
        },

        caretakers: {
            sampleRecordCount: getCaretakers().length
        },

        payments: {
            paymentPage: getPaymentSummary("payment-page"),
            dashboard: getPaymentSummary("dashboard")
        },

        rentObligations: getRentObligationSummary(),

        maintenance: {
            maintenancePage:
                getMaintenanceSummary("maintenance-page"),

            dashboard:
                getMaintenanceSummary("dashboard")
        },

        notices: getNoticeSummary(),

        dataStatus: "temporary-localStorage"
    };
}


    // =====================================================
    // 21. INITIALIZE DEFAULT STORAGE
    // =====================================================

    // Only initialize a section if its storage key does
    // not exist. Existing saved records are not overwritten.

function initializeStorage() {
    if (isBackendMode()) {
        return;
    }

    // Initialize storage only when a section has no saved records.
    Object.keys(STORAGE_KEYS).forEach(section => {
        const key = STORAGE_KEYS[section];
        const result = readStorage(key);

        if (!result.found && result.valid) {
            writeStorage(key, SECTION_DEFAULTS[section]);
        }
    });

    // Remove obsolete review flags from existing records.
    function cleanRecord(record, removeNulls = false) {
        const {
            needsReview,
            reviewNote,
            ...cleaned
        } = record;

        if (!removeNulls) return cleaned;

        return Object.fromEntries(
            Object.entries(cleaned).filter(
                ([, value]) => value !== null && value !== undefined
            )
        );
    }

    // Update seeded records while preserving unrelated records.
    function mergeSeededRecords(existingRecords, defaultRecords, options = {}) {
        const {
            removeNulls = false
        } = options;

        const defaultsById = new Map(
            defaultRecords.map(record => [record.id, record])
        );

        const existingIds = new Set();

        const updatedRecords = existingRecords.map(record => {
            if (!record || !record.id) return record;

            existingIds.add(record.id);

            const defaultRecord = defaultsById.get(record.id);

            const merged = defaultRecord
                ? { ...record, ...cloneData(defaultRecord) }
                : record;

            return cleanRecord(merged, removeNulls);
        });

        // Add new default records that do not exist yet.
        defaultRecords.forEach(record => {
            if (!existingIds.has(record.id)) {
                updatedRecords.push(
                    cleanRecord(cloneData(record), removeNulls)
                );
            }
        });

        return updatedRecords;
    }

    // Update tenants already saved in the browser.
    const existingTenants = getTenants();

    const updatedTenants = mergeSeededRecords(
        existingTenants,
        defaultTenants
    );

    if (
        JSON.stringify(existingTenants) !==
        JSON.stringify(updatedTenants)
    ) {
        saveTenants(updatedTenants);
    }

    // Update payment records already saved in the browser.
    const obsoleteDashboardPaymentIds = new Set([
    "dashboard-payment-tunde-bakare",
    "dashboard-payment-zainab-musa",
    "dashboard-payment-emeka-nwachukwu",
    "dashboard-payment-funmilayo-adeyinka",
    "dashboard-payment-ibrahim-danjuma",
    "dashboard-payment-chioma-umeh"
]);

const existingPayments = getPayments().filter(payment =>
    !obsoleteDashboardPaymentIds.has(payment.id)
);

const updatedPayments = mergeSeededRecords(
    existingPayments,
    defaultPayments,
    { removeNulls: true }
);

if (
    JSON.stringify(existingPayments) !==
        JSON.stringify(updatedPayments) ||
    JSON.stringify(getPayments()) !==
        JSON.stringify(updatedPayments)
) {
    savePayments(updatedPayments);
}

// Seed or update the two sample rent obligations.
const storedObligations = getRentObligations();

const existingObligations = storedObligations.filter(
    obligation =>
        obligation.source !== "demo-only" &&
        !String(obligation.id || "").startsWith("demo-rent-")
);

const updatedObligations = mergeSeededRecords(
    existingObligations,
    defaultRentObligations
);

if (
    JSON.stringify(storedObligations) !==
    JSON.stringify(updatedObligations)
) {
    saveRentObligations(updatedObligations);
}
    // Reconcile payment property and unit details with tenant profiles.
    const tenants = getTenants();
    const payments = getPayments();

    let paymentsChanged = false;

    const reconciledPayments = payments.map(payment => {
        if (!payment.tenantId) return payment;

        const tenant = tenants.find(
            item => item.id === payment.tenantId
        );

        if (!tenant) return payment;

        const property = tenant.propertyId
            ? getPropertyById(tenant.propertyId)
            : null;

        const propertyName =
            property?.name ||
            tenant.sourcePropertyName ||
            payment.propertyName ||
            "";

        const unit =
            tenant.unit ||
            tenant.sourceUnit ||
            payment.unit ||
            "";

        const updatedPayment = {
            ...payment,
            propertyId: tenant.propertyId || payment.propertyId || "",
            propertyName,
            unit,
            estateUnit: [propertyName, unit]
                .filter(Boolean)
                .join(" • ")
        };

        if (
            updatedPayment.propertyId !== payment.propertyId ||
            updatedPayment.propertyName !== payment.propertyName ||
            updatedPayment.unit !== payment.unit
        ) {
            paymentsChanged = true;
        }

        return updatedPayment;
    });

    if (paymentsChanged) {
        savePayments(reconciledPayments);
    }
}


    // =====================================================
    // 22. BACKEND API SYNCHRONIZATION
    // =====================================================

    let activeSyncPromise = null;

    function formatPaymentChannel(channel) {
        const labels = {
            bank_transfer: "Bank Transfer",
            cash: "Cash",
            pos: "POS",
            paystack_transfer: "Paystack Transfer",
            paystack_card: "Paystack Card"
        };
        return labels[channel] || channel || "Bank Transfer";
    }

    function formatPaymentCategory(category) {
        const labels = {
            rent: "Annual Rent Renewal",
            service_charge: "Service Charge",
            caution_deposit: "Caution Deposit",
            q4_levy: "Q4 Levy"
        };
        return labels[category] || category || "Annual Rent Renewal";
    }

    function mapBackendProperty(p) {
        const units = Array.isArray(p.units) ? p.units : [];
        const totalUnits = Number(p.unit_count ?? p.total_units ?? units.length ?? 0);
        const occupiedUnits = units.length > 0
            ? units.filter(u => u.occupancy_status === "occupied").length
            : Number(p.occupied_units ?? 0);
        const vacantUnitObjects = units.filter(u => u.occupancy_status === "vacant");
        const vacantUnits = units.length > 0
            ? vacantUnitObjects.map(u => u.unit_number)
            : Array.from({ length: Math.max(0, totalUnits - occupiedUnits) }, (_, i) => `Unit ${occupiedUnits + i + 1}`);
        const location = [p.city, p.state].filter(Boolean).join(", ") || p.address || "";

        return {
            id: String(p.id),
            backendId: Number(p.id),
            name: p.name,
            location,
            address: p.address || "",
            city: p.city || "",
            state: p.state || "",
            propertyType: p.property_type || "",
            totalUnits,
            occupiedUnits: Math.min(occupiedUnits, totalUnits),
            vacantUnits,
            vacantUnitObjects,
            units,
            rentPerUnit: Number(p.rent_per_unit ?? 0),
            annualRentRoll: Number(p.annual_rent_roll ?? 0)
        };
    }

    function mapBackendTenancy(t) {
        const fullName = `${t.tenant_first_name || ""} ${t.tenant_last_name || ""}`.trim() ||
            t.tenant_email ||
            `Tenant #${t.tenant_id}`;
        const totalDue = Number(t.total_due ?? 0);
        const totalPaid = Number(t.total_paid ?? 0);
        const overdueCount = Number(t.overdue_count ?? 0);

        let status = "Pending";
        if (overdueCount > 0) status = "Overdue";
        else if (totalDue > 0 && totalPaid >= totalDue) status = "Paid";

        return {
            id: `tenancy-${t.id}`,
            tenancyId: Number(t.id),
            tenantUserId: Number(t.tenant_id),
            isInvitation: false,
            agreementRef: t.agreement_ref || null,
            name: fullName,
            email: t.tenant_email || "",
            phone: t.tenant_phone || "",
            propertyId: String(t.property_id),
            sourcePropertyName: t.property_name || "",
            unitId: Number(t.unit_id),
            unit: t.unit_number || "",
            annualRent: Number(t.rent_amount ?? 0),
            serviceCharge: Number(t.service_charge ?? 0),
            cautionDeposit: Number(t.caution_deposit ?? 0),
            rentFrequency: t.payment_frequency || "annually",
            tenancyStartDate: t.start_date ? String(t.start_date).slice(0, 10) : null,
            tenancyEndDate: t.end_date ? String(t.end_date).slice(0, 10) : null,
            ninVerified: t.tenant_kyc_status === "verified",
            kycStatus: t.tenant_kyc_status || "unverified",
            totalDue,
            totalPaid,
            nextDueDate: t.next_due_date ? String(t.next_due_date).slice(0, 10) : null,
            tenancyStatus: t.status || "active",
            status
        };
    }

    function mapBackendTenantInvitation(inv) {
        return {
            id: `invite-${inv.id}`,
            invitationId: Number(inv.id),
            isInvitation: true,
            inviteCode: inv.invite_code,
            name: `${inv.full_name || "Invited Tenant"} (${inv.invite_code})`,
            rawName: inv.full_name || "Invited Tenant",
            email: inv.email || "",
            phone: inv.phone || "",
            propertyId: String(inv.property_id),
            sourcePropertyName: inv.property_name || "",
            unitId: Number(inv.unit_id),
            unit: inv.unit_number || "",
            annualRent: Number(inv.agreed_rent ?? 0),
            serviceCharge: Number(inv.service_charge ?? 0),
            cautionDeposit: Number(inv.caution_deposit ?? 0),
            rentFrequency: inv.payment_frequency || "annually",
            tenancyStartDate: inv.start_date ? String(inv.start_date).slice(0, 10) : null,
            tenancyEndDate: inv.end_date ? String(inv.end_date).slice(0, 10) : null,
            ninVerified: false,
            status: "Pending"
        };
    }

    function mapBackendCaretaker(c) {
        const rawStatus = String(c.status || "pending").toLowerCase();
        const status = rawStatus === "active" ? "Active" : rawStatus === "revoked" ? "Inactive" : "Pending";
        return {
            id: String(c.caretakerId),
            caretakerId: Number(c.caretakerId),
            isPendingInvitation: false,
            name: c.fullName || c.email || "Caretaker",
            email: c.email || "",
            phone: c.phone || "",
            propertyIds: (c.assignedPropertyIds || []).map(String),
            status,
            rawStatus,
            role: "Caretaker",
            permissions: {
                maintenance: Boolean(c.canManageMaintenance),
                cashPayments: Boolean(c.canRecordCashPayments)
            }
        };
    }

    function mapBackendCaretakerInvite(inv) {
        return {
            id: `invite-${inv.id}`,
            invitationId: Number(inv.id),
            isPendingInvitation: true,
            inviteUrl: inv.invite_url || "",
            token: inv.token || "",
            name: inv.email || inv.phone || "Invited Caretaker",
            email: inv.email || "",
            phone: inv.phone || "",
            propertyIds: [String(inv.propertyId)],
            status: "Pending",
            rawStatus: "pending",
            role: "Caretaker",
            permissions: {
                maintenance: Boolean(inv.canManageMaintenance),
                cashPayments: Boolean(inv.canRecordCashPayments)
            }
        };
    }

    function mapBackendPayment(pay) {
        const rawStatus = String(pay.status || "PENDING_VERIFICATION").toUpperCase();
        const status = rawStatus === "VERIFIED" ? "Paid" : rawStatus === "REJECTED" ? "Overdue" : "Pending";
        const dateStr = pay.payment_date ? String(pay.payment_date).slice(0, 10) : "";

        return {
            id: String(pay.id),
            backendId: Number(pay.id),
            receiptId: pay.receipt_number || pay.receipt_ref || null,
            receiptDbId: pay.receipt_id || null,
            transactionRef: pay.transaction_ref || null,
            tenancyId: Number(pay.tenancy_id),
            tenantId: `tenancy-${pay.tenancy_id}`,
            tenantUserId: Number(pay.tenant_id),
            tenantName: pay.tenant_name || "Tenant",
            propertyId: String(pay.property_id),
            propertyName: pay.property_name || "",
            unit: pay.unit_number || "",
            estateUnit: [pay.property_name, pay.unit_number].filter(Boolean).join(" • "),
            amount: Number(pay.amount || 0),
            date: dateStr,
            paymentDate: dateStr,
            method: formatPaymentChannel(pay.channel),
            paymentMethod: formatPaymentChannel(pay.channel),
            rawChannel: pay.channel,
            period: formatPaymentCategory(pay.category),
            paymentPeriod: formatPaymentCategory(pay.category),
            rawCategory: pay.category,
            status,
            rawStatus,
            rejectionReason: pay.rejection_reason || null,
            source: "payment-page",
            needsReview: rawStatus === "REJECTED"
        };
    }

    function mapBackendTicket(mt) {
        const rawStatus = String(mt.status || "open").toLowerCase();
        let status = "Open";
        if (rawStatus === "resolved") status = "Completed";
        else if (rawStatus === "in_progress" && mt.expectedResolutionDate) status = "Scheduled";
        else if (rawStatus === "in_progress" || rawStatus === "acknowledged") status = "In Progress";

        const priority = mt.urgency === "high" ? "Urgent" : mt.urgency === "medium" ? "Medium" : "Low";
        const artisan = mt.externalArtisanName || mt.assigneeName || "Pending Artisan";

        return {
            id: String(mt.id),
            backendId: Number(mt.id),
            title: mt.title,
            description: mt.description || "",
            category: mt.category || "other",
            reportedBy: mt.reporterName || `User #${mt.reportedBy}`,
            propertyId: String(mt.propertyId),
            propertyName: mt.propertyName || "",
            unitId: Number(mt.unitId),
            unit: mt.unitNumber || "",
            tenancyId: Number(mt.tenancyId),
            estimatedCost: mt.quoteAmount !== null && mt.quoteAmount !== undefined ? Number(mt.quoteAmount) : null,
            artisan,
            assignedTo: mt.assignedTo || null,
            externalArtisanName: mt.externalArtisanName || null,
            externalArtisanPhone: mt.externalArtisanPhone || null,
            specialty: null,
            status,
            rawStatus,
            priority,
            rawUrgency: mt.urgency || "medium",
            dateReported: mt.createdAt ? String(mt.createdAt).slice(0, 10) : "",
            scheduledDate: mt.expectedResolutionDate ? String(mt.expectedResolutionDate).slice(0, 10) : null,
            source: "maintenance-page",
            needsReview: false
        };
    }

    function mapBackendNotice(n) {
        const catLabels = {
            rent: "Renewal / Rent Notice",
            maintenance: "Maintenance Update",
            safety: "Safety Notice",
            event: "Estate Event",
            general: "Estate Announcement",
            other: "Notice"
        };
        const sentDate = n.createdAt
            ? new Date(n.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
            : "Delivered";
        return {
            id: String(n.id),
            backendId: Number(n.id),
            title: n.title,
            subject: n.title,
            content: n.message,
            secondaryLineLabel: "Sent",
            secondaryLineText: `${sentDate} • ${n.propertyName || "Property"}`,
            recipientType: n.targetType,
            recipientName: n.targetType === "specific_tenants"
                ? "Targeted Tenant(s)"
                : n.targetType === "specific_units"
                    ? "Targeted Unit(s)"
                    : `All tenants (${n.propertyName || "Estate"})`,
            recipientDetail: "",
            propertyId: String(n.propertyId),
            propertyName: n.propertyName || "",
            noticeType: catLabels[n.category] || "Estate Announcement",
            rawCategory: n.category,
            status: n.requiresAcknowledgement
                ? `ACKS: ${Number(n.acknowledgementCount || 0)}`
                : "SENT",
            actionLabel: n.paymentLinkUrl ? "Send Payment Link" : "Resend Email",
            actionIcon: n.paymentLinkUrl ? "ph-link" : "ph-paper-plane-tilt",
            actionType: n.paymentLinkUrl ? "payment-link" : "resend",
            source: "notice-page",
            needsReview: false
        };
    }

    async function syncFromBackend({ force = false } = {}) {
        const api = window.RentCheckAPI;
        if (!api || !api.getToken()) return null;
        if (activeSyncPromise && !force) return activeSyncPromise;

        activeSyncPromise = (async () => {
            const authData = await api.requireAuth();
            if (!authData) return null;

            const role = (authData.user?.role || "").toLowerCase();
            const isLandlord = role === "landlord" || role === "admin";

            const calls = [
                api.request("/properties"),
                api.request("/tenancies"),
                isLandlord ? api.request("/tenancies/invitations?status=pending") : Promise.resolve({ data: { invitations: [] } }),
                isLandlord ? api.request("/caretakers") : Promise.resolve({ data: { caretakers: [], pendingInvitations: [] } }),
                api.request("/payments"),
                api.request("/maintenance"),
                api.request("/notices"),
                api.request("/notifications?limit=20"),
                api.request("/dashboard/summary"),
                isLandlord ? api.request("/dashboard/analytics") : Promise.resolve({ data: null })
            ];

            const results = await Promise.allSettled(calls);
            const val = (idx) => (results[idx]?.status === "fulfilled" ? results[idx].value : null);

            const propRes = val(0);
            const tenancyRes = val(1);
            const tenantInvRes = val(2);
            const caretakerRes = val(3);
            const paymentRes = val(4);
            const maintRes = val(5);
            const noticeRes = val(6);
            const notifRes = val(7);
            const summaryRes = val(8);
            const analyticsRes = val(9);

            const properties = (propRes?.data?.properties || []).map(mapBackendProperty);
            const tenancies = (tenancyRes?.data?.tenancies || []).map(mapBackendTenancy);
            const pendingTenantInvites = (tenantInvRes?.data?.invitations || []).map(mapBackendTenantInvitation);
            const caretakers = [
                ...(caretakerRes?.data?.caretakers || []).map(mapBackendCaretaker),
                ...(caretakerRes?.data?.pendingInvitations || []).map(mapBackendCaretakerInvite)
            ];
            const payments = (paymentRes?.data?.payments || []).map(mapBackendPayment);
            const maintenance = (Array.isArray(maintRes?.data) ? maintRes.data : []).map(mapBackendTicket);
            const notices = (Array.isArray(noticeRes?.data) ? noticeRes.data : []).map(mapBackendNotice);

            const obligations = tenancies.map(t => ({
                id: `tenancy-ob-${t.tenancyId}`,
                tenancyId: t.tenancyId,
                tenantId: t.id,
                tenantName: t.name,
                propertyId: t.propertyId,
                propertyName: t.sourcePropertyName,
                unit: t.unit,
                rentPeriod: t.nextDueDate ? t.nextDueDate.slice(0, 7) : (t.tenancyStartDate ? t.tenancyStartDate.slice(0, 7) : ""),
                amountDue: t.totalDue > 0 ? t.totalDue : t.annualRent,
                amountPaid: t.totalPaid,
                balance: Math.max(0, (t.totalDue > 0 ? t.totalDue : t.annualRent) - t.totalPaid),
                dueDate: t.nextDueDate,
                status: t.status
            }));

            liveStore.properties = properties;
            liveStore.tenants = [...tenancies, ...pendingTenantInvites];
            liveStore.caretakers = caretakers;
            liveStore.payments = payments;
            liveStore.rentObligations = obligations;
            liveStore.maintenance = maintenance;
            liveStore.notices = notices;
            liveStore.notifications = notifRes?.data || [];
            liveStore.unreadNotifications = notifRes?.meta?.unread ?? 0;
            liveStore.dashboardSummary = summaryRes?.data || null;
            liveStore.dashboardAnalytics = analyticsRes?.data || null;
            liveStore.synced = true;
            liveStore.lastSyncedAt = new Date().toISOString();

            window.dispatchEvent(new CustomEvent("rentcheck:properties-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:tenants-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:caretakers-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:payments-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:rent-obligations-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:maintenance-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:notices-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:notifications-updated"));
            window.dispatchEvent(new CustomEvent("rentcheck:data-updated"));

            return liveStore;
        })().catch(err => {
            console.error("RentCheck backend sync failed:", err);
            return null;
        }).finally(() => {
            activeSyncPromise = null;
        });

        return activeSyncPromise;
    }

    function getDashboardApiSummary() {
        return liveStore.dashboardSummary;
    }

    function getDashboardApiAnalytics() {
        return liveStore.dashboardAnalytics;
    }

    function getLiveNotifications() {
        return cloneData(liveStore.notifications || []);
    }

    function getUnreadNotificationsCount() {
        return Number(liveStore.unreadNotifications || 0);
    }

    // =====================================================
    // 23. PUBLIC API
    // =====================================================

    window.RentCheckData = {

        // Backend sync
        isBackendMode,
        syncFromBackend,
        getDashboardApiSummary,
        getDashboardApiAnalytics,
        getLiveNotifications,
        getUnreadNotificationsCount,

        // Storage information
        storageKeys: cloneData(STORAGE_KEYS),

        // General operations
        getData,
        saveData,
        getRecordById,

        // Properties
        getProperties,
        saveProperties,
        getPropertyById,
        getPropertyByName,
        getPropertiesByLocation,
        getPropertySummary,

        // Tenants
        getTenants,
        saveTenants,
        getTenantById,
        getTenantByName,
        getTenantsByProperty,
        getAdditionalTenantReferences,

        // Caretakers
        getCaretakers,
        saveCaretakers,
        getCaretakerById,
        getCaretakersByProperty,

        // Payments
        getPayments,
        savePayments,
        getPaymentById,
        getPaymentByReceiptId,
        getPaymentsByTenant,
        getPaymentsByStatus,
        getPaymentsBySource,
        getPaymentSummary,
        
       // Rent Obligations
        calculateRentObligationStatus,
        getRentObligations,
        saveRentObligations,
        addRentObligation,
        applyPaymentToRentObligation,
        getTenantRentBalance,
        getRentObligationSummary,
        getRentObligationById,
        getRentObligationsByTenant,
        getRentObligationsByProperty,
        getRentObligationsByStatus,

        // Maintenance
        getMaintenanceTickets,
        saveMaintenanceTickets,
        getMaintenanceTicketById,
        getMaintenanceTicketsByStatus,
        getMaintenanceTicketsByProperty,
        getMaintenanceSummary,

        // Notices
        getNotices,
        saveNotices,
        getNoticeById,
        getNoticesByStatus,
        getNoticeSummary,


        // Dashboard
        getDashboardSummary
    };


    // =====================================================
    // 24. STARTUP
    // =====================================================

    initializeStorage();
    if (isBackendMode()) {
        syncFromBackend();
    }

})();
