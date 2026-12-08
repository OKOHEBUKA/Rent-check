
// =====================================================
// RENTCHECK — SIGNUP
// Supports landlord registration and invited caretaker
// registration using the same signup page.
// =====================================================

// ===== 1. GRAB THE ELEMENTS WE NEED =====

const signupForm = document.getElementById("signupForm");

const fullNameInput = document.getElementById("fullName");
const estateInput = document.getElementById("estateTitle");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");

const togglePassword = document.getElementById("togglePassword");
const eyeIcon = document.getElementById("eyeIcon");

const toggleConfirm = document.getElementById("toggleConfirm");
const confirmEyeIcon = document.getElementById("confirmEyeIcon");

const estateField = document.getElementById("estateField");

const portalHeading = document.querySelector(".login-form h2");
const portalDescription = document.querySelector(".login-form > p");

// ===== 2. DETECT INVITATION =====

const urlParams = new URLSearchParams(window.location.search);
const pathParts = window.location.pathname.split("/").filter(Boolean);

// Supports:
// signup.html?invite=TOKEN&role=caretaker
// signup.html?invite=TOKEN
// /invite/caretaker/TOKEN

const inviteToken =
    urlParams.get("invite") ||
    (
        pathParts.length >= 3 && pathParts[0] === "invite"
            ? pathParts[2]
            : null
    );

const invitationRole =
    urlParams.get("role") ||
    (
        pathParts.length >= 3 && pathParts[0] === "invite"
            ? pathParts[1]
            : ""
    );

const isInvitedCaretaker =
    Boolean(inviteToken) &&
    invitationRole.toLowerCase() === "caretaker";

// ===== 3. ADJUST FORM FOR INVITED CARETAKERS =====

if (isInvitedCaretaker) {

    // Hide estate title because the landlord already owns the estate.
    if (estateField) {
        estateField.style.display = "none";
    }

    estateInput.required = false;

    // Change the form heading and description.
    if (portalHeading) {
        portalHeading.textContent = "Caretaker Registration";
    }

    if (portalDescription) {
        portalDescription.textContent =
            "Complete your registration to join the estate you were invited to manage.";
    }

    // Change the submit button text.
    submitBtn.textContent = "Continue to OTP Verification";
}

// ===== 4. SMALL HELPER FUNCTIONS =====

// Show a red border and an error message.
function showError(input, message) {

    const box = input.parentElement;

    box.classList.add("input-error");

    const errorMessage = box.querySelector(".error-msg");

    if (errorMessage) {
        errorMessage.textContent = message;
    }
}

// Remove the red border and error message.
function clearError(input) {

    const box = input.parentElement;

    box.classList.remove("input-error");

    const errorMessage = box.querySelector(".error-msg");

    if (errorMessage) {
        errorMessage.textContent = "";
    }
}

// ===== 5. FIELD VALIDATION =====

function validateFullName() {

    const name = fullNameInput.value.trim();

    const namePattern =
        /^\p{L}[\p{L}.'-]*(\s+\p{L}[\p{L}.'-]*)+$/u;

    if (name === "") {

        showError(fullNameInput, "Full legal name is required.");

        return false;
    }

    if (!namePattern.test(name)) {

        showError(
            fullNameInput,
            "Enter your first and last name (letters only)."
        );

        return false;
    }

    clearError(fullNameInput);

    return true;
}

function validateEstate() {

    // Invited caretakers do not need to enter an estate title.
    if (isInvitedCaretaker) {

        clearError(estateInput);

        return true;
    }

    const estate = estateInput.value.trim();

    if (estate === "") {

        showError(estateInput, "Estate title is required.");

        return false;
    }

    if (estate.length < 2) {

        showError(estateInput, "Estate title is too short.");

        return false;
    }

    clearError(estateInput);

    return true;
}

function validateEmail() {

    const email = emailInput.value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {

        showError(emailInput, "Email address is required.");

        return false;
    }

    if (!emailPattern.test(email)) {

        showError(emailInput, "Enter a valid email address.");

        return false;
    }

    clearError(emailInput);

    return true;
}

function validatePassword() {

    const password = passwordInput.value;

    if (password === "") {

        showError(passwordInput, "Password is required.");

        return false;
    }

    if (password.length < 8) {

        showError(
            passwordInput,
            "Password must be at least 8 characters."
        );

        return false;
    }

    clearError(passwordInput);

    return true;
}

function validateConfirm() {

    if (confirmInput.value === "") {

        showError(confirmInput, "Please confirm your password.");

        return false;
    }

    if (confirmInput.value !== passwordInput.value) {

        showError(confirmInput, "Passwords do not match.");

        return false;
    }

    clearError(confirmInput);

    return true;
}

// ===== 6. VALIDATE WHEN USERS LEAVE INPUTS =====

fullNameInput.addEventListener("blur", validateFullName);

if (!isInvitedCaretaker) {
    estateInput.addEventListener("blur", validateEstate);
}

emailInput.addEventListener("blur", validateEmail);

passwordInput.addEventListener("blur", validatePassword);

confirmInput.addEventListener("blur", validateConfirm);

const fieldsToWatch = [
    fullNameInput,
    emailInput,
    passwordInput,
    confirmInput
];

if (!isInvitedCaretaker) {
    fieldsToWatch.push(estateInput);
}

fieldsToWatch.forEach(function (input) {

    input.addEventListener("input", function () {

        clearError(input);

    });

});

// Recheck confirmation if the password changes.
passwordInput.addEventListener("input", function () {

    if (confirmInput.value !== "") {

        validateConfirm();

    }

});

// ===== 7. PASSWORD VISIBILITY BUTTONS =====

function setupEye(button, icon, input) {

    button.addEventListener("click", function () {

        if (input.type === "password") {

            input.type = "text";

            icon.src = "assets/eye-on.svg";

            button.setAttribute("aria-label", "Hide password");

        } else {

            input.type = "password";

            icon.src = "assets/eye-off.svg";

            button.setAttribute("aria-label", "Show password");

        }

    });

}

setupEye(togglePassword, eyeIcon, passwordInput);

setupEye(toggleConfirm, confirmEyeIcon, confirmInput);

// ===== 8. SUBMIT REGISTRATION FORM =====

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Validate all required fields.
    const nameOk = validateFullName();

    const estateOk = validateEstate();

    const emailOk = validateEmail();

    const passwordOk = validatePassword();

    const confirmOk = validateConfirm();

    // Focus the first field containing an error.
    if (!nameOk) {

        fullNameInput.focus();

        return;
    }

    if (!estateOk) {

        if (!isInvitedCaretaker) {
            estateInput.focus();
        }

        return;
    }

    if (!emailOk) {

        emailInput.focus();

        return;
    }

    if (!passwordOk) {

        passwordInput.focus();

        return;
    }

    if (!confirmOk) {

        confirmInput.focus();

        return;
    }

    // Collect form values.
    const fullName = fullNameInput.value.trim();

    const estateTitle = estateInput.value.trim();

    const email = emailInput.value.trim();

    const password = passwordInput.value;

    // Prevent an invitation URL without a valid token from being submitted.
    if (isInvitedCaretaker && !inviteToken) {

        alert("Your caretaker invitation link is invalid or incomplete.");

        return;
    }

    const originalText = submitBtn.textContent;

    submitBtn.disabled = true;

    submitBtn.textContent = "Creating account...";

    try {

        // Build the appropriate registration payload.
        const payload = {

            fullName,

            email,

            password,

            ...(isInvitedCaretaker
                ? {
                    inviteToken: inviteToken,
                    role: "caretaker"
                }
                : {
                    estateTitle: estateTitle,
                    role: "landlord"
                })

        };

        // Send registration request to the backend.
        const res = await window.RentCheckAPI.request(
            "/auth/register",
            {
                method: "POST",
                body: JSON.stringify(payload)
            }
        );

        // Save registration details for OTP verification.
        sessionStorage.setItem("signupEmail", email);

        sessionStorage.setItem(
            "signupAccount",
            JSON.stringify({

                fullName,

                portfolioTitle: isInvitedCaretaker
                    ? ""
                    : estateTitle,

                email,

                title: "",

                role: isInvitedCaretaker
                    ? "caretaker"
                    : "landlord"

            })
        );

        // Save development OTP if backend provides one.
        if (res.data?.devOtp) {

            sessionStorage.setItem(
                "signupDevOtp",
                String(res.data.devOtp)
            );

        } else {

            sessionStorage.removeItem("signupDevOtp");

        }

        // Continue to OTP verification.
        window.location.href = "otp.html";

    } catch (error) {

        submitBtn.disabled = false;

        submitBtn.textContent = originalText;

        const msg = error.message || "Could not create account.";

        if (
            msg.toLowerCase().includes("email") ||
            msg.toLowerCase().includes("already exists")
        ) {

            showError(emailInput, msg);

            emailInput.focus();

        } else {

            showError(passwordInput, msg);

        }

    }

});