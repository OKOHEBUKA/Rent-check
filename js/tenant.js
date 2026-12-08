
/*
=========================================================
 RENTCHECK — TENANT PAGE
=========================================================

- Reads tenant records from RentCheckData.
- Displays existing tenant records in the directory.
- Loads available vacant units from the Properties data.
- Calculates the 10% caution deposit.
- Onboards new tenants.
- Updates property occupancy when a tenant is added.
- Supports tenant search.

TEMPORARY FRONTEND IMPLEMENTATION:
Data is saved through localStorage using data.js.
Backend integration will replace this later.
=========================================================
*/

(function () {
    "use strict";

    // =====================================================
    // 1. GET SHARED DATA AND PAGE ELEMENTS
    // =====================================================

    const rentCheck = window.RentCheckData;

    if (!rentCheck) {
        console.error("RentCheck: Shared data layer was not found.");
        return;
    }

    const tenantTable = document.querySelector("table");
    const tenantForm = document.getElementById("tenantOnboardForm");

    const tenantNameInput = document.getElementById("tenantLegalName");
    const tenantRentInput = document.getElementById("tenantRent");
    const tenantUnitSelect = document.getElementById("tenantUnit");
    const tenantPhoneInput = document.getElementById("tenantPhone");
    const tenantDepositInput = document.getElementById("tenantDeposit");
    const tenancyStartDateInput = document.getElementById("tenancyStartDate");
    const tenancyEndDateInput = document.getElementById("tenancyEndDate");
    const tenantServiceChargeInput = document.getElementById("tenantServiceCharge");

    const tenantPopup = document.getElementById("tenantPop");
    const tenantSearch = document.querySelector(".search input");

    if (!tenantTable || !tenantForm) {
        console.error(
            "RentCheck: Tenant table or onboarding form was not found."
        );
        return;
    }

    const tableBody = tenantTable.querySelector("tbody");

    if (!tableBody) {
        console.error("RentCheck: Tenant table body was not found.");
        return;
    }

    // Keep an original row as the design template.
    // This preserves the existing table styling when new rows are created.
    const tenantRowTemplate = tableBody.querySelector("tr")?.cloneNode(true);

    if (!tenantRowTemplate) {
        console.error("RentCheck: No existing tenant table row was found.");
        return;
    }

    // =====================================================
    // 2. HELPER FUNCTIONS
    // =====================================================

    function formatCurrency(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
        }).format(amount || 0);
    }

    function generateTenantId() {
        return (
            "tenant-" +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2, 7)
        );
    }

    function getPropertyName(propertyId) {
        const property = rentCheck.getPropertyById(propertyId);

        return property
            ? property.name
            : "Property pending review";
    }

    // =====================================================
    // 3. LOAD AVAILABLE VACANT UNITS
    // =====================================================

    function loadVacantUnits() {
        if (!tenantUnitSelect) return;

        const properties = rentCheck.getProperties();

        // Clear old options and restore the placeholder.
        tenantUnitSelect.innerHTML = `
            <option value="">Select a vacant unit</option>
        `;

        properties.forEach(property => {
            const unitObjs = Array.isArray(property.vacantUnitObjects) && property.vacantUnitObjects.length
                ? property.vacantUnitObjects
                : (Array.isArray(property.vacantUnits)
                    ? property.vacantUnits.map(name => ({ id: "", unit_number: name }))
                    : []);

            unitObjs.forEach(unit => {
                const option = document.createElement("option");

                option.value = `${property.id}::${unit.id || ""}::${unit.unit_number}`;
                option.textContent = `${property.name} - ${unit.unit_number}`;

                tenantUnitSelect.appendChild(option);
            });
        });

        if (tenantUnitSelect.options.length === 1) {
            tenantUnitSelect.innerHTML = `
                <option value="">No vacant units available</option>
            `;
        }
    }

    // =====================================================
    // 4. TENANT SEARCH FILTER
    // =====================================================

    function filterTenants() {
        if (!tenantSearch) return;

        const searchTerm = tenantSearch.value.trim().toLowerCase();

        const rows = tableBody.querySelectorAll("tr");

        rows.forEach(row => {
            const rowText = row.textContent.toLowerCase();

            row.style.display = rowText.includes(searchTerm) ? "" : "none";
        });
    }

    // =====================================================
    // 5. DISPLAY TENANT RECORDS
    // =====================================================

    function renderTenants() {
        const tenants = rentCheck.getTenants();

        // Clear the current rows.
        tableBody.innerHTML = "";

        if (tenants.length === 0) {
            const emptyRow = document.createElement("tr");
            emptyRow.innerHTML = `<td colspan="5" class="px-4 py-8 text-center text-sm text-gray-500">No tenants onboarded yet. Click <strong>Add Tenant</strong> to onboard your first tenant.</td>`;
            tableBody.appendChild(emptyRow);
            return;
        }

        // The order in RentCheckData is preserved.
        // Newly added records are stored at the end of this array.
        tenants.forEach(tenant => {
            const row = tenantRowTemplate.cloneNode(true);

            // Get the existing value spans in each table cell.
            const tenantName = row.cells[0].children[1];
            const propertyCell = row.cells[1].children[1];
            const annualRent = row.cells[2].children[1];
            const ninCell = row.cells[3].children[1];
            const statusCell = row.cells[4].children[1];

            // 1. Tenant name
            tenantName.textContent = tenant.name;

            // 2. Property and unit
            const propertyName = tenant.propertyId
                ? getPropertyName(tenant.propertyId)
                : tenant.sourcePropertyName || "Property pending review";

            const unit = tenant.unit || tenant.sourceUnit || "";

            propertyCell.textContent = unit
                ? `${propertyName} • ${unit}`
                : propertyName;

            // 3. Annual rent
            annualRent.textContent = formatCurrency(tenant.annualRent);

            // 4. NIN verification
            if (tenant.ninVerified) {
                ninCell.innerHTML =
                    'NIN Verified <i class="fa-solid fa-circle-check verified-icon"></i>';

                ninCell.classList.add("text-[#159447]");
            } else {
                ninCell.textContent = "Not Verified";

                ninCell.classList.remove("text-[#159447]");
            }

            // 5. Payment status
            const rawStatus = String(tenant.status || "Pending").toLowerCase();

            const status = ["paid", "pending", "overdue"].includes(rawStatus)
                ? rawStatus
                : "pending";

            statusCell.textContent =
                status.charAt(0).toUpperCase() + status.slice(1);

            // Remove previous status classes and badge colours.
            statusCell.classList.remove(
                "status-paid",
                "status-pending",
                "status-overdue",
                "bg-[#c9f7df]",
                "text-[#087b3b]",
                "bg-[#fff0c2]",
                "text-[#a66a00]",
                "bg-[#fbe1e3]",
                "text-[#b42332]"
            );

            // Apply the same badge colours used by the existing table.
            const statusStyles = {
                paid: {
                    className: "status-paid",
                    background: "bg-[#c9f7df]",
                    color: "text-[#087b3b]"
                },

                pending: {
                    className: "status-pending",
                    background: "bg-[#fff0c2]",
                    color: "text-[#a66a00]"
                },

                overdue: {
                    className: "status-overdue",
                    background: "bg-[#fbe1e3]",
                    color: "text-[#b42332]"
                }
            };

            const style = statusStyles[status];

            statusCell.classList.add(
                style.className,
                style.background,
                style.color
            );

            // Append each row in the same order as the data.
            // This makes the newest tenant appear at the bottom.
            tableBody.appendChild(row);
        });

        // Reapply the search after refreshing the table.
        filterTenants();
    }

    // =====================================================
    // 6. CAUTION DEPOSIT CALCULATION
    // =====================================================

    function calculateCautionDeposit() {
        if (!tenantRentInput || !tenantDepositInput) return;

        const annualRent = Number(tenantRentInput.value);

        if (!Number.isFinite(annualRent) || annualRent <= 0) {
            tenantDepositInput.value = "";
            return;
        }

        // Caution deposit is 10% of annual rent.
        const cautionDeposit = annualRent * 0.10;

        tenantDepositInput.value = formatCurrency(cautionDeposit);
    }

    if (tenantRentInput) {
        tenantRentInput.addEventListener(
            "input",
            calculateCautionDeposit
        );
    }

    // =====================================================
    // 7. ONBOARD NEW TENANT
    // =====================================================

    
tenantForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Confirm required form elements exist.
    if (
        !tenantNameInput ||
        !tenantRentInput ||
        !tenantUnitSelect ||
        !tenantPhoneInput ||
        !tenancyStartDateInput ||
        !tenancyEndDateInput ||
        !tenantServiceChargeInput
    ) {
        alert("One or more tenant form fields are missing.");
        return;
    }

    // Collect form values.
    const tenantName = tenantNameInput.value.trim();
    const annualRent = Number(tenantRentInput.value);
    const selectedUnit = tenantUnitSelect.value;
    const phone = tenantPhoneInput.value.trim();

    const tenancyStartDate = tenancyStartDateInput.value;
    const tenancyEndDate = tenancyEndDateInput.value;

    const serviceCharge = Number(
        tenantServiceChargeInput.value || 0
    );

    // Validate required information.
    if (
        !tenantName ||
        !selectedUnit ||
        !phone ||
        !tenancyStartDate ||
        !tenancyEndDate
    ) {
        alert("Please complete all required fields.");
        return;
    }

    if (!Number.isFinite(annualRent) || annualRent <= 0) {
        alert("Please enter a valid annual rent.");
        return;
    }

    if (!Number.isFinite(serviceCharge) || serviceCharge < 0) {
        alert("Please enter a valid service charge.");
        return;
    }

    if (tenancyEndDate <= tenancyStartDate) {
        alert("Tenancy end date must be after the start date.");
        return;
    }

    const cautionDeposit = annualRent * 0.10;
    const unitParts = selectedUnit.split("::");

    if (unitParts.length < 2) {
        alert("Please select a valid vacant unit.");
        return;
    }

    const propertyId = unitParts[0];
    const unitId = unitParts.length >= 3 ? unitParts[1] : "";
    const unitName = unitParts.length >= 3 ? unitParts[2] : unitParts[1];

    const submitBtn = tenantForm.querySelector('button[type="submit"]');
    const origLabel = submitBtn?.textContent;
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Onboarding...";
    }

    try {
        if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
            if (!unitId) {
                throw new Error("This property has no unit records in the database yet.");
            }

            const res = await window.RentCheckAPI.request("/tenancies/onboard", {
                method: "POST",
                body: JSON.stringify({
                    propertyId: Number(propertyId),
                    unitId: Number(unitId),
                    fullName: tenantName,
                    phone,
                    agreedRent: annualRent,
                    serviceCharge,
                    cautionDeposit,
                    startDate: tenancyStartDate,
                    endDate: tenancyEndDate,
                    paymentFrequency: "annually",
                }),
            });

            await rentCheck.syncFromBackend({ force: true });
            renderTenants();
            loadVacantUnits();
            tenantForm.reset();
            if (tenantDepositInput) tenantDepositInput.value = "";
            if (tenantPopup && typeof tenantPopup.hidePopover === "function") {
                tenantPopup.hidePopover();
            }

            const inviteCode = res.data?.inviteCode;
            const msg = inviteCode
                ? `${tenantName} invited! Tenant invite code: ${inviteCode}`
                : `${tenantName} has been onboarded and tenancy activated.`;
            window.RentCheckUI?.showToast(msg);
            if (inviteCode) alert(msg);
            return;
        }

        const properties = rentCheck.getProperties();
        const tenants = rentCheck.getTenants();
        const property = properties.find(item => item.id === propertyId);

        if (!property) {
            alert("The selected property could not be found.");
            return;
        }

        if (!Array.isArray(property.vacantUnits) || !property.vacantUnits.includes(unitName)) {
            alert("This unit is no longer available. Please select another.");
            loadVacantUnits();
            return;
        }

        const tenantId = generateTenantId();
        const newTenant = {
            id: tenantId,
            name: tenantName,
            propertyId,
            unit: unitName,
            annualRent,
            rentFrequency: "Annual",
            tenancyStartDate,
            tenancyEndDate,
            serviceCharge,
            cautionDeposit,
            phone,
            ninVerified: false,
            status: "Pending",
            sourcePropertyName: property.name,
            sourceUnit: unitName,
            source: "tenant-page",
            needsReview: false
        };

        const updatedProperties = properties.map(item => {
            if (item.id !== propertyId) return item;
            return {
                ...item,
                occupiedUnits: item.occupiedUnits + 1,
                vacantUnits: item.vacantUnits.filter(unit => unit !== unitName),
                annualRentRoll: item.annualRentRoll + annualRent
            };
        });

        rentCheck.saveProperties(updatedProperties);
        rentCheck.saveTenants([...tenants, newTenant]);
        renderTenants();
        loadVacantUnits();
        tenantForm.reset();
        if (tenantDepositInput) tenantDepositInput.value = "";
        if (tenantPopup && typeof tenantPopup.hidePopover === "function") {
            tenantPopup.hidePopover();
        }
        alert(`${tenantName} has been successfully onboarded.`);
    } catch (error) {
        alert(error.message || "Could not onboard tenant.");
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel || "Onboard";
        }
    }
});

    // =====================================================
    // 8. TENANT SEARCH EVENT
    // =====================================================

    if (tenantSearch) {
        tenantSearch.addEventListener("input", filterTenants);
    }

    // =====================================================
    // 9. INITIAL PAGE LOAD
    // =====================================================

    renderTenants();
    loadVacantUnits();

    window.addEventListener("rentcheck:tenants-updated", renderTenants);
    window.addEventListener("rentcheck:properties-updated", loadVacantUnits);

})();
