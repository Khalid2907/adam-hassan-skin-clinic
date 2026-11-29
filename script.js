console.log("javascript loaded successfully !");

const menuButton = document.querySelector(".mobile-menu-toggle");
const navLinks = document.querySelector(".nav-links");
const links = document.querySelectorAll(".nav-link");
const faqButtons = document.querySelectorAll(".common-questions-container-card-button");

console.log(menuButton);
console.log(navLinks);
console.log(links);
console.log(faqButtons);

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

function initAppointmentFrom () {


    
};



initMobileNavigation();
initFAQ();
initAppointmentFrom();