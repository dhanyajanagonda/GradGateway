let selectedRole = "student";

const studentBtn = document.getElementById("studentBtn");
const recruiterBtn = document.getElementById("recruiterBtn");
const emailInput = document.getElementById("email");
const roleInput = document.getElementById("role");
const companyField = document.getElementById("companyField");
const companyInput = document.getElementById("company_name");

if (studentBtn) {
    studentBtn.onclick = () => {
        selectedRole = "student";
        studentBtn.classList.add("active");
        if (recruiterBtn) recruiterBtn.classList.remove("active");
        emailInput.placeholder = "student@rguktrkv.ac.in";
        if (roleInput) roleInput.value = "student";
        if (companyField) companyField.style.display = "none";
        if (companyInput) companyInput.required = false;
    };
}

if (recruiterBtn) {
    recruiterBtn.onclick = () => {
        selectedRole = "recruiter";
        recruiterBtn.classList.add("active");
        if (studentBtn) studentBtn.classList.remove("active");
        emailInput.placeholder = "company@email.com";
        if (roleInput) roleInput.value = "recruiter";
        if (companyField) companyField.style.display = "block";
        if (companyInput) companyInput.required = true;
    };
}

document.getElementById("authForm").onsubmit = async function(e) {
    e.preventDefault();

    const data = {
        username: document.getElementById("username").value,
        company_name: companyInput ? companyInput.value : '',
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        role: selectedRole
    };

    if (data.password.length < 6) {
        alert("Password must be at least 6 characters");
        return;
    }

    try {
        const response = await fetch('http://localhost/GradGateway/backend/auth/register.php', {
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
