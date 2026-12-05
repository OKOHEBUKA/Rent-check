
// ==========================================
// 1. GET THE HTML ELEMENTS
// ==========================================

const popupBtn = document.getElementById("announcement-btn");
const announcementPopup = document.getElementById("announcement-popup");

const announcementForm = document.getElementById("announcementForm");

const estateInput = document.getElementById("estate");
const announcementInput = document.getElementById("announcement");
const tenantInput = document.getElementById("tenant");

const cancelAnnouncement = document.querySelector(".cancel-announcement");

const noticeContainer = document.querySelector(".notice-letter-content");


// ==========================================
// 2. OPEN THE ANNOUNCEMENT POPUP
// ==========================================

popupBtn.addEventListener("click", function() {
    announcementPopup.classList.add("show");
});


// ==========================================
// 3. CLOSE THE ANNOUNCEMENT POPUP
// ==========================================

cancelAnnouncement.addEventListener("click", function() {
    announcementPopup.classList.remove("show");
});


// ==========================================
// 4. HANDLE FORM SUBMISSION
// ==========================================

announcementForm.addEventListener("submit", function(event) {

    // Prevent the page from refreshing
    event.preventDefault();


    // Collect information from the form
    const estate = estateInput.options[estateInput.selectedIndex].text;

    const announcement = announcementInput.value.trim();

    const tenant = tenantInput.options[tenantInput.selectedIndex].text;


    // Check that the announcement isn't empty
    if (announcement === "") {
        alert("Please enter an announcement.");
        return;
    }


    // ==========================================
    // 5. CREATE A NEW ANNOUNCEMENT CARD
    // ==========================================

    const newCard = document.createElement("div");

    newCard.classList.add("letters", "announcement-card");


    // Card heading
    const cardHeader = document.createElement("div");

    cardHeader.classList.add("letter-head");

    cardHeader.textContent = "Estate Announcement";


    // Estate title
    const cardTitle = document.createElement("h3");

    cardTitle.textContent = estate;


    // Recipient
    const recipient = document.createElement("p");

    recipient.textContent = `Recipient: ${tenant}`;


    // Announcement content
    const statusCard = document.createElement("div");

    statusCard.classList.add("status-card");

    const announcementText = document.createElement("p");

    announcementText.textContent = announcement;

    statusCard.appendChild(announcementText);


    // Card footer
    const cardFooter = document.createElement("div");

    cardFooter.classList.add("letter-footer");


    const status = document.createElement("h3");

    status.textContent = "STATUS: NEW";


    const date = document.createElement("p");

    date.textContent = new Date().toLocaleDateString();


    cardFooter.append(status, date);


    // ==========================================
    // 6. ADD ALL ELEMENTS TO THE NEW CARD
    // ==========================================

    newCard.append(
        cardHeader,
        cardTitle,
        recipient,
        statusCard,
        cardFooter
    );


    // ==========================================
    // 7. DISPLAY THE NEW CARD ON THE PAGE
    // ==========================================

    noticeContainer.prepend(newCard);


    // ==========================================
    // 8. CLOSE POPUP AND RESET FORM
    // ==========================================

    announcementPopup.classList.remove("show");

    announcementForm.reset();

    alert("Announcement created successfully!");

});
