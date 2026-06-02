document.addEventListener("DOMContentLoaded", function() {
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');
    
    if (!username || role !== 'recruiter') {
        window.location.href = 'login.html';
        return;
    }
    
    const displayUsername = document.getElementById("displayUsername");
    if (displayUsername) displayUsername.innerText = username;
    
    loadJobs();
    loadApplications();
    loadProfile();
    loadDashboardStats(); // Load stats for home section
});

function showSection(id, btn) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    
    if (btn) {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
    }
    
    if (id === 'jobs') loadJobs();
    if (id === 'applications') loadApplications();
    if (id === 'profile') loadProfile();
    if (id === 'home') loadDashboardStats(); // Refresh stats when home is shown
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// ============= LOAD DASHBOARD STATS =============
async function loadDashboardStats() {
    try {
        // Get jobs count
        const jobsResponse = await fetch('http://localhost:8080/GradGateway/backend/recruiter/get_posted_jobs.php');
        const jobs = await jobsResponse.json();
        const jobsCount = jobs.length;
        
        // Get applications and counts
        const appsResponse = await fetch('http://localhost:8080/GradGateway/backend/recruiter/get_applications.php');
        const applications = await appsResponse.json();
        const appsCount = applications.length;
        
        // Count shortlisted
        const shortlistedCount = applications.filter(app => 
            app.status === 'Shortlisted' || app.status === 'Interview Scheduled'
        ).length;
        
        // Update stats in home section
        const statJobs = document.getElementById("statJobs");
        const statApplications = document.getElementById("statApplications");
        const statShortlisted = document.getElementById("statShortlisted");
        
        if (statJobs) statJobs.innerText = jobsCount;
        if (statApplications) statApplications.innerText = appsCount;
        if (statShortlisted) statShortlisted.innerText = shortlistedCount;
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// ============= POST JOB FUNCTION =============
async function postJob() {
    const company = document.getElementById("company")?.value;
    const title = document.getElementById("job_title")?.value;
    const pkg = document.getElementById("package")?.value;
    const loc = document.getElementById("location")?.value;
    const desc = document.getElementById("description")?.value;

    if (!company || !title || !desc) {
        alert("Company Name, Job Role, and Description are required");
        return;
    }

    const data = { 
        company: company, 
        job_title: title, 
        package: pkg, 
        location: loc, 
        description: desc 
    };

    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/recruiter/post_job.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert("Job Posted Successfully!");
            
            document.getElementById("company").value = '';
            document.getElementById("job_title").value = '';
            document.getElementById("package").value = '';
            document.getElementById("location").value = '';
            document.getElementById("description").value = '';
            
            await loadJobs();
            await loadDashboardStats(); // Update stats
            showSection('jobs', document.querySelectorAll('.nav-btn')[2]);
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        console.error('Error posting job:', error);
        alert('Error posting job');
    }
}

// ============= LOAD POSTED JOBS =============
async function loadJobs() {
    const jobList = document.getElementById("jobList");
    const jobCount = document.getElementById("jobCount");
    
    if (!jobList) return;
    
    jobList.innerHTML = '<p style="text-align: center; padding: 20px;">Loading jobs...</p>';
    
    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/recruiter/get_posted_jobs.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const jobs = await response.json();
        
        jobList.innerHTML = '';
        if (jobCount) jobCount.innerText = jobs.length;
        
        if (jobs.length === 0) {
            jobList.innerHTML = '<p style="text-align: center; padding: 20px;">No jobs posted yet</p>';
            return;
        }
        
        jobs.forEach(job => {
            const div = document.createElement('div');
            div.className = 'job-item';
            div.innerHTML = `
                <h4>${job.title}</h4>
                <div class="company-name">🏢 ${job.company}</div>
                <div class="job-details">
                    <span>💰 ${job.package || 'Not specified'}</span>
                    <span>📍 ${job.location || 'Not specified'}</span>
                </div>
                <div class="job-desc">${job.description}</div>
                <div class="posted-date">Posted on: ${new Date(job.posted_date).toLocaleDateString()}</div>
            `;
            jobList.appendChild(div);
        });
    } catch (error) {
        console.error('Error loading jobs:', error);
        jobList.innerHTML = '<p style="color: red;">Error loading jobs</p>';
    }
}

// ============= LOAD APPLICATIONS =============
async function loadApplications() {
    const appsList = document.querySelector('.applicants-list');
    if (!appsList) return;
    
    appsList.innerHTML = '<p style="padding: 20px;">Loading applications...</p>';
    
    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/recruiter/get_applications.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const apps = await response.json();
        
        appsList.innerHTML = '';
        
        if (apps.length === 0) {
            appsList.innerHTML = '<p style="padding: 20px;">No applications yet</p>';
            return;
        }
        
        apps.forEach(app => {
            const card = document.createElement('div');
            card.className = 'app-card';
            card.onclick = () => showApplicationDetail(app);
            
            const initials = app.full_name ? app.full_name.charAt(0).toUpperCase() : '?';
            
            card.innerHTML = `
                <div class="app-avatar">${initials}</div>
                <div class="app-info">
                    <h4>${app.full_name || 'Unknown'}</h4>
                    <p>${app.job_title || 'Job'} - ${app.company || ''}</p>
                    <span class="app-meta">Applied: ${new Date(app.applied_date).toLocaleDateString()}</span>
                </div>
                <span class="status-badge status-${(app.status || 'new').toLowerCase().replace(' ', '-')}">${app.status || 'New'}</span>
            `;
            appsList.appendChild(card);
        });
        
        if (apps.length > 0) {
            showApplicationDetail(apps[0]);
        }
        
        // Update stats after loading applications
        await loadDashboardStats();
        
    } catch (error) {
        console.error('Error loading applications:', error);
        appsList.innerHTML = '<p style="color: red;">Error loading applications</p>';
    }
}

function showApplicationDetail(app) {
    const detailDiv = document.getElementById('applicantDetail');
    if (!detailDiv) return;
    
    const initials = app.full_name ? app.full_name.charAt(0).toUpperCase() : '?';
    
    detailDiv.innerHTML = `
        <div class="detail-header">
            <div class="applicant-profile">
                <div class="avatar-large">${initials}</div>
                <div class="profile-info">
                    <h3>${app.full_name || 'Unknown'}</h3>
                    <p>${app.job_title || 'Job'} at ${app.company || 'Company'}</p>
                    <div class="contact-row">
                        <div class="contact-item">📧 ${app.email || 'N/A'}</div>
                        <div class="contact-item">📞 ${app.phone || 'N/A'}</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="detail-section">
            <h4>🎓 Education</h4>
            <div class="edu-box">
                <h5>${app.branch || 'Not specified'}</h5>
                <p>Graduation Year: ${app.graduation_year || 'N/A'}</p>
                <p>Roll Number: ${app.roll_number || 'N/A'}</p>
            </div>
        </div>

        <div class="detail-section">
            <h4>📄 Resume</h4>
            <p>${app.resume_path ? `<a href="/GradGateway/backend/uploads/resumes/${app.resume_path}" target="_blank">View Resume</a>` : 'No resume uploaded'}</p>
        </div>

        <div class="action-bar">
            <button class="btn-primary" onclick="updateStatus(${app.application_id}, 'Shortlisted')">Shortlist</button>
            <button class="btn-secondary" onclick="updateStatus(${app.application_id}, 'Interview Scheduled')">Schedule Interview</button>
            <button class="btn-outline" onclick="updateStatus(${app.application_id}, 'Rejected')">Reject</button>
        </div>
    `;
}

async function updateStatus(application_id, status) {
    const data = { 
        application_id: application_id, 
        status: status 
    };

    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/recruiter/update_application.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`Application ${status} successfully!`);
            await loadApplications(); // Reload applications to show updated status
            await loadDashboardStats(); // Update stats
        } else {
            alert('Update failed: ' + (result.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error updating status:', error);
        alert('Update failed. Check console for details.');
    }
}

async function loadProfile() {
    try {
        const response = await fetch('http://localhost:8080/GradGateway/backend/recruiter/get_profile.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const profile = await response.json();
        
        if (!profile) return;
        
        const nameEl = document.getElementById("profileCompanyName");
        const industryEl = document.getElementById("profileIndustry");
        const emailEl = document.getElementById("profileEmail");
        const locationEl = document.getElementById("profileLocation");
        const phoneEl = document.getElementById("profilePhone");
        const websiteEl = document.getElementById("profileWebsite");
        const foundedEl = document.getElementById("profileFounded");
        const employeeCountEl = document.getElementById("profileEmployeeCount");
        const descEl = document.getElementById("profileDescription");
        const hiringEl = document.getElementById("profileHiringFor");
        const benefitsEl = document.getElementById("profileBenefits");
        const avatarEl = document.getElementById("profileAvatar");
        
        if (nameEl) nameEl.innerText = profile.company_name || 'Not set';
        if (industryEl) industryEl.innerText = profile.industry || 'Not set';
        if (emailEl) emailEl.innerText = profile.email || 'Not set';
        if (locationEl) locationEl.innerText = profile.company_location || 'Not set';
        if (phoneEl) phoneEl.innerText = profile.contact_phone || 'Not set';
        if (websiteEl) websiteEl.innerText = profile.website || 'Not set';
        if (foundedEl) foundedEl.innerText = profile.founded_year || 'Not set';
        if (employeeCountEl) employeeCountEl.innerText = profile.employee_count || 'Not set';
        if (descEl) descEl.innerText = profile.company_description || 'No description provided';
        
        if (avatarEl && profile.company_name) {
            avatarEl.innerText = profile.company_name.charAt(0).toUpperCase();
        }
        
        if (hiringEl && profile.hiring_for) {
            const hiring = profile.hiring_for.split(',').map(h => h.trim());
            hiringEl.innerHTML = '<ul class="skills-list">' + 
                hiring.map(item => `<li>${item}</li>`).join('') + 
                '</ul>';
        } else if (hiringEl) {
            hiringEl.innerHTML = '<p>No hiring information added</p>';
        }
        
        if (benefitsEl && profile.benefits) {
            const benefits = profile.benefits.split(',').map(b => b.trim());
            benefitsEl.innerHTML = '<ul class="skills-list">' + 
                benefits.map(item => `<li>${item}</li>`).join('') + 
                '</ul>';
        } else if (benefitsEl) {
            benefitsEl.innerHTML = '<p>No benefits added</p>';
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}
