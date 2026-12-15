const faqButtons = document.querySelectorAll(".common-questions-container-card-button");
const form = document.querySelector(".appointment-form");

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
                        otherIcon.dataset.i18nAlt = "faq.expand";
                        otherIcon.alt = i18n.t(otherIcon.dataset.i18nAlt);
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
                    icon.dataset.i18nAlt = "faq.expand";
                    icon.alt = i18n.t(icon.dataset.i18nAlt);
                } else {
                    icon.src = "assets/Icon/−.svg";
                    icon.dataset.i18nAlt = "faq.collapse";
                    icon.alt = i18n.t(icon.dataset.i18nAlt);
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

    let confirmation;
    function renderConfirmation() {
        if (!confirmation) return;
        const { name, phone, service, date } = confirmation;
        formFooter.textContent = i18n.t("request.success", {
            name: "\u2068" + name + "\u2069",
            phone: "\u2066" + phone + "\u2069",
            service: i18n.t(service),
            date: i18n.t(date)
        });
    }
    document.addEventListener("languagechange", renderConfirmation);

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
        const service = formService.selectedOptions[0]?.dataset.i18n;
        const date = formDate.selectedOptions[0]?.dataset.i18n;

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
                confirmation = null;
                formFooter.dataset.i18n = "request.error";
                formFooter.textContent = i18n.t("request.error");
                formFooter.classList.remove("is-success");
                formFooter.classList.add("is-error");
            }
            return;
        }

        if (formFooter) {
            delete formFooter.dataset.i18n;
            confirmation = { name, phone, service, date };
            renderConfirmation();
            formFooter.classList.remove("is-error");
            formFooter.classList.add("is-success");
        }

        form.reset();

    });
  
};

document.addEventListener("DOMContentLoaded", initFAQ);
document.addEventListener("DOMContentLoaded", initAppointmentForm);
