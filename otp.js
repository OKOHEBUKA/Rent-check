// ===== 1. GRAB THE ELEMENTS WE NEED =====
const otpForm = document.getElementById("otpForm");
const otpBoxes = document.querySelectorAll(".otp-box");   // all 6 boxes, in order
const otpTarget = document.getElementById("otpTarget");
const otpError = document.getElementById("otpError");
const autofillCheck = document.getElementById("autofill");
const timerText = document.getElementById("timerText");
const resendBtn = document.getElementById("resendBtn");
const verifyBtn = document.getElementById("verifyBtn");


// ===== 2. SHOW WHERE THE CODE WAS SENT =====
// The sign up page should save these two values before sending the user here:
//   sessionStorage.setItem("signupPhone", phoneNumber);
//   sessionStorage.setItem("signupEmail", email);
let phone = "";
let email = "";
try {
    phone = sessionStorage.getItem("signupPhone") || "";
    email = sessionStorage.getItem("signupEmail") || "";
} catch (error) {}

if (phone && email) {
    otpTarget.textContent = phone + " (" + email + ")";
} else if (phone || email) {
    otpTarget.textContent = phone || email;
} else {
    otpTarget.textContent = "your registered email address";
}


// ===== 3. THE SIX CODE BOXES =====
// Put digits into the boxes starting from a given box
function fillBoxes(startIndex, digits) {
    for (let i = 0; i < digits.length && startIndex + i < otpBoxes.length; i++) {
        otpBoxes[startIndex + i].value = digits[i];
    }
    // move the cursor to the box after the last filled one (or stay on the last box)
    const next = Math.min(startIndex + digits.length, otpBoxes.length - 1);
    otpBoxes[next].focus();
}

function clearOtpError() {
    otpError.textContent = "";
    otpBoxes.forEach(function (box) {
        box.classList.remove("input-error");
    });
}

otpBoxes.forEach(function (box, index) {

    // When something is typed in a box
    box.addEventListener("input", function () {
        const digits = box.value.replace(/\D/g, "");   // \D means "not a digit", so letters are removed
        clearOtpError();

        if (digits.length > 2) {
            // a whole code arrived at once (autofill from SMS), so spread it across the boxes
            fillBoxes(index, digits.slice(0, 6 - index));
            return;
        }

        box.value = digits.slice(-1);   // keep only one digit
        if (box.value !== "" && index < otpBoxes.length - 1) {
            otpBoxes[index + 1].focus();   // jump to the next box
        }
    });

    // Special keys
    box.addEventListener("keydown", function (event) {
        if (event.key === "Backspace" && box.value === "" && index > 0) {
            otpBoxes[index - 1].focus();   // empty box + backspace = go back one box
            otpBoxes[index - 1].value = "";
        }
        if (event.key === "ArrowLeft" && index > 0) {
            otpBoxes[index - 1].focus();
        }
        if (event.key === "ArrowRight" && index < otpBoxes.length - 1) {
            otpBoxes[index + 1].focus();
        }
    });

    // Select the digit when the box is clicked, so typing replaces it
    box.addEventListener("focus", function () {
        box.select();
    });

    // Pasting a copied code
    box.addEventListener("paste", function (event) {
        event.preventDefault();
        const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        clearOtpError();
        fillBoxes(index, pasted);
    });
});

// "Autofill" checkbox: when ticked, phones may suggest the SMS code in the first box
autofillCheck.addEventListener("change", function () {
    otpBoxes[0].setAttribute("autocomplete", autofillCheck.checked ? "one-time-code" : "off");
});


// ===== 4. RESEND TIMER =====
let secondsLeft = 59;
let timerId = null;

function updateTimerText() {
    if (secondsLeft > 0) {
        timerText.textContent = "Resend Code in: " + secondsLeft + "s";
    } else {
        timerText.textContent = "Didn't get the code?";
    }
}

function startTimer() {
    clearInterval(timerId);   // make sure two timers never run together
    secondsLeft = 59;
    resendBtn.disabled = true;
    updateTimerText();

    timerId = setInterval(function () {
        secondsLeft = secondsLeft - 1;
        updateTimerText();
        if (secondsLeft <= 0) {
            clearInterval(timerId);
            resendBtn.disabled = false;   // the user can ask for a new code now
        }
    }, 1000);
}

resendBtn.addEventListener("click", function () {
    // TODO (backend): ask the server to send a new code here
    otpBoxes.forEach(function (box) {
        box.value = "";
    });
    clearOtpError();
    otpBoxes[0].focus();
    startTimer();
});


// ===== 5. VERIFY THE CODE =====
otpForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Join the six boxes into one string
    let code = "";

    otpBoxes.forEach(function (box) {
        code += box.value;
    });

    // Check if all six digits have been entered
    if (!/^\d{6}$/.test(code)) {
        otpError.textContent = "Enter all 6 digits of your code.";

        let firstEmpty = null;

        otpBoxes.forEach(function (box) {
            if (box.value === "") {
                box.classList.add("input-error");

                if (firstEmpty === null) {
                    firstEmpty = box;
                }
            }
        });

        if (firstEmpty) {
            firstEmpty.focus();
        }

        return;
    }

    // Loading state
    verifyBtn.disabled = true;
    verifyBtn.textContent = "Verifying...";

    // TEMPORARY FRONTEND TEST
    setTimeout(function () {
        verifyBtn.textContent = "Verified successfully!";

        setTimeout(function () {
            window.location.href = "dashboard.html";
        }, 1000);

    }, 1200);
});

// ===== 6. START =====
startTimer();
otpBoxes[0].focus();
