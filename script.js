console.log("javascript loaded successfully !");

const menuButton = document.querySelector(".mobile-menu-toggle");
const navLinks = document.querySelector(".nav-links");

console.log(menuButton);
console.log(navLinks);

function initMobileNavigation () {

    if (!menuButton || !navLinks) {
        return;
    }

    menuButton.addEventListener("click", ()=> {
        navLinks.classList.toggle("is-open");
    });
};

function initFAQ () {



};

function initAppointmentFrom () {



};



initMobileNavigation();
initFAQ();
initAppointmentFrom();

