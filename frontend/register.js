let selectedRole = "student";

const studentBtn = document.getElementById("studentBtn");
const recruiterBtn = document.getElementById("recruiterBtn");
const emailInput = document.getElementById("email");
const roleInput = document.getElementById("role");
const studentIdField = document.getElementById("studentIdField");
const companyField = document.getElementById("companyField");
const idNumberInput = document.getElementById("id_number");
const companyInput = document.getElementById("company_name");

// Function to set Student view
function setStudentView() {
    studentIdField.style.display = "block";    // SHOW ID field
    companyField.style.display = "none";       // HIDE Company field
    idNumberInput.required = true;
    companyInput.required = false;
}

// Function to set Recruiter view
function setRecruiterView() {
    studentIdField.style.display = "none";     // HIDE ID field
    companyField.style.display = "block";      // SHOW Company field
    idNumberInput.required = false;
    companyInput.required = true;
}

// Set initial view (Student selected by default)
setStudentView();

// Student button click
studentBtn.onclick = () => {
    selectedRole = "student";
    studentBtn.classList.add("active");
    recruiterBtn.classList.remove("active");
    emailInput.placeholder = "student@rguktrkv.ac.in";
    roleInput.value = "student";
    setStudentView();
};

// Recruiter button click
recruiterBtn.onclick = () => {
    selectedRole = "recruiter";
    recruiterBtn.classList.add("active");
    studentBtn.classList.remove("active");
    emailInput.placeholder = "company@email.com";
    roleInput.value = "recruiter";
    setRecruiterView();
};

document.getElementById("authForm").onsubmit = async function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const id_number = idNumberInput.value;
    const company_name = companyInput.value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = selectedRole;

    const data = {
        username: username,
        id_number: id_number,
        company_name: company_name,
        email: email,
        password: password,
        role: role
    };

    if (data.password.length < 6) {
        alert("Password must be at least 6 characters");
        return;
    }

    // Student validations
    if (data.role === "student") {
        if (!data.id_number) {
            alert("Please enter your ID Number");
            return;
        }
        
        // NEW VALIDATION: Check if ID number matches email prefix
        const emailPrefix = email.split('@')[0];
        if (id_number !== emailPrefix) {
            alert("ID Number must match the username part of your email!\n\nExample:\nID: R220001\nEmail: R220001@rguktrkv.ac.in");
            return;
        }
    }

    // Recruiter validation
    if (data.role === "recruiter" && !data.company_name) {
        alert("Please enter company name");
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/auth/register.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('Registration successful! Please login.');
            window.location.href = 'login.html';
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert('Registration failed');
    }
};
