// simple fade-in animation
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".step-box, .compare-card");

  cards.forEach((card, index) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(14px)";
    card.style.transition = "opacity 0.45s ease, transform 0.45s ease";

    // stagger each card slightly
    setTimeout(() => {
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
    }, 80 * (index + 1));
  });
});
