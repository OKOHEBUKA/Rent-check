
/*
=========================================================
 RENTCHECK — CARETAKER PAGE
=========================================================

TEMPORARY FRONTEND IMPLEMENTATION

- Reads caretaker records from RentCheckData.
- Displays assigned properties and caretaker status.
- Saves new caretaker records.
- Saves caretaker permissions.
- Uses browser localStorage through data.js.

Backend invitation and authentication functionality
will be connected later.
=========================================================
*/

(function () {
    "use strict";


    // =====================================================
    // 1. GET SHARED DATA LAYER
    // =====================================================

    const rentCheck = window.RentCheckData;

    if (!rentCheck) {
        console.error("RentCheckData is not available.");
        return;
    }


    // =====================================================
    // 2. GET HTML ELEMENTS
    // =====================================================

    const caretakerTable = document.querySelector("table");

    const caretakerTableBody = caretakerTable
        ? caretakerTable.querySelector("tbody")
        : null;

    const caretakerForm = document.getElementById("caretakerForm");
    const caretakerPopup = document.getElementById("caretakerPop");

    const caretakerName = document.getElementById("caretakerName");
    const caretakerEmail = document.getElementById("caretakerEmail");
    const caretakerPhone = document.getElementById("caretakerPhone");
    const caretakerProperty = document.getElementById("caretakerProperty");
    const caretakerRole = document.getElementById("caretakerRole");
    const agreedRent = document.getElementById("agreedRent");

    const maintenancePermission = document.getElementById(
        "maintenancePermission"
    );

    const cashPaymentPermission = document.getElementById(
        "cashPaymentPermission"
    );

    const searchInput = document.querySelector(".search input");


    if (!caretakerTableBody || !caretakerForm) {
        console.error("Caretaker table or form was not found.");
        return;
    }


    // =====================================================
    // 3. HELPER FUNCTIONS
    // =====================================================

    function generateCaretakerId() {
        return "caretaker-" +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2, 8);
    }


    function getPropertyNames(propertyIds) {
        const properties = rentCheck.getProperties();

        return propertyIds.map(propertyId => {
            const property = properties.find(
                item => item.id === propertyId
            );

            return property
                ? property.name
                : "Unknown Property";
        });
    }


    function getStatusClasses(status) {
        const styles = {
            Active: "bg-green-200 text-green-800",
            Pending: "bg-amber-200 text-amber-800",
            Inactive: "bg-gray-200 text-gray-700"
        };

        return styles[status] || styles.Pending;
    }


    // =====================================================
    // 4. LOAD PROPERTIES INTO THE FORM
    // =====================================================

    function loadProperties() {
        const properties = rentCheck.getProperties();

        const selectedValue = caretakerProperty.value;

        caretakerProperty.innerHTML = "";

        const defaultOption = document.createElement("option");

        defaultOption.value = "";
        defaultOption.textContent = "Select property";

        caretakerProperty.appendChild(defaultOption);

        properties.forEach(property => {
            const option = document.createElement("option");

            option.value = property.id;
            option.textContent = property.name;

            caretakerProperty.appendChild(option);
        });

        // Restore selection if the property still exists.
        if (
            selectedValue &&
            properties.some(property => property.id === selectedValue)
        ) {
            caretakerProperty.value = selectedValue;
        }
    }


    // =====================================================
    // 5. DISPLAY CARETAKERS
    // =====================================================

    function renderCaretakers() {
        const caretakers = rentCheck.getCaretakers();

        caretakerTableBody.innerHTML = "";

        caretakers.forEach(caretaker => {

            const row = document.createElement("tr");

            row.className = "border-b border-gray-100 bg-emerald-50";

            row.dataset.caretakerId = caretaker.id;

            // ---------------------------------------------
            // CARETAKER NAME AND EMAIL
            // ---------------------------------------------

            const nameCell = document.createElement("td");

            nameCell.className =
                "px-3 py-5 font-semibold text-gray-800";

            nameCell.appendChild(
                document.createTextNode(caretaker.name + " ")
            );

            const email = document.createElement("span");

            email.className = "font-normal text-gray-600";

            email.textContent = caretaker.email
                ? `(${caretaker.email})`
                : "(No email provided)";

            nameCell.appendChild(email);


            // ---------------------------------------------
            // ASSIGNED PROPERTIES
            // ---------------------------------------------

            const propertyCell = document.createElement("td");

            propertyCell.className =
                "px-3 py-5 text-gray-600";

            const propertyNames = getPropertyNames(
                caretaker.propertyIds || []
            );

            propertyCell.textContent = propertyNames.length
                ? propertyNames.join(", ")
                : "No property assigned";


            // ---------------------------------------------
            // CARETAKER STATUS
            // ---------------------------------------------

            const statusCell = document.createElement("td");

            statusCell.className = "px-3 py-5";

            const statusBadge = document.createElement("span");

            statusBadge.className =
                `rounded-md px-3 py-1 text-xs font-medium ${
                    getStatusClasses(caretaker.status)
                }`;

            statusBadge.textContent = caretaker.status;

            statusCell.appendChild(statusBadge);


            // ---------------------------------------------
            // ADD CELLS TO ROW
            // ---------------------------------------------

            row.appendChild(nameCell);
            row.appendChild(propertyCell);
            row.appendChild(statusCell);

            caretakerTableBody.appendChild(row);
        });

        filterCaretakers();
    }


    // =====================================================
    // 6. CARETAKER SEARCH AND EMPTY STATE
    // =====================================================

    function filterCaretakers() {
        const searchTerm = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const rows = caretakerTableBody.querySelectorAll(
            "tr[data-caretaker-id]"
        );

        let visibleCount = 0;

        rows.forEach(row => {
            const matches = row.textContent
                .toLowerCase()
                .includes(searchTerm);

            row.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        // Remove any previous empty-state message.
        const existingEmptyRow = caretakerTableBody.querySelector(
            "[data-empty-state]"
        );

        if (existingEmptyRow) {
            existingEmptyRow.remove();
        }

        // Show a message when no caretaker matches.
        if (visibleCount === 0) {
            const emptyRow = document.createElement("tr");

            emptyRow.dataset.emptyState = "true";

            const emptyCell = document.createElement("td");

            emptyCell.colSpan = 3;

            emptyCell.className =
                "px-3 py-8 text-center text-gray-500";

            emptyCell.textContent = searchTerm
                ? "No caretakers match your search."
                : "No caretakers have been added yet.";

            emptyRow.appendChild(emptyCell);

            caretakerTableBody.appendChild(emptyRow);
        }
    }


    // =====================================================
    // 7. ADD NEW CARETAKER
    // =====================================================

    caretakerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = caretakerName.value.trim();
        const email = caretakerEmail.value.trim();
        const phone = caretakerPhone.value.trim();

        const propertyId = caretakerProperty.value;
        const role = caretakerRole.value;

        const rentValue = agreedRent.value.trim();
        const rent = rentValue === "" ? null : Number(rentValue);

        if (!name || !email || !phone || !propertyId || !role) {
            alert("Please complete all required fields.");
            return;
        }

        if (rent !== null && (!Number.isFinite(rent) || rent < 0)) {
            alert("Please enter a valid agreed rent.");
            return;
        }

        const property = rentCheck.getPropertyById(propertyId);
        if (!property) {
            alert("The selected property could not be found.");
            return;
        }

        const submitBtn = document.getElementById("sendCaretakerInvitation");
        const origText = submitBtn?.textContent;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending Invitation...";
        }

        try {
            if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                const res = await window.RentCheckAPI.request("/invitations", {
                    method: "POST",
                    body: JSON.stringify({
                        propertyId: Number(propertyId),
                        inviteeEmail: email,
                        inviteePhone: phone,
                        role: "caretaker",
                        canManageMaintenance: Boolean(maintenancePermission?.checked),
                        canRecordCashPayments: Boolean(cashPaymentPermission?.checked),
                    }),
                });

                await rentCheck.syncFromBackend({ force: true });
                renderCaretakers();
                caretakerForm.reset();
                loadProperties();

                if (caretakerPopup && typeof caretakerPopup.hidePopover === "function") {
                    caretakerPopup.hidePopover();
                }

                const inviteUrl = res.data?.invitation?.invite_url;
                window.RentCheckUI?.showToast(`Invitation created for ${name}.`);
                if (inviteUrl) {
                    alert(`Caretaker invitation created for ${name}.\n\nInvite Link:\n${inviteUrl}`);
                }
                return;
            }

            const existingCaretakers = rentCheck.getCaretakers();
            const duplicateEmail = existingCaretakers.some(caretaker =>
                caretaker.email &&
                caretaker.email.toLowerCase() === email.toLowerCase()
            );

            if (duplicateEmail) {
                alert("A caretaker with this email address already exists.");
                return;
            }

            const newCaretaker = {
                id: generateCaretakerId(),
                name,
                email,
                phone,
                propertyIds: [propertyId],
                status: "Pending",
                role,
                permissions: {
                    maintenance: maintenancePermission.checked,
                    cashPayments: cashPaymentPermission.checked
                },
                agreedRent: rent,
                source: "caretaker-page",
                needsReview: false
            };

            const saved = rentCheck.saveCaretakers([...existingCaretakers, newCaretaker]);
            if (!saved) {
                alert("The caretaker could not be saved. Please try again.");
                return;
            }

            renderCaretakers();
            caretakerForm.reset();
            loadProperties();

            if (caretakerPopup && typeof caretakerPopup.hidePopover === "function") {
                caretakerPopup.hidePopover();
            }

            alert(`${name} has been saved.`);
        } catch (error) {
            alert(error.message || "Could not send caretaker invitation.");
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = origText || "Send Invitation";
            }
        }
    });


    // =====================================================
    // 8. EVENT LISTENERS
    // =====================================================

    if (searchInput) {
        searchInput.addEventListener(
            "input",
            filterCaretakers
        );
    }


    // =====================================================
    // 9. INITIAL PAGE LOAD
    // =====================================================

    loadProperties();

    renderCaretakers();

    window.addEventListener("rentcheck:caretakers-updated", renderCaretakers);
    window.addEventListener("rentcheck:properties-updated", () => {
        loadProperties();
        renderCaretakers();
    });

})();
