// Simple in-browser "database" using localStorage
const STORAGE_KEYS = {
  TUTORS: "scholarlink_tutors",
  STUDENTS: "scholarlink_students",
};

function loadData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Elements
const roleButtons = document.querySelectorAll(".role-btn");
const tutorForm = document.getElementById("tutorForm");
const studentForm = document.getElementById("studentForm");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const listTitle = document.getElementById("listTitle");
const listSubtitle = document.getElementById("listSubtitle");
const cardList = document.getElementById("cardList");
const emptyState = document.getElementById("emptyState");
const filterSubject = document.getElementById("filterSubject");
const filterGrade = document.getElementById("filterGrade");
const clearFiltersBtn = document.getElementById("clearFilters");
const scrollToDashboardBtn = document.getElementById("scrollToDashboard");
const yearSpan = document.getElementById("year");

yearSpan.textContent = new Date().getFullYear();

// State
let currentRole = "tutor"; // or "student"

// ------------------------------
// ROLE SWITCHING + ANIMATION
// ------------------------------
roleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const role = btn.dataset.role;
    if (role === currentRole) return;

    currentRole = role;

    // Animate toggle buttons
    roleButtons.forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.classList.add("hover-pop");
    });

    updateRoleUI();
    renderList();
  });
});

function updateRoleUI() {
  if (currentRole === "tutor") {
    tutorForm.classList.remove("hidden");
    studentForm.classList.add("hidden");
    formTitle.textContent = "Tutor profile";
    formSubtitle.textContent = "Create a tutor profile so students can find you.";
    listTitle.textContent = "Student requests";
    listSubtitle.textContent = "Browse students looking for free tutoring.";
  } else {
    tutorForm.classList.add("hidden");
    studentForm.classList.remove("hidden");
    formTitle.textContent = "Student request";
    formSubtitle.textContent = "Post what you need help with so tutors can reach out.";
    listTitle.textContent = "Tutor profiles";
    listSubtitle.textContent = "Browse tutors offering free volunteer hours.";
  }

  // Add fade animation to panels when switching roles
  document.querySelectorAll(".panel").forEach((panel) => {
    panel.classList.remove("fade-in");
    void panel.offsetWidth; // reset animation
    panel.classList.add("fade-in");
  });
}

// ------------------------------
// FORM SUBMISSIONS
// ------------------------------
tutorForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const tutor = {
    id: Date.now(),
    name: document.getElementById("tutorName").value.trim(),
    email: document.getElementById("tutorEmail").value.trim(),
    subjects: document.getElementById("tutorSubjects").value.trim(),
    grades: document.getElementById("tutorGrades").value.trim(),
    hours: Number(document.getElementById("tutorHours").value),
    bio: document.getElementById("tutorBio").value.trim(),
  };

  if (!tutor.name || !tutor.email || !tutor.subjects || !tutor.grades || !tutor.hours) {
    alert("Please fill in all required fields.");
    return;
  }

  const tutors = loadData(STORAGE_KEYS.TUTORS);
  tutors.push(tutor);
  saveData(STORAGE_KEYS.TUTORS, tutors);

  tutorForm.reset();
  renderList();
  alert("Tutor profile saved!");
});

studentForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const student = {
    id: Date.now(),
    name: document.getElementById("studentName").value.trim(),
    email: document.getElementById("studentEmail").value.trim(),
    subjects: document.getElementById("studentSubjects").value.trim(),
    grade: document.getElementById("studentGrade").value.trim(),
    hours: Number(document.getElementById("studentHours").value),
    details: document.getElementById("studentDetails").value.trim(),
  };

  if (!student.name || !student.email || !student.subjects || !student.grade || !student.hours) {
    alert("Please fill in all required fields.");
    return;
  }

  const students = loadData(STORAGE_KEYS.STUDENTS);
  students.push(student);
  saveData(STORAGE_KEYS.STUDENTS, students);

  studentForm.reset();
  renderList();
  alert("Student request posted!");
});

// ------------------------------
// FILTERS
// ------------------------------
filterSubject.addEventListener("input", renderList);
filterGrade.addEventListener("input", renderList);

clearFiltersBtn.addEventListener("click", () => {
  filterSubject.value = "";
  filterGrade.value = "";
  renderList();
});

// ------------------------------
// SCROLL BUTTON
// ------------------------------
scrollToDashboardBtn.addEventListener("click", () => {
  document.getElementById("dashboard").scrollIntoView({ behavior: "smooth" });
});

// ------------------------------
// SCROLL FADE-IN OBSERVER
// ------------------------------
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("fade-in");
      }
    });
  },
  { threshold: 0.2 }
);

// Observe sections, panels, info cards
document.querySelectorAll(".section, .panel, .info-card").forEach((el) => {
  observer.observe(el);
});

// ------------------------------
// RENDERING WITH ANIMATIONS
// ------------------------------
function renderList() {
  const subjectFilter = filterSubject.value.trim().toLowerCase();
  const gradeFilter = filterGrade.value.trim().toLowerCase();

  let data;
  if (currentRole === "tutor") {
    data = loadData(STORAGE_KEYS.STUDENTS);
  } else {
    data = loadData(STORAGE_KEYS.TUTORS);
  }

  const filtered = data.filter((item) => {
    const subjects = (item.subjects || "").toLowerCase();
    const grades = (item.grades || item.grade || "").toLowerCase();

    const subjectMatch = subjectFilter ? subjects.includes(subjectFilter) : true;
    const gradeMatch = gradeFilter ? grades.includes(gradeFilter) : true;

    return subjectMatch && gradeMatch;
  });

  cardList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    return;
  } else {
    emptyState.style.display = "none";
  }

  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "card hover-pop fade-in";

    const avatar = document.createElement("div");
    avatar.className = "avatar " + (currentRole === "tutor" ? "student" : "tutor");
    avatar.textContent = item.name.charAt(0).toUpperCase();

    const header = document.createElement("div");
    header.className = "card-header";

    const nameEl = document.createElement("h4");
    nameEl.textContent = item.name;

    const emailEl = document.createElement("span");
    emailEl.textContent = item.email;

    const badge = document.createElement("span");
    badge.className = "badge " + (currentRole === "tutor" ? "student" : "tutor");
    badge.textContent = currentRole === "tutor" ? "Student" : "Tutor";

    header.appendChild(nameEl);
    header.appendChild(emailEl);
    header.appendChild(badge);

    const body = document.createElement("div");
    body.className = "card-body";

    if (currentRole === "tutor") {
      body.textContent = item.details || "No additional details provided.";
    } else {
      body.textContent = item.bio || "No bio provided.";
    }

    const meta = document.createElement("div");
    meta.className = "card-meta";

    const subjectsPill = document.createElement("span");
    subjectsPill.className = "meta-pill";
    subjectsPill.textContent = "Subjects: " + item.subjects;

    const gradesPill = document.createElement("span");
    gradesPill.className = "meta-pill";
    gradesPill.textContent =
      currentRole === "tutor" ? "Grade: " + item.grade : "Grades: " + item.grades;

    const hoursPill = document.createElement("span");
    hoursPill.className = "meta-pill";
    hoursPill.textContent =
      (currentRole === "tutor" ? "Needs " : "Available ") +
      item.hours +
      " hrs/week";

    meta.appendChild(subjectsPill);
    meta.appendChild(gradesPill);
    meta.appendChild(hoursPill);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const contactBtn = document.createElement("button");
    contactBtn.className = "btn secondary hover-pop";
    contactBtn.textContent = "Contact via email";
    contactBtn.addEventListener("click", () => {
      window.location.href = `mailto:${item.email}?subject=ScholarLink Connection&body=Hi ${item.name},%0D%0A%0D%0AI found your profile on ScholarLink.`;
    });

    actions.appendChild(contactBtn);

    card.appendChild(avatar);
    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(meta);
    card.appendChild(actions);

    cardList.appendChild(card);
  });
}

// Initial render
updateRoleUI();
renderList();
