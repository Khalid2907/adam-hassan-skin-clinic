console.log("javascript loaded successfully !");

const menuButton = document.querySelector(".mobile-menu-toggle");
const navLinks = document.querySelector(".nav-links");
const links = document.querySelectorAll(".nav-link");

console.log(menuButton);
console.log(navLinks);
console.log(links);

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



};

function initAppointmentFrom () {


    
};



initMobileNavigation();
initFAQ();
initAppointmentFrom();