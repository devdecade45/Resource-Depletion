(() => {
  const formatNumber = (value) =>
    value.toLocaleString(undefined, { maximumFractionDigits: 0 });

  const formatDecimal = (value, maximumFractionDigits = 1) =>
    value.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits,
    });

  const animateCounter = (element) => {
    const target = Number(element.dataset.target || 0);
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(progress * target);
      element.textContent = formatNumber(current);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  const initNavigation = () => {
    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.querySelector("[data-nav]");
    const scrim = document.querySelector("[data-nav-scrim]");

    if (!toggle || !nav) return;

    const setOpen = (open) => {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", () => {
      const isOpen = document.body.classList.contains("nav-open");
      setOpen(!isOpen);
    });

    scrim?.addEventListener("click", () => setOpen(false));

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && document.body.classList.contains("nav-open")) {
        setOpen(false);
      }
    });
  };

  const initCounters = () => {
    document
      .querySelectorAll("[data-counter]")
      .forEach((el) => animateCounter(el));
  };

  const initYearStamp = () => {
    const yearEl = document.querySelector("[data-year]");
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  };

  const PLEDGE_KEY = "ecobin:pledges";
  const samplePledges = [
    {
      name: "Lina — Jakarta",
      action: "Switched our family to refill stations for all cleaning supplies.",
      timestamp: Date.now() - 1000 * 60 * 60 * 12,
    },
    {
      name: "Arjun — Pune",
      action:
        "Organizing weekly plastic audits in our housing community to track progress.",
      timestamp: Date.now() - 1000 * 60 * 60 * 24,
    },
    {
      name: "Maya — Nairobi",
      action: "Launching a zero-plastic lunch program at our school cafeteria.",
      timestamp: Date.now() - 1000 * 60 * 60 * 32,
    },
  ];

  const loadPledges = () => {
    try {
      const stored = localStorage.getItem(PLEDGE_KEY);
      if (!stored) {
        return samplePledges;
      }
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) && parsed.length ? parsed : samplePledges;
    } catch (error) {
      console.error("Unable to read pledges from storage", error);
      return samplePledges;
    }
  };

  const savePledges = (pledges) => {
    try {
      localStorage.setItem(PLEDGE_KEY, JSON.stringify(pledges));
    } catch (error) {
      console.error("Unable to save pledges", error);
    }
  };

  const renderPledges = (pledges, container, countBadge) => {
    if (!container) return;
    container.innerHTML = "";

    pledges.slice(0, 6).forEach((pledge) => {
      const item = document.createElement("li");
      item.className = "pledge-entry";
      const title = document.createElement("strong");
      title.textContent = pledge.name;
      const detail = document.createElement("p");
      detail.textContent = pledge.action;
      item.append(title, detail);
      container.append(item);
    });

    if (countBadge) {
      countBadge.textContent = formatNumber(pledges.length);
    }
  };

  const initPledgeForm = () => {
    const form = document.getElementById("pledgeForm");
    if (!form) return;

    const list = document.querySelector("[data-pledge-list]");
    const badge = document.querySelector("[data-pledge-count]");
    const feedback = document.querySelector("[data-pledge-feedback]");

    const pledges = loadPledges();
    renderPledges(pledges, list, badge);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const name = formData.get("name")?.toString().trim();
      const email = formData.get("email")?.toString().trim();
      const location = formData.get("location")?.toString().trim();
      const action = formData.get("action")?.toString().trim();

      if (!name || !email || !location || !action) {
        feedback.textContent = "Please fill out every field to complete your pledge.";
        feedback.className = "form-feedback error";
        return;
      }

      const pledgeRecord = {
        name: `${name} — ${location}`,
        action,
        email,
        timestamp: Date.now(),
      };

      const updated = [pledgeRecord, ...loadPledges()].slice(0, 20);
      savePledges(updated);
      renderPledges(updated, list, badge);
      feedback.textContent = "Thank you! Your pledge is live and inspiring others.";
      feedback.className = "form-feedback success";
      form.reset();
      form.querySelector("input, textarea")?.focus();
    });
  };

  const initContactForm = () => {
    const form = document.getElementById("contactForm");
    if (!form) return;
    const feedback = document.querySelector("[data-contact-feedback]");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const name = formData.get("name")?.toString().trim();
      const email = formData.get("email")?.toString().trim();
      const purpose = formData.get("purpose")?.toString().trim();
      const message = formData.get("message")?.toString().trim();

      if (!name || !email || !purpose || !message) {
        if (feedback) {
          feedback.textContent = "Kindly complete all fields before sending your message.";
          feedback.className = "form-feedback error";
        }
        return;
      }

      if (feedback) {
        feedback.textContent = "Thanks! Our team will reply within two working days.";
        feedback.className = "form-feedback success";
      }
      form.reset();
    });
  };

  const initNewsletterForms = () => {
    const forms = document.querySelectorAll("[data-newsletter]");
    if (!forms.length) return;

    forms.forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector("input[type='email']");
        if (!input?.value.trim()) {
          input?.focus();
          return;
        }

        const message = document.createElement("p");
        message.className = "form-feedback success";
        message.textContent = "Welcome aboard! Look for Ecobin stories in your inbox soon.";
        form.after(message);
        input.value = "";
      });
    });
  };

  const initPlasticCalculator = () => {
    const form = document.getElementById("plasticCalculator");
    if (!form) return;

    const resultCard = document.querySelector("[data-calculator-result]");
    const feedback = document.querySelector("[data-calculator-feedback]");
    const monthlyItemsEl = document.querySelector("[data-monthly-items]");
    const monthlyWeightEl = document.querySelector("[data-monthly-weight]");
    const waterEl = document.querySelector("[data-water-saved]");
    const energyEl = document.querySelector("[data-energy-saved]");
    const carbonEl = document.querySelector("[data-carbon]");
    const adviceEl = document.querySelector("[data-solution-target]");

    const weeksPerMonth = 4.3;
    const weightFactors = {
      bottles: 0.025, // kg
      bags: 0.005,
      takeout: 0.03,
    };

    const adviceMap = {
      bottles: {
        title: "Swap single-use bottles for refill rituals",
        body:
          "Install or join refill hubs at work, school, and commute nodes. Carry a steel bottle and track refills through the Ecobin pledge board to unlock rewards.",
      },
      bags: {
        title: "Build a community bag library",
        body:
          "Organise neighborhood cloth-bag pools, set bag return stations at markets, and reward shoppers who log plastic-free trips on Ecobin.",
      },
      takeout: {
        title: "Activate a reuse-friendly food circuit",
        body:
          "Partner with cafés and cloud kitchens to offer deposit-return containers, plus incentives for customers who bring reusables and share their wins.",
      },
      other: {
        title: "Audit hidden plastics and redesign purchases",
        body:
          "Review bulk buys, courier packaging, and festival supplies. Choose suppliers offering compostable or refill options and publish monthly progress dashboards.",
      },
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const bottles = Math.max(0, Number(formData.get("bottles") || 0));
      const bags = Math.max(0, Number(formData.get("bags") || 0));
      const takeout = Math.max(0, Number(formData.get("takeout") || 0));
      const otherGrams = Math.max(0, Number(formData.get("otherWeight") || 0));

      if ([bottles, bags, takeout, otherGrams].every((value) => value === 0)) {
        if (feedback) {
          feedback.textContent =
            "Enter at least one value to see your resource footprint.";
          feedback.className = "form-feedback error";
        }
        if (resultCard) {
          resultCard.hidden = true;
        }
        return;
      }

      const weeklyItems = bottles + bags + takeout;
      const monthlyItems = Math.round(weeklyItems * weeksPerMonth);
      const weeklyWeightKg =
        bottles * weightFactors.bottles +
        bags * weightFactors.bags +
        takeout * weightFactors.takeout +
        otherGrams / 1000;
      const monthlyWeightKg = weeklyWeightKg * weeksPerMonth;

      const waterRisk = monthlyWeightKg * 180; // liters
      const energyRisk = monthlyWeightKg * 6.4; // kWh
      const carbonRisk = monthlyWeightKg * 2.8; // kg CO2e

      if (monthlyItemsEl) {
        monthlyItemsEl.textContent = formatNumber(monthlyItems);
      }
      if (monthlyWeightEl) {
        monthlyWeightEl.textContent = `${formatDecimal(monthlyWeightKg, 2)} kg`;
      }
      if (waterEl) {
        waterEl.textContent = `${formatNumber(Math.round(waterRisk))} L at risk`;
      }
      if (energyEl) {
        energyEl.textContent = `${formatDecimal(energyRisk, 1)} kWh at risk`;
      }
      if (carbonEl) {
        carbonEl.textContent = `${formatDecimal(carbonRisk, 1)} kg CO₂e`;
      }

      const contributions = [
        { key: "bottles", value: bottles * weightFactors.bottles },
        { key: "bags", value: bags * weightFactors.bags },
        { key: "takeout", value: takeout * weightFactors.takeout },
        { key: "other", value: otherGrams / 1000 },
      ];

      const dominant = contributions.reduce((acc, current) =>
        current.value > acc.value ? current : acc
      );

      if (adviceEl) {
        const advice = adviceMap[dominant.key];
        adviceEl.innerHTML = `
          <h4>${advice.title}</h4>
          <p>${advice.body}</p>
          <p class="small-print">Pair this with Ecobin pledges to cut plastic waste and protect local resources.</p>
        `;
      }

      if (resultCard) {
        resultCard.hidden = false;
        resultCard.removeAttribute("hidden");
      }
      if (feedback) {
        feedback.textContent =
          "Great work! Your resource footprint is ready — explore the focus area below.";
        feedback.className = "form-feedback success";
      }
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initYearStamp();
    initCounters();
    initPledgeForm();
    initContactForm();
    initNewsletterForms();
    initPlasticCalculator();
  });
})();

