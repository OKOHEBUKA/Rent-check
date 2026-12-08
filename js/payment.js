
/* =========================================================
   RENTCHECK - RECORD PAYMENT

   TEMPORARY FRONTEND IMPLEMENTATION

   - Uses the shared RentCheckData layer.
   - Does not write directly to localStorage.
   - Preserves existing sample payment records.
   - Renders one shared payment ledger on Dashboard and Payment page.
   - Backend integration will replace localStorage later.
   ========================================================= */

(function () {
    "use strict";


    /* =====================================================
       1. SHARED DATA LAYER
       ===================================================== */

    const rentCheck = window.RentCheckData;

    if (!rentCheck) {
        console.error(
            "RentCheck: data.js must load before payment.js."
        );
        return;
    }


    /* =====================================================
       2. PAGE ELEMENTS
       ===================================================== */

    const paymentForm = document.getElementById("paymentForm");
   
    const paymentTenantSelect = paymentForm
    ? paymentForm.querySelector('[name="tenant"]')
    : null;
   
    const paymentRecordsBody = document.getElementById(
        "paymentRecordsBody"
    );

    const paymentPopup = document.getElementById("paymentPop");

    const paymentSearch = document.getElementById("propertySearch");


    /* =====================================================
       3. HELPER FUNCTIONS
       ===================================================== */

    function getFormValue(name) {
        const field = paymentForm?.elements.namedItem(name);

        return field ? String(field.value || "").trim() : "";
    }


    function formatCurrency(amount) {
        return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
    }

    function getPaymentRecordByReceiptId(receiptId) {
    if (!receiptId) return null;

    const payments = rentCheck.getPayments();

    return payments.find(payment =>
        payment.receiptId === receiptId
    ) || null;
}


    function getPaymentSource() {
        return window.location.pathname
            .toLowerCase()
            .endsWith("payment.html")
                ? "payment-page"
                : "dashboard";
    }


    /* =====================================================
       4. GENERATE A RECEIPT ID
       ===================================================== */

    function generateReceiptId() {
        const currentYear = new Date().getFullYear();

        let highestNumber = 0;

        const receiptPattern = new RegExp(
            `RC-${currentYear}-(\\d+)`
        );

        // Check saved shared payment records.
        const savedPayments = rentCheck.getPayments();

        savedPayments.forEach(payment => {
            const receiptId = payment.receiptId || "";

            const match = receiptId.match(receiptPattern);

            if (match) {
                highestNumber = Math.max(
                    highestNumber,
                    Number(match[1])
                );
            }
        });

        // Also check existing HTML table rows.
        if (paymentRecordsBody) {
            const existingRows =
                paymentRecordsBody.querySelectorAll("tr");

            existingRows.forEach(row => {
                if (row.dataset.paymentSearchEmpty !== undefined) {
                    return;
                }

                const match = row.textContent.match(receiptPattern);

                if (match) {
                    highestNumber = Math.max(
                        highestNumber,
                        Number(match[1])
                    );
                }
            });
        }

        return `RC-${currentYear}-${String(
            highestNumber + 1
        ).padStart(3, "0")}`;
    }


    /* =====================================================
       5. GET SELECTED TENANT DETAILS
       ===================================================== */
    // Load tenants dynamically from the shared data layer.
function loadPaymentTenants() {
    if (!paymentTenantSelect) return;

    const tenants = rentCheck.getTenants().filter(t => !t.isInvitation);

    // Keep the dropdown placeholder.
    paymentTenantSelect.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select tenant";

    paymentTenantSelect.appendChild(placeholder);

    tenants.forEach(tenant => {
        const property = tenant.propertyId
            ? rentCheck.getPropertyById(tenant.propertyId)
            : null;

        const propertyName =
            property?.name ||
            tenant.sourcePropertyName ||
            "Property pending review";

        const unit =
            tenant.unit ||
            tenant.sourceUnit ||
            "Unit not assigned";

        const option = document.createElement("option");

        // Keep tenant ID as the option value.
        option.value = tenant.id;

        // Preserve the existing tenant/property/unit label format.
        option.textContent =
            `${tenant.name} (${propertyName} • ${unit})`;

        paymentTenantSelect.appendChild(option);
    });
}
   

  function getSelectedTenantDetails() {
    const tenantField = paymentForm?.elements.namedItem("tenant");

    if (!tenantField || !tenantField.value) {
        throw new Error("Please select a tenant.");
    }

    // The dropdown value is the actual tenant ID.
    const tenantId = tenantField.value;

    const confirmedTenant = rentCheck.getTenantById(tenantId);

    if (!confirmedTenant) {
        throw new Error("The selected tenant could not be found.");
    }

    // Resolve the tenant's property using its property ID.
    const confirmedProperty = confirmedTenant.propertyId
        ? rentCheck.getPropertyById(confirmedTenant.propertyId)
        : null;

    const tenantName = confirmedTenant.name;

    const propertyName =
        confirmedProperty?.name ||
        confirmedTenant.sourcePropertyName ||
        null;

    const unit =
        confirmedTenant.unit ||
        confirmedTenant.sourceUnit ||
        null;

    return {
        tenantName,
        tenantId: confirmedTenant.id,

        propertyName,
        propertyId: confirmedTenant.propertyId || null,

        unit,

        estateUnit: [
            propertyName,
            unit
        ].filter(Boolean).join(" • ")
    };
}


    function findMatchingRentObligation(tenantId, paymentPeriod) {
        // Service charges and miscellaneous receipts must not reduce rent.
        if (!["Annual Rent Renewal", "Monthly Rent"].includes(paymentPeriod)) {
            return null;
        }

        const open = rentCheck.getRentObligationsByTenant(tenantId).filter(item =>
            Number(item.amountDue) - Number(item.amountPaid || 0) > 0
        );

        // Do not guess when multiple rent periods are outstanding.
        return open.length === 1 ? open[0] : null;
    }


    /* =====================================================
       6. CREATE PAYMENT RECORD
       ===================================================== */

    function createPaymentRecord() {
        const tenant = getSelectedTenantDetails();

        const amount = Number(getFormValue("amount"));

        const paymentDate = getFormValue("paymentDate");
        const paymentMethod = getFormValue("paymentMethod");
        const paymentPeriod = getFormValue("paymentPeriod");
        const reference = getFormValue("reference");

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Please enter a valid payment amount.");
        }

        if (!paymentDate) {
            throw new Error("Please select the payment date.");
        }

        if (!paymentMethod) {
            throw new Error("Please select a payment method.");
        }

        if (!paymentPeriod) {
            throw new Error("Please select the payment period.");
        }

        const receiptId = generateReceiptId();

        const obligation = findMatchingRentObligation(tenant.tenantId, paymentPeriod);
        const obligationBalance = obligation
            ? Number(obligation.amountDue) - Number(obligation.amountPaid || 0)
            : null;

        if (obligation && amount > obligationBalance) {
            throw new Error(
                `This tenant's outstanding rent balance is ₦${obligationBalance.toLocaleString("en-NG")}. The payment amount is higher than the balance.`
            );
        }

        const needsReview =
            !tenant.tenantId || !tenant.propertyId || !obligation;

        return {
            id: `payment-${receiptId.toLowerCase()}`,

            receiptId,

            tenantId: tenant.tenantId,
            tenantName: tenant.tenantName,
            obligationId: obligation?.id || null,

            propertyId: tenant.propertyId,
            propertyName: tenant.propertyName,
            unit: tenant.unit,

            amount,
            date: paymentDate,
            method: paymentMethod,
            period: paymentPeriod,

            reference: reference || null,

            status: "Paid",

            source: getPaymentSource(),

            needsReview,

            reviewNote: !tenant.tenantId
                ? "Tenant profile needs to be matched."
                : !tenant.propertyId
                    ? "Property record needs to be matched."
                    : !obligation
                        ? "No single outstanding rent obligation could be matched. Review and allocate this payment."
                        : null,

            // Retain original field names for compatibility.
            estateUnit: tenant.estateUnit,
            paymentDate,
            paymentMethod,
            paymentPeriod
        };
    }


    /* =====================================================
       7. SAVE PAYMENT THROUGH SHARED DATA LAYER
       ===================================================== */

    function savePayment(payment) {
        const existingPayments = rentCheck.getPayments();
        const previousObligations = rentCheck.getRentObligations();

        // Apply the received amount to the linked obligation first.
        // If saving the payment fails, restore the previous obligations.
        if (payment.obligationId) {
            const applied = rentCheck.applyPaymentToRentObligation(
                payment.obligationId,
                payment.amount
            );
            if (!applied) return false;
        }

        const updatedPayments = [...existingPayments, payment];
        const paymentSaved = rentCheck.savePayments(updatedPayments);

        if (!paymentSaved && payment.obligationId) {
            rentCheck.saveRentObligations(previousObligations);
        }

        return paymentSaved;
    }


    /* =====================================================
       8. CLOSE PAYMENT POPUP
       ===================================================== */

    function closePaymentPopup() {
        if (!paymentPopup) return;

        if (paymentPopup.matches(":popover-open")) {
            paymentPopup.hidePopover();
        }
    }


    /* =====================================================
       9. DISPLAY SAVED PAYMENTS
       ===================================================== */

    function displaySavedPayments() {
        if (!paymentRecordsBody) return;

        const savedPayments = [...rentCheck.getPayments()].sort((a, b) => {
            const dateA = a.date ? new Date(`${a.date}T00:00:00`).getTime() : 0;
            const dateB = b.date ? new Date(`${b.date}T00:00:00`).getTime() : 0;
            return dateB - dateA;
        });

        // The original HTML contained four hardcoded sample rows. Clear them
        // before rendering the single source-of-truth ledger to avoid duplicates.
        paymentRecordsBody.replaceChildren();

        if (savedPayments.length === 0) {
            const emptyRow = document.createElement("tr");
            emptyRow.innerHTML = '<td colspan="7" class="px-4 py-8 text-center text-sm text-gray-500">No payment records have been saved yet.</td>';
            paymentRecordsBody.appendChild(emptyRow);
            return;
        }

        const paymentRows = document.createDocumentFragment();

        savedPayments.forEach(payment => {
            const row = document.createElement("tr");
            row.dataset.paymentId = payment.id || "";
            if (payment.receiptId) row.dataset.receiptId = payment.receiptId;
            row.className = "grid grid-cols-2 gap-4 border-b border-[#e5ebe7] py-4 md:table-row md:border-b md:py-0";

            function createCell(label, extraClass = "") {
                const cell = document.createElement("td");
                cell.dataset.label = label;
                cell.className = `flex min-w-0 flex-col gap-1.5 px-1.5 md:table-cell md:py-4 before:content-[attr(data-label)] before:text-[10px] before:font-medium before:text-[#849188] md:before:hidden ${extraClass}`;
                return cell;
            }

            const receiptCell = createCell("Receipt ID");
            const receiptText = document.createElement("span");
            receiptText.className = "whitespace-nowrap font-medium";
            receiptText.textContent = payment.receiptId || "Not issued";
            receiptCell.appendChild(receiptText);
            row.appendChild(receiptCell);

            const tenantCell = createCell("Tenant Name");
            const tenantText = document.createElement("span");
            tenantText.className = "font-semibold text-[#263b30]";
            tenantText.textContent = payment.tenantName || "Unassigned tenant";
            tenantCell.appendChild(tenantText);
            row.appendChild(tenantCell);

            const estateCell = createCell("Estate & Unit");
            estateCell.textContent = payment.estateUnit || [payment.propertyName, payment.unit].filter(Boolean).join(" • ") || "Not recorded";
            row.appendChild(estateCell);

            const amountCell = createCell("Amount (₦)");
            const amountText = document.createElement("span");
            amountText.className = "whitespace-nowrap font-bold text-[#263b30]";
            amountText.textContent = formatCurrency(payment.amount);
            amountCell.appendChild(amountText);
            row.appendChild(amountCell);

            const channelCell = createCell("Channel / Date");
            const dateValue = payment.date || payment.paymentDate;
            const parsedDate = dateValue ? new Date(`${dateValue}T00:00:00`) : null;
            const dateSpan = document.createElement("span");
            dateSpan.textContent = parsedDate && !Number.isNaN(parsedDate.getTime())
                ? parsedDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                : "Date not recorded";
            const methodSmall = document.createElement("small");
            methodSmall.className = "block text-[9px] text-[#849188]";
            methodSmall.textContent = payment.method || payment.paymentMethod || "Channel not recorded";
            channelCell.append(dateSpan, methodSmall);
            row.appendChild(channelCell);

            const statusCell = createCell("Status", "items-start");
            const statusBadge = document.createElement("span");
            const legacyOverdue = payment.status === "Overdue" || payment.rawStatus === "REJECTED";
            const displayStatus = payment.rawStatus === "VERIFIED"
                ? "Verified"
                : payment.rawStatus === "PENDING_VERIFICATION"
                    ? "Pending Verification"
                    : payment.rawStatus === "REJECTED"
                        ? "Rejected"
                        : legacyOverdue
                            ? "Needs Review"
                            : (payment.status || "Pending");
            statusBadge.className = legacyOverdue
                ? "rounded-full bg-[#fbe1e3] px-2.5 py-1 text-[9px] font-semibold text-[#b42332]"
                : payment.status === "Paid"
                    ? "rounded-full bg-[#d9f4e2] px-2.5 py-1 text-[9px] font-semibold text-[#168044]"
                    : "rounded-full bg-[#fff0d6] px-2.5 py-1 text-[9px] font-semibold text-[#946200]";
            statusBadge.textContent = displayStatus;
            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const fileCell = createCell("View File", "items-start");
            const actionButton = document.createElement("button");
            actionButton.type = "button";
            actionButton.className = "text-left text-[9px] font-semibold text-[#263b30] underline";

            if (payment.status === "Pending" || payment.rawStatus === "PENDING_VERIFICATION") {
                actionButton.textContent = "Verify Payment";
                actionButton.className = "rounded-md bg-[#155b4a] px-2.5 py-2 text-[9px] font-semibold text-white";
                actionButton.dataset.paymentAction = "verify";
            } else if (!payment.receiptId || payment.needsReview || legacyOverdue) {
                actionButton.textContent = payment.needsReview ? "Review Details" : "Review Record";
                actionButton.dataset.paymentAction = "review";
            } else {
                actionButton.textContent = "PDF Receipt";
                actionButton.dataset.paymentAction = "pdf";
            }

            fileCell.appendChild(actionButton);
            row.appendChild(fileCell);
            paymentRows.appendChild(row);
        });

        paymentRecordsBody.appendChild(paymentRows);
        applyPaymentSearch();
    }


    /* =====================================================
       10. PAYMENT TABLE SEARCH
       ===================================================== */

    function applyPaymentSearch() {
        if (!paymentRecordsBody) return;

        const searchTerm = paymentSearch
            ? paymentSearch.value.trim().toLowerCase()
            : "";

        const rows = Array.from(
            paymentRecordsBody.querySelectorAll("tr")
        ).filter(row => {
            return row.dataset.paymentSearchEmpty === undefined;
        });

        let visibleRows = 0;

        rows.forEach(row => {
            const rowText = row.textContent.toLowerCase();

            const matches =
                searchTerm === "" ||
                rowText.includes(searchTerm);

            row.hidden = !matches;

            if (matches) {
                visibleRows++;
            }
        });

        // Remove any previous empty-state message.
        const existingMessage = paymentRecordsBody.querySelector(
            "[data-payment-search-empty]"
        );

        if (existingMessage) {
            existingMessage.remove();
        }

        // Show a message if nothing matches.
        if (visibleRows === 0 && searchTerm !== "") {
            const emptyRow = document.createElement("tr");

            emptyRow.dataset.paymentSearchEmpty = "true";

            const emptyCell = document.createElement("td");

            emptyCell.colSpan = 7;
            emptyCell.className =
                "px-4 py-8 text-center text-sm text-[#849188]";

            emptyCell.textContent =
                "No payment records match your search.";

            emptyRow.appendChild(emptyCell);

            paymentRecordsBody.appendChild(emptyRow);
        }
    }


    if (paymentSearch && paymentRecordsBody) {
        paymentSearch.addEventListener(
            "input",
            applyPaymentSearch
        );
    }

    
    /* =====================================================
       10. PAYMENT TABLE ACTIONS
       ===================================================== */

    async function handlePaymentTableActions(event) {
        const button = event.target.closest("[data-payment-action]");

        if (!button) return;

        const row = button.closest("tr");

        if (!row) return;

        const receiptId = row.dataset.receiptId || "Not issued";
        const payment = (row.dataset.paymentId && rentCheck.getPaymentById(row.dataset.paymentId))
            || getPaymentRecordByReceiptId(row.dataset.receiptId);

        if (!payment) {
            alert(`No matching payment record was found for ${receiptId}.`);
            return;
        }

        const action = button.dataset.paymentAction;

        if (action === "review") {
            const missing = [];
            if (!payment.receiptId) missing.push("receipt ID");
            if (!payment.date) missing.push("payment date");
            if (!payment.method) missing.push("payment channel");
            if (payment.rejectionReason) missing.push(`Rejection reason: ${payment.rejectionReason}`);
            if (payment.needsReview && payment.reviewNote) missing.push(payment.reviewNote);
            alert(`Payment record details\n\nTenant: ${payment.tenantName || "Unassigned"}\nAmount: ${formatCurrency(payment.amount)}\n${missing.join("\n") || "Please verify the source record."}`);
            return;
        }

        // PDF RECEIPT
        if (action === "pdf") {
            if (rentCheck.isBackendMode?.() && window.RentCheckAPI && (payment.receiptDbId || payment.receiptId)) {
                try {
                    const lookupId = payment.receiptDbId || payment.receiptId;
                    const res = await window.RentCheckAPI.request(`/receipts/${encodeURIComponent(lookupId)}`);
                    const r = res.data?.receipt;
                    if (r) {
                        generatePaymentReceipt({
                            ...payment,
                            receiptId: r.receipt_number,
                            tenantName: r.tenant_name || payment.tenantName,
                            propertyName: r.property_name || payment.propertyName,
                            unit: r.unit_number || payment.unit,
                            amount: Number(r.amount || payment.amount),
                            date: r.payment_date ? String(r.payment_date).slice(0, 10) : payment.date,
                            method: r.channel || payment.method,
                            status: r.payment_status || payment.status,
                            signatureHash: r.signature_hash,
                        });
                        return;
                    }
                } catch (err) {
                    console.warn("Could not fetch receipt from API:", err);
                }
            }
            generatePaymentReceipt(payment);
            return;
        }

        // VERIFY PAYMENT
        if (action === "verify") {
            if (payment.status === "Paid" || payment.rawStatus === "VERIFIED") {
                alert(`Receipt ${payment.receiptId || ""} is already verified.`);
                return;
            }

            if (rentCheck.isBackendMode?.() && window.RentCheckAPI && payment.backendId) {
                button.disabled = true;
                button.textContent = "Verifying...";
                try {
                    await window.RentCheckAPI.request(`/payments/${payment.backendId}/verify`, {
                        method: "PATCH",
                        body: JSON.stringify({ action: "approve" }),
                    });
                    await rentCheck.syncFromBackend({ force: true });
                    displaySavedPayments();
                    window.RentCheckUI?.showToast("Payment verified and digital receipt issued.");
                } catch (err) {
                    alert(err.message || "Could not verify payment.");
                    button.disabled = false;
                    button.textContent = "Verify Payment";
                }
                return;
            }

            alert(
                `Receipt ${payment.receiptId} is currently ${payment.status}. Bank verification is not connected yet.`
            );
            return;
        }

        // DEMAND ARREARS
        if (action === "demand") {
            alert(`Arrears record for ${payment.tenantName}: ${formatCurrency(payment.amount)}`);
            return;
        }
    }


    /* =====================================================
       11. GENERATE PAYMENT RECEIPT
       ===================================================== */

    function generatePaymentReceipt(payment) {
        const receiptWindow = window.open("", "_blank");

        if (!receiptWindow) {
            alert("Please allow pop-ups to open the payment receipt.");
            return;
        }

        const amount = formatCurrency(payment.amount);
        const receiptId = payment.receiptId || "N/A";
        const tenant = payment.tenantName || "N/A";
        const estate = payment.propertyName || "Not confirmed";
        const unit = payment.unit || "Not confirmed";
        const date = payment.date || payment.paymentDate || "N/A";
        const method = payment.method || payment.paymentMethod || "N/A";

        receiptWindow.document.write(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>RentCheck Receipt - ${receiptId}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 40px;
                        color: #1f2937;
                    }

                    .receipt {
                        max-width: 600px;
                        margin: auto;
                        border: 1px solid #d1d5db;
                        border-radius: 12px;
                        padding: 30px;
                    }

                    h1 {
                        color: #166534;
                    }

                    .amount {
                        font-size: 28px;
                        font-weight: bold;
                        margin: 20px 0;
                    }

                    .detail {
                        padding: 12px 0;
                        border-bottom: 1px solid #e5e7eb;
                    }

                    @media print {
                        button {
                            display: none;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <h1>RentCheck</h1>
                    <h2>Payment Receipt</h2>

                    <p>Receipt ID: ${receiptId}</p>

                    <div class="amount">${amount}</div>

                    <div class="detail">Tenant: ${tenant}</div>
                    <div class="detail">Property: ${estate}</div>
                    <div class="detail">Unit: ${unit}</div>
                    <div class="detail">Payment Date: ${date}</div>
                    <div class="detail">Payment Method: ${method}</div>
                    <div class="detail">Status: ${payment.status}</div>

                    <p>Thank you for your payment.</p>

                    <button onclick="window.print()">
                        Print / Save as PDF
                    </button>
                </div>
            </body>
            </html>
        `);

        receiptWindow.document.close();
    }


    /* =====================================================
       11. HANDLE PAYMENT FORM SUBMISSION
       ===================================================== */

    if (paymentForm) {
        paymentForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const submitBtn = paymentForm.querySelector('button[type="submit"]');
            const origText = submitBtn?.textContent;

            try {
                if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                    const tenantField = paymentForm.elements.namedItem("tenant");
                    const selectedId = tenantField ? tenantField.value : "";
                    const selectedTenant = rentCheck.getTenantById(selectedId);
                    if (!selectedTenant || !selectedTenant.tenancyId) {
                        throw new Error("Please select an active tenant.");
                    }

                    const amount = Number(getFormValue("amount"));
                    const paymentDate = getFormValue("paymentDate");
                    const paymentMethod = getFormValue("paymentMethod");
                    const paymentPeriod = getFormValue("paymentPeriod");
                    const reference = getFormValue("reference");

                    if (!Number.isFinite(amount) || amount <= 0) {
                        throw new Error("Please enter a valid payment amount.");
                    }
                    if (!paymentDate) {
                        throw new Error("Please select the payment date.");
                    }
                    if (!paymentMethod) {
                        throw new Error("Please select a payment method.");
                    }

                    const methodLower = paymentMethod.toLowerCase();
                    const channel = methodLower.includes("cash")
                        ? "cash"
                        : methodLower.includes("pos")
                            ? "pos"
                            : "bank_transfer";

                    const periodLower = paymentPeriod.toLowerCase();
                    const category = periodLower.includes("service")
                        ? "service_charge"
                        : periodLower.includes("caution")
                            ? "caution_deposit"
                            : periodLower.includes("levy")
                                ? "q4_levy"
                                : "rent";

                    if (submitBtn) {
                        submitBtn.disabled = true;
                        submitBtn.textContent = "Recording...";
                    }

                    await window.RentCheckAPI.request("/payments/record", {
                        method: "POST",
                        body: JSON.stringify({
                            tenancyId: selectedTenant.tenancyId,
                            amount,
                            channel,
                            category,
                            paymentDate,
                            ...(reference ? { transactionRef: reference } : {}),
                        }),
                    });

                    await rentCheck.syncFromBackend({ force: true });
                    paymentForm.reset();
                    closePaymentPopup();
                    displaySavedPayments();
                    window.RentCheckUI?.showToast("Payment recorded and receipt issued.");
                    return;
                }

                const payment = createPaymentRecord();

                const saved = savePayment(payment);

                if (!saved) {
                    throw new Error(
                        "Payment could not be saved. Please try again."
                    );
                }

                window.dispatchEvent(
                    new CustomEvent("rentcheck:payments-updated", {
                        detail: { payment }
                    })
                );
                window.dispatchEvent(
                    new CustomEvent("rentcheck:rent-obligations-updated", {
                        detail: { payment, obligationId: payment.obligationId }
                    })
                );

                paymentForm.reset();
                closePaymentPopup();

                if (getPaymentSource() === "dashboard") {
                    window.location.reload();
                } else {
                    displaySavedPayments();
                    alert("Payment recorded successfully.");
                }
            } catch (error) {
                console.error("RentCheck payment error:", error);
                alert(error.message || "Unable to record payment.");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = origText || "Record Payment";
                }
            }
        });
    }


    /* =====================================================
       12. INITIAL PAYMENT PAGE DISPLAY
       ===================================================== */

    displaySavedPayments();
    loadPaymentTenants();
    window.addEventListener("rentcheck:payments-updated", displaySavedPayments);
    window.addEventListener("rentcheck:tenants-updated", loadPaymentTenants);

if (paymentRecordsBody) {
    paymentRecordsBody.addEventListener(
        "click",
        handlePaymentTableActions
    );
}
})();
