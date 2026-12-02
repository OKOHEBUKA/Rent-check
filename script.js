const sidebar = document.getElementById('sidebar');
const menuBtn = document.querySelector('.menu-btn');
const scrim = document.querySelector('.scrim');

menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    scrim.classList.toggle('show');
});

scrim.addEventListener('click', () => {
    sidebar.classList.remove('open');
    scrim.classList.remove('show');
});