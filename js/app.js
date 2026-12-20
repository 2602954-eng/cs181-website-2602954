// Mango Mania - main JavaScript file (features are added step by step)
// ===== Load the menu from JSON and build the cards (fetch + DOM) =====
const cardGrid = document.getElementById("card-grid");
const statusText = document.getElementById("status");
let allItems = [];

// Build one card for every item using createElement and textContent
const showCards = (items) => {
  cardGrid.replaceChildren();

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    const title = document.createElement("h3");
    title.textContent = item.name;

    const tag = document.createElement("p");
    tag.className = "tag";
    tag.textContent = item.category;

    const description = document.createElement("p");
    description.textContent = item.description;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `Rs. ${item.price} per kg`;

    card.append(image, title, tag, description, price);
    cardGrid.append(card);
  });

  statusText.textContent = items.length === 0
    ? "No mangoes match your search."
    : `Showing ${items.length} of ${allItems.length} mangoes`;
};

const loadItems = async () => {
  try {
    const response = await fetch("data/items.json");
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    allItems = await response.json();
    showCards(allItems);
  } catch (error) {
    statusText.textContent = `Sorry, the mangoes could not be loaded. If you double-clicked this file, open the project in VS Code and use "Open with Live Server" instead. (${error.message})`;
  }
};

// Only run on the gallery page
if (cardGrid) {
  loadItems();
}

// ===== Filter by category and search (array filter) =====
let currentCategory = "All";
let searchText = "";

const applyFilters = () => {
  const result = allItems.filter((item) => {
    const matchesCategory = currentCategory === "All" || item.category === currentCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });
  showCards(result);
};

const filterButtons = document.querySelectorAll(".filter-btn");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.category;
    filterButtons.forEach((other) => other.classList.remove("active"));
    button.classList.add("active");
    applyFilters();
  });
});

const searchBox = document.getElementById("search-box");
if (searchBox) {
  searchBox.addEventListener("input", () => {
    searchText = searchBox.value.trim().toLowerCase();
    applyFilters();
  });
}

// ===== Mobile menu =====
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(navLinks.classList.contains("open")));
  });
}

// ===== Dark mode (remembered with localStorage) =====
const themeToggle = document.getElementById("theme-toggle");

function applyTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  if (themeToggle) {
    themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
  }
}

applyTheme(localStorage.getItem("theme") === "dark");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark");
    applyTheme(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

// ===== Contact form validation =====
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameValue = document.getElementById("name").value.trim();
    const emailValue = document.getElementById("email").value.trim();
    const topicValue = document.getElementById("topic").value;
    const messageValue = document.getElementById("message").value.trim();

    const nameError = document.getElementById("name-error");
    const emailError = document.getElementById("email-error");
    const topicError = document.getElementById("topic-error");
    const messageError = document.getElementById("message-error");
    const formMessage = document.getElementById("form-message");

    nameError.textContent = "";
    emailError.textContent = "";
    topicError.textContent = "";
    messageError.textContent = "";
    formMessage.textContent = "";
    formMessage.className = "form-message";

    let isValid = true;

    if (nameValue.length < 2) {
      nameError.textContent = "Please enter your name (at least 2 letters).";
      isValid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailValue)) {
      emailError.textContent = "Please enter a valid email, like name@example.com.";
      isValid = false;
    }

    if (topicValue === "") {
      topicError.textContent = "Please choose a topic.";
      isValid = false;
    }

    if (messageValue.length < 10) {
      messageError.textContent = "Your message must be at least 10 characters.";
      isValid = false;
    }

    if (isValid) {
      formMessage.textContent = "Thank you, " + nameValue + "! Your message was sent.";
      formMessage.classList.add("good");
      contactForm.reset();
    } else {
      formMessage.textContent = "Please fix the errors above.";
      formMessage.classList.add("bad");
    }
  });
}

// ===== Footer year and back-to-top button =====
const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

const backToTop = document.getElementById("back-to-top");
if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("show", window.scrollY > 300);
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ===== Cookie greeting =====
function setCookie(cookieName, cookieValue, days) {
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = cookieName + "=" + encodeURIComponent(cookieValue) + "; expires=" + expires + "; path=/";
}

function getCookie(cookieName) {
  const parts = document.cookie.split("; ");
  for (const part of parts) {
    const pair = part.split("=");
    if (pair[0] === cookieName) {
      return decodeURIComponent(pair[1]);
    }
  }
  return "";
}

const greeting = document.getElementById("greeting");
const nameForm = document.getElementById("name-form");
const visitorInput = document.getElementById("visitor-name");

function showGreeting() {
  const savedName = getCookie("visitor");
  if (greeting && savedName) {
    greeting.textContent = "Welcome back, " + savedName + "!";
  }
}

if (greeting && nameForm && visitorInput) {
  showGreeting();

  nameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredName = visitorInput.value.trim();
    if (enteredName.length > 0) {
      setCookie("visitor", enteredName, 7);
      showGreeting();
      visitorInput.value = "";
    }
  });
}