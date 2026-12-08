
/* =========================================================
   RENTCHECK DASHBOARD.JS

   Handles:
   1. Dashboard sidebar
   2. Estate selector
   3. Selected estate navigation
   4. Dashboard notifications

   IMPORTANT:
   - Notifications currently use temporary localStorage.
   - Payments, properties and maintenance records belong
     in the shared RentCheckData layer in data.js.
   - localStorage is not the permanent backend database.
   ========================================================= */


/* =========================================================
   1. RENTCHECK DASHBOARD SIDEBAR
   ========================================================= */

const sidebar = document.getElementById('sidebar');
const menuBtn = document.querySelector('.menu-btn');
const scrim = document.querySelector('.scrim');

function closeSidebar() {
    if (!sidebar || !menuBtn || !scrim) return;

    sidebar.classList.remove('open');
    scrim.classList.remove('show');
    menuBtn.setAttribute('aria-expanded', 'false');
}

if (sidebar && menuBtn && scrim) {

    menuBtn.addEventListener('click', () => {

        const isOpen = sidebar.classList.toggle('open');

        scrim.classList.toggle('show', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));

    });

    scrim.addEventListener('click', closeSidebar);

}


/* =========================================================
   2. RENTCHECK ESTATE SELECTOR
   ========================================================= */

const estateDropdown = document.querySelector('.estate');
const estateMenu = document.querySelector('.estate-menu');

if (estateDropdown && estateMenu) {

    // Close dropdown when clicking outside it.
    document.addEventListener('click', (event) => {

        if (!estateDropdown.contains(event.target)) {
            estateDropdown.removeAttribute('open');
        }

    });

    // Close dropdown and sidebar when Escape is pressed.
    document.addEventListener('keydown', (event) => {

        if (event.key === 'Escape') {
            estateDropdown.removeAttribute('open');
            closeSidebar();
        }

    });

    // Navigate to the selected estate (event delegation supports dynamically synced properties).
    estateMenu.addEventListener('click', (event) => {
        const item = event.target.closest('li[data-estate]');
        if (!item) return;

        const selectedEstate = item.dataset.estate;
        if (!selectedEstate) return;

        if (selectedEstate === 'all') {
            window.location.href = 'properties.html';
        } else {
            window.location.href = `properties.html?estate=${encodeURIComponent(selectedEstate)}`;
        }
    });

    function syncEstateMenu() {
        const rc = window.RentCheckData;
        if (!rc?.isBackendMode?.()) return;
        const props = rc.getProperties();
        const allItem = document.createElement('li');
        allItem.dataset.estate = 'all';
        allItem.textContent = 'All properties';
        const items = props.map(p => {
            const li = document.createElement('li');
            li.dataset.estate = p.id;
            li.textContent = p.name;
            return li;
        });
        estateMenu.replaceChildren(allItem, ...items);
    }

    window.addEventListener('rentcheck:properties-updated', syncEstateMenu);
    syncEstateMenu();

}


/* =========================================================
   3. OPEN SELECTED ESTATE ON THE PROPERTIES PAGE
   ========================================================= */

const selectedEstate = new URLSearchParams(window.location.search)
    .get('estate');

if (selectedEstate) {

    // Avoid placing an untrusted URL value directly into a selector.
    const propertyCards = document.querySelectorAll('[data-property]');

    const propertyCard = Array.from(propertyCards).find(card => {
        return card.dataset.property === selectedEstate;
    });

    if (propertyCard) {

        propertyCard.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        propertyCard.classList.add('estate-selected');

    }

}


/* =========================================================
   4. RENTCHECK NOTIFICATION SYSTEM

   TEMPORARY FRONTEND IMPLEMENTATION
   Notifications are currently stored in localStorage.
   Connect this section to the backend when it is provided.
   ========================================================= */

// Sample notification data.
const sampleNotifications = [
    {
        id: 1,
        title: "Payment Received",
        message: "Chinedu Okafor paid ₦2,500,000 at Admiralty Towers.",
        type: "payment",
        time: "Just now",
        isRead: false
    },
    {
        id: 2,
        title: "Maintenance Request",
        message: "A borehole pump failure was reported at Admiralty Towers.",
        type: "maintenance",
        time: "15 minutes ago",
        isRead: false
    },
    {
        id: 3,
        title: "New Tenant",
        message: "A new tenant was onboarded at Victoria Crest.",
        type: "tenant",
        time: "1 hour ago",
        isRead: true
    },
    {
        id: 4,
        title: "Rent Reminder",
        message: "Zainab Musa's rent is due in 3 days.",
        type: "rent",
        time: "Yesterday",
        isRead: true
    }
];


// Notification elements.
const notificationBell = document.getElementById('notificationBell');
const notificationCount = document.getElementById('notificationCount');
const notificationSummary = document.getElementById('notificationSummary');
const notificationList = document.getElementById('notificationList');
const markAllReadBtn = document.getElementById('markAllRead');
const clearNotificationsBtn = document.getElementById('clearNotifications');

const NOTIFICATION_STORAGE_KEY = 'rentcheckNotifications';


// Safely load notifications from temporary browser storage.
function loadNotifications() {

    try {

        const savedNotifications = localStorage.getItem(
            NOTIFICATION_STORAGE_KEY
        );

        if (savedNotifications === null) {
            return sampleNotifications.map(notification => ({ ...notification }));
        }

        const parsedNotifications = JSON.parse(savedNotifications);

        if (!Array.isArray(parsedNotifications)) {
            return sampleNotifications.map(notification => ({ ...notification }));
        }

        return parsedNotifications.filter(notification => {

            return notification &&
                typeof notification === 'object' &&
                notification.id !== undefined &&
                typeof notification.title === 'string' &&
                typeof notification.message === 'string';

        }).map(notification => ({
            ...notification,
            isRead: Boolean(notification.isRead)
        }));

    } catch (error) {

        console.error('Could not load RentCheck notifications:', error);

        return sampleNotifications.map(notification => ({ ...notification }));

    }

}


let notifications = loadNotifications();


// Save notifications to temporary browser storage.
function saveNotifications() {

    try {

        localStorage.setItem(
            NOTIFICATION_STORAGE_KEY,
            JSON.stringify(notifications)
        );

    } catch (error) {

        console.error('Could not save RentCheck notifications:', error);

    }

}


// Get the correct icon for each notification type.
function getNotificationIcon(type) {

    const icons = {
        payment: 'ph-wallet',
        maintenance: 'ph-wrench',
        tenant: 'ph-user-plus',
        rent: 'ph-clock'
    };

    return icons[type] || 'ph-bell';

}


function getEffectiveNotifications() {
    const rc = window.RentCheckData;
    if (rc?.isBackendMode?.()) {
        const live = rc.getLiveNotifications?.() || [];
        return live.map(n => ({
            id: n.id,
            title: n.title,
            message: n.body || '',
            type: String(n.type || '').includes('ticket')
                ? 'maintenance'
                : String(n.type || '').includes('pay')
                    ? 'payment'
                    : 'rent',
            time: n.createdAt ? new Date(n.createdAt).toLocaleString('en-NG', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '',
            isRead: Boolean(n.readAt)
        }));
    }
    return notifications;
}

// Display notifications.
function renderNotifications() {

    if (!notificationList) return;

    const currentNotifications = getEffectiveNotifications();
    const rc = window.RentCheckData;
    const unreadNotifications = currentNotifications.filter(
        notification => !notification.isRead
    );
    const unreadCount = rc?.isBackendMode?.()
        ? rc.getUnreadNotificationsCount()
        : unreadNotifications.length;

    // Update unread count.
    if (notificationCount) {

        notificationCount.textContent = unreadCount;

        notificationCount.style.display =
            unreadCount > 0 ? 'flex' : 'none';

    }

    // Update notification summary.
    if (notificationSummary) {

        notificationSummary.textContent =
            unreadCount > 0
                ? `You have ${unreadCount} unread notifications`
                : 'You have no new notifications';

    }

    // Display empty state.
    if (currentNotifications.length === 0) {

        const emptyMessage = document.createElement('p');

        emptyMessage.className = 'empty-notifications';
        emptyMessage.textContent = "You're all caught up!";

        notificationList.replaceChildren(emptyMessage);

        return;

    }

    // Build notification elements.
    const notificationElements = currentNotifications.map(notification => {

        const item = document.createElement('div');

        item.className = `notification-item ${
            notification.isRead ? 'read' : 'unread'
        }`;

        item.dataset.id = notification.id;

        const iconContainer = document.createElement('span');
        iconContainer.className = 'notification-icon';

        const icon = document.createElement('i');
        icon.className = `ph ${getNotificationIcon(notification.type)}`;

        iconContainer.appendChild(icon);

        const content = document.createElement('div');
        content.className = 'notification-content';

        const title = document.createElement('strong');
        title.textContent = notification.title;

        const message = document.createElement('p');
        message.textContent = notification.message;

        const time = document.createElement('small');
        time.textContent = notification.time || '';

        content.append(title, message, time);

        item.append(iconContainer, content);

        if (!notification.isRead) {

            const unreadDot = document.createElement('span');
            unreadDot.className = 'unread-dot';

            item.appendChild(unreadDot);

        }

        return item;

    });

    notificationList.replaceChildren(...notificationElements);

}


// Close notification dropdown when clicking outside it.
if (notificationBell) {

    document.addEventListener('click', (event) => {

        if (!notificationBell.contains(event.target)) {
            notificationBell.removeAttribute('open');
        }

    });

    // Close notification dropdown when Escape is pressed.
    document.addEventListener('keydown', (event) => {

        if (event.key === 'Escape') {
            notificationBell.removeAttribute('open');
        }

    });

}


// Mark an individual notification as read.
if (notificationList) {

    notificationList.addEventListener('click', async (event) => {

        const item = event.target.closest('.notification-item');

        if (!item) return;

        const rc = window.RentCheckData;
        if (rc?.isBackendMode?.() && window.RentCheckAPI) {
            const notifId = Number(item.dataset.id);
            if (Number.isInteger(notifId) && notifId > 0) {
                try {
                    await window.RentCheckAPI.request('/notifications', {
                        method: 'PATCH',
                        body: JSON.stringify({ ids: [notifId] }),
                    });
                    await rc.syncFromBackend({ force: true });
                } catch (err) {
                    console.warn('Could not mark notification read:', err);
                }
            }
            return;
        }

        const notification = notifications.find(notification => {
            return String(notification.id) === item.dataset.id;
        });

        if (notification && !notification.isRead) {

            notification.isRead = true;

            saveNotifications();
            renderNotifications();

        }

    });

}


// Mark all notifications as read.
if (markAllReadBtn) {

    markAllReadBtn.addEventListener('click', async () => {

        const rc = window.RentCheckData;
        if (rc?.isBackendMode?.() && window.RentCheckAPI) {
            try {
                await window.RentCheckAPI.request('/notifications', {
                    method: 'PATCH',
                    body: JSON.stringify({ all: true }),
                });
                await rc.syncFromBackend({ force: true });
            } catch (err) {
                console.warn('Could not mark all notifications read:', err);
            }
            return;
        }

        notifications.forEach(notification => {
            notification.isRead = true;
        });

        saveNotifications();
        renderNotifications();

    });

}


// Clear all notifications.
if (clearNotificationsBtn) {

    clearNotificationsBtn.addEventListener('click', async () => {

        const rc = window.RentCheckData;
        if (rc?.isBackendMode?.() && window.RentCheckAPI) {
            try {
                await window.RentCheckAPI.request('/notifications', {
                    method: 'PATCH',
                    body: JSON.stringify({ all: true }),
                });
                await rc.syncFromBackend({ force: true });
            } catch (err) {}
            return;
        }

        notifications = [];

        saveNotifications();
        renderNotifications();

    });

}


// Initial notification display.
if (notificationList) {
    renderNotifications();
    window.addEventListener('rentcheck:notifications-updated', renderNotifications);
}



/* =========================================================
   5. DASHBOARD CONNECTION TO RENTCHECK DATA

   TEMPORARY FRONTEND DATA CONNECTION

   Reads sample records through window.RentCheckData.
   These figures are not verified live financial records.
   ========================================================= */

function connectDashboardToSharedData() {
    
    const rentCheck = window.RentCheckData;

    if (!rentCheck) {
        console.error(
            "RentCheck: data.js has not loaded. Check the script order in dashboard.html."
        );
        return;
    }

    // Currency formatter.
    function formatCurrency(amount) {

        return "₦" + Number(amount || 0).toLocaleString("en-NG", {
            maximumFractionDigits: 0
        });

    }

    // Get the existing Dashboard KPI cards.
    const kpiCards = document.querySelectorAll(".kpis .kpi");

    if (kpiCards.length < 5) {
        return;
    }


    /* =====================================================
       A. PROPERTY FIGURES
       ===================================================== */

    const propertySummary = rentCheck.getPropertySummary();

    const properties = rentCheck.getProperties();

    const lagosProperties = properties.filter(property =>
        String(property.location || "").toLowerCase().includes("lagos")
    ).length;

    const abujaProperties = properties.filter(property =>
        String(property.location || "").toLowerCase().includes("abuja")
    ).length;


    // Total Properties.
    const totalPropertiesElement =
        kpiCards[0].querySelector(".kpi-big");

    if (totalPropertiesElement) {
        totalPropertiesElement.textContent =
            propertySummary.totalProperties;
    }

    const propertySub = kpiCards[0].querySelector(".kpi-sub");

    if (propertySub) {
        propertySub.textContent =
            `${lagosProperties} Lagos • ${abujaProperties} Abuja Estates`;
    }


    // Occupied Units.
    const occupiedElement =
        kpiCards[1].querySelector(".kpi-num");

    if (occupiedElement) {
        occupiedElement.textContent =
            `${propertySummary.occupiedUnits}/${propertySummary.totalUnits}`;
    }

    const occupancyPercentage =
        kpiCards[1].querySelector(".kpi-pct");

    if (occupancyPercentage) {
        occupancyPercentage.textContent =
            `${propertySummary.occupancyRate}%`;
    }

    const progressBar =
        kpiCards[1].querySelector(".progress span");

    if (progressBar) {
        progressBar.style.setProperty(
            "--w",
            `${propertySummary.occupancyRate}%`
        );
    }


    // Vacant Units.
    const vacantElement =
        kpiCards[2].querySelector(".kpi-num");

    if (vacantElement) {
        vacantElement.textContent =
            propertySummary.vacantUnits;
    }

    const vacantPill =
        kpiCards[2].querySelector(".pill");

    if (vacantPill) {
        vacantPill.textContent =
            `${propertySummary.vacantUnits} Vacant`;
    }

    const vacantSub =
        kpiCards[2].querySelector(".kpi-sub");

    if (vacantSub) {
        vacantSub.textContent =
            "Across the current sample property records";
    }


    /* =====================================================
       B. OUTSTANDING RENT — SOURCE OF TRUTH: OBLIGATIONS
       Payment transactions are not rent balances. Using obligations
       prevents counting old sample payment rows as arrears.
       ===================================================== */

    const apiSummary = rentCheck.isBackendMode?.() ? rentCheck.getDashboardApiSummary?.() : null;

    const rentSummary = rentCheck.getRentObligationSummary();
    const obligations = rentCheck.getRentObligations();
    const outstandingObligations = obligations.filter(item =>
        Number(item.amountDue) - Number(item.amountPaid || 0) > 0
    );
    const outstandingTenantCount = apiSummary?.outstandingTenantCount !== undefined
        ? Number(apiSummary.outstandingTenantCount)
        : new Set(outstandingObligations.map(item => item.tenantId)).size;

    const outstandingTotal = apiSummary?.outstandingRent !== undefined
        ? Number(apiSummary.outstandingRent)
        : rentSummary.totalOutstanding;
    const overdueCountDisplay = apiSummary?.overdueSchedulesCount !== undefined
        ? Number(apiSummary.overdueSchedulesCount)
        : rentSummary.overdueCount;
    const pendingCountDisplay = apiSummary?.pendingSchedulesCount !== undefined
        ? Number(apiSummary.pendingSchedulesCount)
        : rentSummary.pendingCount;

    const outstandingElement = kpiCards[3].querySelector(".kpi-num");
    if (outstandingElement) {
        outstandingElement.textContent = formatCurrency(outstandingTotal);
    }

    const outstandingSub = kpiCards[3].querySelector(".kpi-sub");
    if (outstandingSub) {
        outstandingSub.textContent = (outstandingTotal > 0 || overdueCountDisplay > 0 || pendingCountDisplay > 0)
            ? `${outstandingTenantCount} Tenants (${overdueCountDisplay} Overdue, ${pendingCountDisplay} Pending)`
            : "No outstanding rent obligations";
    }

    /* =====================================================
       C. MAINTENANCE FIGURES
       ===================================================== */

    const dashboardMaintenance = rentCheck.getMaintenanceTickets();
    const mCounts = apiSummary?.maintenanceCounts;

    const openTicketsCount = mCounts ? mCounts.open : dashboardMaintenance.filter(ticket => ticket.status === "Open").length;
    const urgentTicketsCount = mCounts ? mCounts.urgent : dashboardMaintenance.filter(ticket => ticket.status === "Open" && ticket.priority === "Urgent").length;
    const inProgressTicketsCount = mCounts ? mCounts.inProgress : dashboardMaintenance.filter(ticket => ticket.status === "In Progress").length;
    const scheduledTicketsCount = mCounts ? mCounts.scheduled : dashboardMaintenance.filter(ticket => ticket.status === "Scheduled").length;

    const maintenanceElement = kpiCards[4].querySelector(".kpi-num");
    if (maintenanceElement) {
        maintenanceElement.textContent = `${openTicketsCount} Open`;
    }

    const urgentPill = kpiCards[4].querySelector(".pill");
    if (urgentPill) {
        urgentPill.textContent = `${urgentTicketsCount} Urgent`;
    }

    const maintenanceSub = kpiCards[4].querySelector(".kpi-sub");
    if (maintenanceSub) {
        maintenanceSub.textContent = `${inProgressTicketsCount} In Progress • ${scheduledTicketsCount} Scheduled`;
    }


    /* =====================================================
       D. RENT COLLECTION ANALYTICS
       ===================================================== */

    const totals = document.querySelectorAll(
        ".chart-card .totals > div"
    );

    if (totals.length >= 3) {

        const billedElement =
            totals[0].querySelector("strong");

        const collectedElement =
            totals[1].querySelector("strong");

        const analyticsOutstandingElement =
            totals[2].querySelector("strong");


        if (billedElement) {
            billedElement.textContent =
                formatCurrency(rentSummary.totalDue);
        }

        if (collectedElement) {
            collectedElement.textContent =
                formatCurrency(rentSummary.totalPaid);
        }

        if (analyticsOutstandingElement) {
            analyticsOutstandingElement.textContent =
                formatCurrency(rentSummary.totalOutstanding);
        }

    }


    // Correct the analytics description.
    // The sample payment records do not contain billing months.
    const analyticsDescription =
        document.querySelector(".chart-card .card-sub");

    if (analyticsDescription) {
        analyticsDescription.textContent =
            "Based on recorded rent obligations and payments";
    }


    // The period selector is not connected to historical dates.
    const periodSelect =
        document.querySelector(".chart-card .select-wrap select");

    if (periodSelect && periodSelect.options.length > 0) {
        periodSelect.options[0].textContent =
            "SAMPLE RECORDS";
    }


    /* =====================================================
       E. HERO SECTION — LIVE SHARED DATA
       ===================================================== */
    const hero = document.querySelector(".hero");
    if (hero) {
        const heroStats = hero.querySelectorAll(".hero-stat");
        const rentRoll = heroStats[0]?.querySelector("strong");
        const rentRollSub = heroStats[0]?.querySelector(".hs-sub");
        const occupancy = heroStats[1]?.querySelector("strong");
        const occupancySub = heroStats[1]?.querySelector(".hs-sub");
        const heroDescription = hero.querySelector(".hero-text p");

        if (rentRoll) rentRoll.textContent = formatCurrency(propertySummary.annualRentRoll);
        if (rentRollSub) rentRollSub.textContent = "Annual rent roll from current property records";
        if (occupancy) occupancy.textContent = `${propertySummary.occupancyRate}%`;
        if (occupancySub) occupancySub.textContent = `${propertySummary.occupiedUnits} of ${propertySummary.totalUnits} units occupied`;
        if (heroDescription) {
            heroDescription.textContent = "Your properties, tenant records, rent collections, and maintenance activity in one place.";
        }
    }

    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
    const initials = name => String(name || "?").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();

    /* =====================================================
       F0. UPCOMING RENT DUE & MAINTENANCE TRIAGE LISTS
       ===================================================== */
    if (rentCheck.isBackendMode?.()) {
        const dueList = document.querySelector(".due-list");
        if (dueList) {
            const upcoming = apiSummary?.upcomingRentDue || [];
            const dueSub = dueList.closest(".card")?.querySelector(".card-sub");
            if (dueSub) {
                dueSub.textContent = `${upcoming.length} lease schedule${upcoming.length === 1 ? "" : "s"} awaiting payment`;
            }
            if (upcoming.length === 0) {
                dueList.innerHTML = `<li class="due-row"><div class="who"><strong>All caught up</strong><span>No unpaid rent schedules due</span></div></li>`;
            } else {
                dueList.innerHTML = upcoming.slice(0, 4).map(item => {
                    const days = Number(item.days_until_due ?? 0);
                    const dueLabel = days < 0
                        ? `${Math.abs(days)}d Overdue`
                        : days === 0
                            ? "Due Today"
                            : `Due in ${days} Days`;
                    const tagClass = days <= 7 ? "soon" : "later";
                    const balance = Math.max(0, Number(item.total_due || 0) - Number(item.amount_paid || 0));
                    return `<li class="due-row" data-property-id="${escapeHTML(item.property_id)}" data-tenant-user-id="${escapeHTML(item.tenant_id)}">
                        <span class="avatar orange">${escapeHTML(initials(item.tenant_name))}</span>
                        <div class="who">
                            <strong>${escapeHTML(item.tenant_name)}</strong>
                            <span>${escapeHTML(item.property_name)} • ${escapeHTML(item.unit_number)}</span>
                            <span class="amt">${formatCurrency(balance)}</span>
                        </div>
                        <div class="due-side">
                            <span class="due-tag ${tagClass}"><i class="ph ph-clock"></i> ${escapeHTML(dueLabel)}</span>
                            <button type="button" class="remind"><i class="ph ph-paper-plane-tilt"></i>Remind</button>
                        </div>
                    </li>`;
                }).join("");
            }
        }

        const tiles = document.querySelectorAll(".tiles .tile strong");
        if (tiles.length >= 3) {
            tiles[0].textContent = String(urgentTicketsCount);
            tiles[1].textContent = String(inProgressTicketsCount);
            tiles[2].textContent = String(scheduledTicketsCount);
        }

        const ticketList = document.querySelector(".ticket-list");
        if (ticketList) {
            const topTickets = dashboardMaintenance.slice(0, 4);
            if (topTickets.length === 0) {
                ticketList.innerHTML = `<li class="ticket"><p class="unit">No maintenance tickets logged yet.</p></li>`;
            } else {
                ticketList.innerHTML = topTickets.map(t => {
                    const badgeCls = t.status === "Completed"
                        ? "progress"
                        : t.status === "Scheduled"
                            ? "scheduled"
                            : t.priority === "Urgent"
                                ? "urgent"
                                : "progress";
                    return `<li class="ticket" data-ticket-id="${escapeHTML(t.id)}">
                        <div class="ticket-top">
                            <div class="ticket-meta">
                                <span class="badge ${badgeCls}">${escapeHTML(t.status.toUpperCase())}</span>
                                <span class="reported">${escapeHTML(t.dateReported || "Recent")}</span>
                            </div>
                        </div>
                        <h3>${escapeHTML(t.title)}</h3>
                        <p class="unit">${escapeHTML([t.propertyName, t.unit].filter(Boolean).join(" • "))}</p>
                        <div class="ticket-bottom">
                            <span class="vendor"><i class="ph ph-user-gear"></i> Vendor: <b>${escapeHTML(t.artisan)}</b></span>
                            <a href="maintenance.html" class="call" style="text-decoration:none;">Manage</a>
                        </div>
                    </li>`;
                }).join("");
            }
        }
    }

    /* =====================================================
       F. RECENT PAYMENTS — RENDER ALL SAVED PAYMENT RECORDS
       ===================================================== */
    const transactionBody = document.querySelector(".txn tbody");
    if (transactionBody) {
       const payments = [...rentCheck.getPayments()]
            .sort((a, b) => {
                const dateA = a.date ? new Date(a.date).getTime() : 0;
                const dateB = b.date ? new Date(b.date).getTime() : 0;
                return dateB - dateA;
            })
            .slice(0, 5);
        const formatDate = value => {
            if (!value) return "Date not recorded";
            const date = new Date(value);
            return Number.isNaN(date.getTime()) ? "Date not recorded" : date.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
        };
        const statusClass = value => {
            const status = String(value || "Pending").toLowerCase();
            if (status === "overdue") return "pending";
            return ["paid", "pending"].includes(status) ? status : "pending";
        };
        transactionBody.innerHTML = payments.length === 0
            ? `<tr><td colspan="5" class="empty-row">No payment transactions recorded yet.</td></tr>`
            : payments.map(payment => {
            const name = escapeHTML(payment.tenantName || "Unassigned tenant");
            const estateUnit = [payment.propertyName, payment.unit].filter(Boolean).join(" • ") || "Property/unit not recorded";
            const status = String(payment.status || "Pending");
            const method = payment.method || "Channel not recorded";
            return `<tr>
                <td><div class="tenant"><span class="avatar green">${escapeHTML(initials(payment.tenantName))}</span><div class="who"><strong>${name}</strong><span>${escapeHTML(estateUnit)}</span></div></div></td>
                <td><span class="date">${escapeHTML(formatDate(payment.date))}</span><span class="tag bank">${escapeHTML(method)}</span></td>
                <td class="amount">${formatCurrency(payment.amount)}</td>
                <td><span class="status ${statusClass(status)}">${escapeHTML(status.toUpperCase())}</span></td>
                <td><button type="button" class="act" aria-label="Open payment ledger" onclick="window.location.href='payment.html'"><i class="ph ph-eye"></i></button></td>
            </tr>`;
        }).join("");

        const transactionFooter = transactionBody.closest(".card")?.querySelector(".card-foot span");
        if (transactionFooter) transactionFooter.textContent = `Showing ${payments.length} payment records`;
    }

  
/* =====================================================
   G. RENT COLLECTION ANALYTICS
   Original Figma stacked chart, using dated rent obligations only.
===================================================== */

function renderRentCollectionChart() {
    const rentCheck = window.RentCheckData;
    if (!rentCheck || typeof rentCheck.getRentObligations !== "function") {
        return;
    }

    const chartCard = document.querySelector(".chart-card");
    if (!chartCard) return;

    const cols = chartCard.querySelector(".cols");
    const totals = chartCard.querySelectorAll(".totals > div strong");
    const legend = chartCard.querySelector(".legend");
    const stackBar = chartCard.querySelector(".stack-bar");
    const description = chartCard.querySelector(".card-sub");

    if (!cols) return;

    const apiAnalytics = rentCheck.isBackendMode?.() ? rentCheck.getDashboardApiAnalytics?.() : null;
    const scheduleMonths = Array.isArray(apiAnalytics?.monthlySchedules) ? apiAnalytics.monthlySchedules : [];

    let months;
    const monthData = {};

    if (rentCheck.isBackendMode?.()) {
        if (scheduleMonths.length > 0) {
            months = scheduleMonths.slice(-6).map(item => {
                const [y, m] = String(item.month).split('-');
                const dt = new Date(Number(y), Number(m) - 1, 1);
                const label = dt.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                monthData[item.month] = {
                    billed: Number(item.billed || 0),
                    paid: Number(item.paid || 0),
                    pending: Number(item.pending || 0),
                    overdue: Number(item.overdue || 0)
                };
                return { key: item.month, label };
            });
        } else {
            const now = new Date();
            months = [];
            for (let i = 5; i >= 0; i--) {
                const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
                const label = dt.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                months.push({ key, label });
                monthData[key] = { billed: 0, paid: 0, pending: 0, overdue: 0 };
            }
        }
    } else {
        months = [
            { key: "2026-06", label: "JUN" },
            { key: "2026-07", label: "JUL" },
            { key: "2026-08", label: "AUG" },
            { key: "2026-09", label: "SEP" },
            { key: "2026-10", label: "OCT" },
            { key: "2026-11", label: "NOV" }
        ];

        months.forEach(month => {
            monthData[month.key] = {
                billed: 0,
                paid: 0,
                pending: 0,
                overdue: 0
            };
        });
    }

    const money = value =>
        `₦${Math.round(value).toLocaleString("en-NG")}`;

    // Use rentPeriod as the billing month.
    function getMonthKey(obligation) {
        const period = String(obligation.rentPeriod || "").trim();
        const match = period.match(/^(\d{4})-(\d{2})/);

        if (!match) return null;

        const monthNumber = Number(match[2]);

        if (monthNumber < 1 || monthNumber > 12) return null;

        return `${match[1]}-${match[2]}`;
    }

    if (!rentCheck.isBackendMode?.()) {
        const figmaDemoData = {
            "2026-06": { billed: 6500000, paid: 6200000, pending: 300000, overdue: 0 },
            "2026-07": { billed: 6400000, paid: 5600000, pending: 400000, overdue: 400000 },
            "2026-08": { billed: 7100000, paid: 6800000, pending: 300000, overdue: 0 },
            "2026-09": { billed: 6000000, paid: 5400000, pending: 300000, overdue: 300000 },
            "2026-10": { billed: 4700000, paid: 3400000, pending: 900000, overdue: 400000 }
        };

        Object.entries(figmaDemoData).forEach(([monthKey, values]) => {
            if (monthData[monthKey]) {
                monthData[monthKey] = { ...values };
            }
        });

        rentCheck.getRentObligations().forEach(obligation => {
            if (obligation.source === "demo-only") return;

            const monthKey = getMonthKey(obligation);
            if (monthKey !== "2026-11") return;
            const month = monthData[monthKey];
            if (!month) return;

            const amountDue = Number(obligation.amountDue);
            const amountPaid = Number(obligation.amountPaid);

            if (!Number.isFinite(amountDue) || !Number.isFinite(amountPaid) || amountDue <= 0 || amountPaid < 0) {
                return;
            }

            const status = rentCheck.calculateRentObligationStatus
                ? rentCheck.calculateRentObligationStatus(obligation)
                : obligation.status;

            if (!["Paid", "Pending", "Overdue"].includes(status)) return;

            const paid = Math.min(amountDue, amountPaid);
            const balance = Math.max(0, amountDue - paid);
            month.billed += amountDue;
            month.paid += paid;
            if (status === "Pending") month.pending += balance;
            if (status === "Overdue") month.overdue += balance;
        });
    }

    // Calculate totals for the six displayed months.
    const totalsData = months.reduce((result, month) => {
        const item = monthData[month.key];

        result.billed += item.billed;
        result.paid += item.paid;
        result.pending += item.pending;
        result.overdue += item.overdue;

        return result;
    }, {
        billed: 0,
        paid: 0,
        pending: 0,
        overdue: 0
    });

    const outstanding = totalsData.pending + totalsData.overdue;

    if (totals[0]) totals[0].textContent = money(totalsData.billed);
    if (totals[1]) totals[1].textContent = money(totalsData.paid);
    if (totals[2]) totals[2].textContent = money(outstanding);

    if (description) {
        description.textContent =
            "Monthly billing breakdown from recorded rent obligations (Jun–Nov 2026)";
    }

    const hasRecords = totalsData.billed > 0;

    if (!hasRecords) {
        cols.innerHTML = `
            <p class="chart-empty-state">
                No dated rent-obligation records are available
                for June–November 2026.
            </p>
        `;
    } else {
      const chartMaximum = 10000000;

        cols.innerHTML = months.map(month => {
            const item = monthData[month.key];
            const height = Math.min(
                100,
                (item.billed / chartMaximum) * 100
            );

            return `
                <div class="col" tabindex="0">
                    <div class="tip">
                        <b>${month.label} 2026</b>
                        Billed: ${money(item.billed)}<br>
                        Paid: ${money(item.paid)}<br>
                        Pending: ${money(item.pending)}<br>
                        Overdue: ${money(item.overdue)}
                    </div>

                    <div class="slot">
                        <div class="bar" style="--t:${height}">                            <span class="seg paid" style="--v:${item.paid}"></span>
                            <span class="seg pending" style="--v:${item.pending}"></span>
                            <span class="seg overdue" style="--v:${item.overdue}"></span>
                        </div>
                    </div>

                    <div class="lbl">${month.label}</div>
                </div>
            `;
        }).join("");
    }

    const percentage = amount =>
        totalsData.billed > 0
            ? ((amount / totalsData.billed) * 100).toFixed(1)
            : "0.0";

    // Update the original legend and preserve its existing hint.
    if (legend) {
        const hint = legend.querySelector(".hint");
        const hintMarkup = hint ? hint.outerHTML : "";

        legend.innerHTML = `
            <span>
                <i class="sw paid"></i>
                Paid ${percentage(totalsData.paid)}%
            </span>

            <span>
                <i class="sw pending"></i>
                Pending ${percentage(totalsData.pending)}%
            </span>

            <span>
                <i class="sw overdue"></i>
                Overdue ${percentage(totalsData.overdue)}%
            </span>

            ${hintMarkup}
        `;
    }

    // Update the original bottom summary bar.
    if (stackBar) {
        const segments = stackBar.querySelectorAll("span");

        const values = [
            totalsData.paid,
            totalsData.pending,
            totalsData.overdue
        ];

        segments.forEach((segment, index) => {
            segment.style.setProperty(
                "--w",
                `${percentage(values[index])}%`
            );
        });
    }
};

// Initial render.
renderRentCollectionChart();

// Refresh when rent obligations are saved or updated.
window.addEventListener(
    "rentcheck:rent-obligations-updated",
    renderRentCollectionChart
);


    /* =====================================================
       H. DASHBOARD DATA SUMMARY
       ===================================================== */
    const dashboardSummary =
        rentCheck.getDashboardSummary();

    console.log(
        "RentCheck Dashboard data loaded:",
        dashboardSummary
    );
}

connectDashboardToSharedData();


/* =========================================================
   6. RENTCHECK DASHBOARD GLOBAL SEARCH

   Searches the temporary shared RentCheckData records.

   Searches:
   - Properties
   - Tenants
   - Payments
   - Maintenance tickets

   This section only runs on the Dashboard page.
   ========================================================= */

(function connectDashboardGlobalSearch() {

    const rentCheck = window.RentCheckData;

    const searchInput = document.getElementById("propertySearch");
    const resultsContainer = document.getElementById("globalSearchResults");

    // Do not run on pages without the Dashboard search results container.
    if (!searchInput || !resultsContainer) return;

    if (!rentCheck) {
        console.error("RentCheck: Global search could not access RentCheckData.");
        return;
    }


    // Safely convert a record's values into searchable text.
    function getSearchableText(record) {

        if (!record || typeof record !== "object") return "";

        return Object.values(record)
            .map(value => {

                if (value === null || value === undefined) return "";

                if (Array.isArray(value)) {
                    return value.join(" ");
                }

                if (typeof value === "object") {
                    return getSearchableText(value);
                }

                return String(value);

            })
            .join(" ")
            .toLowerCase();

    }


    // Get the first available value from a record.
    function getFirstValue(record, fields) {

        for (const field of fields) {

            const value = record?.[field];

            if (value !== null && value !== undefined && value !== "") {
                return String(value);
            }

        }

        return "";

    }


    // Build a useful description for each search result.
    function getResultDescription(record, type) {

        if (type === "Property") {

            const location = getFirstValue(record, [
                "location",
                "address",
                "area"
            ]);

            const units = record.totalUnits !== undefined
                ? `${record.totalUnits} units`
                : "";

            return [location, units].filter(Boolean).join(" • ");

        }


        if (type === "Tenant") {

            const property = getFirstValue(record, [
                "propertyName",
                "sourcePropertyName",
                "estate"
            ]);

            const unit = getFirstValue(record, [
                "unit",
                "unitNumber",
                "apartment"
            ]);

            return [property, unit].filter(Boolean).join(" • ");

        }


        if (type === "Payment") {

            const receipt = getFirstValue(record, [
                "receiptId",
                "receiptNumber"
            ]);

            const tenant = getFirstValue(record, [
                "tenantName",
                "tenant"
            ]);

            const amount = record.amount !== undefined
                ? "₦" + Number(record.amount).toLocaleString("en-NG")
                : "";

            return [receipt, tenant, amount].filter(Boolean).join(" • ");

        }


        if (type === "Maintenance") {

            const property = getFirstValue(record, [
                "propertyName",
                "estate"
            ]);

            const status = getFirstValue(record, [
                "status"
            ]);

            return [property, status].filter(Boolean).join(" • ");

        }

        return "";

    }


    // Collect records from the shared data layer.
    function getAllSearchRecords() {

        const results = [];


        // Properties.
        const properties = rentCheck.getProperties?.() || [];

        properties.forEach(property => {

            results.push({
                record: property,
                type: "Property",
                title: getFirstValue(property, [
                    "name",
                    "propertyName",
                    "title"
                ]),
                url: `properties.html?estate=${encodeURIComponent(property.id || "")}`
            });

        });


        // Tenants.
        const tenants = rentCheck.getTenants?.() || [];

        tenants.forEach(tenant => {

            results.push({
                record: tenant,
                type: "Tenant",
                title: getFirstValue(tenant, [
                    "name",
                    "tenantName",
                    "fullName"
                ]),
                url: "Tenant.html"
            });

        });


        // Additional Dashboard tenant references, if available.
        const additionalTenants =
            rentCheck.getAdditionalTenantReferences?.() || [];

        additionalTenants.forEach(tenant => {

            results.push({
                record: tenant,
                type: "Tenant",
                title: getFirstValue(tenant, [
                    "name",
                    "tenantName",
                    "fullName"
                ]),
                url: "Tenant.html"
            });

        });


        // Payments from both data sources.
        const payments = rentCheck.getPayments?.() || [];

        payments.forEach(payment => {

            results.push({
                record: payment,
                type: "Payment",
                title: getFirstValue(payment, [
                    "receiptId",
                    "receiptNumber",
                    "tenantName",
                    "tenant"
                ]) || "Payment Record",
                url: "payment.html"
            });

        });


        // Maintenance tickets from both data sources.
        const maintenanceTickets =
            rentCheck.getMaintenanceTickets?.() || [];

        maintenanceTickets.forEach(ticket => {

            results.push({
                record: ticket,
                type: "Maintenance",
                title: getFirstValue(ticket, [
                    "title",
                    "issue",
                    "subject",
                    "description"
                ]) || "Maintenance Request",
                url: "maintenance.html"
            });

        });


        return results.filter(result => result.title);

    }


    // Display a message inside the results dropdown.
    function showSearchMessage(message) {

        const paragraph = document.createElement("p");

        paragraph.className = "search-no-results";
        paragraph.textContent = message;

        resultsContainer.replaceChildren(paragraph);
        resultsContainer.hidden = false;

        searchInput.setAttribute("aria-expanded", "true");

    }


    // Create and display matching search results.
    function renderSearchResults() {

        const searchTerm = searchInput.value.trim().toLowerCase();

        // Clear results when the search field is empty.
        if (!searchTerm) {

            resultsContainer.replaceChildren();
            resultsContainer.hidden = true;

            searchInput.setAttribute("aria-expanded", "false");

            return;

        }


        const allRecords = getAllSearchRecords();


        // Find matching records.
        const matchingRecords = allRecords.filter(item => {

            const searchableText = [
                item.title,
                item.type,
                getResultDescription(item.record, item.type),
                getSearchableText(item.record)
            ].join(" ").toLowerCase();

            return searchableText.includes(searchTerm);

        }).slice(0, 8);


        // Show an empty state if nothing matches.
        if (matchingRecords.length === 0) {

            showSearchMessage("No matching RentCheck records found.");

            return;

        }


        // Build the result elements.
        const resultElements = matchingRecords.map(item => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "search-result";
            button.setAttribute("role", "option");

            const type = document.createElement("span");
            type.className = "search-result-type";
            type.textContent = item.type;

            const title = document.createElement("span");
            title.className = "search-result-title";
            title.textContent = item.title;

            const description = document.createElement("span");
            description.className = "search-result-description";
            description.textContent =
                getResultDescription(item.record, item.type);

            button.append(type, title, description);

            button.addEventListener("click", () => {

                if (!item.record.id && item.type === "Property") {
                    window.location.href = "properties.html";
                    return;
                }

                window.location.href = item.url;

            });

            return button;

        });


        resultsContainer.replaceChildren(...resultElements);
        resultsContainer.hidden = false;

        searchInput.setAttribute("aria-expanded", "true");

    }


    // Search as the user types.
    searchInput.addEventListener("input", renderSearchResults);


    // Close results when clicking outside the search area.
    document.addEventListener("click", event => {

        if (!resultsContainer.parentElement.contains(event.target)) {

            resultsContainer.hidden = true;
            searchInput.setAttribute("aria-expanded", "false");

        }

    });


    // Close results when Escape is pressed.
    searchInput.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            resultsContainer.hidden = true;
            searchInput.setAttribute("aria-expanded", "false");

        }

    });


})();

// Refresh dashboard when payment records change
function refreshRentCheckDashboard() {
    if (document.querySelector(".kpis .kpi")) {
        connectDashboardToSharedData();
    }
    refreshSidebarCounts();
}

window.addEventListener("rentcheck:payments-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:properties-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:tenants-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:caretakers-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:maintenance-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:notices-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:rent-obligations-updated", refreshRentCheckDashboard);
window.addEventListener("rentcheck:data-updated", refreshRentCheckDashboard);

/* =========================================================
   LIVE SIDEBAR COUNTS — SHARED DATA LAYER
   ========================================================= */
function refreshSidebarCounts() {
    const data = window.RentCheckData;
    if (!data) return;

    const properties = data.getProperties();
    const propertyCount = properties.length;
    const tenantCount = data.getTenants().filter(item => item.status !== "Inactive").length;
    const caretakerCount = data.getCaretakers().filter(item => item.status === "Active").length;
    const maintenance = data.getMaintenanceSummary();
    const openMaintenance = data.getMaintenanceTickets().filter(item =>
        !["Completed", "Cancelled"].includes(item.status)
    ).length;
    const noticeCount = data.getNotices().length;
    const paymentCount = data.getPayments().length;

    // Keep the correct navigation item highlighted on every management page.
    const currentPage = (window.location.pathname.split("/").pop() || "dashboard.html").toLowerCase();
    document.querySelectorAll(".side-nav a.nav-item").forEach(link => {
        const target = (link.getAttribute("href") || "").split("?")[0].split("#")[0].toLowerCase();
        const active = target === currentPage;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });

    document.querySelectorAll('.side-nav a[href="properties.html"] .chip').forEach(el => el.textContent = propertyCount);
    document.querySelectorAll('.side-nav a[href="Tenant.html"] .nav-note').forEach(el => el.textContent = `${tenantCount} Active`);
    document.querySelectorAll('.side-nav a[href="caretaker.html"] .chip').forEach(el => el.textContent = `${caretakerCount} Active`);
    document.querySelectorAll('.side-nav a[href="maintenance.html"] .chip').forEach(el => el.textContent = `${openMaintenance} Open`);
    document.querySelectorAll('.side-nav a[href="notice.letters.html"] .chip').forEach(el => el.textContent = noticeCount);
    document.querySelectorAll('.side-nav a[href="payment.html"] .chip').forEach(el => el.textContent = `${paymentCount} Records`);

    const estateMeta = document.querySelector(".estate-meta");
    if (estateMeta) {
        const totalUnits = properties.reduce((sum, property) => sum + Number(property.totalUnits || 0), 0);
        estateMeta.textContent = `(${propertyCount} Estates • ${totalUnits} Units)`;
    }
}

document.addEventListener("DOMContentLoaded", refreshSidebarCounts);
window.addEventListener("storage", event => {
    if (!event.key || Object.values(window.RentCheckData?.storageKeys || {}).includes(event.key)) {
        refreshSidebarCounts();
        if (document.querySelector(".kpis .kpi")) connectDashboardToSharedData();
    }
});

// Refresh Dashboard when payments change in another browser tab.
window.addEventListener("storage", function (event) {

    if (
        event.key === "rentcheckPayments" &&
        document.querySelector(".kpis .kpi")
    ) {
        connectDashboardToSharedData();
    }

});


/* =========================================================
   7. SHARED UI UTILITIES, SIGN OUT, SIDEBAR SYNC &
      CROSS-PAGE CONNECTIONS
   ========================================================= */

(function initSharedConnections() {
    "use strict";

    const PROFILE_STORAGE_KEY = "rentcheckLandlordProfile";

    function showToast(message, variant = "success") {
        if (!message) return;

        let stack = document.getElementById("rentcheckToastStack");
        if (!stack) {
            stack = document.createElement("div");
            stack.id = "rentcheckToastStack";
            Object.assign(stack.style, {
                position: "fixed",
                right: "20px",
                bottom: "20px",
                zIndex: "9999",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                maxWidth: "360px"
            });
            document.body.appendChild(stack);
        }

        const toast = document.createElement("div");
        const isError = variant === "error";
        const isInfo = variant === "info";
        Object.assign(toast.style, {
            backgroundColor: isError ? "#991b1b" : isInfo ? "#1e3a8a" : "#173f35",
            color: "#ffffff",
            padding: "12px 16px",
            borderRadius: "10px",
            fontSize: "13px",
            fontFamily: "Poppins, sans-serif",
            boxShadow: "0 10px 25px rgba(0,0,0,0.18)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            opacity: "0",
            transform: "translateY(8px)",
            transition: "opacity 0.2s ease, transform 0.2s ease"
        });

        const icon = document.createElement("i");
        icon.className = isError
            ? "ph ph-warning-circle"
            : isInfo
                ? "ph ph-info"
                : "ph ph-check-circle";
        icon.style.fontSize = "18px";

        const text = document.createElement("span");
        text.textContent = message;

        toast.append(icon, text);
        stack.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = "1";
            toast.style.transform = "translateY(0)";
        });

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(8px)";
            setTimeout(() => toast.remove(), 220);
        }, 3600);
    }

    function addNotification({ title, message, type = "rent" }) {
        if (!title || !message) return;

        const newItem = {
            id: Date.now(),
            title,
            message,
            type,
            time: "Just now",
            isRead: false
        };

        notifications = [newItem, ...notifications].slice(0, 20);
        saveNotifications();
        if (typeof renderNotifications === "function") {
            renderNotifications();
        }
    }

    function getSavedProfile() {
        const storedUser = window.RentCheckAPI?.getStoredUser?.();
        if (storedUser) {
            return {
                title: storedUser.title || "",
                fullName: storedUser.fullName || `${storedUser.firstName || ""} ${storedUser.lastName || ""}`.trim() || "Landlord",
                phone: storedUser.phone || "",
                email: storedUser.email || "",
                portfolioTitle: storedUser.estateTitle || "Your Portfolio"
            };
        }

        const defaults = {
            title: "Chief",
            fullName: "Babatunde Adeyemi",
            phone: "08012324354",
            email: "babatundeproperties@gmail.com",
            portfolioTitle: "Adeyemi Estate Holdings"
        };

        try {
            const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
            const profile = raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
            const sessionRaw = localStorage.getItem("rentcheckSession");
            if (!sessionRaw) return profile;

            const session = JSON.parse(sessionRaw);
            const sameAccount = session.email && profile.email &&
                session.email.toLowerCase() === profile.email.toLowerCase();
            if (sameAccount) return profile;

            return {
                ...profile,
                title: session.title || "",
                fullName: session.fullName || "Landlord",
                phone: session.phone || "",
                email: session.email || "",
                portfolioTitle: session.portfolioTitle || "Your Portfolio"
            };
        } catch (error) {
            return defaults;
        }
    }

    function getInitials(name) {
        const parts = String(name || "BA").trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "BA";
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    function syncSidebarAndProfile() {
        const profile = getSavedProfile();
        const displayName = `${profile.title ? profile.title + " " : ""}${profile.fullName}`.trim();

        const userCardStrong = document.querySelector(".user-card strong");
        const userCardSpan = document.querySelector(".user-card span:not(.user-avatar)");
        const userAvatar = document.querySelector(".user-avatar");

        if (userCardStrong) userCardStrong.textContent = displayName;
        if (userCardSpan) userCardSpan.textContent = profile.portfolioTitle;
        if (userAvatar) userAvatar.textContent = getInitials(profile.fullName);

        const heroHeading = document.querySelector(".hero-text h1");
        if (heroHeading) {
            const hour = new Date().getHours();
            const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
            heroHeading.innerHTML = `${greeting},<br>${displayName} 👋`;
        }

        const rentCheck = window.RentCheckData;
        if (!rentCheck) return;

        const properties = rentCheck.getProperties?.() || [];
        const tenants = rentCheck.getTenants?.() || [];
        const caretakers = rentCheck.getCaretakers?.() || [];
        const tickets = rentCheck.getMaintenanceTickets?.() || [];
        const notices = rentCheck.getNotices?.() || [];

        const propBadge = document.querySelector('.side-nav a[href="properties.html"] .chip');
        if (propBadge) propBadge.textContent = String(properties.length);

        const tenantBadge = document.querySelector('.side-nav a[href="Tenant.html"] .chip');
        if (tenantBadge) {
            const totalUnitsOccupied = properties.reduce((sum, p) => sum + Number(p.occupiedUnits || 0), 0);
            const count = Math.max(tenants.length, totalUnitsOccupied);
            tenantBadge.textContent = `${count} Active`;
        }

        const caretakerBadge = document.querySelector('.side-nav a[href="caretaker.html"] .chip');
        if (caretakerBadge) {
            const activeCount = caretakers.filter(c => c.status === "Active").length;
            caretakerBadge.textContent = `${activeCount || caretakers.length} Active`;
        }

        const maintBadge = document.querySelector('.side-nav a[href="maintenance.html"] .chip');
        if (maintBadge) {
            const openCount = tickets.filter(t => !["Completed", "Cancelled"].includes(t.status)).length;
            maintBadge.textContent = `${openCount || tickets.filter(t => t.status === "Open").length} Open`;
        }

        const noticeBadge = document.querySelector('.side-nav a[href="notice.letters.html"] .chip');
        if (noticeBadge) noticeBadge.textContent = String(notices.length);

        const estateMeta = document.querySelector(".estate-meta");
        if (estateMeta) {
            const totalUnits = properties.reduce((sum, p) => sum + Number(p.totalUnits || 0), 0);
            estateMeta.textContent = `(${properties.length} Estates • ${totalUnits} Units)`;
        }
    }

    function openSignOutModal() {
        let modal = document.getElementById("rentcheckSignOutModal");

        if (!modal) {
            modal = document.createElement("div");
            modal.id = "rentcheckSignOutModal";
            Object.assign(modal.style, {
                position: "fixed",
                inset: "0",
                backgroundColor: "rgba(0, 0, 0, 0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: "10000",
                padding: "16px"
            });

            modal.innerHTML = `
                <div role="dialog" aria-modal="true" aria-labelledby="signOutModalTitle" style="background:#ffffff;border-radius:14px;max-width:380px;width:100%;padding:28px 24px;box-shadow:0 20px 45px rgba(0,0,0,0.22);text-align:center;font-family:Poppins,sans-serif;">
                    <h3 id="signOutModalTitle" style="margin:0 0 18px;font-size:16px;font-weight:500;color:#111827;">Are You Sure You Want To Sign Out?</h3>
                    <div style="display:flex;justify-content:center;gap:14px;">
                        <button type="button" id="cancelSignOutBtn" style="padding:8px 20px;border-radius:7px;border:1px solid #173f35;background:#ffffff;color:#111827;font-size:14px;cursor:pointer;font-family:inherit;">Cancel</button>
                        <button type="button" id="confirmSignOutBtn" style="padding:8px 20px;border-radius:7px;border:none;background:#ac0003;color:#eaf2ec;font-size:14px;cursor:pointer;font-family:inherit;">Confirm</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            modal.addEventListener("click", (event) => {
                if (event.target === modal) modal.style.display = "none";
            });

            modal.querySelector("#cancelSignOutBtn").addEventListener("click", () => {
                modal.style.display = "none";
            });

            modal.querySelector("#confirmSignOutBtn").addEventListener("click", async () => {
                try {
                    if (window.RentCheckAPI?.getToken()) {
                        await window.RentCheckAPI.request("/auth/logout", {
                            method: "POST",
                            skipAuthRedirect: true,
                        }).catch(() => {});
                    }
                    window.RentCheckAPI?.clearAuth?.();
                    localStorage.removeItem("rentcheckSession");
                    sessionStorage.removeItem("signupEmail");
                    sessionStorage.removeItem("signupPhone");
                    sessionStorage.removeItem("signupAccount");
                } catch (error) {}
                window.location.href = "index.html";
            });
        }

        modal.style.display = "flex";
    }

    document.querySelectorAll(".signout").forEach(btn => {
        btn.addEventListener("click", openSignOutModal);
    });

    /* ---------------- FALLBACK TOPBAR POPUPS ---------------- */
    const rentCheck = window.RentCheckData;
    const hasPaymentScript = Boolean(document.querySelector('script[src*="payment.js"]'));
    const hasTenantScript = Boolean(document.querySelector('script[src*="tenant.js"]'));
    const hasCaretakerScript = Boolean(document.querySelector('script[src*="caretaker.js"]'));
    const hasPropertiesScript = Boolean(document.querySelector('script[src*="properties.js"]'));

    if (rentCheck && !hasPaymentScript) {
        const paymentForm = document.getElementById("paymentForm");
        const paymentPop = document.getElementById("paymentPop");
        const paymentTenantSelect = paymentForm?.querySelector('[name="tenant"]');

        if (paymentTenantSelect) {
            const tenants = rentCheck.getTenants();
            if (tenants.length > 0) {
                const placeholder = document.createElement("option");
                placeholder.value = "";
                placeholder.textContent = "Select a tenant";
                const opts = tenants.map(t => {
                    const opt = document.createElement("option");
                    const prop = rentCheck.getPropertyById(t.propertyId);
                    opt.value = t.id;
                    opt.textContent = `${t.name} (${prop ? prop.name : "Property"} • ${t.unit || "Unit"})`;
                    return opt;
                });
                paymentTenantSelect.replaceChildren(placeholder, ...opts);
            }
        }

        if (paymentForm) {
            paymentForm.addEventListener("submit", (event) => {
                event.preventDefault();
                const tenantId = paymentForm.elements.namedItem("tenant")?.value || "";
                const amount = Number(paymentForm.elements.namedItem("amount")?.value || 0);
                const date = paymentForm.elements.namedItem("paymentDate")?.value || new Date().toISOString().slice(0, 10);
                const method = paymentForm.elements.namedItem("paymentMethod")?.value || "Bank Transfer";

                const tenant = rentCheck.getTenantById(tenantId);
                if (!tenant || !amount) {
                    showToast("Please select a tenant and enter a valid amount.", "error");
                    return;
                }

                const prop = rentCheck.getPropertyById(tenant.propertyId);
                const receiptId = `RC-2026-${Math.floor(100 + Math.random() * 899)}`;
                const payments = rentCheck.getPayments();
                const newPayment = {
                    id: `payment-${Date.now()}`,
                    receiptId,
                    tenantId: tenant.id,
                    tenantName: tenant.name,
                    propertyId: tenant.propertyId,
                    propertyName: prop ? prop.name : "Estate",
                    unit: tenant.unit || "",
                    amount,
                    date,
                    method,
                    status: "Paid",
                    source: "payment-page",
                    needsReview: false
                };

                rentCheck.savePayments([newPayment, ...payments]);
                paymentForm.reset();
                if (paymentPop?.hidePopover) paymentPop.hidePopover();

                addNotification({
                    title: "Payment Received",
                    message: `${tenant.name} paid ₦${amount.toLocaleString("en-NG")} (${receiptId}).`,
                    type: "payment"
                });
                showToast("Payment posted! Opening Payments ledger...");
                setTimeout(() => { window.location.href = "payment.html"; }, 900);
            });
        }
    }

    if (rentCheck && !hasTenantScript) {
        const tenantForm = document.getElementById("tenantOnboardForm");
        const tenantPop = document.getElementById("tenantPop");
        const tenantRentInput = document.getElementById("tenantRent");
        const tenantDepositInput = document.getElementById("tenantDeposit");
        const tenantUnitSelect = document.getElementById("tenantUnit");

        function populateFallbackVacantUnits() {
            if (!tenantUnitSelect) return;
            const properties = rentCheck.getProperties();
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "Select a vacant unit";
            const options = [placeholder];
            properties.forEach(prop => {
                const unitObjs = Array.isArray(prop.vacantUnitObjects) && prop.vacantUnitObjects.length
                    ? prop.vacantUnitObjects
                    : (prop.vacantUnits || []).map(name => ({ id: "", unit_number: name }));
                unitObjs.forEach(unit => {
                    const opt = document.createElement("option");
                    opt.value = `${prop.id}::${unit.id || ""}::${unit.unit_number}`;
                    opt.textContent = `${prop.name} · ${unit.unit_number}`;
                    options.push(opt);
                });
            });
            tenantUnitSelect.replaceChildren(...options);
        }

        populateFallbackVacantUnits();
        window.addEventListener("rentcheck:properties-updated", populateFallbackVacantUnits);

        if (tenantRentInput && tenantDepositInput) {
            tenantRentInput.addEventListener("input", () => {
                const rent = Number(tenantRentInput.value || 0);
                tenantDepositInput.value = rent > 0
                    ? `₦${Math.round(rent * 0.1).toLocaleString("en-NG")}`
                    : "";
            });
        }

        if (tenantForm) {
            tenantForm.addEventListener("submit", async (event) => {
                event.preventDefault();
                const name = document.getElementById("tenantLegalName")?.value.trim() || "";
                const rent = Number(document.getElementById("tenantRent")?.value || 0);
                const unitValue = document.getElementById("tenantUnit")?.value || "";
                const phone = document.getElementById("tenantPhone")?.value.trim() || "";
                const startDate = document.getElementById("tenancyStartDate")?.value || new Date().toISOString().slice(0, 10);
                const endDate = document.getElementById("tenancyEndDate")?.value || new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
                const serviceCharge = Number(document.getElementById("tenantServiceCharge")?.value || 0);

                if (!name || !rent || !unitValue || !phone) {
                    showToast("Please complete all required tenant fields.", "error");
                    return;
                }

                const parts = unitValue.split("::");
                const propertyId = parts[0];
                const unitId = parts.length >= 3 ? parts[1] : "";
                const unitName = parts.length >= 3 ? parts[2] : parts[1];

                if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                    try {
                        if (!unitId) {
                            throw new Error("Select a valid vacant unit from a saved property.");
                        }
                        const res = await window.RentCheckAPI.request("/tenancies/onboard", {
                            method: "POST",
                            body: JSON.stringify({
                                propertyId: Number(propertyId),
                                unitId: Number(unitId),
                                fullName: name,
                                phone,
                                agreedRent: rent,
                                serviceCharge,
                                cautionDeposit: Math.round(rent * 0.1),
                                startDate,
                                endDate,
                                paymentFrequency: "annually",
                            }),
                        });
                        await rentCheck.syncFromBackend({ force: true });
                        tenantForm.reset();
                        if (tenantDepositInput) tenantDepositInput.value = "";
                        if (tenantPop?.hidePopover) tenantPop.hidePopover();
                        const inviteCode = res.data?.inviteCode;
                        showToast(inviteCode ? `Invited ${name}! Code: ${inviteCode}` : `${name} onboarded!`);
                    } catch (err) {
                        showToast(err.message || "Could not onboard tenant.", "error");
                    }
                    return;
                }

                const properties = rentCheck.getProperties();
                const prop = properties.find(p => p.id === propertyId);
                if (prop) {
                    prop.vacantUnits = (prop.vacantUnits || []).filter(u => u !== unitName);
                    prop.occupiedUnits = Math.min(prop.totalUnits, Number(prop.occupiedUnits || 0) + 1);
                    rentCheck.saveProperties(properties);
                }

                const tenants = rentCheck.getTenants();
                const newTenant = {
                    id: `tenant-${Date.now()}`,
                    name,
                    propertyId,
                    unit: unitName || "",
                    annualRent: rent,
                    cautionDeposit: Math.round(rent * 0.1),
                    serviceCharge,
                    phone,
                    startDate,
                    endDate,
                    kycVerified: true,
                    status: "Active",
                    source: "tenant-page"
                };

                rentCheck.saveTenants([...tenants, newTenant]);
                tenantForm.reset();
                if (tenantPop?.hidePopover) tenantPop.hidePopover();

                addNotification({
                    title: "New Tenant",
                    message: `${name} onboarded to ${prop ? prop.name : propertyId} (${unitName}).`,
                    type: "tenant"
                });
                syncSidebarAndProfile();
                showToast("Tenant onboarded! Opening Tenant directory...");
                setTimeout(() => { window.location.href = "Tenant.html"; }, 900);
            });
        }
    }

    if (rentCheck && !hasCaretakerScript) {
        const caretakerForm = document.getElementById("caretakerForm");
        const caretakerPop = document.getElementById("caretakerPop");
        const caretakerProperty = document.getElementById("caretakerProperty");

        function populateFallbackCaretakerProps() {
            if (!caretakerProperty) return;
            const properties = rentCheck.getProperties();
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "Select property";
            const opts = properties.map(p => {
                const opt = document.createElement("option");
                opt.value = p.id;
                opt.textContent = p.name;
                return opt;
            });
            caretakerProperty.replaceChildren(placeholder, ...opts);
        }

        populateFallbackCaretakerProps();
        window.addEventListener("rentcheck:properties-updated", populateFallbackCaretakerProps);

        if (caretakerForm) {
            caretakerForm.addEventListener("submit", async (event) => {
                event.preventDefault();
                const name = document.getElementById("caretakerName")?.value.trim() || "";
                const email = document.getElementById("caretakerEmail")?.value.trim() || "";
                const phone = document.getElementById("caretakerPhone")?.value.trim() || "";
                const propertyId = document.getElementById("caretakerProperty")?.value || "";
                const role = document.getElementById("caretakerRole")?.value || "Caretaker";
                const rentRaw = document.getElementById("agreedRent")?.value.trim() || "";
                const maintPerm = Boolean(document.getElementById("maintenancePermission")?.checked);
                const cashPerm = Boolean(document.getElementById("cashPaymentPermission")?.checked);

                if (!name || !email || !phone || !propertyId) {
                    showToast("Please complete all required caretaker fields.", "error");
                    return;
                }

                if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                    try {
                        await window.RentCheckAPI.request("/invitations", {
                            method: "POST",
                            body: JSON.stringify({
                                propertyId: Number(propertyId),
                                inviteeEmail: email,
                                inviteePhone: phone,
                                role: "caretaker",
                                canManageMaintenance: maintPerm,
                                canRecordCashPayments: cashPerm,
                            }),
                        });
                        await rentCheck.syncFromBackend({ force: true });
                        caretakerForm.reset();
                        if (caretakerPop?.hidePopover) caretakerPop.hidePopover();
                        showToast(`Invitation created for ${name}!`);
                    } catch (err) {
                        showToast(err.message || "Could not send caretaker invitation.", "error");
                    }
                    return;
                }

                const existing = rentCheck.getCaretakers();
                if (existing.some(c => c.email && c.email.toLowerCase() === email.toLowerCase())) {
                    showToast("A caretaker with this email already exists.", "error");
                    return;
                }

                const newCaretaker = {
                    id: `caretaker-${Date.now()}`,
                    name,
                    email,
                    phone,
                    propertyIds: [propertyId],
                    status: "Pending",
                    role,
                    permissions: { maintenance: maintPerm, cashPayments: cashPerm },
                    agreedRent: rentRaw ? Number(rentRaw) : null,
                    source: "caretaker-page",
                    needsReview: false
                };

                rentCheck.saveCaretakers([...existing, newCaretaker]);
                caretakerForm.reset();
                if (caretakerPop?.hidePopover) caretakerPop.hidePopover();

                addNotification({
                    title: "Caretaker Invited",
                    message: `${name} was invited with Pending access.`,
                    type: "tenant"
                });
                syncSidebarAndProfile();
                window.dispatchEvent(new CustomEvent("rentcheck:caretakers-updated"));

                if (window.location.pathname.toLowerCase().endsWith("settings.html")) {
                    showToast(`${name} added to Team & Caretakers.`);
                } else {
                    showToast(`${name} invited! Opening Caretakers...`);
                    setTimeout(() => { window.location.href = "caretaker.html"; }, 900);
                }
            });
        }
    }

    if (rentCheck && !hasPropertiesScript) {
        const addPropertyForm = document.getElementById("addPropertyForm");
        const addPropertyPop = document.getElementById("addPropertyPop");
        if (addPropertyForm) {
            addPropertyForm.addEventListener("submit", async (event) => {
                event.preventDefault();
                const name = document.getElementById("propertyName")?.value.trim() || "";
                const location = document.getElementById("propertyLocation")?.value.trim() || "";
                const propertyType = document.getElementById("propertyType")?.value || "Block Of Flats";
                const totalUnits = Number(document.getElementById("totalUnits")?.value || 0);
                const occupiedUnits = Number(document.getElementById("occupiedUnits")?.value || 0);
                const rentPerUnit = Number(document.getElementById("rentPerUnit")?.value || 0);

                if (!name || !location || totalUnits < 1) {
                    showToast("Please fill in property name, location, and units.", "error");
                    return;
                }

                if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                    try {
                        await window.RentCheckAPI.request("/properties", {
                            method: "POST",
                            body: JSON.stringify({
                                name,
                                location,
                                propertyType,
                                totalUnits,
                                occupiedUnits,
                                rentPerUnit,
                            }),
                        });
                        await rentCheck.syncFromBackend({ force: true });
                        addPropertyForm.reset();
                        if (addPropertyPop?.hidePopover) addPropertyPop.hidePopover();
                        showToast("Property created!");
                    } catch (err) {
                        showToast(err.message || "Could not create property.", "error");
                    }
                    return;
                }

                const properties = rentCheck.getProperties();
                const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                const vacantCount = Math.max(0, totalUnits - occupiedUnits);
                const vacantUnits = Array.from({ length: vacantCount }, (_, idx) => `Unit ${occupiedUnits + idx + 1}`);
                const newProp = {
                    id,
                    name,
                    location,
                    totalUnits,
                    occupiedUnits,
                    vacantUnits,
                    annualRentRoll: totalUnits * rentPerUnit
                };

                rentCheck.saveProperties([...properties, newProp]);
                addPropertyForm.reset();
                if (addPropertyPop?.hidePopover) addPropertyPop.hidePopover();
                syncSidebarAndProfile();
                showToast("Property created! Opening Properties...");
                setTimeout(() => { window.location.href = "properties.html"; }, 900);
            });
        }
    }

    /* ---------------- DASHBOARD INTERACTIVE BUTTONS ---------------- */
    if (document.querySelector(".kpis .kpi")) {
        // Upcoming Rent Due "Remind" buttons (delegated for live updates)
        const dueListEl = document.querySelector(".due-list");
        if (dueListEl) {
            dueListEl.addEventListener("click", async (event) => {
                const btn = event.target.closest(".remind");
                if (!btn || btn.disabled) return;
                const row = btn.closest(".due-row");
                const tenantName = row?.querySelector(".who strong")?.textContent?.trim() || "Tenant";
                const unitInfo = row?.querySelector(".who span")?.textContent?.trim() || "";
                const propertyId = Number(row?.dataset.propertyId);
                const tenantUserId = Number(row?.dataset.tenantUserId);

                btn.disabled = true;
                btn.innerHTML = '<i class="ph ph-check"></i> Sending...';

                if (rentCheck?.isBackendMode?.() && window.RentCheckAPI && propertyId && tenantUserId) {
                    try {
                        await window.RentCheckAPI.request("/notices", {
                            method: "POST",
                            body: JSON.stringify({
                                propertyId,
                                title: `Rent Due Reminder — ${unitInfo}`,
                                message: `Hello ${tenantName}, this is a reminder regarding your upcoming rent payment for ${unitInfo}.`,
                                category: "rent",
                                targetType: "specific_tenants",
                                targetTenants: [tenantUserId],
                            }),
                        });
                        await rentCheck.syncFromBackend({ force: true });
                    } catch (err) {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="ph ph-paper-plane-tilt"></i>Remind';
                        showToast(err.message || "Could not send reminder.", "error");
                        return;
                    }
                } else {
                    addNotification({
                        title: "Rent Reminder Sent",
                        message: `WhatsApp & Email reminder sent to ${tenantName} (${unitInfo}).`,
                        type: "rent"
                    });
                }

                btn.innerHTML = '<i class="ph ph-check"></i> Reminded';
                btn.style.opacity = "0.75";
                showToast(`Rent reminder sent to ${tenantName}.`);
            });
        }

        // Recent Payment Transactions action buttons
        document.querySelectorAll(".txn tbody tr .act").forEach(btn => {
            btn.addEventListener("click", () => {
                const row = btn.closest("tr");
                const tenantName = row?.querySelector(".who strong")?.textContent?.trim() || "Tenant";
                const label = btn.getAttribute("aria-label") || "";

                if (label.toLowerCase().includes("receipt")) {
                    window.location.href = "payment.html";
                } else {
                    addNotification({
                        title: label.toLowerCase().includes("escalate") ? "Arrears Escalated" : "Payment Reminder Sent",
                        message: `${label || "Notice"} queued for ${tenantName}.`,
                        type: "rent"
                    });
                    showToast(`${label || "Action"} logged for ${tenantName}. Redirecting to Notices...`);
                    setTimeout(() => { window.location.href = "notice.letters.html"; }, 800);
                }
            });
        });

        // Export Ledger CSV button
        document.querySelectorAll(".card-foot .link-btn").forEach(btn => {
            if (btn.textContent.includes("Export Ledger CSV") && rentCheck) {
                btn.addEventListener("click", () => {
                    const payments = rentCheck.getPayments();
                    const headers = ["Receipt ID", "Tenant", "Property", "Unit", "Amount (NGN)", "Date", "Method", "Status"];
                    const rows = payments.map(p => [
                        p.receiptId || p.id,
                        p.tenantName || "",
                        p.propertyName || "",
                        p.unit || "",
                        p.amount || 0,
                        p.date || "",
                        p.method || "",
                        p.status || ""
                    ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(","));

                    const csv = [headers.join(","), ...rows].join("\n");
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "rentcheck-ledger.csv";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    URL.revokeObjectURL(url);
                    showToast("Ledger CSV downloaded.");
                });
            }
        });

        // Call Artisan buttons & status select
        document.querySelectorAll(".ticket .call").forEach(btn => {
            btn.addEventListener("click", () => {
                const ticket = btn.closest(".ticket");
                const vendor = ticket?.querySelector(".vendor b")?.textContent?.trim() || "Artisan";
                showToast(`Dispatch call initiated to ${vendor}.`, "info");
            });
        });

        // Log New Ticket form on Dashboard
        const ticketForm = document.getElementById("ticketForm");
        const ticketPop = document.getElementById("ticketPop");
        const ticketEstateSelect = ticketForm?.elements.namedItem("estate");

        function populateDashboardTicketEstates() {
            if (!ticketEstateSelect || !rentCheck?.isBackendMode?.()) return;
            const properties = rentCheck.getProperties();
            const opts = properties.map(p => {
                const opt = document.createElement("option");
                opt.value = p.id;
                opt.textContent = p.name;
                return opt;
            });
            ticketEstateSelect.replaceChildren(...opts);
        }
        populateDashboardTicketEstates();
        window.addEventListener("rentcheck:properties-updated", populateDashboardTicketEstates);

        if (ticketForm && rentCheck) {
            ticketForm.addEventListener("submit", async (event) => {
                event.preventDefault();
                const issue = ticketForm.elements.namedItem("issue")?.value.trim() || "";
                const estate = ticketForm.elements.namedItem("estate")?.value || "";
                const unit = ticketForm.elements.namedItem("unit")?.value.trim() || "";
                const priority = ticketForm.elements.namedItem("priority")?.value || "Urgent";

                if (!issue || !unit) {
                    showToast("Please describe the issue and unit.", "error");
                    return;
                }

                if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                    try {
                        const urgency = priority === "Urgent" ? "high" : priority === "Scheduled" ? "low" : "medium";
                        await window.RentCheckAPI.request("/maintenance", {
                            method: "POST",
                            body: JSON.stringify({
                                propertyId: Number(estate),
                                title: issue,
                                description: `${issue} (Unit: ${unit})`,
                                category: "other",
                                urgency,
                            }),
                        });
                        await rentCheck.syncFromBackend({ force: true });
                        ticketForm.reset();
                        if (ticketPop?.hidePopover) ticketPop.hidePopover();
                        showToast("Maintenance ticket logged!");
                    } catch (err) {
                        showToast(err.message || "Could not log ticket.", "error");
                    }
                    return;
                }

                const tickets = rentCheck.getMaintenanceTickets();
                const newTicket = {
                    id: `maintenance-${Date.now()}`,
                    title: issue,
                    description: "",
                    reportedBy: "Landlord Command",
                    propertyId: estate.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                    propertyName: estate,
                    unit,
                    estimatedCost: 0,
                    artisan: "Pending Dispatch",
                    specialty: null,
                    status: priority === "Urgent" ? "Open" : priority,
                    priority,
                    dateReported: new Date().toISOString().slice(0, 10),
                    scheduledDate: null,
                    source: "maintenance-page",
                    needsReview: false
                };

                rentCheck.saveMaintenanceTickets([newTicket, ...tickets]);
                ticketForm.reset();
                if (ticketPop?.hidePopover) ticketPop.hidePopover();
                addNotification({
                    title: "Maintenance Ticket Logged",
                    message: `${issue} at ${estate} (${unit}).`,
                    type: "maintenance"
                });
                syncSidebarAndProfile();
                showToast("Maintenance ticket logged! Opening Maintenance...");
                setTimeout(() => { window.location.href = "maintenance.html"; }, 900);
            });
        }

        // Bottom pill tabs on Dashboard
        document.querySelectorAll(".tab-pill .tab").forEach(tab => {
            tab.addEventListener("click", () => {
                if (tab.textContent.includes("User Management")) {
                    window.location.href = "settings.html?tab=caretakers";
                } else {
                    window.location.href = "payment.html";
                }
            });
        });
    }

    syncSidebarAndProfile();

    window.RentCheckUI = {
        showToast,
        addNotification,
        openSignOutModal,
        syncSidebarAndProfile,
        getSavedProfile,
        PROFILE_STORAGE_KEY
    };
})();