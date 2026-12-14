import { revealProjects } from "../motion.js";

// Local comparison only. Artwork and destinations belong to alexnaghavi.com.
const projects = [
    ["DALA", "Q8cbzv1kpBCnHDpJt6JneaUo", "Product Design, Brand Identity"],
    ["DISRUPTIVE TECHNOLOGY INDEX", "YJq8g8qyWolQ5pVuQ8M1GSDyWY", "Brand Strategy, Brand Narrative, Brand Identity, Website Design", "disruptive-technology-index"],
    ["RCA RECORDS", "fjvinOBb1lsjPRG31eCat1xmkT0", "Brand Strategy, Brand Narrative, Brand Identity, Website Design", "rca-records-brand-refresh"],
    ["MOI", "Q7wnd5PQ2D6sv0qrH9jkKlfSSkw", "Brand Identity, Packaging Design", "moi-brand-design"],
    ["R&D", "TtleI2NkLVQzBBMdalWIsaCZuo", "Product Design, Brand Identity"],
    ["FUTURE OF SEX", "P7PG08a32RQMwGkFBHZpmcysdOE", "Brand Identity, Website Design", "future-of-sex-rebrand"],
    ["GENERAL PUBLIC", "CETX63JC0ItWBgTMLUnVgRAe48", "Brand Strategy, Brand Identity, Website Design", "general-public-rebrand"],
    ["BRUCE SPRINGSTEEN", "3PYwBszhlbWG95BygYihZjAtBc", "Website Design", "bruce-springsteen-website-design"],
];

const grid = document.querySelector(".frames");
projects.forEach(([name, asset, services, page], index) => {
    const figure = document.createElement("figure");
    const frame = document.createElement(page ? "a" : "div");
    if (page) frame.href = "https://www.alexnaghavi.com/" + page;
    frame.className = "frame";
    frame.dataset.cursor = page ? "VIEW PROJECT" : "COMING SOON";
    const image = new Image(700, 1020);
    image.alt = name;
    image.loading = index < 2 ? "eager" : "lazy";
    image.src = `https://framerusercontent.com/images/${asset}.webp?scale-down-to=1024`;
    frame.append(image);
    const caption = document.createElement("figcaption");
    const title = document.createElement("strong");
    title.textContent = name;
    if (!page) {
        const status = document.createElement("span");
        status.textContent = "COMING SOON";
        title.append(status);
    }
    caption.append(title, "Creative Direction, " + services);
    figure.append(frame, caption);
    grid.append(figure);
});
document.querySelector("footer p").textContent = document.querySelector("h1").textContent;
revealProjects();

const button = document.querySelector("button");
function menu(open) {
    document.documentElement.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "CLOSE" : "MENU";
}
button.onclick = () => menu(button.getAttribute("aria-expanded") !== "true");
document.addEventListener("keydown", event => {
    if (event.key === "Escape") menu(false);
});
matchMedia("(max-width: 809px)").addEventListener("change", () => menu(false));
window.addEventListener("pageshow", () => menu(false));
