console.log("javascript loaded successfully !");

const menuButton = document.querySelector(".mobile-menu-toggle");
const navLinks = document.querySelector(".nav-links");
const links = document.querySelectorAll(".nav-link");
const faqButtons = document.querySelectorAll(".common-questions-container-card-button");
const form = document.querySelector(".appointment-form");

console.log(menuButton);
console.log(navLinks);
console.log(links);
console.log(faqButtons);
console.log(form);

function initMobileNavigation () {

    if (!menuButton || !navLinks) {
        return;
    };

    menuButton.addEventListener("click", ()=> {

        const isOpen = navLinks.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", isOpen);

    });

    function closeMobileMenu() {

        navLinks.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");

    };

    links.forEach((link)=> {

        link.addEventListener("click", closeMobileMenu);

    });

};

function initFAQ () {

    faqButtons.forEach((button) => {
        button.addEventListener("click", ()=> {

            faqButtons.forEach((otherButton) => {

                if (otherButton !== button) {

                    const otherCard = otherButton.closest(".common-questions-container-card");
                    const otherAnswer = otherCard.querySelector(".common-questions-container-card-answer-container");
                    otherAnswer.hidden = true;
                    otherCard.classList.remove("is-open");

                    otherButton.setAttribute("aria-expanded", "false");

                    const otherIcon = otherButton.querySelector(".icon-sign");
                    if (otherIcon) {
                        otherIcon.src = "assets/Icon/+.svg";
                        otherIcon.alt = "Expand";
                    };
                };

            });

            const card = button.closest(".common-questions-container-card");
            const answer = card.querySelector(".common-questions-container-card-answer-container");
            answer.hidden = !answer.hidden;
            card.classList.toggle("is-open", !answer.hidden);

            button.setAttribute("aria-expanded", !answer.hidden);

            const icon = button.querySelector(".icon-sign");
            if (icon) {
                if (answer.hidden == true) {
                    icon.src = "assets/Icon/+.svg";
                    icon.alt = "Expand";
                } else {
                    icon.src = "assets/Icon/−.svg";
                    icon.alt = "Collapse";
                };
            };

        });
    });

};

function initAppointmentForm () {

    if (!form) {
        return;
    };

    const formName = form.querySelector(".form-name");
    const formPhone = form.querySelector(".form-phone");
    const formService = form.querySelector(".form-service");
    const formDate = form.querySelector(".form-date");
    const formFooter = document.querySelector(".book-a-visit-request-form-footer");
    const fields = [formName, formPhone, formService, formDate];

    fields.forEach((field) => {
        if (!field) return;
        field.addEventListener("input", () => {
            field.classList.remove("is-invalid");
        });
        field.addEventListener("change", () => {
            field.classList.remove("is-invalid");
        });
    });

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const name = formName.value.trim();
        const phone = formPhone.value.trim();
        const service = formService.value;
        const date = formDate.value;

        let hasError = false;

        fields.forEach((field) => {
            if (!field || !field.value.trim()) {
                if (field) field.classList.add("is-invalid");
                hasError = true;
            } else {
                field.classList.remove("is-invalid");
            }
        });

        if (hasError) {
            if (formFooter) {
                formFooter.textContent = "Please fill in your name, phone number, preferred service, and preferred date.";
                formFooter.classList.remove("is-success");
                formFooter.classList.add("is-error");
            }
            return;
        }

        console.log({ name, phone, service, date });

        if (formFooter) {
            formFooter.textContent = `Thank you, ${name}. Your request for ${service} (${date}) has been received. We will contact you at ${phone} shortly.`;
            formFooter.classList.remove("is-error");
            formFooter.classList.add("is-success");
        }

        form.reset();

    });
  
};

function initDetailDialogs () {

    const dialog = document.getElementById("detail-dialog");
    if (!dialog) return;

    const eyebrowEl = document.getElementById("detail-eyebrow");
    const titleEl = document.getElementById("detail-title");
    const bodyEl = document.getElementById("detail-body");
    const closeBtn = document.getElementById("detail-close");

    const DETAILS = {
        "meet-dr-adam": {
            eyebrow: "SPECIALIST DERMATOLOGIST",
            title: "Meet Dr. Adam Hassan",
            paragraphs: [
                "Dr. Adam’s practice brings medical dermatology and aesthetic consultations together. He takes a particular interest in adult acne, pigmentation, hair and scalp concerns, and the assessment of changing moles.",
                "At your first visit, you’ll talk through your concerns, review any previous treatments and agree on what to prioritize."
            ]
        },
        "acne": {
            eyebrow: "DERMATOLOGY SERVICES",
            title: "Acne & Acne Scar Treatment",
            paragraphs: [
                "A consultation can look at active breakouts, lingering discoloration and changes in texture. Dr. Adam will review what you’ve already tried and help you plan what to address first."
            ]
        },
        "rejuvenation": {
            eyebrow: "DERMATOLOGY SERVICES",
            title: "Skin Rejuvenation",
            paragraphs: [
                "Discuss changes in tone, texture or signs of ageing. Your consultation covers the options that may suit your skin, expected downtime and what a realistic result looks like."
            ]
        },
        "laser": {
            eyebrow: "DERMATOLOGY SERVICES",
            title: "Laser Treatments",
            paragraphs: [
                "Your first visit includes a discussion of your skin type, treatment goals and any factors that may affect whether a laser procedure is suitable for you."
            ]
        },
        "hair": {
            eyebrow: "DERMATOLOGY SERVICES",
            title: "Hair & Scalp Treatments",
            paragraphs: [
                "Bring details about when you first noticed a change and how it has progressed. Your visit may include a scalp examination and a discussion of whether further assessment would help."
            ]
        },
        "medical": {
            eyebrow: "DERMATOLOGY SERVICES",
            title: "Medical Dermatology",
            paragraphs: [
                "Dr. Adam will examine the affected area and review your symptoms and history. The visit may cover ongoing concerns such as eczema, rosacea or psoriasis, as well as changes you’ve recently noticed."
            ]
        },
        "screening": {
            eyebrow: "DERMATOLOGY SERVICES",
            title: "Skin Cancer Screening",
            paragraphs: [
                "Bring details about any moles or marks you’ve noticed changing. Dr. Adam will examine them and explain whether further assessment or follow-up is appropriate."
            ]
        },
        "whatsapp": {
            eyebrow: "PORTFOLIO DEMONSTRATION",
            title: "WhatsApp the clinic",
            paragraphs: [
                "In a live clinic website, this button would open a chat with the reception team. The contact number shown here is a placeholder."
            ]
        },
        "location": {
            eyebrow: "ILLUSTRATIVE LOCATION",
            title: "Fifth Settlement, New Cairo",
            paragraphs: [
                "The map and clinic address are fictional. This prototype shows how patients would find directions on a live clinic website."
            ]
        },
        "social": {
            eyebrow: "PORTFOLIO DEMONSTRATION",
            title: "Clinic social channels",
            paragraphs: [
                "Instagram and Facebook links are placeholders for this fictional clinic."
            ]
        },
        "privacy": {
            eyebrow: "PORTFOLIO DEMONSTRATION",
            title: "Privacy Policy",
            paragraphs: [
                "This Figma prototype simulates an appointment request. The form does not collect or transmit information."
            ]
        },
        "terms": {
            eyebrow: "PORTFOLIO DEMONSTRATION",
            title: "Terms",
            paragraphs: [
                "This project depicts a fictional clinic. Content is provided as a demonstration of the website design."
            ]
        }
    };

    document.querySelectorAll("[data-detail]").forEach((trigger) => {
        trigger.addEventListener("click", (event) => {
            const key = trigger.getAttribute("data-detail");
            const data = DETAILS[key];
            if (!data) return;

            event.preventDefault();
            eyebrowEl.textContent = data.eyebrow;
            titleEl.textContent = data.title;
            bodyEl.replaceChildren();
            data.paragraphs.forEach((text) => {
                const p = document.createElement("p");
                p.textContent = text;
                bodyEl.appendChild(p);
            });

            if (typeof dialog.showModal === "function") {
                dialog.showModal();
            } else {
                dialog.setAttribute("open", "");
            }
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            dialog.close();
        });
    }

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });

};


initMobileNavigation();
initFAQ();
initAppointmentForm();
initDetailDialogs();