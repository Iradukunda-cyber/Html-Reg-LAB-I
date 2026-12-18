"use strict";

const STORAGE_USERS = "nexoraPortalUsers";
const STORAGE_SESSION = "nexoraPortalSession";
const FALLBACK_DEMO_USERS = [
  {
    id: "STU-1001",
    name: "Aline Uwimana",
    email: "student@nexora.test",
    password: "student123",
    role: "student",
    programme: "Software Engineering & AI"
  },
  {
    id: "STF-2001",
    name: "Dr. Jean Bosco Habimana",
    email: "staff@nexora.test",
    password: "staff123",
    role: "staff",
    department: "School of Digital Innovation",
    title: "Programme Coordinator"
  }
];
let demoUsersCache = null;

const getStoredUsers = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_USERS)) || []; }
  catch { return []; }
};

const getSession = () => {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_SESSION)); }
  catch { return null; }
};

function createSessionUser(user) {
  const sessionUser = { ...user };
  delete sessionUser.password;
  return sessionUser;
}

async function getDemoUsers() {
  if (demoUsersCache) return demoUsersCache;
  try {
    const response = await fetch("data/users.json");
    if (!response.ok) throw new Error(`Demo accounts could not be loaded (${response.status}).`);
    demoUsersCache = await response.json();
    if (!Array.isArray(demoUsersCache)) throw new Error("Demo account data has an invalid format.");
  } catch (error) {
    console.warn("Using built-in demo accounts because data/users.json could not be loaded.", error);
    demoUsersCache = FALLBACK_DEMO_USERS;
  }
  return demoUsersCache;
}

async function getAllUsers() {
  return [...await getDemoUsers(), ...getStoredUsers()];
}

function setFeedback(element, type, message) {
  element.className = `form-feedback ${type}`;
  element.textContent = message;
  element.setAttribute("role", "status");
}

function clearErrors(form) {
  form.querySelectorAll(".field-error").forEach((error) => { error.textContent = ""; });
  form.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute("aria-invalid"));
}

function showFieldError(form, fieldName, message) {
  const field = form.elements[fieldName];
  if (!field) return;
  const error = form.querySelector(`[data-error-for="${fieldName}"]`);
  if (error) error.textContent = message;
  field.setAttribute("aria-invalid", "true");
}

function footerYear() {
  document.querySelectorAll("[data-current-year]").forEach((year) => {
    year.textContent = new Date().getFullYear();
  });
}

function setupNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".primary-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

function setupContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const feedback = form.querySelector(".form-feedback");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(form);
    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();
    let valid = true;
    if (name.length < 3) { showFieldError(form, "name", "Please enter at least 3 characters."); valid = false; }
    if (message.length < 10) { showFieldError(form, "message", "Your message must be at least 10 characters."); valid = false; }
    if (!form.checkValidity()) { form.reportValidity(); valid = false; }
    if (!valid) { setFeedback(feedback, "error", "Please correct the highlighted fields and try again."); return; }
    form.reset();
    setFeedback(feedback, "success", "Thank you. Your demo enquiry has been recorded locally; no message was sent.");
  });
}

function setupRegistrationForm() {
  const form = document.querySelector("[data-registration-form]");
  if (!form) return;
  const feedback = form.querySelector(".form-feedback");
  const roleInputs = form.querySelectorAll("input[name=role]");
  const programmeField = document.querySelector("[data-programme-field]");
  const departmentField = document.querySelector("[data-department-field]");
  const changeRoleFields = () => {
    const role = form.elements.role.value;
    programmeField.hidden = role !== "student";
    departmentField.hidden = role !== "staff";
    form.elements.programme.required = role === "student";
    form.elements.department.required = role === "staff";
  };
  roleInputs.forEach((input) => input.addEventListener("change", changeRoleFields));
  changeRoleFields();
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors(form);
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const id = form.elements.id.value.trim().toUpperCase();
    const password = form.elements.password.value;
    const confirmation = form.elements.confirmPassword.value;
    let valid = true;
    if (name.length < 3) { showFieldError(form, "name", "Please enter your full name."); valid = false; }
    if (!/^[A-Z]{3}-\d{4}$/.test(id)) { showFieldError(form, "id", "Use the format STU-1234 or STF-1234."); valid = false; }
    if (password.length < 8) { showFieldError(form, "password", "Use at least 8 characters."); valid = false; }
    if (password !== confirmation) { showFieldError(form, "confirmPassword", "Passwords do not match."); valid = false; }
    if (!form.checkValidity()) { form.reportValidity(); valid = false; }
    if (!valid) { setFeedback(feedback, "error", "Please correct the highlighted fields and try again."); return; }
    const users = await getAllUsers();
    if (users.some((user) => user.email.toLowerCase() === email || user.id.toUpperCase() === id)) {
      setFeedback(feedback, "error", "That email address or portal ID is already registered.");
      return;
    }
    const role = form.elements.role.value;
    const newUser = { id, name, email, password, role };
    if (role === "student") newUser.programme = form.elements.programme.value;
    else { newUser.department = form.elements.department.value; newUser.title = "Staff member"; }
    try {
      localStorage.setItem(STORAGE_USERS, JSON.stringify([...getStoredUsers(), newUser]));
    } catch (error) {
      console.error("Could not save the new portal account.", error);
      setFeedback(feedback, "error", "We couldn't save your account in this browser. Please enable browser storage and try again.");
      return;
    }

    const loginPage = role === "student" ? "student-login.html" : "staff-login.html";
    const dashboardPage = role === "student" ? "student-dashboard.html" : "staff-dashboard.html";
    try {
      sessionStorage.setItem(STORAGE_SESSION, JSON.stringify(createSessionUser(newUser)));
    } catch (error) {
      console.error("Could not start a session for the new portal account.", error);
      setFeedback(feedback, "success", "Your account was created, but automatic sign-in was unavailable.");
      feedback.insertAdjacentHTML("beforeend", ` <a href="${loginPage}">Sign in</a>`);
      return;
    }
    setFeedback(feedback, "success", "Account created. Opening your dashboard…");
    window.location.assign(dashboardPage);
  });
}

function setupLoginForm() {
  const form = document.querySelector("[data-login-form]");
  if (!form) return;
  const role = form.dataset.loginForm;
  const feedback = form.querySelector(".form-feedback");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors(form);
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const users = await getAllUsers();
    const user = users.find((candidate) => candidate.email.toLowerCase() === email && candidate.password === password && candidate.role === role);
    if (!user) {
      setFeedback(feedback, "error", "Those credentials do not match a registered " + role + " account.");
      return;
    }
    try {
      sessionStorage.setItem(STORAGE_SESSION, JSON.stringify(createSessionUser(user)));
    } catch (error) {
      console.error("Could not start the portal session.", error);
      setFeedback(feedback, "error", "Sign-in was successful, but this browser couldn't start a session. Please enable browser storage and try again.");
      return;
    }
    window.location.assign(role === "student" ? "student-dashboard.html" : "staff-dashboard.html");
  });
}

function setupDashboard() {
  const dashboard = document.querySelector("[data-dashboard]");
  if (!dashboard) return;
  const role = dashboard.dataset.dashboard;
  const user = getSession();
  if (!user || user.role !== role) {
    window.location.replace(role === "student" ? "student-login.html" : "staff-login.html");
    return;
  }
  dashboard.querySelectorAll("[data-user-name]").forEach((node) => { node.textContent = user.name; });
  dashboard.querySelectorAll("[data-user-id]").forEach((node) => { node.textContent = user.id; });
  dashboard.querySelectorAll("[data-user-email]").forEach((node) => { node.textContent = user.email; });
  dashboard.querySelectorAll("[data-user-programme]").forEach((node) => { node.textContent = user.programme || user.department || "Nexora Rwanda University"; });
  const logout = document.querySelector("[data-logout]");
  if (logout) logout.addEventListener("click", () => { sessionStorage.removeItem(STORAGE_SESSION); });
}

footerYear();
setupNavigation();
setupContactForm();
setupRegistrationForm();
setupLoginForm();
setupDashboard();
