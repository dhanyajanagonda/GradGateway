let selectedRole = "student";

const studentBtn = document.getElementById("studentBtn");
const recruiterBtn = document.getElementById("recruiterBtn");
const emailInput = document.getElementById("email");
const roleInput = document.getElementById("role");

if (studentBtn) {
    studentBtn.onclick = () => {
        selectedRole = "student";
        studentBtn.classList.add("active");
        if (recruiterBtn) recruiterBtn.classList.remove("active");
        emailInput.placeholder = "student@rguktrkv.ac.in";
        if (roleInput) roleInput.value = "student";
    };
}

if (recruiterBtn) {
    recruiterBtn.onclick = () => {
        selectedRole = "recruiter";
        recruiterBtn.classList.add("active");
        if (studentBtn) studentBtn.classList.remove("active");
        emailInput.placeholder = "company@email.com";
        if (roleInput) roleInput.value = "recruiter";
    };
}

document.getElementById("authForm").onsubmit = async function(e) {
    e.preventDefault();

    const data = {
        username: document.getElementById("username").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        role: selectedRole
    };

    try {
        const response = await fetch('http://localhost/GradGateway/backend/auth/login.php', {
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
