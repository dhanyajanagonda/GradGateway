let currentJob = null;

// ============= APPLIED JOBS FUNCTION - Load from DATABASE =============
async function loadAppliedJobsFromDatabase() {
    try {
        const response = await fetch('http://localhost/GradGateway/backend/student/get_my_applications.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const applications = await response.json();
        console.log("Applications from database:", applications);
        
        // Store applied job IDs to prevent duplicate applications
        const appliedJobIds = applications.map(app => app.job_id);
        localStorage.setItem('appliedJobIds', JSON.stringify(appliedJobIds));
        
        // Update Applied Jobs section
        const appliedList = document.getElementById("appliedList");
        const totalCount = document.getElementById("totalCount");
        const inProgressCount = document.getElementById("inProgressCount");
        const offersCount = document.getElementById("offersCount");
        
        // Update Home section stats
        const statApplications = document.getElementById("statApplications");
        const statInterviews = document.getElementById("statInterviews");
        
        if (!appliedList) return;
        
        appliedList.innerHTML = '';
        
        if (totalCount) totalCount.innerText = applications.length;
        if (statApplications) statApplications.innerText = applications.length;
        
        let inProgress = 0;
        let offers = 0;
        let interviews = 0;
        
        if (applications.length === 0) {
            appliedList.innerHTML = '<p style="text-align: center; padding: 20px;">No applications yet.</p>';
            if (inProgressCount) inProgressCount.innerText = '0';
            if (offersCount) offersCount.innerText = '0';
            if (statInterviews) statInterviews.innerText = '0';
            return;
        }
        
        applications.forEach(app => {
            // Count for stats
            if (app.status === 'Pending' || app.status === 'Under Review' || app.status === 'New') {
                inProgress++;
            } else if (app.status === 'Shortlisted') {
                offers++;
            } else if (app.status === 'Interview Scheduled') {
                interviews++;
            }
            
            // Set status class for styling
            let statusClass = 'status-pending';
            if (app.status === 'Shortlisted') statusClass = 'status-shortlisted';
            if (app.status === 'Interview Scheduled') statusClass = 'status-interview';
            if (app.status === 'Rejected') statusClass = 'status-rejected';
            
            const row = document.createElement("div");
            row.className = "applied-row";
            row.innerHTML = `
                <div>
                    <strong>${app.job_title || 'Job'}</strong> at ${app.company_name || 'Company'}
                    <br>
                    <small>Applied on: ${new Date(app.applied_date).toLocaleDateString()}</small>
                </div>
                <div class="status ${statusClass}">${app.status || 'Pending'}</div>
            `;
            appliedList.appendChild(row);
        });
        
        if (inProgressCount) inProgressCount.innerText = inProgress;
        if (offersCount) offersCount.innerText = offers;
        if (statInterviews) statInterviews.innerText = interviews;
        
    } catch (error) {
        console.error('Error loading applications from database:', error);
    }
}

// ============= JOBS FUNCTION =============
async function loadJobs() {
    const jobsContainer = document.querySelector('.jobs-container');
    if (!jobsContainer) return;
    
    jobsContainer.innerHTML = '<p style="text-align: center; padding: 50px;">Loading jobs...</p>';
    
    try {
        const response = await fetch('http://localhost/GradGateway/backend/student/get_jobs.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const jobs = await response.json();
        console.log("Jobs loaded:", jobs);
        
        jobsContainer.innerHTML = '';
        
        if (jobs.length === 0) {
            jobsContainer.innerHTML = '<p style="text-align: center; padding: 50px;">No jobs available at the moment.</p>';
            return;
        }
        
        jobs.forEach(job => {
            const jobCard = document.createElement('div');
            jobCard.className = 'job-card';
            jobCard.innerHTML = `
                <h3>${job.title}</h3>
                <p>${job.company} - ${job.location || 'Location not specified'}</p>
                <p>💰 ${job.package || 'Not disclosed'}</p>
                <button class="view-btn" onclick='openModal(${JSON.stringify(job).replace(/'/g, "\\'")})'>
                    View Details
                </button>
            `;
            jobsContainer.appendChild(jobCard);
        });
    } catch (error) {
        console.error('Error loading jobs:', error);
        jobsContainer.innerHTML = '<p style="color: red;">Error loading jobs. Please refresh.</p>';
    }
}

// ============= PROFILE FUNCTION - UPDATED WITH CACHE BUSTING =============
async function loadProfile() {
    try {
        // Add timestamp to prevent caching
        const response = await fetch('http://localhost/GradGateway/backend/student/get_profile.php?t=' + Date.now());
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const profile = await response.json();
        console.log("Profile loaded:", profile);
        
        if (!profile) return;
        
        const usernameEl = document.getElementById("profileUsername");
        const emailEl = document.getElementById("profileEmail");
        const rollEl = document.getElementById("profileRoll");
        const branchEl = document.getElementById("profileBranch");
        const yearEl = document.getElementById("profileYear");
        const phoneEl = document.getElementById("profilePhone");
        const email2El = document.getElementById("profileEmail2");
        const skillsEl = document.getElementById("profileSkills");
        const avatarEl = document.getElementById("profileAvatar");
        
        if (usernameEl) usernameEl.innerText = profile.full_name || profile.username || 'Not set';
        if (emailEl) emailEl.innerText = profile.email || 'Not set';
        if (rollEl) rollEl.innerText = profile.roll_number || 'Not set';
        if (branchEl) branchEl.innerText = profile.branch || 'Not set';
        if (yearEl) yearEl.innerText = profile.graduation_year || 'Not set';
        if (phoneEl) phoneEl.innerText = profile.phone || 'Not set';
        if (email2El) email2El.innerText = profile.email || 'Not set';
        
        if (avatarEl && profile.full_name) {
            avatarEl.innerText = profile.full_name.charAt(0).toUpperCase();
        }
        
        if (skillsEl) {
            if (profile.skills) {
                const skills = profile.skills.split(',').map(s => s.trim());
                skillsEl.innerHTML = '<ul class="skills-list">' + 
                    skills.map(skill => `<li>${skill}</li>`).join('') + 
                    '</ul>';
            } else {
                skillsEl.innerHTML = '<p>No skills added yet.</p>';
            }
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// ============= SHOW SECTION FUNCTION =============
function showSection(id, btn) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    
    if (btn) {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
    }
    
    if (id === 'jobs') loadJobs();
    if (id === 'applied') loadAppliedJobsFromDatabase();
    if (id === 'profile') loadProfile(); // Now fetches fresh data
    if (id === 'home') {
        loadAppliedJobsFromDatabase(); // Refresh stats when home is shown
    }
}

// ============= LOGOUT FUNCTION =============
function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// ============= MODAL FUNCTIONS =============
function openModal(job) {
    currentJob = job;
    
    document.getElementById("modalTitle").innerText = job.title;
    document.getElementById("modalCompany").innerText = job.company;
    document.getElementById("modalLocation").innerText = job.location || 'Not specified';
    document.getElementById("modalPackage").innerText = job.package || 'Not disclosed';
    document.getElementById("modalDesc").innerText = job.description || 'No description';
    document.getElementById("modalJobId").value = job.id;
    
    document.getElementById("applyingFor").innerText = job.title;
    document.getElementById("applyingAt").innerText = job.company;
    
    // Reset file upload display
    const uploadText = document.querySelector(".upload-text");
    const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
    if (uploadText) {
        uploadText.innerText = "Click to upload or drag and drop";
    }
    if (fileUploadWrapper) {
        fileUploadWrapper.style.borderColor = "#e2e8f0";
        fileUploadWrapper.style.background = "#f8fafc";
    }
    document.getElementById("resumeUpload").value = "";
    
    // Check if already applied
    const appliedJobIds = JSON.parse(localStorage.getItem('appliedJobIds')) || [];
    const applyButton = document.getElementById("applyButton");
    
    if (appliedJobIds.includes(job.id)) {
        applyButton.innerText = "Already Applied";
        applyButton.disabled = true;
        applyButton.style.background = "#94a3b8";
        applyButton.style.cursor = "not-allowed";
    } else {
        applyButton.innerText = "Apply Now";
        applyButton.disabled = false;
        applyButton.style.background = "linear-gradient(135deg, #3b82f6, #2563eb)";
        applyButton.style.cursor = "pointer";
    }
    
    document.getElementById("applicationForm").style.display = "none";
    document.getElementById("jobDetails").style.display = "block";
    document.getElementById("successView").style.display = "none";
    
    document.getElementById("jobModal").style.display = "block";
    
    // Pre-fill with profile data
    setTimeout(async function() {
        try {
            const response = await fetch('http://localhost/GradGateway/backend/student/get_profile.php');
            const profile = await response.json();
            if (profile) {
                document.getElementById("fullName").value = profile.full_name || '';
                document.getElementById("email").value = profile.email || '';
                document.getElementById("phone").value = profile.phone || '';
                if (profile.graduation_year) {
                    document.getElementById("gradYear").value = profile.graduation_year;
                }
            }
        } catch (error) {
            console.error('Error loading profile for form:', error);
        }
    }, 100);
}

function showApplicationForm() {
    document.getElementById("jobDetails").style.display = "none";
    document.getElementById("applicationForm").style.display = "block";
}

function hideApplicationForm() {
    document.getElementById("jobDetails").style.display = "block";
    document.getElementById("applicationForm").style.display = "none";
}

async function submitApplication() {
    const jobId = document.getElementById("modalJobId").value;
    const fullName = document.getElementById("fullName").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const gradYear = document.getElementById("gradYear").value;
    const resume = document.getElementById("resumeUpload").files[0];

    if (!fullName || !email || !phone || !resume) {
        alert("Please fill all fields and upload resume");
        return;
    }

    const formData = new FormData();
    formData.append('job_id', jobId);
    formData.append('full_name', fullName);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('grad_year', gradYear);
    formData.append('resume', resume);

    try {
        const response = await fetch('http://localhost/GradGateway/backend/student/apply_job.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        console.log('Application response:', data);
        
        if (data.success) {
            // NO ALERT HERE - just show the success modal
            document.getElementById("applicationForm").style.display = "none";
            document.getElementById("successView").style.display = "block";
            document.getElementById("successJob").innerText = currentJob.title + ' at ' + currentJob.company;
            
            // Refresh applications and stats
            await loadAppliedJobsFromDatabase();
            
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error submitting application:', error);
        alert('Application failed');
    }
}

function closeModal() {
    document.getElementById("jobModal").style.display = "none";
}

function switchProfileTab(tab) {
    const tabs = document.querySelectorAll('.profile-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.remove('active'));
    
    event.currentTarget.classList.add('active');
    
    if (tab === 'details') {
        document.getElementById('profile-details-content').classList.add('active');
    }
}

// ============= INITIALIZE ON PAGE LOAD =============
document.addEventListener("DOMContentLoaded", function() {
    console.log("Student dashboard initializing...");
    
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');
    
    if (!username || role !== 'student') {
        window.location.href = 'login.html';
        return;
    }
    
    const displayUsername = document.getElementById("displayUsername");
    if (displayUsername) displayUsername.innerText = username;
    
    // ============= FILE UPLOAD HANDLER =============
    const resumeUpload = document.getElementById("resumeUpload");
    if (resumeUpload) {
        resumeUpload.addEventListener("change", function(e) {
            const fileName = e.target.files[0]?.name;
            const uploadText = document.querySelector(".upload-text");
            const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
            
            if (fileName) {
                uploadText.innerText = fileName;
                // Change style to indicate file selected
                fileUploadWrapper.style.borderColor = "#10b981";
                fileUploadWrapper.style.background = "#f0fdf4";
            } else {
                uploadText.innerText = "Click to upload or drag and drop";
                fileUploadWrapper.style.borderColor = "#e2e8f0";
                fileUploadWrapper.style.background = "#f8fafc";
            }
        });
    }
    
    // Load all data
    loadJobs();
    loadAppliedJobsFromDatabase();
    loadProfile(); // Load fresh profile data
});
