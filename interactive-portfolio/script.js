//theme toggle
const themeButton = document.querySelector("#theme-toggle");

function setTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    themeButton.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
}

setTheme(localStorage.getItem("theme") === "dark");

themeButton.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark");
    setTheme(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
});

document.querySelectorAll(".project-filters button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".project-card").forEach(card => {
            const filter = button.dataset.filter;
            const show = filter === "all" || card.dataset.category.split(" ").includes(filter);
            card.style.display = show ? "" : "none";
        });
    });
});
//highlight current section
const sections = document.querySelectorAll("main section");
const navLinks = document.querySelectorAll("nav a");

function highlightLink() {
    let current = sections[0].id;

    sections.forEach(section => {
        if (section.getBoundingClientRect().top <= window.innerHeight / 3) {
            current = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + current);
    });
}

window.addEventListener("scroll", highlightLink);
highlightLink();

//fade section while scrolling
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
});

sections.forEach(section => {
    section.classList.add("hidden");
    observer.observe(section);
});


const darkStyle = document.createElement("style");
darkStyle.textContent = `
    body.dark { background: #121827 !important; color: white !important; }
    body.dark section { background-color: #121827 !important; }
    body.dark h1,
    body.dark h2,
    body.dark #about > h3 { color: white !important; }
    body.dark .skill,
    body.dark .project-card { background: #24304a !important; }
    body.dark .skill span,
    body.dark .project-card p { color: #e0e0e0 !important; }
`;
document.head.appendChild(darkStyle);


const aboutStyle = document.createElement("style");
aboutStyle.textContent = `
    #about .about-grid,
    #about .interests {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 24px;
        max-width: 900px;
        margin: 24px auto;
        list-style: none;
    }
    #about .about-box {
        padding: 24px;
        border-radius: 16px;
        color: white;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        transition: transform 0.3s;
    }
    #about .about-box:hover { transform: translateY(-10px) scale(1.03); }
    #about .about-box h3,
    #about .about-box p,
    #about .about-box strong {
        color: white !important;
        background: none !important;
        box-shadow: none !important;
        padding: 0 !important;
    }
    #about .blue   { background: #1d4ed8; }
    #about .purple { background: #7e22ce; }
    #about .teal   { background: #0f766e; }
    #about .orange { background: #c2410c; }
    #about .pink   { background: #be185d; }
    #about .green  { background: #15803d; }
    #about .indigo { background: #4338ca; }
`;
document.head.appendChild(aboutStyle);


const imageStyle = document.createElement("style");
imageStyle.textContent = `
    body {
        background:
            linear-gradient(rgba(245, 247, 255, 0.85), rgba(245, 247, 255, 0.85)),
            url("background.jpg") center / cover no-repeat fixed !important;
    }
    body.dark {
        background:
            linear-gradient(rgba(11, 16, 32, 0.82), rgba(11, 16, 32, 0.82)),
            url("background.jpg") center / cover no-repeat fixed !important;
    }
`;
document.head.appendChild(imageStyle);


/* Education */

const eduStyle = document.createElement("style");
eduStyle.textContent = `
    .profile-photo {
        width: 180px;
        height: 180px;
        border-radius: 50%;
        object-fit: cover;
        border: 5px solid #6366f1;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        margin-bottom: 20px;
    }
    #education {
        max-width: 750px;
        margin: auto;
        padding: 60px 20px;
        text-align: center;
    }
    .edu-card {
        margin-top: 20px;
        padding: 24px;
        border-radius: 12px;
        border-left: 6px solid #6366f1;
        background: white;
        color: #24304a;
        text-align: left;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s;
    }
    .edu-card:hover { transform: translateY(-5px); }
    body.dark .edu-card { background: #24304a; color: white; }
`;
document.head.appendChild(eduStyle);


/* overlay*/

const calmStyle = document.createElement("style");
calmStyle.textContent = `
    body {
        background:
            linear-gradient(135deg, rgba(238, 242, 255, 0.95), rgba(245, 247, 255, 0.88), rgba(224, 242, 254, 0.95)),
            url("background.jpg") center / cover no-repeat fixed !important;
    }
    body.dark {
        background:
            linear-gradient(135deg, rgba(11, 16, 32, 0.95), rgba(30, 27, 75, 0.85), rgba(11, 16, 32, 0.95)),
            url("background.jpg") center / cover no-repeat fixed !important;
    }
`;
document.head.appendChild(calmStyle);

/* profile picture */

const initialStyle = document.createElement("style");
initialStyle.textContent = `
    .initial {
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #4f46e5, #0ea5e9);
        color: white;
        font-size: 72px;
        font-weight: bold;
    }
`;
document.head.appendChild(initialStyle);


/* skill bar*/

const barStyle = document.createElement("style");
barStyle.textContent = `
    .skill-bar {
        height: 10px;
        margin-top: 14px;
        border-radius: 10px;
        background: rgba(99, 102, 241, 0.2);
        overflow: hidden;
    }
    .skill-fill {
        width: 0;
        height: 100%;
        border-radius: 10px;
        background: linear-gradient(90deg, #4f46e5, #0ea5e9);
        transition: width 1.5s ease;
    }
`;
document.head.appendChild(barStyle);

const barObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const fill = entry.target.querySelector(".skill-fill");
            fill.style.width = fill.dataset.level + "%";
            barObserver.unobserve(entry.target);
        }
    });
});

document.querySelectorAll(".skill").forEach(skill => {
    const text = skill.querySelector("span").textContent;
    const bar = document.createElement("div");
    bar.className = "skill-bar";
    const fill = document.createElement("div");
    fill.className = "skill-fill";
    fill.dataset.level = parseInt(text) || 30; // 30 is used for "Learning"
    bar.appendChild(fill);
    skill.appendChild(bar);
    barObserver.observe(skill);
});

/* typing animation */
const typingStyle = document.createElement("style");
typingStyle.textContent = `
    #home h2 { min-height: 1.6em; }
    #home h2::after {
        content: "|";
        margin-left: 4px;
        animation: blink 0.8s step-end infinite;
    }
    @keyframes blink { 50% { opacity: 0; } }
`;
document.head.appendChild(typingStyle);

const typingText = document.querySelector("#home h2");
const titles = ["Aspiring AI Engineer", "CSE Student", "Machine Learning Enthusiast"];
let titleIndex = 0;
let letterCount = 0;
let deleting = false;

function typeTitle() {
    const title = titles[titleIndex];
    letterCount += deleting ? -1 : 1;
    typingText.textContent = title.slice(0, letterCount);

    let delay = deleting ? 50 : 100;

    if (!deleting && letterCount === title.length) {
        deleting = true;
        delay = 1500; // pause on the full title
    } else if (deleting && letterCount === 0) {
        deleting = false;
        titleIndex = (titleIndex + 1) % titles.length;
        delay = 400;
    }

    setTimeout(typeTitle, delay);
}

typeTitle();

