const loader = document.querySelector("[data-loader]");
const views = document.querySelectorAll("[data-view]");
const viewLinks = document.querySelectorAll("[data-view-link]");
const calendar = document.querySelector("[data-calendar]");
const monthLabel = document.querySelector("[data-month-label]");
const selectedDateLabel = document.querySelector("[data-selected-date]");
const timesGrid = document.querySelector("[data-times]");
const serviceOptions = document.querySelector("[data-service-options]");
const summary = document.querySelector("[data-summary]");
const confirmButton = document.querySelector("[data-confirm]");
const confirmation = document.querySelector("[data-confirmation]");
const revealItems = document.querySelectorAll(".reveal");

const monthNames = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const dateLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

const availability = {
  "2026-06-09": ["08:00", "10:30", "13:00", "18:30"],
  "2026-06-10": ["09:00", "12:00", "15:30", "20:00"],
  "2026-06-12": ["07:30", "11:00", "14:00", "19:00"],
  "2026-06-13": ["10:00", "12:30", "16:00"],
  "2026-06-15": ["08:30", "11:30", "17:00", "21:00"],
  "2026-06-17": ["09:30", "13:30", "18:00"],
  "2026-06-19": ["08:00", "10:00", "16:30", "22:00"],
  "2026-06-22": ["07:30", "12:30", "15:00", "19:30"],
  "2026-06-25": ["09:00", "11:00", "14:30", "18:30"],
  "2026-06-27": ["10:30", "13:00", "16:30"],
  "2026-07-01": ["08:30", "12:00", "17:00"],
  "2026-07-03": ["09:30", "14:00", "20:30"],
  "2026-07-06": ["08:00", "10:30", "15:30", "19:30"],
  "2026-07-09": ["11:00", "13:30", "18:00"],
  "2026-07-11": ["09:00", "12:00", "16:00"]
};

const services = [
  {
    name: "Emergency fault finding",
    detail: "Power loss, tripping circuits, burning smell, or urgent safety concern"
  },
  {
    name: "Lighting and sockets",
    detail: "Indoor lighting, outdoor lighting, socket additions, switches, or smart upgrades"
  },
  {
    name: "Consumer unit work",
    detail: "Fuse board check, RCD fault, labelling, or protection upgrade consultation"
  },
  {
    name: "Electrical installation",
    detail: "Extractor fans, garden power, appliance points, repairs, or home upgrade work"
  },
  {
    name: "Inspection and testing",
    detail: "Safety report, landlord preparation, home condition review, or pre-sale advice"
  }
];

let visibleMonth = new Date(2026, 5, 1);
let selectedDate = "";
let selectedTime = "";
let selectedServices = [];

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("is-hidden"), 1550);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => revealObserver.observe(item));

viewLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = link.dataset.viewLink;
    if (!target) return;
    event.preventDefault();
    showView(target, link.getAttribute("href"));
  });
});

document.querySelector("[data-prev-month]").addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
  renderCalendar();
});

document.querySelector("[data-next-month]").addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  renderCalendar();
});

confirmButton.addEventListener("click", () => {
  confirmation.textContent = "Demo booking confirmed. Premier Electrical North East Ltd would follow up to verify the address and job details.";
});

function showView(name, hash = "") {
  views.forEach((view) => view.classList.toggle("is-active", view.dataset.view === name));
  if (name === "booking" && !selectedDate) {
    selectDate("2026-06-09");
  }

  if (name === "home" && hash && hash !== "#home") {
    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCalendar() {
  calendar.innerHTML = "";
  monthLabel.textContent = monthNames.format(visibleMonth);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  for (let i = 0; i < mondayOffset; i += 1) {
    const empty = document.createElement("button");
    empty.className = "day is-empty";
    empty.type = "button";
    empty.disabled = true;
    calendar.append(empty);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = toDateKey(new Date(year, month, day));
    const button = document.createElement("button");
    const hasSlots = Boolean(availability[dateKey]);
    button.className = `day ${hasSlots ? "has-slots" : ""} ${dateKey === selectedDate ? "is-selected" : ""}`;
    button.type = "button";
    button.textContent = day;
    button.disabled = !hasSlots;
    button.addEventListener("click", () => selectDate(dateKey));
    calendar.append(button);
  }
}

function renderTimes() {
  timesGrid.innerHTML = "";
  const times = availability[selectedDate] || [];
  selectedDateLabel.textContent = selectedDate ? dateLong.format(new Date(`${selectedDate}T12:00:00`)) : "Pick a date";

  if (!times.length) {
    const empty = document.createElement("p");
    empty.textContent = "No slots available for this date.";
    timesGrid.append(empty);
    return;
  }

  times.forEach((time) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `time-button ${time === selectedTime ? "is-selected" : ""}`;
    button.textContent = time;
    button.addEventListener("click", () => {
      selectedTime = time;
      confirmation.textContent = "";
      renderTimes();
      updateSummary();
    });
    timesGrid.append(button);
  });
}

function renderServices() {
  serviceOptions.innerHTML = "";
  services.forEach((service) => {
    const button = document.createElement("button");
    button.type = "button";
    const isSelected = selectedServices.includes(service.name);
    button.className = `service-option ${isSelected ? "is-selected" : ""}`;
    button.setAttribute("aria-pressed", String(isSelected));
    button.innerHTML = `<strong>${service.name}</strong><span>${service.detail}</span>`;
    button.addEventListener("click", () => {
      if (selectedServices.includes(service.name)) {
        selectedServices = selectedServices.filter((name) => name !== service.name);
      } else {
        selectedServices = [...selectedServices, service.name];
      }
      confirmation.textContent = "";
      renderServices();
      updateSummary();
    });
    serviceOptions.append(button);
  });
}

function selectDate(dateKey) {
  selectedDate = dateKey;
  selectedTime = "";
  confirmation.textContent = "";
  visibleMonth = new Date(`${dateKey}T12:00:00`);
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  renderCalendar();
  renderTimes();
  updateSummary();
}

function updateSummary() {
  const dateText = selectedDate ? dateLong.format(new Date(`${selectedDate}T12:00:00`)) : "";
  const complete = selectedDate && selectedTime && selectedServices.length > 0;
  const serviceText = selectedServices.join(", ");
  summary.textContent = complete
    ? `${serviceText} on ${dateText} at ${selectedTime}`
    : "Choose a date, time, and at least one service.";
  confirmButton.disabled = !complete;
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

renderCalendar();
renderTimes();
renderServices();
updateSummary();
