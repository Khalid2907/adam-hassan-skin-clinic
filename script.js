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


initMobileNavigation();
initFAQ();
initAppointmentForm();