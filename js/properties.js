
/*
=========================================================
 RENTCHECK — PROPERTIES PAGE
=========================================================

- Connects the Properties page to RentCheckData.
- Adds new property records.
- Displays newly saved properties.
- Generates vacant unit names automatically.
- Connects caretaker assignments.
- Handles property search and tenant onboarding.

TEMPORARY FRONTEND IMPLEMENTATION:
Data is saved through the localStorage data layer.
This will connect to the backend when it is provided.
=========================================================
*/

(function () {
    "use strict";

    // =====================================================
    // 1. GET SHARED DATA AND PAGE ELEMENTS
    // =====================================================

    const rentCheck = window.RentCheckData;

    if (!rentCheck) {
        console.error("RentCheck: Shared data layer not found.");
        return;
    }

    const propertyContainer = document.querySelector("#properties");
    const addPropertyForm = document.querySelector("#addPropertyForm");
    const addPropertyPop = document.querySelector("#addPropertyPop");
    const propertySearch = document.querySelector("#propertySearch");

    if (!propertyContainer) {
        console.error("RentCheck: Properties container not found.");
        return;
    }


    // =====================================================
    // 2. HELPER FUNCTIONS
    // =====================================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }


    function formatCurrency(amount) {
        return `₦${Number(amount).toLocaleString("en-NG")}`;
    }


    function createPropertyId(name, properties) {
        const baseId = name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        let propertyId = baseId;
        let counter = 2;

        while (properties.some(property => property.id === propertyId)) {
            propertyId = `${baseId}-${counter}`;
            counter++;
        }

        return propertyId;
    }


    function generateVacantUnits(totalUnits, occupiedUnits) {
        const vacantCount = totalUnits - occupiedUnits;
        const vacantUnits = [];

        for (let index = 0; index < vacantCount; index++) {
            vacantUnits.push(`Unit ${occupiedUnits + index + 1}`);
        }

        return vacantUnits;
    }


    // =====================================================
    // 3. CREATE PROPERTY CARD
    // =====================================================

    function createPropertyCard(property) {
        const totalUnits = property.totalUnits;
        const occupiedUnits = property.occupiedUnits;
        const vacantUnits = property.vacantUnits || [];

        const isFullyLeased = vacantUnits.length === 0;

        const card = document.createElement("article");

        card.className =
            "grid h-60 min-w-0 grid-rows-4 content-between overflow-hidden rounded-xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md";

        card.dataset.property = property.id;

        let footerHTML;

        if (isFullyLeased) {
            footerHTML = `
                <div class="mx-auto mt-auto flex h-9 w-fit max-w-full items-center justify-center gap-1 whitespace-nowrap rounded-md bg-green-100 px-2.5 text-center text-sm leading-tight text-emerald-950">
                    <strong class="font-bold">100% Fully Leased •</strong>
                    <span class="font-semibold">No Vacant Units</span>
                </div>
            `;
        } else {
            footerHTML = `
                <div class="flex h-14 w-full items-center justify-between gap-2 rounded-lg bg-orange-100 px-3 py-2">
                    <div class="flex min-w-0 flex-col justify-center gap-1">
                        <span class="wrap-break-words text-xs font-semibold leading-tight text-orange-900">
                            Vacant: ${escapeHTML(vacantUnits.join(", "))}
                        </span>

                        <span class="text-xs text-orange-600">
                            Ready for move-in
                        </span>
                    </div>

                    <button
                        type="button"
                        class="onboard-btn h-7 shrink-0 cursor-pointer rounded-md bg-emerald-950 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                        data-onboard-property="${escapeHTML(property.id)}">
                        Onboard
                    </button>
                </div>
            `;
        }

        card.innerHTML = `
            <div class="flex w-full min-w-0 items-start justify-between gap-2.5">
                <div class="min-w-0 flex-1">
                    <span class="mb-2 inline-block rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium leading-tight text-green-800">
                        ${escapeHTML(property.location)}
                    </span>

                    <h2 class="wrap-break-words text-xl font-medium leading-tight text-slate-900">
                        ${escapeHTML(property.name)}
                    </h2>
                </div>

                <div class="shrink-0 whitespace-nowrap pt-1 text-xs text-slate-900">
                    <span class="font-bold">${occupiedUnits}/${totalUnits}</span>
                    <span class="font-medium">Units Occupied</span>
                </div>
            </div>

            <div class="flex w-full min-w-0 items-center gap-1 whitespace-nowrap">
                <span class="text-xs text-slate-700">Annual Rent Roll</span>
                <strong class="text-xs font-bold text-slate-900">
                    ${formatCurrency(property.annualRentRoll)}
                </strong>
            </div>

            <div class="h-0.5 w-full bg-gray-200"></div>

            ${footerHTML}
        `;

        return card;
    }


    // =====================================================
    // 4. DISPLAY SAVED PROPERTIES
    // =====================================================

    function loadSiteCaretakers() {
        const caretakerSelect = document.querySelector("#siteCaretaker");
        if (!caretakerSelect) return;

        const caretakers = rentCheck.getCaretakers().filter(c => !c.isPendingInvitation && c.caretakerId);
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "None";

        const opts = caretakers.map(c => {
            const opt = document.createElement("option");
            opt.value = String(c.caretakerId);
            opt.textContent = `${c.name} (${String(c.status || "Active").toUpperCase()})`;
            return opt;
        });

        caretakerSelect.replaceChildren(placeholder, ...opts);
    }

    function displaySavedProperties() {
        const properties = rentCheck.getProperties();
        const grid = propertyContainer.querySelector(".grid") || propertyContainer;

        if (rentCheck.isBackendMode?.()) {
            grid.innerHTML = "";
        }

        const headerMeta = propertyContainer.querySelector("p.text-xs");
        if (headerMeta && rentCheck.isBackendMode?.()) {
            const totalUnits = properties.reduce((sum, p) => sum + Number(p.totalUnits || 0), 0);
            headerMeta.innerHTML = `${properties.length} Estates <span class="mx-1 text-emerald-600">•</span> ${totalUnits} Total Units`;
        }

        if (properties.length === 0 && rentCheck.isBackendMode?.()) {
            grid.innerHTML = `
                <div class="col-span-full rounded-xl border border-dashed border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
                    No properties in your portfolio yet. Click <strong>Add New Property</strong> to create your first estate.
                </div>
            `;
            return;
        }

        properties.forEach(property => {
            const existingCard = grid.querySelector(
                `[data-property="${CSS.escape(property.id)}"]`
            );

            if (!existingCard) {
                grid.appendChild(createPropertyCard(property));
            }
        });
    }


    // =====================================================
    // 5. ADD VACANT UNITS TO TENANT UNIT DROPDOWN
    // =====================================================

    function addVacantUnitsToTenantDropdown(property) {
        const tenantUnitSelect = document.querySelector("#tenantUnit");

        if (!tenantUnitSelect) {
            return;
        }

        const unitItems = Array.isArray(property.vacantUnitObjects) && property.vacantUnitObjects.length
            ? property.vacantUnitObjects.map(u => ({ id: u.id, name: u.unit_number }))
            : (property.vacantUnits || []).map(name => ({ id: "", name }));

        unitItems.forEach(unit => {
            const matchingOption = Array.from(
                tenantUnitSelect.options
            ).find(option => {
                const optionText = option.textContent.toLowerCase();

                return (
                    optionText.includes(property.name.toLowerCase()) &&
                    optionText.includes(unit.name.toLowerCase())
                );
            });

            if (!matchingOption) {
                const option = document.createElement("option");

                option.value = `${property.id}::${unit.id}::${unit.name}`;
                option.textContent = `${property.name} - ${unit.name}`;

                tenantUnitSelect.appendChild(option);
            }
        });
    }


    // =====================================================
    // 6. ADD NEW PROPERTY
    // =====================================================

    if (addPropertyForm) {
        addPropertyForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const propertyName = document.querySelector("#propertyName")?.value.trim();
            const propertyLocation = document.querySelector("#propertyLocation")?.value.trim();
            const propertyType = document.querySelector("#propertyType")?.value;
            const totalUnits = Number(document.querySelector("#totalUnits")?.value);
            const occupiedUnits = Number(document.querySelector("#occupiedUnits")?.value);
            const annualRentPerUnit = Number(document.querySelector("#rentPerUnit")?.value);
            const caretakerValue = document.querySelector("#siteCaretaker")?.value;

            if (
                !propertyName ||
                !propertyLocation ||
                !Number.isInteger(totalUnits) ||
                !Number.isInteger(occupiedUnits) ||
                totalUnits < 1 ||
                occupiedUnits < 0 ||
                occupiedUnits > totalUnits ||
                !Number.isFinite(annualRentPerUnit) ||
                annualRentPerUnit <= 0
            ) {
                alert("Please enter valid property information.");
                return;
            }

            const submitBtn = document.querySelector("#savePropertyBtn");
            const originalLabel = submitBtn?.textContent;
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Saving...";
            }

            try {
                if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                    await window.RentCheckAPI.request("/properties", {
                        method: "POST",
                        body: JSON.stringify({
                            name: propertyName,
                            location: propertyLocation,
                            propertyType,
                            totalUnits,
                            occupiedUnits,
                            rentPerUnit: annualRentPerUnit,
                            ...(caretakerValue ? { caretakerId: Number(caretakerValue) } : {}),
                        }),
                    });

                    await rentCheck.syncFromBackend({ force: true });
                    displaySavedProperties();
                    addPropertyForm.reset();
                    if (addPropertyPop?.hidePopover) {
                        addPropertyPop.hidePopover();
                    }
                    window.RentCheckUI?.showToast("Property added successfully.");
                    return;
                }

                const properties = rentCheck.getProperties();

                const duplicateProperty = properties.some(property =>
                    property.name.toLowerCase() === propertyName.toLowerCase()
                );

                if (duplicateProperty) {
                    alert("A property with this name already exists.");
                    return;
                }

                const propertyId = createPropertyId(propertyName, properties);
                const vacantUnits = generateVacantUnits(totalUnits, occupiedUnits);
                const annualRentRoll = occupiedUnits * annualRentPerUnit;

                const newProperty = {
                    id: propertyId,
                    name: propertyName,
                    location: propertyLocation,
                    type: propertyType,
                    totalUnits,
                    occupiedUnits,
                    vacantUnits,
                    annualRentPerUnit,
                    annualRentRoll
                };

                const propertySaved = rentCheck.saveProperties([...properties, newProperty]);
                if (!propertySaved) {
                    alert("The property could not be saved. Please try again.");
                    return;
                }

                propertyContainer.appendChild(createPropertyCard(newProperty));
                addVacantUnitsToTenantDropdown(newProperty);
                addPropertyForm.reset();
                if (addPropertyPop?.hidePopover) {
                    addPropertyPop.hidePopover();
                }
                alert("Property added successfully.");
            } catch (error) {
                alert(error.message || "Could not create property.");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalLabel || "Save & Create Property";
                }
            }
        });
    }


    // =====================================================
    // 7. PROPERTY SEARCH
    // =====================================================

    if (propertySearch) {
        propertySearch.addEventListener("input", function () {
            const searchTerm = this.value.trim().toLowerCase();

            const propertyCards = propertyContainer.querySelectorAll(
                "[data-property]"
            );

            propertyCards.forEach(card => {
                const matches = card.textContent
                    .toLowerCase()
                    .includes(searchTerm);

                card.style.display = matches ? "" : "none";
            });
        });
    }


    // =====================================================
    // 8. ONBOARD TENANT BUTTONS
    // =====================================================

    propertyContainer.addEventListener("click", function (event) {
        const onboardButton = event.target.closest(".onboard-btn");

        if (!onboardButton) {
            return;
        }

        const propertyCard = onboardButton.closest("[data-property]");

        if (!propertyCard) {
            return;
        }

        const propertyId = propertyCard.dataset.property;

        const property = rentCheck.getPropertyById(propertyId);

        if (!property || !property.vacantUnits?.length) {
            return;
        }

        const tenantUnitSelect = document.querySelector("#tenantUnit");
        const tenantPopover = document.querySelector("#tenantPop");

        const vacantUnitObj = Array.isArray(property.vacantUnitObjects) && property.vacantUnitObjects.length
            ? property.vacantUnitObjects[0]
            : null;
        const vacantUnit = vacantUnitObj ? vacantUnitObj.unit_number : property.vacantUnits[0];
        const vacantUnitId = vacantUnitObj ? String(vacantUnitObj.id) : "";

        if (tenantUnitSelect) {
            let matchingOption = Array.from(
                tenantUnitSelect.options
            ).find(option => {
                const optionText = option.textContent.toLowerCase();

                return (
                    optionText.includes(property.name.toLowerCase()) &&
                    optionText.includes(vacantUnit.toLowerCase())
                );
            });

            // Create the option if it does not exist.

            if (!matchingOption) {
                matchingOption = document.createElement("option");

                matchingOption.value = `${property.id}::${vacantUnitId}::${vacantUnit}`;
                matchingOption.textContent =
                    `${property.name} - ${vacantUnit}`;

                tenantUnitSelect.appendChild(matchingOption);
            }

            tenantUnitSelect.value = matchingOption.value;
        }

        // Open the tenant onboarding popover.

        if (tenantPopover?.showPopover) {
            tenantPopover.showPopover();
        } else if (tenantPopover) {
            tenantPopover.setAttribute("open", "");
        }
    });


    // =====================================================
    // 9. DASHBOARD KPI FILTERS
    // =====================================================

    function applyDashboardPropertyFilter() {
        const filter = new URLSearchParams(window.location.search).get("filter");
        if (!filter || !["occupied", "vacant"].includes(filter)) return;

        const properties = rentCheck.getProperties();
        const propertyById = new Map(properties.map(property => [String(property.id), property]));
        propertyContainer.querySelectorAll("[data-property]").forEach(card => {
            const property = propertyById.get(String(card.dataset.property));
            if (!property) return;
            const vacantCount = Array.isArray(property.vacantUnits)
                ? property.vacantUnits.length
                : Math.max(0, Number(property.totalUnits || 0) - Number(property.occupiedUnits || 0));
            const occupiedCount = Number(property.occupiedUnits || 0);
            const matches = filter === "occupied" ? occupiedCount > 0 : vacantCount > 0;
            card.style.display = matches ? "" : "none";
        });

        const heading = propertyContainer.querySelector("h1");
        if (heading) heading.textContent = filter === "occupied"
            ? "Properties with Occupied Units"
            : "Properties with Vacant Units";
    }

    // =====================================================
    // 10. INITIALIZE PROPERTIES PAGE
    // =====================================================

    loadSiteCaretakers();
    displaySavedProperties();
    applyDashboardPropertyFilter();

    window.addEventListener("rentcheck:properties-updated", () => {
        displaySavedProperties();
        applyDashboardPropertyFilter();
    });
    window.addEventListener("rentcheck:caretakers-updated", loadSiteCaretakers);

})();
