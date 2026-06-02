let selectedRole = "student";

const studentBtn = document.getElementById("studentBtn");
const recruiterBtn = document.getElementById("recruiterBtn");
const emailInput = document.getElementById("email");
const roleInput = document.getElementById("role");
const studentIdField = document.getElementById("studentIdField");
const idNumberInput = document.getElementById("id_number");

// Set Student view
function setStudentView() {
    if (studentIdField) studentIdField.style.display = "block";
    if (emailInput) emailInput.placeholder = "student@rguktrkv.ac.in";
    if (roleInput) roleInput.value = "student";
    if (idNumberInput) idNumberInput.required = true;
}

// Set Recruiter view
function setRecruiterView() {
    if (studentIdField) studentIdField.style.display = "none";
    if (emailInput) emailInput.placeholder = "company@email.com";
    if (roleInput) roleInput.value = "recruiter";
    if (idNumberInput) idNumberInput.required = false;
}

// Initial view
setStudentView();

studentBtn.onclick = () => {
    selectedRole = "student";
    studentBtn.classList.add("active");
    recruiterBtn.classList.remove("active");
    setStudentView();
};

recruiterBtn.onclick = () => {
    selectedRole = "recruiter";
    recruiterBtn.classList.add("active");
    studentBtn.classList.remove("active");
    setRecruiterView();
};

document.getElementById("authForm").onsubmit = async function(e) {
    e.preventDefault();

    const id_number = idNumberInput ? idNumberInput.value.trim() : '';
    const email = emailInput.value.trim();
    const password = document.getElementById("password").value;
    const role = selectedRole;

    // Student validation
    if (role === "student") {
        if (!id_number) {
            alert("Please enter your ID Number");
            return;
        }
        
        // Check if ID number matches email prefix
        const emailPrefix = email.split('@')[0];
        if (id_number !== emailPrefix) {
            alert("ID Number must match the username part of your email!\n\nExample:\nID: R220001\nEmail: R220001@rguktrkv.ac.in");
            return;
        }
        
        // Check email domain
        if (!email.endsWith("@rguktrkv.ac.in")) {
            alert("Student email must end with @rguktrkv.ac.in");
            return;
        }
    }

    const data = {
        id_number: id_number,
        email: email,
        password: password,
        role: role
    };

    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/auth/login.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            localStorage.setItem('user_id', result.user_id);
            localStorage.setItem('username', result.username);
            localStorage.setItem('role', result.role);
            
            if (result.role === 'student') {
                window.location.href = 'student_dashboard.html';
            } else {
                window.location.href = 'recruiter_dashboard.html';
            }
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert('Login failed');
    }
};
