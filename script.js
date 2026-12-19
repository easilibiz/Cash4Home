// Where the estimate form sends its data (for example a free Formspree form: https://formspree.io/f/xxxxxxx).
// While it is empty, the form collects nothing and asks the visitor to call or email instead.
const FORM_ENDPOINT = "";

document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

const form = document.getElementById("offer");
if (form) {
  const msg = document.getElementById("form-msg");
  const btn = document.getElementById("submit-btn");
  const label = btn.innerHTML;
  const show = (text, ok) => { msg.textContent = text; msg.className = "form-msg " + (ok ? "ok" : "err"); };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  form.addEventListener("input", (e) => e.target.classList.remove("invalid"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    form.name.classList.toggle("invalid", !name);
    form.email.classList.toggle("invalid", !emailOk(email));
    if (!name) return show("Please enter your name.", false);
    if (!emailOk(email)) return show("Please enter a valid email address.", false);
    if (form._gotcha.value) return; // spam bot

    if (!FORM_ENDPOINT) {
      return show("Online requests aren't active yet. Please call (646) 926-0713 or email owner@cash4home.us.", false);
    }

    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      const data = {
        name,
        email,
        phone: form.phone.value.trim(),
        address: form.address.value.trim(),
        _subject: "New Cash4Home estimate request",
        submitted_at: new Date().toISOString(),
      };
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      show("Thanks! We received your request and will be in touch soon.", true);
    } catch {
      show("Sorry, something went wrong. Please try again or call (646) 926-0713.", false);
    } finally {
      btn.disabled = false;
      btn.innerHTML = label;
    }
  });
}
