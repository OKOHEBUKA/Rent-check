// ===== 1. GRAB THE ELEMENTS WE NEED =====
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberMe = document.getElementById("remember-me");
const submitBtn = document.getElementById("submitBtn");
const togglePassword = document.getElementById("togglePassword");
const eyeIcon = document.getElementById("eyeIcon");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");

// The boxes around the inputs (we colour their border red when there is an error)
const emailBox = emailInput.parentElement;
const passwordBox = passwordInput.parentElement;


// ===== 2. SMALL HELPER FUNCTIONS =====
// Show a red border and a message under a field
function showError(box, errorText, message) {
    box.classList.add("input-error");
    errorText.textContent = message;
}

// Remove the red border and the message
function clearError(box, errorText) {
    box.classList.remove("input-error");
    errorText.textContent = "";
}


// ===== 3. VALIDATION =====
// Each function returns true when the field is fine and false when it is not
function validateEmail() {
    const email = emailInput.value.trim();   // trim() removes spaces at the start and end
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // something@something.something

    if (email === "") {
        showError(emailBox, emailError, "Email address is required.");
        return false;
    }
    if (!emailPattern.test(email)) {
        showError(emailBox, emailError, "Enter a valid email address.");
        return false;
    }
    clearError(emailBox, emailError);
    return true;
}

function validatePassword() {
    const password = passwordInput.value;

    if (password === "") {
        showError(passwordBox, passwordError, "Password is required.");
        return false;
    }
    if (password.length < 8) {
        showError(passwordBox, passwordError, "Password must be at least 8 characters.");
        return false;
    }
    clearError(passwordBox, passwordError);
    return true;
}

// Check a field when the user leaves it, and clear its error as soon as they start fixing it
emailInput.addEventListener("blur", validateEmail);
passwordInput.addEventListener("blur", validatePassword);
emailInput.addEventListener("input", function () {
    clearError(emailBox, emailError);
});
passwordInput.addEventListener("input", function () {
    clearError(passwordBox, passwordError);
});


// ===== 4. PASSWORD EYE ON / EYE OFF =====
togglePassword.addEventListener("click", function () {
    if (passwordInput.type === "password") {
        // password is hidden -> show it
        passwordInput.type = "text";
        eyeIcon.src = "assets/eye-on.svg";
        togglePassword.setAttribute("aria-label", "Hide password");
    } else {
        // password is showing -> hide it
        passwordInput.type = "password";
        eyeIcon.src = "assets/eye-off.svg";
        togglePassword.setAttribute("aria-label", "Show password");
    }
});


// ===== 5. REMEMBER THIS BROWSER =====
// We only ever save the email. We never save the password.
try {
    const savedEmail = localStorage.getItem("rentcheckEmail");
    if (savedEmail) {
        emailInput.value = savedEmail;
        rememberMe.checked = true;
    }
} catch (error) {
    // Some browsers block storage (for example private mode). The page still works without it.
}


// ===== 6. SUBMIT THE FORM =====
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Validate both fields
    const emailOk = validateEmail();
    const passwordOk = validatePassword();

    if (!emailOk) {
        emailInput.focus();
        return;
    }

    if (!passwordOk) {
        passwordInput.focus();
        return;
    }

    // Save or forget email depending on Remember Me
    try {
        if (rememberMe.checked) {
            localStorage.setItem("rentcheckEmail", emailInput.value.trim());
        } else {
            localStorage.removeItem("rentcheckEmail");
        }
    } catch (error) {}

    // Loading state
    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    // TEMPORARY FRONTEND SIMULATION
    setTimeout(function () {

        submitBtn.textContent = "Signed in successfully!";

        // Redirect to dashboard after success
        setTimeout(function () {
            window.location.href = "dashboard.html";
        }, 1000);

    }, 1200);
});


