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


// ===== 2. SMALL HELPER FUNCTIONS =====
// Every input sits inside a box (the div around it). The box also holds that field's error text.

// Show a red border and a message under a field
function showError(input, message) {
    const box = input.parentElement;
    box.classList.add("input-error");
    box.querySelector(".error-msg").textContent = message;
}

// Remove the red border and the message
function clearError(input) {
    const box = input.parentElement;
    box.classList.remove("input-error");
    box.querySelector(".error-msg").textContent = "";
}


// ===== 3. VALIDATION =====
// Each function returns true when the field is fine and false when it is not

function validateFullName() {
    const name = fullNameInput.value.trim();   // trim() removes spaces at the start and end
    // At least two words (first name + last name). Letters, dots, apostrophes and hyphens are allowed.
    const namePattern = /^\p{L}[\p{L}.'-]*(\s+\p{L}[\p{L}.'-]*)+$/u;

    if (name === "") {
        showError(fullNameInput, "Full legal name is required.");
        return false;
    }
    if (!namePattern.test(name)) {
        showError(fullNameInput, "Enter your first and last name (letters only).");
        return false;
    }
    clearError(fullNameInput);
    return true;
}

function validateEstate() {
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
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // something@something.something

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
        showError(passwordInput, "Password must be at least 8 characters.");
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

// Check a field when the user leaves it, and clear its error as soon as they start fixing it
fullNameInput.addEventListener("blur", validateFullName);
estateInput.addEventListener("blur", validateEstate);
emailInput.addEventListener("blur", validateEmail);
passwordInput.addEventListener("blur", validatePassword);
confirmInput.addEventListener("blur", validateConfirm);

[fullNameInput, estateInput, emailInput, passwordInput, confirmInput].forEach(function (input) {
    input.addEventListener("input", function () {
        clearError(input);
    });
});

// If the password is changed AFTER the confirm box was filled, re-check that they still match
passwordInput.addEventListener("input", function () {
    if (confirmInput.value !== "") {
        validateConfirm();
    }
});


// ===== 4. PASSWORD EYE ON / EYE OFF =====
// One function that works for both password boxes
function setupEye(button, icon, input) {
    button.addEventListener("click", function () {
        if (input.type === "password") {
            // password is hidden -> show it
            input.type = "text";
            icon.src = "assets/eye-on.svg";
            button.setAttribute("aria-label", "Hide password");
        } else {
            // password is showing -> hide it
            input.type = "password";
            icon.src = "assets/eye-off.svg";
            button.setAttribute("aria-label", "Show password");
        }
    });
}

setupEye(togglePassword, eyeIcon, passwordInput);
setupEye(toggleConfirm, confirmEyeIcon, confirmInput);


// ===== 5. SUBMIT THE FORM =====
signupForm.addEventListener("submit", function (event) {
    event.preventDefault();   // stop the page from reloading

    // Run ALL the checks first so every error shows at once
    const nameOk = validateFullName();
    const estateOk = validateEstate();
    const emailOk = validateEmail();
    const passwordOk = validatePassword();
    const confirmOk = validateConfirm();

    // Put the cursor in the first field that has a problem
    if (!nameOk) { fullNameInput.focus(); return; }
    if (!estateOk) { estateInput.focus(); return; }
    if (!emailOk) { emailInput.focus(); return; }
    if (!passwordOk) { passwordInput.focus(); return; }
    if (!confirmOk) { confirmInput.focus(); return; }

    // Save the email so the OTP page can say where the code was sent.
    // We never save the password.
    try {
        sessionStorage.setItem("signupEmail", emailInput.value.trim());
    } catch (error) {}

    // Loading state so the user knows something is happening
    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    // TODO (backend): send fullName, estateTitle, email and password to the server to create the account
    // and ask it to send the OTP. Only go to the next page when the server says it worked.
    setTimeout(function () {
        window.location.href = "otp.html";
    }, 800);
});
